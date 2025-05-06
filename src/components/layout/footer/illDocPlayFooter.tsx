import { Box, Button, Slider, Text, VStack } from "native-base"
import { useBaseStyle, useNativeNavigation } from "../../../hooks"
import FontAwesomeIcons from "react-native-vector-icons/FontAwesome"
import {forwardRef, memo, useEffect, useImperativeHandle, useRef, useState} from "react"

import { BibleStep } from "../../../utils/define"
import {AppState, BackHandler, Platform, TouchableOpacity} from "react-native"
import { defaultStorage } from "../../../utils/mmkv"
import { useIsFocused } from "@react-navigation/native"
import TrackPlayer, {
    Capability,
    Event,
    State,
    AppKilledPlaybackBehavior,
    useProgress,
    useTrackPlayerEvents,
} from "react-native-track-player"
import { useDispatch, useSelector } from "react-redux"
import { illdocSelectSlice } from "../../../provider/redux/slice"

export const bibleAudioList = [
    "Gen",
    "Exo",
    "Lev",
    "Num",
    "Deu",
    "Jos",
    "Jdg",
    "Rut",
    "1Sa",
    "2Sa",
    "1Ki",
    "2Ki",
    "1Ch",
    "2Ch",
    "Ezr",
    "Neh",
    "Est",
    "Job",
    "Psa",
    "Pro",
    "Ecc",
    "Son",
    "Isa",
    "Jer",
    "Lam",
    "Eze",
    "Dan",
    "Hos",
    "Joe",
    "Amo",
    "Oba",
    "Jon",
    "Mic",
    "Nah",
    "Hab",
    "Zep",
    "Hag",
    "Zec",
    "Mal",
    "Mat",
    "Mar",
    "Luk",
    "Joh",
    "Act",
    "Rom",
    "1Co",
    "2Co",
    "Gal",
    "Eph",
    "Phi",
    "Col",
    "1Th",
    "2Th",
    "1Ti",
    "2Ti",
    "Tit",
    "Phm",
    "Heb",
    "Jam",
    "1Pe",
    "2Pe",
    "1Jo",
    "2Jo",
    "3Jo",
    "Jud",
    "Rev",
]

interface IllDocPlayFooterHandlers {
    playCurrentPageAudio: () => Promise<void>;
}

interface Props {
    onTrigger: () => void
    openSound: boolean
}
let savedTrackInfo = null;
let trackPosition = 0;
let isRestoringTrack = false;
const ScreenLockDetector = {
    startListening: () => {
        console.log('Screen lock detection started (mock)');
    },
    stopListening: () => {
        console.log('Screen lock detection stopped (mock)');
    },
    addScreenLockListener: (callback) => {
        console.log('Screen lock listener added (mock)');
        // 실제 리스너 대신 AppState 이벤트를 사용해 화면 잠금을 추정할 수 있음
        return {
            remove: () => {
                console.log('Screen lock listener removed (mock)');
            }
        };
    }
};
// 플레이어 설정 초기화 함수 - 컴포넌트 외부에서 정의
const setupPlayer = async () => {
    try {
        // 플레이어가 이미 존재하는지 확인
        try {
            await TrackPlayer.getActiveTrackIndex();
            console.log("Player already initialized");
        } catch (error) {
            // 플레이어가 아직 초기화되지 않았을 때 초기화
            console.log("Setting up player for the first time");
            await TrackPlayer.setupPlayer({
                autoHandleInterruptions: false, // 시스템 인터럽트에 의한 자동 일시정지 방지
                waitForBuffer: true, // 버퍼링을 위한 대기 활성화
            });
        }

        // 플레이어 옵션 업데이트 - 백그라운드 재생 최적화
        await TrackPlayer.updateOptions({
            // 알림창 관련 기능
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
            // 안드로이드 특화 설정
            android: {
                // 백그라운드 재생 유지를 위한 핵심 설정
                appKilledPlaybackBehavior: AppKilledPlaybackBehavior.ContinuePlayback,
                alwaysPauseOnInterruption: false, // 전화나 다른 앱의 오디오에 의해 일시정지되지 않도록 설정
                stoppingAppPausesPlayback: false, // 앱이 종료되어도 재생 유지
            },
            // 알림 설정
            notification: {
                channel: {
                    id: 'bible-audio',
                    name: '성경 오디오',
                    importance: 'high', // 높은 중요도로 설정하여 시스템이 쉽게 종료하지 않도록 함
                },
                // 알림창 지속 표시
                stopWithApp: false, // 앱이 종료되어도 알림 유지
            }
        });

        console.log("TrackPlayer initialized successfully with background playback optimizations");
        return true;
    } catch (error) {
        console.error("Failed to setup player:", error);
        return false;
    }
};

