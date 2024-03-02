import FooterLayout from "../../layout/footer/footer"
import { useCallback, useEffect, useLayoutEffect, useState } from "react"
import BibleConectionSubPage from "./_side/bible_conec"
import { useDispatch, useSelector } from "react-redux"
import IllDocPlayFooterLayout from "../../layout/footer/illDocPlayFooter"
import {
    bibleSelectSlice,
    bibleTextSlice,
    illdocSelectSlice,
} from "../../../provider/redux/slice"
import { MalsumNoteModal } from "../../modal/note"
import { BibleStep } from "../../../utils/define"
import { useNativeNavigation } from "../../../hooks"
import { bibleSetting, color, fetchSql, BibleNewDB } from "../../../utils"
import IllDocBibleHeaderLayout from "../../layout/header/illDocBibleHeader"
import { Platform, Share, View } from "react-native"
import Clipboard from "@react-native-clipboard/clipboard"
import { Toast } from "react-native-toast-message/lib/src/Toast"
import BookMarkModal from "../../modal/bookMarkModal"
import BookLightModal from "../../modal/bookLightModal"
import { defaultStorage } from "../../../utils/mmkv"
import useSWR from "swr"
import { FloatingAction } from "react-native-floating-action"
import { bFloating, gFloating } from "../../../constant/global"
import { useIsFocused } from "@react-navigation/native"
import useWebview from "../../../hooks/webview/useWebview"
import BibleList from "../../section/bibleList"
import BibleSubPage from "./_side/bible"
import OtherPage from "./_side/other"
import PlayFooterLayout from "../../layout/footer/playFooter"

export default function BibleConectionScreen() {
    const dispatch = useDispatch()
    const isFocused = useIsFocused()
    const [sound, setSound] = useState(false)
    const [isPlaying, setIsPlaying] = useState(false)
    const [autoPlay, setAutoPlay] = useState<boolean>(false)
    const book = defaultStorage.getNumber("bible_book_connec") ?? 1
    const jang = defaultStorage.getNumber("bible_jang_connec") ?? 1

    const onPressforward = useCallback(
        async (jang: number) => {
            const curJang = jang - 1

            if (curJang === 0) {
                if (BOOK > 1) {
                    defaultStorage.set("bible_book_connec", BOOK - 1)
                    defaultStorage.set(
                        "bible_jang_connec",
                        BibleStep[BOOK - 2].count
                    )
                    dispatch(
                        illdocSelectSlice.actions.changePage({
                            book: BOOK - 1,
                            jang: BibleStep[BOOK - 2].count,
                        })
                    )
                }
            } else {
                defaultStorage.set("bible_jang_connec", curJang)
                dispatch(
                    illdocSelectSlice.actions.changePage({
                        book: BOOK,
                        jang: curJang,
                    })
                )
            }
            if (sound) {
                handleUpdateData()
                setAutoPlay(true)
                setIsPlaying(false)
            }
            dispatch(bibleTextSlice.actions.reset())
        },
        [sound, jang]
    )

    const onPressNext = useCallback(
        (jang: number) => {
            const curJang = jang + 1
            const totalJang = BibleStep[BOOK - 1].count
            if (curJang > totalJang) {
                if (BOOK === 66) {
                    return
                } else {
                    defaultStorage.set("bible_book_connec", BOOK + 1)
                    defaultStorage.set("bible_jang_connec", 1)
                    dispatch(
                        illdocSelectSlice.actions.changePage({
                            book: BOOK + 1,
                            jang: 1,
                        })
                    )
                }
            } else {
                defaultStorage.set("bible_jang_connec", jang + 1)
                dispatch(
                    illdocSelectSlice.actions.changePage({
                        book: BOOK,
                        jang: jang + 1,
                    })
                )
            }

            if (sound) {
                handleUpdateData()
                setAutoPlay(true)
                setIsPlaying(false)
            }
            dispatch(bibleTextSlice.actions.reset())
        },
        [sound, jang]
    )

    dispatch(illdocSelectSlice.actions.changePage({ book, jang }))

    const BOOK = useSelector(
        (state: any) => state.illDoc.book,
        (left, right) => left.book !== right.book
    )
    const JANG = useSelector(
        (state: any) => state.illDoc.jang,
        (left, right) => left.jang !== right.jang
    )

    const selectSql = `SELECT type, color, jul FROM 'bible_setting'
WHERE book = ${BOOK} and jang = ${JANG}`
    const bibleName = `${BibleStep?.[BOOK - 1]?.name} ${JANG}장` ?? ""

    const fetcher = async (url: string) => {
        const data = await fetchSql(bibleSetting, url, [])

        return data
    }

    const { data: markData, mutate } = useSWR(selectSql, fetcher)

    console.log(markData, "datadatadata :::")

    const handleUpdateData = useCallback(async () => {
        const data = await fetchSql(bibleSetting, selectSql, [])

        return mutate(selectSql, data)
    }, [BOOK, JANG])

    const [menuIndex, setMenuIndex] = useState<number>(0)
    const onMenuPress = useCallback(
        (index: number) => {
            setMenuIndex(index)
        },
        [menuIndex]
    )

    const MenusRenderIndex = useCallback(() => {
        switch (menuIndex) {
            case 1:
                return `${process.env.WEB_WIEW_BASE_URL}/bible/study?book=${BOOK}&jang=${JANG}`
            case 2:
                return `${process.env.WEB_WIEW_BASE_URL}/bible/note?book=${BOOK}&jang=${JANG}`
            case 3:
                return `${process.env.WEB_WIEW_BASE_URL}/bible/mook?book=${BOOK}&jang=${JANG}`
            case 4:
                return `${process.env.WEB_WIEW_BASE_URL}/bible/qa?book=${BOOK}&jang=${JANG}`
            case 5:
                return `${process.env.WEB_WIEW_BASE_URL}/bible/photo?book=${BOOK}&jang=${JANG}`
            default:
                return ""
        }
    }, [menuIndex, BOOK, JANG])

    useLayoutEffect(() => {
        if (isFocused) {
            handleUpdateData()
        }
    }, [isFocused])

    const { WebView, isNetWork } = useWebview({
        uri: "https://bible25frontend.givemeprice.co.kr/bible",
    })

    return (
        <>
            <IllDocBibleHeaderLayout
                {...{
                    open: sound,
                    setOpen: setSound,
                    name: bibleName,
                    darkmode: false,
                }}
            />
            <BibleList
                vector={false}
                menuIndex={menuIndex}
                onPress={onMenuPress}
            />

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
                        }}
                    />
                    {!sound && <FooterLayout />}
                    <IllDocPlayFooterLayout
                        onTrigger={handleUpdateData}
                        openSound={sound}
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
    )
}

