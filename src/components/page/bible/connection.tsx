import Clipboard from "@react-native-clipboard/clipboard";
import { useIsFocused } from "@react-navigation/native";
import { useCallback, useLayoutEffect, useRef, useState, useEffect } from "react";
import { Platform, Share, View } from "react-native";
import { FloatingAction } from "react-native-floating-action";
import { Toast } from "react-native-toast-message/lib/src/Toast";
import { useDispatch, useSelector } from "react-redux";
import useSWR from "swr";
import TrackPlayer, { Event, useTrackPlayerEvents } from 'react-native-track-player';
import { bFloating, gFloating } from "../../../constant/global";
import { useNativeNavigation } from "../../../hooks";
import useWebview from "../../../hooks/webview/useWebview";
import {
    bibleSelectSlice,
    bibleTextSlice,
    illdocSelectSlice,
} from "../../../provider/redux/slice";
import { BibleNewDB, bibleSetting, color, fetchSql, defineSQL } from "../../../utils";
import { BibleStep } from "../../../utils/define";
import { defaultStorage } from "../../../utils/mmkv";
import { useBibleReading } from "../../../utils/useBibleReading";
import FooterLayout from "../../layout/footer/footer";
import IllDocPlayFooterLayout from "../../layout/footer/illDocPlayFooter";
import IllDocBibleHeaderLayout from "../../layout/header/illDocBibleHeader";
import BookLightModal from "../../modal/bookLightModal";
import BookMarkModal from "../../modal/bookMarkModal";
import { MalsumNoteModal } from "../../modal/note";
import BibleList from "../../section/bibleList";
import BibleConectionSubPage from "./_side/bible_conec";
import OtherPage from "./_side/other";
import React from "react";