const IllDocPlayFooterLayout = forwardRef<IllDocPlayFooterHandlers, Props>(
    ({ onTrigger, openSound }, ref) => {
        const { color } = useBaseStyle();
        const dispatch = useDispatch();
        const BOOK = defaultStorage.getNumber("bible_book_connec") ?? 1;
        const JANG = defaultStorage.getNumber("bible_jang_connec") ?? 1;

        const [isPlaying, setIsPlaying] = useState(false);
        const [isPlayerReady, setIsPlayerReady] = useState(false);
        const [soundSpeed, setSoundSpeed] = useState(1);
        const { navigation } = useNativeNavigation();
        const [autoPlay, setAutoPlay] = useState<boolean>(false);
        const isFocused = useIsFocused();
        const progress = useProgress();
        const appState = useRef(AppState.currentState);
        const [autoNextEnabled, setAutoNextEnabled] = useState(true);

        // 외부에서 접근 가능한 함수들 정의
        useImperativeHandle(ref, () => ({
            // 현재 페이지의 오디오 재생 함수
            playCurrentPageAudio: async () => {
                if (!isPlayerReady || !openSound) {
                    console.log("오디오 플레이어가 준비되지 않았거나 소리가 꺼져 있습니다");
                    return;
                }

                try {
                    console.log(`현재 페이지 오디오 재생: ${BOOK}권 ${JANG}장`);

                    // 현재 진행 상태 저장
                    defaultStorage.set("last_playing_audio", true);
                    defaultStorage.set("last_audio_book", BOOK);
                    defaultStorage.set("last_audio_jang", JANG);
                    defaultStorage.set("last_audio_speed", soundSpeed);
                    defaultStorage.set("auto_next_chapter_enabled", autoNextEnabled);

                    isRestoringTrack = true;

                    // 큐 초기화
                    await TrackPlayer.reset();

                    // 새 트랙 추가
                    const newTrack = {
                        id: "bible",
                        url: soundUrl(BOOK, JANG),
                        title: `${BibleStep[BOOK - 1]?.name || ''} ${JANG}장`,
                        artist: "성경",
                        artwork: require('../../../assets/img/bibile25.png'),
                    };

                    await TrackPlayer.add([newTrack]);

                    // 트랙 정보 갱신
                    savedTrackInfo = newTrack;
                    trackPosition = 0;

                    // 재생 속도 설정
                    if (soundSpeed !== 1) {
                        await TrackPlayer.setRate(soundSpeed);
                    }

                    // 재생 시작
                    await TrackPlayer.play();

                    setIsPlaying(true);
                    isRestoringTrack = false;

                    return true;
                } catch (error) {
                    console.error("재생 실패:", error);
                    isRestoringTrack = false;
                    return false;
                }
            }
        }));

    const soundUrl = (book: number, jang: number) => {
        // env 변수가 정의되지 않은 경우를 대비한 예비 URL
        const baseUrl = process.env.AUDIO_BASE_URL || 'https://your-audio-url.com/';
        const url = `${baseUrl}${
            bibleAudioList[book - 1]
        }${String(jang).padStart(3, "0")}.mp3`;
        console.log("Audio URL:", url);
        return url;
    }

    // 자동 다음 장 이동 처리 함수 - 수정됨
    const handleAutoNextChapter = () => {
        console.log("Auto next chapter triggered");

        // 이미 처리 중인 상황 방지
        if (isRestoringTrack) {
            console.log("Already restoring track, ignoring auto next chapter");
            return;
        }

        isRestoringTrack = true;

        try {
            // 현재 장 값을 직접 사용하여 다음 장으로 이동
            const curJang = JANG;
            const totalJang = BibleStep[BOOK - 1].count;

            if (curJang >= totalJang) {
                if (BOOK === 66) {
                    isRestoringTrack = false;
                    return; // 마지막 책의 마지막 장이면 더 이상 진행하지 않음
                } else {
                    defaultStorage.set("bible_book_connec", BOOK + 1);
                    defaultStorage.set("bible_jang_connec", 1);
                    dispatch(
                        illdocSelectSlice.actions.changePage({
                            book: BOOK + 1,
                            jang: 1,
                        })
                    );
                }
            } else {
                defaultStorage.set("bible_jang_connec", curJang + 1);
                dispatch(
                    illdocSelectSlice.actions.changePage({
                        book: BOOK,
                        jang: curJang + 1,
                    })
                );
            }

            // 오디오 트랙 갱신을 위한 트리거
            onTrigger();

            // 이 부분에서 isRestoringTrack = false로 설정하지 않고
            // 새 트랙이 로드된 후 재생이 시작될 때 설정되도록 함

            // setAutoPlay를 setTimeout으로 감싸서 이벤트 루프의 다음 틱에서 실행
            setTimeout(() => {
                setAutoPlay(true);
                setIsPlaying(false);
            }, 500);
        } catch (error) {
            console.error("Error in handleAutoNextChapter:", error);
            isRestoringTrack = false;
        }
    };

    // 플레이어 이벤트 리스너 설정 - 수정됨
    useTrackPlayerEvents([
        Event.PlaybackState,
        Event.PlaybackError,
        Event.PlaybackTrackChanged,
        Event.PlaybackQueueEnded // 재생 큐 종료 이벤트 추가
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
                        savedTrackInfo = queue[0];
                        trackPosition = await TrackPlayer.getPosition();
                        console.log('Saved current track info at position:', trackPosition);
                    }
                } catch (error) {
                    console.error('Error saving track info:', error);
                }
            } else if (state === State.Paused || state === State.Stopped) {
                setIsPlaying(false);

                // 재생이 중지되면 위치 저장
                if (state === State.Stopped && !isRestoringTrack && savedTrackInfo) {
                    console.log('Detected stopped state - preparing for resume without reset');
                }
            }
        } else if (event.type === Event.PlaybackError) {
            // 재생 오류 이벤트 처리
            console.error("Playback error:", event.message);
            setIsPlaying(false);
        } else if (event.type === Event.PlaybackTrackChanged) {
            console.log("Track changed:", event);

            // 트랙이 변경되었으나 이미 복구 중이 아니면 리셋이 발생한 것일 수 있음
            if (!isRestoringTrack && event.nextTrack === 0) {
                console.log("Track reset detected - position saved:", trackPosition);
            }
        } else if (event.type === Event.PlaybackQueueEnded) {
            // 재생이 완료되었을 때 다음 장으로 자동 이동
            console.log("Playback queue ended, moving to next chapter if enabled");
            if (autoNextEnabled && wasPlaying && !isRestoringTrack) {
                // 중복 호출 방지를 위해 isRestoringTrack 플래그 사용
                // 한 번만 실행되도록 보장
                isRestoringTrack = true;

                // 더 긴 딜레이 설정으로 이벤트 중복 실행 방지
                setTimeout(() => {
                    handleAutoNextChapter();
                }, 1000);
            }
        }
    });

    // 컴포넌트 마운트 시 TrackPlayer 설정
    useEffect(() => {
        let isMounted = true;

        const initializePlayer = async () => {
            try {
                // 플레이어 초기 설정
                const isSetup = await setupPlayer();
                if (isMounted && isSetup) {
                    // 백그라운드 재생을 위한 추가 설정
                    await TrackPlayer.updateOptions({
                        android: {
                            // 앱이 강제 종료되어도 재생이 계속 되도록 설정
                            appKilledPlaybackBehavior: AppKilledPlaybackBehavior.ContinuePlayback,
                            // 시스템 시작 시 자동 재개
                            stoppingAppPausesPlayback: false
                        },
                        // 알림 설정
                        notification: {
                            channel: {
                                id: 'bible-audio',
                                name: '성경 오디오',
                            },
                            color: color.bible,
                            // 잠금 화면에서도 알림 표시
                            showWhenLocked: true,
                        },
                        // 더 많은 제어 기능 제공
                        capabilities: [
                            Capability.Play,
                            Capability.Pause,
                            Capability.SeekTo,
                            Capability.Skip,
                            Capability.Stop,
                        ],
                    });

                    setIsPlayerReady(true);
                    console.log("Player is ready with background playback enabled");

                    // 화면 잠금 감지 시작
                    if (Platform.OS === 'android') {
                        ScreenLockDetector.startListening();
                    }

                    // 자동 다음 장 설정 불러오기 (만약 저장된 값이 있다면)
                    const savedAutoNext = defaultStorage.getBoolean("auto_next_chapter_enabled");
                    if (savedAutoNext !== undefined) {
                        setAutoNextEnabled(savedAutoNext);
                    }
                }
            } catch (error) {
                console.error("Error initializing player:", error);
            }
        };

        initializePlayer();

        // 화면 잠금 이벤트 리스너 설정
        const screenLockUnsubscribe = ScreenLockDetector.addScreenLockListener(async (event) => {
            console.log('Screen lock state changed:', event);

            // 화면이 잠겼을 때
            if (event.screenLocked) {
                try {
                    const state = await TrackPlayer.getState();
                    if (state === State.Playing) {
                        // 현재 재생 중임을 저장
                        console.log('Screen locked while playing - ensuring continued playback');
                        // 화면 잠금시 재생 유지
                        await TrackPlayer.play();

                        // 재생 정보 저장
                        const queue = await TrackPlayer.getQueue();
                        if (queue.length > 0) {
                            savedTrackInfo = queue[0];
                            trackPosition = await TrackPlayer.getPosition();
                            console.log('Saved track before screen lock:', savedTrackInfo?.title, 'at', trackPosition);
                        }
                    }
                } catch (error) {
                    console.error('Error handling screen lock:', error);
                }
            }
            // 화면 잠금이 해제되었을 때
            else if (event.userPresent) {
                try {
                    // 화면 잠금 전에 재생 중이었으면 재생 상태 확인
                    if (isPlaying && !isRestoringTrack) {
                        console.log('Screen unlocked - checking playback');
                        isRestoringTrack = true;

                        const state = await TrackPlayer.getState();
                        if (state !== State.Playing) {
                            console.log('Track not playing after unlock, resuming without reset');

                            // 큐 확인 후 필요시 복원
                            const queue = await TrackPlayer.getQueue();
                            if (queue.length === 0 && savedTrackInfo) {
                                console.log('Queue empty after unlock, restoring track');
                                await TrackPlayer.add([savedTrackInfo]);

                                if (trackPosition > 0) {
                                    await TrackPlayer.seekTo(trackPosition);
                                }
                            }

                            await TrackPlayer.play();
                        }

                        isRestoringTrack = false;
                    }
                } catch (error) {
                    console.error('Error handling screen unlock:', error);
                    isRestoringTrack = false;
                }
            }
        });

        // Android 백버튼 처리 수정 - 백그라운드 재생 유지
        if (Platform.OS === 'android') {
            const backHandler = BackHandler.addEventListener('hardwareBackPress', async () => {
                // 오디오가 재생 중일 때
                if (isPlaying) {
                    console.log("Back button pressed - stopping audio playback");

                    try {
                        // 재생 중지
                        await TrackPlayer.stop();
                        // 트랙 큐 초기화
                        await TrackPlayer.reset();

                        // 재생 상태 업데이트
                        setIsPlaying(false);

                        // 저장된 재생 정보 초기화
                        defaultStorage.set("last_playing_audio", false);

                        // 사용자에게 재생이 종료되었음을 알리는 피드백을 추가할 수 있음

                        if (navigation?.canGoBack?.()) {
                            navigation.goBack();
                            return true;
                        }
                    } catch (error) {
                        console.error("Error stopping playback on back button:", error);
                    }
                }

                // 기본 뒤로가기 동작 수행
                return false;
            });

            return () => {
                backHandler.remove();
            };
        }

        // 언마운트 시 정리 - 재생은 유지
        return () => {
            isMounted = false;
            //screenLockUnsubscribe();

            // 화면 잠금 감지 중지
            if (Platform.OS === 'android') {
                ScreenLockDetector.stopListening();
            }
            // 컴포넌트가 언마운트 되어도 오디오 재생은 중단하지 않음
        };
    }, [navigation, color.bible, isPlaying]);

    // 앱 상태 변경 감지
    useEffect(() => {
        const subscription = AppState.addEventListener("change", async (nextAppState) => {
            console.log("App state changed from", appState.current, "to", nextAppState);

            // 앱이 백그라운드로 이동할 때
            if (appState.current === 'active' && (nextAppState === 'background' || nextAppState === 'inactive')) {
                try {
                    // 재생 중인 경우 정보 저장
                    const state = await TrackPlayer.getState();
                    if (state === State.Playing) {
                        const queue = await TrackPlayer.getQueue();
                        if (queue.length > 0) {
                            savedTrackInfo = queue[0];
                            trackPosition = await TrackPlayer.getPosition();
                            console.log('Saved track before going to background:', savedTrackInfo?.title, 'at', trackPosition);

                            // MMKV에도 저장해 완전 종료 시 복구 가능하게 함
                            defaultStorage.set("last_playing_audio", true);
                            defaultStorage.set("last_audio_position", trackPosition);
                            defaultStorage.set("last_audio_book", BOOK);
                            defaultStorage.set("last_audio_jang", JANG);
                            defaultStorage.set("last_audio_speed", soundSpeed);
                            // 자동 다음 장 설정 저장
                            defaultStorage.set("auto_next_chapter_enabled", autoNextEnabled);
                        }
                    }
                } catch (error) {
                    console.error('Error saving state before background:', error);
                }
            }

            // 앱이 다시 포그라운드로 돌아올 때 (잠금 해제 후 앱으로 돌아올 때 포함)
            if (
                (appState.current.match(/inactive|background/) && nextAppState === 'active') ||
                (appState.current === 'unknown' && nextAppState === 'active')
            ) {
                console.log("App came to foreground - checking playback status");

                try {
                    // 이전에 재생 중이었다면
                    if (isPlaying && !isRestoringTrack) {
                        isRestoringTrack = true;
                        console.log("Was playing before, checking current state");

                        // 현재 상태 확인
                        const playerState = await TrackPlayer.getState();

                        // 재생이 멈춰있으면 재생 재개
                        if (playerState !== State.Playing) {
                            console.log("Track not playing after returning to app, attempting resume without reset");

                            // 리셋 없이 재생 시도
                            try {
                                // 먼저 그냥 재생 시도
                                await TrackPlayer.play().catch(async () => {
                                    console.log("Direct play failed, checking queue");

                                    // 재생 실패시 큐 확인
                                    const queue = await TrackPlayer.getQueue();

                                    if (queue.length === 0) {
                                        // 큐가 비어있고 저장된 트랙 정보가 있으면 복원
                                        if (savedTrackInfo) {
                                            console.log("Queue empty, restoring saved track");
                                            await TrackPlayer.add([savedTrackInfo]);

                                            if (trackPosition > 0) {
                                                await TrackPlayer.seekTo(trackPosition);
                                            }
                                        } else {
                                            // 저장된 정보가 없으면 현재 BOOK/JANG으로 새 트랙 추가
                                            console.log("No saved track, adding current book/chapter");
                                            await TrackPlayer.add([{
                                                id: "bible",
                                                url: soundUrl(BOOK, JANG),
                                                title: `${BibleStep[BOOK - 1]?.name || ''} ${JANG}장`,
                                                artist: "성경",
                                                artwork: require('../../../assets/img/bibile25.png'),
                                            }]);
                                        }

                                        // 재생 속도 설정
                                        if (soundSpeed !== 1) {
                                            await TrackPlayer.setRate(soundSpeed);
                                        }

                                        // 재생 시작
                                        await TrackPlayer.play();
                                    } else {
                                        // 큐에 트랙이 있으면 그냥 재생
                                        console.log("Queue has tracks, just playing");
                                        await TrackPlayer.play();
                                    }
                                });
                            } catch (error) {
                                console.error("Failed to resume playback:", error);
                            }
                        } else {
                            console.log("Track already playing after returning to app");
                        }

                        isRestoringTrack = false;
                    }
                } catch (error) {
                    console.error("Error resuming playback on app return:", error);
                    isRestoringTrack = false;
                }
            }

            appState.current = nextAppState;
        });

        return () => {
            subscription.remove();
        };
    }, [BOOK, JANG, isPlaying, soundSpeed, autoNextEnabled]);

    // 자동 재생 처리
    useEffect(() => {
        if (!isPlayerReady || !autoPlay || !openSound) return;

        const loadAndPlayTrack = async () => {
            try {
                console.log(`새 트랙 시작: ${BOOK}권 ${JANG}장, 속도: ${soundSpeed}x`);

                // 트랙 리셋 플래그 설정
                isRestoringTrack = true;

                // 현재 진행 상태 저장
                defaultStorage.set("last_playing_audio", true);
                defaultStorage.set("last_audio_book", BOOK);
                defaultStorage.set("last_audio_jang", JANG);
                defaultStorage.set("last_audio_speed", soundSpeed);
                defaultStorage.set("auto_next_chapter_enabled", autoNextEnabled);

                // 기존 큐 초기화
                await TrackPlayer.reset();

                // 트랙 추가
                const newTrack = {
                    id: "bible",
                    url: soundUrl(BOOK, JANG),
                    title: `${BibleStep[BOOK - 1]?.name || ''} ${JANG}장`,
                    artist: "성경",
                    artwork: require('../../../assets/img/bibile25.png'),
                };

                await TrackPlayer.add([newTrack]);

                // 현재 트랙 정보 갱신
                savedTrackInfo = newTrack;
                trackPosition = 0;

                // 재생 속도 설정
                if (soundSpeed !== 1) {
                    await TrackPlayer.setRate(soundSpeed);
                }

                // 재생 시작 및 상태 업데이트
                await TrackPlayer.play();

                setIsPlaying(true);
                setAutoPlay(false);
                isRestoringTrack = false;
            } catch (error) {
                console.error("자동 재생 실패:", error);
                setAutoPlay(false);
                isRestoringTrack = false;
            }
        };

        loadAndPlayTrack();
    }, [BOOK, JANG, autoPlay, isPlayerReady, soundSpeed, openSound]);

    // 자동 다음 장 전환 설정 토글
    const toggleAutoNext = () => {
        const newValue = !autoNextEnabled;
        setAutoNextEnabled(newValue);
        defaultStorage.set("auto_next_chapter_enabled", newValue);
        console.log(`Auto next chapter ${newValue ? 'enabled' : 'disabled'}`);
    };

    // 재생 속도 변경
    const changeBasuk = async (baesok: number) => {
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
    }

    const getBaeSokName = (): string => {
        let name = "1";
        if (soundSpeed === 1) {
            name = "1";
        } else if (soundSpeed === 1.2) {
            name = "2";
        } else if (soundSpeed === 1.5) {
            name = "4";
        } else {
            name = "1";
        }
        return name;
    }

    // 이전 장으로 이동
    const onPressforward = async (jang: number) => {
        const curJang = jang - 1;

        if (curJang === 0) {
            if (BOOK > 1) {
                defaultStorage.set("bible_book_connec", BOOK - 1);
                defaultStorage.set(
                    "bible_jang_connec",
                    BibleStep[BOOK - 2].count
                );
                dispatch(
                    illdocSelectSlice.actions.changePage({
                        book: BOOK - 1,
                        jang: BibleStep[BOOK - 2].count,
                    })
                );
            }
        } else {
            defaultStorage.set("bible_jang_connec", curJang);
            dispatch(
                illdocSelectSlice.actions.changePage({
                    book: BOOK,
                    jang: curJang,
                })
            );
        }
        onTrigger();
        setAutoPlay(true);
        setIsPlaying(false);
    }

    // 다음 장으로 이동
    const onPressNext = (jang: number) => {
        const curJang = jang + 1;
        const totalJang = BibleStep[BOOK - 1].count;
        if (curJang > totalJang) {
            if (BOOK === 66) {
                return;
            } else {
                defaultStorage.set("bible_book_connec", BOOK + 1);
                defaultStorage.set("bible_jang_connec", 1);
                dispatch(
                    illdocSelectSlice.actions.changePage({
                        book: BOOK + 1,
                        jang: 1,
                    })
                );
            }
        } else {
            defaultStorage.set("bible_jang_connec", curJang);
            dispatch(
                illdocSelectSlice.actions.changePage({
                    book: BOOK,
                    jang: jang + 1,
                })
            );
        }
        onTrigger();
        setAutoPlay(true);
        setIsPlaying(false);
    }

    // 슬라이더 값 변경 처리
    const onSliderValueChanged = async (value: any) => {
        try {
            await TrackPlayer.seekTo(value);
        } catch (error) {
            console.error("Failed to seek:", error);
        }
    }

    // 재생/일시정지 전환
    const onPlaySwitch = async () => {
        if (!isPlayerReady) {
            console.log("Player is not ready yet");
            return;
        }

        try {
            console.log("Play button pressed, isPlaying:", isPlaying);

            if (isPlaying) {
                await TrackPlayer.pause();
                console.log("Paused playback");
            } else {
                // 재생 전 큐 확인
                const queue = await TrackPlayer.getQueue();
                console.log("Current queue before play:", queue.length);

                if (queue.length === 0) {
                    await TrackPlayer.add([{
                        id: "bible",
                        url: soundUrl(BOOK, JANG),
                        title: `${BibleStep[BOOK - 1]?.name || ''} ${JANG}장`,
                        artist: "성경",
                        artwork: require('../../../assets/img/bibile25.png'),
                    }]);

                    if (soundSpeed !== 1) {
                        await TrackPlayer.setRate(soundSpeed);
                    }
                }

                await TrackPlayer.play();
                console.log("Started playback");
            }
        } catch (error) {
            console.error("Play switch error:", error);
        }
    }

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
                        maxValue={progress?.buffered || 0}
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

                        {/* 자동 넘김 버튼 - 찬송가 버튼 위치에 추가 */}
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
});

export default memo(IllDocPlayFooterLayout);