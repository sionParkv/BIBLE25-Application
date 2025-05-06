import { Box, Button, Slider, Text, VStack } from "native-base"
import { useBaseStyle, useNativeNavigation } from "../../../hooks"
import FontAwesomeIcons from "react-native-vector-icons/FontAwesome"
import {forwardRef, memo, useEffect, useImperativeHandle, useRef, useState, useCallback} from "react"

import { BibleStep } from "../../../utils/define"
import {Alert, AppState, BackHandler, Platform, TouchableOpacity} from "react-native"
import { defaultStorage } from "../../../utils/mmkv"
import { useIsFocused, useFocusEffect } from "@react-navigation/native"
import TrackPlayer, {
    Capability,
    Event,
    State,
    RepeatMode,
    AppKilledPlaybackBehavior,
    useProgress,
    useTrackPlayerEvents,
} from "react-native-track-player"
import { useDispatch, useSelector } from "react-redux"
import { illdocSelectSlice, bibleSelectSlice } from "../../../provider/redux/slice"

export const bibleAudioList = [
    "Gen", "Exo", "Lev", "Num", "Deu", "Jos", "Jdg", "Rut", "1Sa", "2Sa",
    "1Ki", "2Ki", "1Ch", "2Ch", "Ezr", "Neh", "Est", "Job", "Psa", "Pro",
    "Ecc", "Son", "Isa", "Jer", "Lam", "Eze", "Dan", "Hos", "Joe", "Amo",
    "Oba", "Jon", "Mic", "Nah", "Hab", "Zep", "Hag", "Zec", "Mal", "Mat",
    "Mar", "Luk", "Joh", "Act", "Rom", "1Co", "2Co", "Gal", "Eph", "Phi",
    "Col", "1Th", "2Th", "1Ti", "2Ti", "Tit", "Phm", "Heb", "Jam", "1Pe",
    "2Pe", "1Jo", "2Jo", "3Jo", "Jud", "Rev"
]

interface IllDocPlayFooterHandlers {
    playCurrentPageAudio: () => Promise<void>;
}

interface Props {
    onTrigger: () => void;
    openSound: boolean;
}
let isPlayerGloballyInitialized = false;

// 클래스 수준 상태 제거 - 컴포넌트 내부로 이동
// 플레이어 설정 초기화 함수 - 컴포넌트 외부에서 정의
const setupPlayer = async () => {
    try {
        // 이미 전역으로 초기화되었다면 다시 초기화하지 않음
        if (isPlayerGloballyInitialized) {
            console.log("Player already globally initialized, skipping setup");
            return true;
        }

        // TrackPlayer가 이미 설정되어 있는지 확인
        let isSetup = false;
        try {
            isSetup = await TrackPlayer.isServiceRunning();
        } catch (error) {
            isSetup = false;
        }

        // 플레이어가 초기화되지 않았다면 초기화
        if (!isSetup) {
            await TrackPlayer.setupPlayer({
                autoHandleInterruptions: false,
                waitForBuffer: true,
            });

            // 플레이어 옵션 업데이트
            await TrackPlayer.updateOptions({
                // 설정 유지
                capabilities: [
                    Capability.Play,
                    Capability.Pause,
                    Capability.Stop,
                    Capability.SeekTo,
                ],
                compactCapabilities: [
                    Capability.Play,
                    Capability.Pause,
                ],
                // 명시적으로 반복 모드 비활성화
                repeatMode: RepeatMode.Off,
                // 안드로이드 특화 설정
                android: {
                    appKilledPlaybackBehavior: AppKilledPlaybackBehavior.StopPlaybackAndRemoveNotification,
                    alwaysPauseOnInterruption: true,
                    stoppingAppPausesPlayback: true,
                },
                notification: {
                    channel: {
                        id: 'bible-audio',
                        name: '성경 오디오',
                        importance: 'high',
                    },
                    stopWithApp: true,
                }
            });

            // 명시적으로 반복 모드 비활성화
            await TrackPlayer.setRepeatMode(RepeatMode.Off);
        }

        // 전역 초기화 상태 업데이트
        isPlayerGloballyInitialized = true;
        console.log("TrackPlayer initialized successfully and set globally");
        return true;
    } catch (error) {
        console.error("Failed to setup player:", error);
        return false;
    }
};