export default function BibleConectionScreen() {
    const dispatch = useDispatch();
    const isFocused = useIsFocused();
    const [sound, setSound] = useState(false);
    const [isPlaying, setIsPlaying] = useState(false);
    const [autoPlay, setAutoPlay] = useState<boolean>(false);
    const [isAutoProgressEnabled, setIsAutoProgressEnabled] = useState(false); // 자동 진행 모드
    const { navigation } = useNativeNavigation();
    const book = defaultStorage.getNumber("bible_book_connec") ?? 1;
    const jang = defaultStorage.getNumber("bible_jang_connec") ?? 1;
    const audioPlayerRef = useRef(null);
    const { loadPlan, markChapterAsRead, isChapterReadSync } = useBibleReading();

    // 컴포넌트 마운트 시 자동 진행 설정 로드
    useEffect(() => {
        const savedSetting = getAutoProgressSetting();
        setIsAutoProgressEnabled(savedSetting);
    }, []);

    // 자동 진행 설정 변경 시 저장
    useEffect(() => {
        saveAutoProgressSetting(isAutoProgressEnabled);
    }, [isAutoProgressEnabled]);

    // 오디오 재생 완료 이벤트 리스너
    useTrackPlayerEvents([Event.PlaybackQueueEnded, Event.PlaybackTrackChanged], async (event) => {
        if (event.type === Event.PlaybackQueueEnded && isAutoProgressEnabled && sound) {
            console.log('오디오 재생 완료 - 자동 진행 시작');
            await handleAutoProgress();
        }
    });

    // 자동 진행 로직
    const handleAutoProgress = useCallback(async () => {
        try {
            console.log(`자동 진행 시작: ${BOOK}:${JANG}`);

            // 1. 현재 장을 읽었음으로 자동 체크
            await markCurrentChapterAsRead();

            // 2. 사용자가 상태 변화를 인지할 수 있도록 잠시 대기
            await new Promise(resolve => setTimeout(resolve, 1500));

            // 3. 토스트 메시지 표시
            Toast.show({
                type: "success",
                text1: "읽기 완료",
                text2: "다음 장으로 이동합니다.",
                visibilityTime: 2000,
            });

            // 4. 잠시 더 대기 후 다음 장으로 자동 이동
            await new Promise(resolve => setTimeout(resolve, 1000));
            onPressNext(JANG);

        } catch (error) {
            console.error('자동 진행 중 오류:', error);
            Toast.show({
                type: "error",
                text1: "자동 진행 오류",
                text2: "수동으로 다음 장으로 이동해주세요.",
            });
        }
    }, [JANG, BOOK]);

    // 현재 장을 읽었음으로 표시하는 함수
    const markCurrentChapterAsRead = useCallback(async () => {
        try {
            const settingSelectSql = `${defineSQL(['read'], 'SELECT', 'reading_table', {
                WHERE: { BOOK: '?', JANG: '?' }
            })}`;

            const settingInserttSql = `${defineSQL(
                ['book', 'jang', 'read', 'time'],
                'INSERT',
                'reading_table',
                {}
            )}`;

            const settingUpdatetSql = `${defineSQL(
                ['read', 'time'],
                'UPDATE',
                'reading_table',
                {
                    WHERE: { BOOK, JANG }
                }
            )}`;

            const result = await fetchSql(bibleSetting, settingSelectSql, [BOOK, JANG], 0);

            // reading_table 업데이트
            if (result) {
                await fetchSql(bibleSetting, settingUpdatetSql, [
                    'true',
                    String(new Date())
                ]);
            } else {
                await fetchSql(bibleSetting, settingInserttSql, [
                    BOOK,
                    JANG,
                    'true',
                    String(new Date())
                ]);
            }

            // 일독 계획 데이터도 업데이트
            await markChapterAsRead(BOOK, JANG);

            // 읽기 상태 변경 콜백 호출
            if (handleReadStatusChange) {
                handleReadStatusChange(BOOK, JANG, true);
            }

            console.log(`자동으로 ${BOOK}:${JANG} 장을 읽었음으로 표시`);

        } catch (error) {
            console.error('자동 읽기 체크 오류:', error);
            throw error;
        }
    }, [BOOK, JANG]);

    // 자동 진행 모드 토글 함수
    const toggleAutoProgress = useCallback(() => {
        const newState = !isAutoProgressEnabled;
        setIsAutoProgressEnabled(newState);
        Toast.show({
            type: "info",
            text1: newState ? "자동 진행 모드 활성화" : "자동 진행 모드 해제",
            text2: newState ? "오디오 재생 완료 시 자동으로 다음 장으로 이동합니다." : "수동으로 페이지를 넘겨주세요.",
        });
    }, [isAutoProgressEnabled]);

    const onPressforward = useCallback(
        async (jang: number) => {
            const curJang = jang - 1;

            // 이전 장 이동 로직
            if (curJang === 0) {
                if (BOOK > 1) {
                    defaultStorage.set("bible_book_connec", BOOK - 1);
                    defaultStorage.set("bible_jang_connec", BibleStep[BOOK - 2].count);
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

            // 오디오 관련 처리
            if (sound) {
                handleUpdateData();
                setAutoPlay(true);
                setIsPlaying(false);
            }

            dispatch(bibleTextSlice.actions.reset());
        },
        [sound, BOOK, JANG]
    );

    const onPressNext = useCallback(
        (jang: number) => {
            const curJang = jang + 1;
            const totalJang = BibleStep[BOOK - 1].count;

            // 페이지 이동 로직
            if (curJang > totalJang) {
                if (BOOK === 66) {
                    // 성경 전체 완독 시 축하 메시지
                    Toast.show({
                        type: "success",
                        text1: "🎉 성경 전체 완독을 축하합니다!",
                        text2: "설정 화면으로 이동합니다.",
                        visibilityTime: 3000,
                    });
                    navigation.navigate("IllDocSettingScreen", {});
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
                        jang: curJang,
                    })
                );
            }

            // 데이터 업데이트 및 상태 초기화
            handleUpdateData();
            dispatch(bibleTextSlice.actions.reset());

            // 오디오 플레이어 처리
            if (sound && audioPlayerRef.current) {
                setTimeout(() => {
                    audioPlayerRef.current.playCurrentPageAudio();
                }, 500);
            }
        },
        [sound, BOOK, JANG, handleUpdateData, navigation]
    );

    dispatch(illdocSelectSlice.actions.changePage({ book, jang }));
    const BOOK = useSelector(
        (state: any) => state.illDoc.book,
        (left, right) => left.book !== right.book
    );
    const JANG = useSelector(
        (state: any) => state.illDoc.jang,
        (left, right) => left.jang !== right.jang
    );

    const selectSql = `SELECT type, color, jul FROM 'bible_setting'
                       WHERE book = ${BOOK} and jang = ${JANG}`;

    const bibleName = `${BibleStep?.[BOOK - 1]?.name} ${JANG}장` ?? "";

    const fetcher = async (url: string) => {
        const data = await fetchSql(bibleSetting, url, []);
        return data;
    };

    const { data: markData, mutate } = useSWR(selectSql, fetcher);

    const handleUpdateData = useCallback(async () => {
        const data = await fetchSql(bibleSetting, selectSql, []);
        return mutate(selectSql, data);
    }, [BOOK, JANG]);

    // 읽기 상태 변경 핸들러
    const handleReadStatusChange = useCallback((book: number, chapter: number, isRead: boolean) => {
        // 마크 데이터 새로고침
        handleUpdateData();

        // 일독 계획 데이터 새로고침
        loadPlan();

        // console.log(`Chapter ${book}:${chapter} read status changed to ${isRead}`);
    }, [handleUpdateData, loadPlan]);

    const [menuIndex, setMenuIndex] = useState<number>(0);
    const onMenuPress = useCallback(
        (index: number) => {
            setMenuIndex(index);
        },
        [menuIndex]
    );

    const MenusRenderIndex = useCallback(() => {
        switch (menuIndex) {
            case 1:
                return `${process.env.WEB_WIEW_BASE_URL}/bible/study?book=${BOOK}&jang=${JANG}`;
            case 2:
                return `${process.env.WEB_WIEW_BASE_URL}/bible/note?book=${BOOK}&jang=${JANG}`;
            case 3:
                return `${process.env.WEB_WIEW_BASE_URL}/bible/mook?book=${BOOK}&jang=${JANG}`;
            case 4:
                return `${process.env.WEB_WIEW_BASE_URL}/bible/qa?book=${BOOK}&jang=${JANG}`;
            case 5:
                return `${process.env.WEB_WIEW_BASE_URL}/bible/photo?book=${BOOK}&jang=${JANG}`;
            default:
                return "";
        }
    }, [menuIndex, BOOK, JANG]);

    useLayoutEffect(() => {
        if (isFocused) {
            handleUpdateData();
        }
    }, [isFocused]);

    const { WebView, isNetWork } = useWebview({
        uri: "https://bible25frontend.givemeprice.co.kr/bible",
    });

    return (
        <>
            <IllDocBibleHeaderLayout
                {...{
                    open: sound,
                    setOpen: setSound,
                    name: bibleName,
                    darkmode: false,
                    isAutoProgressEnabled, // 자동 진행 상태 전달
                    onToggleAutoProgress: toggleAutoProgress, // 토글 함수 전달
                }}
            />
            <BibleList vector={false} menuIndex={menuIndex} onPress={onMenuPress} />

            {menuIndex === 0 ? (
                <>
                    <BibleConectionSubPage
                        {...{
                            BOOK,
                            JANG,
                            markData,
                            onPressforward,
                            onPressNext,
                            isPlaying,
                            setIsPlaying,
                            autoPlay,
                            setAutoPlay,
                            onReadStatusChange: handleReadStatusChange,
                            isAutoProgressEnabled, // 자동 진행 상태 전달
                            sound, // 오디오 플레이어 상태 전달
                        }}
                    />
                    {!sound && <FooterLayout />}
                    <IllDocPlayFooterLayout
                        ref={audioPlayerRef}
                        onTrigger={handleUpdateData}
                        openSound={sound}
                        isAutoProgressEnabled={isAutoProgressEnabled}
                    />
                </>
            ) : (
                <>
                    <OtherPage uri={MenusRenderIndex()} />
                    <FooterLayout />
                </>
            )}
            <FloatingActionContainer
                BOOK={BOOK}
                JANG={JANG}
                handleUpdateData={handleUpdateData}
            />
            <View style={{ width: 0, display: "none" }}>{WebView}</View>
        </>
    );
}