const FloatingActionContainer = ({ BOOK, JANG, handleUpdateData }: any) => {
    const fontStyle = JSON.parse(defaultStorage.getString("fontStyle") ?? "")
    const dispatch = useDispatch()
    const [open, setOpen] = useState(0)
    const isFloating = useSelector(
        (state: any) => state.bibleMenu.firstRead,
        (left, right) => left.firstRead !== right.firstRead
    )
    const totaljul = useSelector(
        (state: any) => state.bibleMenu.jul,
        (left, right) => left.jul !== right.jul
    )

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
                    actions={
                        fontStyle.julColor === color.bible
                            ? gFloating
                            : bFloating
                    }
                    onPressItem={(text) => {
                        usebibleFloating(
                            text as string,
                            BOOK,
                            JANG,
                            totaljul,
                            dispatch,
                            setOpen
                        )
                    }}
                />
            )}
        </>
    )
}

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
            onCopy(getBibleSettingData(book, jang, totaljul))
            return dispatch(bibleSelectSlice.actions.reset())
        case "공유":
            onShare(getBibleSettingData(book, jang, totaljul))
            return dispatch(bibleSelectSlice.actions.reset())
        case "북마크":
            return setOpen(1)
        case "형광펜":
            return setOpen(2)
        case "말씀노트":
            return setOpen(3)
        default:
            break
    }
}

//const sqlQuery = `SELECT jul,  FROM bible_1 WHERE jang = ${jang} jul in (1, 2) order by jul ;  //북장에서 북마크 형광펜 둘다 가져오기
//const sqlQuery = `SELECT jul, title, color, bible FROM bible_setting WHERE type in (1, 2) and book =${book} and jang = ${jang};`;  //북장에서 북마크 형광펜 둘다 가져오기
const getBibleSettingData = async (
    book: number,
    jang: number,
    totaljul: number[]
) => {
    const sqlQuery = `SELECT jul, content FROM bible_${book} WHERE  type = "nkrv" and jang = ${jang} and jul in (${totaljul.join(
        ","
    )}) order by jul;`
    try {
        const result = await fetchSql(BibleNewDB, sqlQuery, [])
        return String(
            result.map(({ jul, content }: any) => `${jul} ${content}`)
        )
    } catch (err) {
        return console.log(err)
    }
}

const onCopy = async (txt: string | any) => {
    try {
        Clipboard.setString(`${await txt}`)
        return Toast.show({
            type: "success",
            text1: "복사했습니다.",
        })
        // dispatch(bibleTextSlice.actions.reset());
    } catch (error) {
        return Toast.show({
            type: "error",
            text1: "실패했습니다.",
        })
    }
}

const onShare = async (txt: string | any) => {
    Share.share({
        message:
            Platform.OS === "ios"
                ? `${await txt}
      https://apps.apple.com/kr/app/바이블25/id814929019`
                : `${await txt}
      https://play.google.com/store/search?q=바이블25&c=apps&hl=ko-KR
      `,
    })
}