// 플레이어 종료 함수 추가 (안정성 강화)
const stopAndResetPlayer = async () => {
    try {
        const state = await TrackPlayer.getState();
        if (state === State.Playing) {
            await TrackPlayer.pause();
        }
        await TrackPlayer.reset();
        console.log("TrackPlayer stopped and reset successfully");
    } catch (error) {
        console.error('Failed to stop and reset player:', error);
    }
};

const IllDocPlayFooterLayout = forwardRef<IllDocPlayFooterHandlers, Props>(
    ({ onTrigger, openSound }, ref) => {
        const { color } = useBaseStyle();
        const dispatch = useDispatch();

        // 통합된 저장소 키 사용 - 중요: 두 키 모두 확인
        const BOOK = defaultStorage.getNumber("bible_book_connec") ??
            defaultStorage.getNumber("bible_book") ?? 1;
        const JANG = defaultStorage.getNumber("bible_jang_connec") ??
            defaultStorage.getNumber("bible_jang") ?? 1;

        // 로컬 상태 관리
        const [isPlaying, setIsPlaying] = useState(false);
        const [isPlayerReady, setIsPlayerReady] = useState(false);
        const [soundSpeed, setSoundSpeed] = useState(1);
        const [autoPlay, setAutoPlay] = useState<boolean>(false);
        const [autoNextEnabled, setAutoNextEnabled] = useState(true);
        const [isProcessingAction, setIsProcessingAction] = useState(false);

        // 이전 값을 기억하기 위한 ref - 중요: 초기값 설정
        const prevBookRef = useRef(BOOK);
        const prevJangRef = useRef(JANG);
        const savedTrackInfoRef = useRef(null);
        const trackPositionRef = useRef(0);

        const { navigation } = useNativeNavigation();
        const isFocused = useIsFocused();
        const progress = useProgress();
        const appStateRef = useRef(AppState.currentState);

        // ====================== 새로 추가: 통합 상태 동기화 함수 ======================
        // MMKV 저장소와 Redux 상태를 모두 동기화하는 핵심 함수
        const syncBibleState = useCallback((book, jang) => {
            console.log(`syncBibleState: ${book}권 ${jang}장으로 상태 동기화`);

            // 모든 MMKV 키를 동기화 - 두 버전의 키를 모두 업데이트
            defaultStorage.set("bible_book", book);
            defaultStorage.set("bible_jang", jang);
            defaultStorage.set("bible_book_connec", book);
            defaultStorage.set("bible_jang_connec", jang);

            // 마지막 오디오 상태도 함께 업데이트
            defaultStorage.set("last_audio_book", book);
            defaultStorage.set("last_audio_jang", jang);

            // 모든 Redux 슬라이스 동기화 - 두 컴포넌트에서 모두 사용하는 슬라이스
            try {
                dispatch(
                    bibleSelectSlice.actions.changePage({
                        book: book,
                        jang: jang,
                    })
                );

                dispatch(
                    illdocSelectSlice.actions.changePage({
                        book: book,
                        jang: jang,
                    })
                );
            } catch (error) {
                console.error("Redux 상태 업데이트 오류:", error);
            }

            // 참조값 업데이트
            prevBookRef.current = book;
            prevJangRef.current = jang;
        }, [dispatch]);

        // 음원 URL 생성 함수
        const soundUrl = useCallback((book: number, jang: number) => {
            // env 변수가 정의되지 않은 경우를 대비한 예비 URL
            const baseUrl = process.env.AUDIO_BASE_URL || 'https://your-audio-url.com/';
            const url = `${baseUrl}${
                bibleAudioList[book - 1]
            }${String(jang).padStart(3, "0")}.mp3`;
            console.log("Audio URL:", url);
            return url;
        }, []);

        // 외부에서 접근 가능한 함수들 정의
        useImperativeHandle(ref, () => ({
            // 현재 페이지의 오디오 재생 함수
            playCurrentPageAudio: async () => {
                if (!isPlayerReady || !openSound) {
                    console.log("오디오 플레이어가 준비되지 않았거나 소리가 꺼져 있습니다");
                    return;
                }

                // 현재 처리 중인 작업이 있는지 확인
                if (isProcessingAction) {
                    console.log("이미 다른 오디오 작업 처리 중입니다");
                    return;
                }

                try {
                    setIsProcessingAction(true);

                    // 최신 MMKV 값 확인 (화면 간 이동 시 값이 변경됐을 수 있음)
                    const currentBook = defaultStorage.getNumber("bible_book_connec") ??
                        defaultStorage.getNumber("bible_book") ?? BOOK;
                    const currentJang = defaultStorage.getNumber("bible_jang_connec") ??
                        defaultStorage.getNumber("bible_jang") ?? JANG;

                    console.log(`현재 페이지 오디오 재생: ${currentBook}권 ${currentJang}장`);

                    // 현재 진행 상태 저장
                    defaultStorage.set("last_playing_audio", true);
                    defaultStorage.set("last_audio_book", currentBook);
                    defaultStorage.set("last_audio_jang", currentJang);
                    defaultStorage.set("last_audio_speed", soundSpeed);
                    defaultStorage.set("auto_next_chapter_enabled", autoNextEnabled);

                    // 큐 초기화
                    await TrackPlayer.reset();

                    // 새 트랙 추가
                    const newTrack = {
                        id: "bible",
                        url: soundUrl(currentBook, currentJang),
                        title: `${BibleStep[currentBook - 1]?.name || ''} ${currentJang}장`,
                        artist: "성경",
                        artwork: require('../../../assets/img/bibile25.png'),
                    };

                    await TrackPlayer.add([newTrack]);

                    // 트랙 정보 갱신
                    savedTrackInfoRef.current = newTrack;
                    trackPositionRef.current = 0;

                    // 재생 속도 설정
                    if (soundSpeed !== 1) {
                        await TrackPlayer.setRate(soundSpeed);
                    }

                    // 명시적으로 반복 모드 비활성화
                    await TrackPlayer.setRepeatMode(RepeatMode.Off);

                    // 재생 시작
                    await TrackPlayer.play();

                    setIsPlaying(true);

                    // Redux와 MMKV 상태가 현재 재생 중인 트랙과 일치하도록 동기화
                    syncBibleState(currentBook, currentJang);

                    return true;
                } catch (error) {
                    console.error("재생 실패:", error);
                    return false;
                } finally {
                    // 플래그 초기화 지연 - 중복 처리 방지
                    setTimeout(() => {
                        setIsProcessingAction(false);
                    }, 1000);
                }
            }
        }));

        // 자동 다음 장 이동 처리 함수 - 개선됨
        const handleAutoNextChapter = useCallback(async () => {
            console.log("Auto next chapter triggered");

            // 이미 처리 중이거나 자동 다음 장 기능이 비활성화된 경우
            if (isProcessingAction || !autoNextEnabled) {
                console.log("이미 처리 중이거나 자동 다음 장 기능이 비활성화되어 있습니다");
                return;
            }

            try {
                setIsProcessingAction(true);

                // 최신 MMKV 값 확인 (화면 간 이동 시 값이 변경됐을 수 있음)
                const currentBook = defaultStorage.getNumber("bible_book_connec") ??
                    defaultStorage.getNumber("bible_book") ?? BOOK;
                const currentJang = defaultStorage.getNumber("bible_jang_connec") ??
                    defaultStorage.getNumber("bible_jang") ?? JANG;

                console.log(`현재 상태: ${currentBook}권 ${currentJang}장`);

                // 현재 장 값을 사용하여 다음 장으로 이동
                const totalJang = BibleStep[currentBook - 1]?.count ?? 1;

                let nextBook = currentBook;
                let nextJang = currentJang + 1;

                if (nextJang > totalJang) {
                    if (currentBook === 66) {
                        console.log("마지막 책의 마지막 장입니다");
                        setTimeout(() => {
                            setIsProcessingAction(false);
                        }, 1000);
                        return; // 마지막 책의 마지막 장이면 더 이상 진행하지 않음
                    } else {
                        nextBook = currentBook + 1;
                        nextJang = 1;
                    }
                }

                console.log(`다음 장으로 이동: ${nextBook}권 ${nextJang}장`);

                // 먼저 일시정지 및 리셋
                await TrackPlayer.pause();
                await TrackPlayer.reset();

                // 상태 동기화 함수 호출
                syncBibleState(nextBook, nextJang);

                // UI 업데이트 트리거
                onTrigger();

                // 새 트랙 로드
                const newTrack = {
                    id: "bible",
                    url: soundUrl(nextBook, nextJang),
                    title: `${BibleStep[nextBook - 1]?.name || ''} ${nextJang}장`,
                    artist: "성경",
                    artwork: require('../../../assets/img/bibile25.png'),
                };

                await TrackPlayer.add([newTrack]);

                // 트랙 정보 갱신
                savedTrackInfoRef.current = newTrack;
                trackPositionRef.current = 0;

                // 재생 속도 설정
                if (soundSpeed !== 1) {
                    await TrackPlayer.setRate(soundSpeed);
                }

                // 명시적으로 반복 모드 비활성화
                await TrackPlayer.setRepeatMode(RepeatMode.Off);

                // 재생 시작
                await TrackPlayer.play();
                setIsPlaying(true);

            } catch (error) {
                console.error("Error in handleAutoNextChapter:", error);
            } finally {
                // 1초 후 플래그 초기화 (중복 실행 방지)
                setTimeout(() => {
                    setIsProcessingAction(false);
                }, 1000);
            }
        }, [BOOK, JANG, autoNextEnabled, soundSpeed, onTrigger, syncBibleState, soundUrl]);

        // 플레이어 이벤트 리스너 설정 - 개선됨
        useTrackPlayerEvents([
            Event.PlaybackState,
            Event.PlaybackError,
            Event.PlaybackQueueEnded
        ], async (event) => {
            if (event.type === Event.PlaybackState) {
                // 재생 상태 변경 이벤트 처리
                const state = event.state;
                console.log("Playback state changed:", state);

                if (state === State.Playing) {
                    setIsPlaying(true);

                    // 재생 중인 상태일 때 트랙 정보 저장
                    try {
                        const queue = await TrackPlayer.getQueue();
                        if (queue.length > 0) {
                            savedTrackInfoRef.current = queue[0];
                            trackPositionRef.current = await TrackPlayer.getPosition();
                            console.log('Saved current track info at position:', trackPositionRef.current);
                        }

                        // 명시적으로 반복 모드 비활성화
                        await TrackPlayer.setRepeatMode(RepeatMode.Off);
                    } catch (error) {
                        console.error('Error saving track info:', error);
                    }
                } else if (state === State.Paused || state === State.Stopped) {
                    setIsPlaying(false);

                    // 재생이 중지되면 위치 저장
                    if (state === State.Stopped && !isProcessingAction && savedTrackInfoRef.current) {
                        console.log('Detected stopped state - saving position:', trackPositionRef.current);
                    }
                }
            } else if (event.type === Event.PlaybackError) {
                // 재생 오류 이벤트 처리
                console.error("Playback error:", event.message);
                setIsPlaying(false);
                setIsProcessingAction(false);
            } else if (event.type === Event.PlaybackQueueEnded) {
                // 재생이 완료되었을 때 다음 장으로 자동 이동
                console.log("Playback queue ended, moving to next chapter if enabled");

                // 중복 실행 방지 확인
                if (!isProcessingAction && autoNextEnabled) {
                    // 다음 장으로 이동
                    setTimeout(() => {
                        handleAutoNextChapter();
                    }, 500);
                }
            }
        });

        // 화면 포커스 변경 감지 및 상태 동기화
        useFocusEffect(
            useCallback(() => {
                console.log("Screen focused:", isFocused);

                // 화면에 포커스가 있을 때 상태 동기화 확인
                if (isPlayerReady) {
                    // 최신 저장된 값 확인
                    const storedBook = defaultStorage.getNumber("bible_book_connec") ??
                        defaultStorage.getNumber("bible_book") ?? BOOK;
                    const storedJang = defaultStorage.getNumber("bible_jang_connec") ??
                        defaultStorage.getNumber("bible_jang") ?? JANG;

                    // 현재 redux/local 상태와 저장된 값이 다른지 확인
                    if (storedBook !== BOOK || storedJang !== JANG) {
                        console.log(`화면 포커스 시 상태 불일치 감지: ${BOOK}:${JANG} → ${storedBook}:${storedJang}`);

                        // 값 동기화 (중요: 이미 재생 중인 경우 상태만 업데이트)
                        syncBibleState(storedBook, storedJang);
                    }
                }

                // 화면에서 나갈 때 실행될 clean-up 함수 (리셋하지 않고 일시 정지만)
                return () => {
                    console.log("Screen unfocused, pausing player");

                    // 화면을 떠날 때 오디오 정지 (리셋 아님!)
                    TrackPlayer.pause().catch(error => {
                        console.error("Error pausing on unfocus:", error);
                    });

                    // 현재 상태 저장
                    const currentBook = defaultStorage.getNumber("bible_book_connec") ??
                        defaultStorage.getNumber("bible_book") ?? BOOK;
                    const currentJang = defaultStorage.getNumber("bible_jang_connec") ??
                        defaultStorage.getNumber("bible_jang") ?? JANG;

                    // 모든 키 동기화
                    defaultStorage.set("bible_book", currentBook);
                    defaultStorage.set("bible_jang", currentJang);
                    defaultStorage.set("bible_book_connec", currentBook);
                    defaultStorage.set("bible_jang_connec", currentJang);
                };
            }, [BOOK, JANG, isPlayerReady, syncBibleState])
        );

        // 컴포넌트 마운트 시 TrackPlayer 설정
        useEffect(() => {
            let isMounted = true;

            const initializePlayer = async () => {
                try {
                    // 플레이어 초기 설정 (한 번만 실행됨)
                    const isSetup = await setupPlayer();

                    if (isMounted && isSetup) {
                        setIsPlayerReady(true);

                        // 초기 설정 후 추가 설정이 필요한 경우만 수행
                        if (!isPlayerGloballyInitialized) {
                            // 명시적으로 반복 모드 비활성화
                            await TrackPlayer.setRepeatMode(RepeatMode.Off);
                        }

                        // 저장된 재생 속도 불러오기
                        const savedSpeed = defaultStorage.getNumber("last_audio_speed") ?? 1;
                        if (savedSpeed !== 1) {
                            setSoundSpeed(savedSpeed);
                            await TrackPlayer.setRate(savedSpeed);
                        }

                        // 자동 다음 장 설정 불러오기
                        const savedAutoNext = defaultStorage.getBoolean("auto_next_chapter_enabled");
                        if (savedAutoNext !== undefined) {
                            setAutoNextEnabled(savedAutoNext);
                        }

                        console.log("Player is ready with optimized settings");

                        // 참조값 초기화 (최신 값 사용)
                        const currentBook = defaultStorage.getNumber("bible_book_connec") ??
                            defaultStorage.getNumber("bible_book") ?? BOOK;
                        const currentJang = defaultStorage.getNumber("bible_jang_connec") ??
                            defaultStorage.getNumber("bible_jang") ?? JANG;

                        prevBookRef.current = currentBook;
                        prevJangRef.current = currentJang;
                    }
                } catch (error) {
                    console.error("Error initializing player:", error);
                }
            };

            initializePlayer();

            // 언마운트 시 정리 - 중요: reset 대신 일시 정지만 수행
            return () => {
                isMounted = false;

                // 화면 전환 시 플레이어를 리셋하지 않고 일시 정지만 수행
                TrackPlayer.pause().catch(error => {
                    console.error("Error pausing on unmount:", error);
                });
            };
        }, [navigation, BOOK, JANG]);

        // 앱 상태 변경 감지
        useEffect(() => {
            const subscription = AppState.addEventListener("change", async (nextAppState) => {
                console.log("App state changed from", appStateRef.current, "to", nextAppState);

                // 앱이 백그라운드로 이동할 때
                if (appStateRef.current === 'active' &&
                    (nextAppState === 'background' || nextAppState === 'inactive')) {
                    console.log('App moved to background');

                    // 백그라운드 진입 시 반복 모드 및 종료 설정 확인
                    try {
                        // 추가 안전장치: 반복 모드 다시 비활성화 및 앱 종료 시 오디오 종료 설정
                        await TrackPlayer.setRepeatMode(RepeatMode.Off);
                        await TrackPlayer.updateOptions({
                            android: {
                                appKilledPlaybackBehavior: AppKilledPlaybackBehavior.StopPlaybackAndRemoveNotification,
                            },
                            notification: {
                                stopWithApp: true,
                            }
                        });
                        console.log("Kill behavior set on background transition");
                    } catch (error) {
                        console.error("Error setting options on background:", error);
                    }
                }

                // 앱이 다시 활성화될 때
                if (appStateRef.current.match(/inactive|background/) && nextAppState === 'active') {
                    console.log("App returned to foreground");
                }

                appStateRef.current = nextAppState;
            });

            return () => {
                subscription.remove();
            };
        }, []);

        // 책/장 변경 감지 및 자동 재생 처리
        useEffect(() => {
            if (!isPlayerReady) return;

            // 책이나 장이 변경되었는지 확인
            if (BOOK !== prevBookRef.current || JANG !== prevJangRef.current) {
                console.log(`Book or chapter changed: ${prevBookRef.current}:${prevJangRef.current} → ${BOOK}:${JANG}`);

                // 참조값 업데이트
                prevBookRef.current = BOOK;
                prevJangRef.current = JANG;

                // 자동 재생 설정
                setAutoPlay(true);
            }
        }, [BOOK, JANG, isPlayerReady]);

        // 자동 재생 처리
        useEffect(() => {
            if (!isPlayerReady || !autoPlay || !openSound) return;

            const loadAndPlayTrack = async () => {
                // 이미 처리 중인 작업이 있는지 확인
                if (isProcessingAction) {
                    console.log("이미 처리 중인 작업이 있어 자동 재생을 스킵합니다");
                    setAutoPlay(false);
                    return;
                }

                try {
                    setIsProcessingAction(true);

                    // 최신 MMKV 값 확인 (화면 간 이동 시 값이 변경됐을 수 있음)
                    const currentBook = defaultStorage.getNumber("bible_book_connec") ??
                        defaultStorage.getNumber("bible_book") ?? BOOK;
                    const currentJang = defaultStorage.getNumber("bible_jang_connec") ??
                        defaultStorage.getNumber("bible_jang") ?? JANG;

                    console.log(`자동 재생 시작: ${currentBook}권 ${currentJang}장`);

                    // 현재 진행 상태 저장
                    defaultStorage.set("last_playing_audio", true);
                    defaultStorage.set("last_audio_book", currentBook);
                    defaultStorage.set("last_audio_jang", currentJang);
                    defaultStorage.set("last_audio_speed", soundSpeed);
                    defaultStorage.set("auto_next_chapter_enabled", autoNextEnabled);

                    // 기존 큐 초기화
                    await TrackPlayer.reset();

                    // 트랙 추가
                    const newTrack = {
                        id: "bible",
                        url: soundUrl(currentBook, currentJang),
                        title: `${BibleStep[currentBook - 1]?.name || ''} ${currentJang}장`,
                        artist: "성경",
                        artwork: require('../../../assets/img/bibile25.png'),
                    };

                    await TrackPlayer.add([newTrack]);

                    // 트랙 정보 갱신
                    savedTrackInfoRef.current = newTrack;
                    trackPositionRef.current = 0;

                    // 재생 속도 설정
                    if (soundSpeed !== 1) {
                        await TrackPlayer.setRate(soundSpeed);
                    }

                    // 명시적으로 반복 모드 비활성화
                    await TrackPlayer.setRepeatMode(RepeatMode.Off);

                    // 재생 시작 및 상태 업데이트
                    await TrackPlayer.play();

                    setIsPlaying(true);

                    // 동기화 - 현재 재생 중인 트랙으로 Redux 및 MMKV 상태 업데이트
                    syncBibleState(currentBook, currentJang);
                } catch (error) {
                    console.error("자동 재생 실패:", error);
                } finally {
                    setAutoPlay(false);
                    // 일정 시간 후 플래그 초기화 (중복 처리 방지)
                    setTimeout(() => {
                        setIsProcessingAction(false);
                    }, 1000);
                }
            };

            loadAndPlayTrack();
        }, [BOOK, JANG, autoPlay, isPlayerReady, soundSpeed, openSound, soundUrl, syncBibleState, autoNextEnabled, isProcessingAction]);

        // 자동 다음 장 전환 설정 토글
        const toggleAutoNext = useCallback(() => {
            const newValue = !autoNextEnabled;
            setAutoNextEnabled(newValue);
            defaultStorage.set("auto_next_chapter_enabled", newValue);
            console.log(`Auto next chapter ${newValue ? 'enabled' : 'disabled'}`);
        }, [autoNextEnabled]);

        // 재생 속도 변경
        const changeBasuk = useCallback(async (baesok: number) => {
            let newSpeed = 1;
            if (baesok === 1) {
                newSpeed = 1.2;
            } else if (baesok === 1.2) {
                newSpeed = 1.5;
            } else if (baesok === 1.5) {
                newSpeed = 1;
            }

            try {
                await TrackPlayer.setRate(newSpeed);
                setSoundSpeed(newSpeed);

                // 재생 속도 저장
                defaultStorage.set("last_audio_speed", newSpeed);
            } catch (error) {
                console.error("Failed to set playback rate:", error);
            }
        }, []);

        // 속도 표시 이름 가져오기
        const getBaeSokName = useCallback((): string => {
            switch (soundSpeed) {
                case 1: return "1";
                case 1.2: return "2";
                case 1.5: return "4";
                default: return "1";
            }
        }, [soundSpeed]);

        // 이전 장으로 이동
        const onPressforward = useCallback(async (jang: number) => {
            if (isProcessingAction) {
                console.log("이미 처리 중인 작업이 있습니다");
                return;
            }

            try {
                setIsProcessingAction(true);

                // 최신 MMKV 값 확인 (화면 간 이동 시 값이 변경됐을 수 있음)
                const currentBook = defaultStorage.getNumber("bible_book_connec") ??
                    defaultStorage.getNumber("bible_book") ?? BOOK;
                const currentJang = defaultStorage.getNumber("bible_jang_connec") ??
                    defaultStorage.getNumber("bible_jang") ?? JANG;

                const curJang = jang - 1;

                let nextBook = currentBook;
                let nextJang = curJang;

                if (curJang === 0) {
                    if (currentBook > 1) {
                        nextBook = currentBook - 1;
                        nextJang = BibleStep[nextBook - 1]?.count || 1;
                    } else {
                        // 첫 번째 책의 첫 장이면 여기서 종료
                        setTimeout(() => {
                            setIsProcessingAction(false);
                        }, 500);
                        return;
                    }
                }

                console.log(`이전 장으로 이동: ${nextBook}권 ${nextJang}장`);

                // 상태 동기화
                syncBibleState(nextBook, nextJang);

                onTrigger();
                setAutoPlay(true);
                setIsPlaying(false);
            } catch (error) {
                console.error("이전 장 이동 오류:", error);
            } finally {
                setTimeout(() => {
                    setIsProcessingAction(false);
                }, 1000);
            }
        }, [BOOK, JANG, syncBibleState, onTrigger]);

        // 다음 장으로 이동
        const onPressNext = useCallback((jang: number) => {
            if (isProcessingAction) {
                console.log("이미 처리 중인 작업이 있습니다");
                return;
            }

            try {
                setIsProcessingAction(true);

                // 최신 MMKV 값 확인 (화면 간 이동 시 값이 변경됐을 수 있음)
                const currentBook = defaultStorage.getNumber("bible_book_connec") ??
                    defaultStorage.getNumber("bible_book") ?? BOOK;
                const currentJang = defaultStorage.getNumber("bible_jang_connec") ??
                    defaultStorage.getNumber("bible_jang") ?? JANG;

                const curJang = jang + 1;
                const totalJang = BibleStep[currentBook - 1]?.count || 1;

                let nextBook = currentBook;
                let nextJang = curJang;

                if (curJang > totalJang) {
                    if (currentBook === 66) {
                        // 마지막 책의 마지막 장이면 종료
                        setTimeout(() => {
                            setIsProcessingAction(false);
                        }, 500);
                        return;
                    } else {
                        nextBook = currentBook + 1;
                        nextJang = 1;
                    }
                }

                console.log(`다음 장으로 이동: ${nextBook}권 ${nextJang}장`);

                // 상태 동기화
                syncBibleState(nextBook, nextJang);

                onTrigger();
                setAutoPlay(true);
                setIsPlaying(false);
            } catch (error) {
                console.error("다음 장 이동 오류:", error);
            } finally {
                setTimeout(() => {
                    setIsProcessingAction(false);
                }, 1000);
            }
        }, [BOOK, JANG, syncBibleState, onTrigger]);

        // 슬라이더 값 변경 처리
        const onSliderValueChanged = useCallback(async (value: any) => {
            try {
                await TrackPlayer.seekTo(value);
            } catch (error) {
                console.error("Failed to seek:", error);
            }
        }, []);

        // 재생/일시정지 전환
        const onPlaySwitch = useCallback(async () => {
            if (!isPlayerReady) {
                console.log("Player is not ready yet");
                return;
            }

            if (isProcessingAction) {
                console.log("이미 처리 중인 작업이 있습니다");
                return;
            }

            try {
                setIsProcessingAction(true);
                console.log("Play button pressed, isPlaying:", isPlaying);

                // 현재 재생 상태 확인 (더 안정적인 확인)
                const playerState = await TrackPlayer.getState();
                const isCurrentlyPlaying = playerState === State.Playing;

                if (isCurrentlyPlaying) {
                    await TrackPlayer.pause();
                    console.log("Paused playback");
                } else {
                    // 최신 MMKV 값 확인
                    const currentBook = defaultStorage.getNumber("bible_book_connec") ??
                        defaultStorage.getNumber("bible_book") ?? BOOK;
                    const currentJang = defaultStorage.getNumber("bible_jang_connec") ??
                        defaultStorage.getNumber("bible_jang") ?? JANG;

                    // 재생 전 큐 확인 - 중요: 이미 큐에 트랙이 있는지 확인
                    const queue = await TrackPlayer.getQueue();
                    console.log("Current queue before play:", queue.length);

                    // 큐가 비어있거나 다른 장을 재생해야 하는 경우 (중요)
                    const needNewTrack = queue.length === 0 ||
                        (queue.length > 0 &&
                            queue[0].url !== soundUrl(currentBook, currentJang));

                    if (needNewTrack) {
                        // 명시적 리셋 (큐 비우기)
                        await TrackPlayer.reset();

                        // 새 트랙 추가
                        await TrackPlayer.add({
                            id: "bible",
                            url: soundUrl(currentBook, currentJang),
                            title: `${BibleStep[currentBook - 1]?.name || ''} ${currentJang}장`,
                            artist: "성경",
                            artwork: require('../../../assets/img/bibile25.png'),
                        });

                        // 재생 속도 설정
                        if (soundSpeed !== 1) {
                            await TrackPlayer.setRate(soundSpeed);
                        }

                        // 명시적으로 반복 모드 비활성화
                        await TrackPlayer.setRepeatMode(RepeatMode.Off);
                    }

                    // 재생 시작
                    await TrackPlayer.play();
                    console.log("Started playback");

                    // 상태 동기화 (중요: 재생 시작 후 상태 업데이트)
                    syncBibleState(currentBook, currentJang);
                    setIsPlaying(true);
                }
            } catch (error) {
                console.error("Play switch error:", error);
                Alert.alert(
                    '재생 오류',
                    '오디오를 재생하는 동안 문제가 발생했습니다. 다시 시도해주세요.'
                );
            } finally {
                setTimeout(() => {
                    setIsProcessingAction(false);
                }, 500);
            }
        }, [isPlayerReady, isPlaying, soundSpeed, syncBibleState, BOOK, JANG, soundUrl, isProcessingAction]);

        return (
            <>
                <Box
                    bg={"white"}
                    width="100%"
                    height={85}
                    alignSelf="center"
                    display={openSound ? "flex" : "none"}
                >
                    <VStack>
                        <Slider
                            w="100%"
                            value={progress?.position}
                            minValue={0}
                            maxValue={progress?.buffered || progress?.duration || 0}
                            accessibilityLabel="sound"
                            onChange={onSliderValueChanged}
                            step={1}
                        >
                            <Slider.Track>
                                <Slider.FilledTrack bg={color.bible} />
                            </Slider.Track>
                        </Slider>
                        <Box
                            flexDirection={"row"}
                            justifyContent={"space-around"}
                            w={"100%"}
                        >
                            {/* 배속 버튼 */}
                            <Button
                                variant={"bibleoutlined"}
                                padding={1.4}
                                marginTop={2}
                                width={"50"}
                                textAlign={"center"}
                                height={7}
                                onPress={() => changeBasuk(soundSpeed)}
                            >
                                <Text
                                    color={color.bible}
                                    fontSize={12}
                                    fontWeight={700}
                                >
                                    {getBaeSokName()} 배속
                                </Text>
                            </Button>

                            {/* 이전 장 버튼 */}
                            <TouchableOpacity
                                style={{ marginTop: 10 }}
                                onPress={() => onPressforward(JANG)}
                            >
                                <FontAwesomeIcons
                                    name="step-backward"
                                    size={30}
                                    color={color.bible}
                                />
                            </TouchableOpacity>

                            {/* 재생/일시정지 버튼 */}
                            <TouchableOpacity onPress={onPlaySwitch}>
                                <FontAwesomeIcons
                                    name={
                                        isPlaying ? "pause-circle" : "play-circle"
                                    }
                                    style={{ marginTop: 5 }}
                                    size={40}
                                    color={color.bible}
                                />
                            </TouchableOpacity>

                            {/* 다음 장 버튼 */}
                            <TouchableOpacity
                                style={{ marginTop: 10 }}
                                onPress={() => onPressNext(JANG)}
                            >
                                <FontAwesomeIcons
                                    name="step-forward"
                                    size={30}
                                    color={color.bible}
                                />
                            </TouchableOpacity>

                            {/* 자동 넘김 버튼 */}
                            <Button
                                variant={"bibleoutlined"}
                                marginTop={2}
                                padding={1.4}
                                width={"50"}
                                textAlign={"center"}
                                height={8}
                                onPress={toggleAutoNext}
                            >
                                <Text
                                    color={color.bible}
                                    fontSize={12}
                                    fontWeight={700}
                                >
                                    {autoNextEnabled ? "auto✓" : "auto"}
                                </Text>
                            </Button>
                        </Box>
                    </VStack>
                </Box>
            </>
        )
    }
);

export default memo(IllDocPlayFooterLayout);