// 설정 저장/로드 유틸 함수들
const saveAutoProgressSetting = (enabled: boolean) => {
    defaultStorage.set('auto_progress_enabled', enabled);
};

const getAutoProgressSetting = (): boolean => {
    return defaultStorage.getBoolean('auto_progress_enabled') ?? false;
};

// FloatingActionContainer와 나머지 함수들은 기존과 동일
const FloatingActionContainer = ({ BOOK, JANG, handleUpdateData }: any) => {
    const fontStyle = JSON.parse(defaultStorage.getString("fontStyle") ?? "");
    const dispatch = useDispatch();
    const [open, setOpen] = useState(0);
    const isFloating = useSelector(
        (state: any) => state.bibleMenu.firstRead,
        (left, right) => left.firstRead !== right.firstRead
    );
    const totaljul = useSelector(
        (state: any) => state.bibleMenu.jul,
        (left, right) => left.jul !== right.jul
    );

    return (
        <>
            <MalsumNoteModal
                open={open}
                close={() => setOpen(0)}
                BOOK={BOOK}
                JANG={JANG}
            />
            <BookMarkModal
                BOOK={BOOK}
                JANG={JANG}
                markData={totaljul}
                isOpen={open}
                onClose={() => setOpen(0)}
                onTrigger={() => handleUpdateData()}
            />
            <BookLightModal
                BOOK={BOOK}
                JANG={JANG}
                markData={totaljul}
                isOpen={open}
                onClose={() => setOpen(0)}
                onTrigger={() => handleUpdateData()}
            />
            {isFloating && (
                <FloatingAction
                    position="right"
                    distanceToEdge={{ vertical: 140, horizontal: 10 }}
                    showBackground={false}
                    color={
                        fontStyle.julColor === color.bible
                            ? "rgba(42,193,188,0.8)"
                            : "rgba(100,100,100,0.6)"
                    }
                    buttonSize={45}
                    actions={fontStyle.julColor === color.bible ? gFloating : bFloating}
                    onPressItem={(text) => {
                        usebibleFloating(
                            text as string,
                            BOOK,
                            JANG,
                            totaljul,
                            dispatch,
                            setOpen
                        );
                    }}
                />
            )}
        </>
    );
};

const usebibleFloating = (
    text: string,
    book: any,
    jang: any,
    totaljul: any,
    dispatch: any,
    setOpen: any
) => {
    switch (text) {
        case "복사":
            onCopy(getBibleSettingData(book, jang, totaljul));
            return dispatch(bibleSelectSlice.actions.reset());
        case "공유":
            onShare(getBibleSettingData(book, jang, totaljul));
            return dispatch(bibleSelectSlice.actions.reset());
        case "북마크":
            return setOpen(1);
        case "형광펜":
            return setOpen(2);
        case "말씀노트":
            return setOpen(3);
        default:
            break;
    }
};

const getBibleSettingData = async (
    book: number,
    jang: number,
    totaljul: number[]
) => {
    let sqlQuery;

    const mmkv = defaultStorage.getString("bibleNames");

    if (mmkv) {
        sqlQuery = `SELECT jul, content FROM bible_${book} WHERE  type in(${JSON.parse(
            mmkv
        )
            .map((val: string) => (val = "'" + val + "'"))
            .join(",")}) and jang = ${jang} and jul in (${totaljul.join(
            ","
        )}) order by jul;`;
    } else {
        sqlQuery = `SELECT jul, content FROM bible_${book} WHERE  type = "nkrv" and jang = ${jang} and jul in (${totaljul.join(
            ","
        )}) order by jul;`;
    }

    try {
        const result = await fetchSql(BibleNewDB, sqlQuery, []);
        return String(result.map(({ jul, content }: any) => `${jul} ${content}`));
    } catch (err) {
        return console.log(err);
    }
};

const onCopy = async (txt: string | any) => {
    try {
        Clipboard.setString(`${await txt}`);
        return Toast.show({
            type: "success",
            text1: "복사했습니다.",
        });
    } catch (error) {
        return Toast.show({
            type: "error",
            text1: "실패했습니다.",
        });
    }
};

const onShare = async (txt: string | any) => {
    Share.share({
        message:
            Platform.OS === "ios"
                ? `${await txt}
      https://apps.apple.com/kr/app/바이블25/id814929019`
                : `${await txt}
      https://play.google.com/store/search?q=바이블25&c=apps&hl=ko-KR
      `,
    });
};