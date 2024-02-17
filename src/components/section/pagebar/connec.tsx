import { Box, Button, HStack, IconButton, Text } from "native-base"
import { useEffect, useRef, useState } from "react"
import AntDesignIcon from "react-native-vector-icons/AntDesign"
import { useBaseStyle, useNativeNavigation, useSqlite } from "../../../hooks"
import { useDispatch } from "react-redux"
import {
    bibleTextSlice,
    illdocSelectSlice,
} from "../../../provider/redux/slice"
import { bibleSetting, defineSQL, fetchSql } from "../../../utils"
import { BibleStep } from "../../../utils/define"
import { defaultStorage } from "../../../utils/mmkv"
import bible from "../../page/bible/_side/bible"
import { Dimensions } from "react-native"

export default function ConectionPageBar({
    onPressforward,
    onPressNext,
    isPlaying,
    setIsPlaying,
    autoPlay,
    setAutoPlay,
}: {
    onPressNext: any
    onPressforward: any
    isPlaying: any
    setIsPlaying: any
    autoPlay: any
    setAutoPlay: any
}) {
    const { color } = useBaseStyle()
    const [read, setRead] = useState<boolean>(false)
    const { route } = useNativeNavigation()

    const BOOK = defaultStorage.getNumber("bible_book_connec") ?? 1
    const JANG = defaultStorage.getNumber("bible_jang_connec") ?? 1

    const dispatch = useDispatch()

    useEffect(() => {
        const settingSelectSql = `${defineSQL(
            ["read"],
            "SELECT",
            "reading_table",
            {
                WHERE: { BOOK: "?", JANG: "?" },
            }
        )}`

        fetchSql(bibleSetting, settingSelectSql, [BOOK, JANG], 0).then(
            (res: any) => {
                res !== undefined
                    ? setRead(JSON.parse(res.read))
                    : setRead(false)
            }
        )

        return () => {}
    }, [BOOK, JANG])

    const onReadPress = async () => {
        const settingSelectSql = `${defineSQL(
            ["read"],
            "SELECT",
            "reading_table",
            {
                WHERE: { BOOK: "?", JANG: "?" },
            }
        )}`

        const settingInserttSql = `${defineSQL(
            ["book", "jang", "read", "time"],
            "INSERT",
            "reading_table",
            {}
        )}`

        const settingUpdatetSql = `${defineSQL(
            ["read", "time"],
            "UPDATE",
            "reading_table",
            {
                WHERE: { BOOK, JANG },
            }
        )}`

        const result = await fetchSql(
            bibleSetting,
            settingSelectSql,
            [BOOK, JANG],
            0
        )

        result
            ? await fetchSql(bibleSetting, settingUpdatetSql, [
                  String(!read),
                  String(new Date()),
              ])
            : await fetchSql(bibleSetting, settingInserttSql, [
                  BOOK,
                  JANG,
                  String(!read),
                  String(new Date()),
              ])
        setRead(!read)
        onPressNext(JANG)
    }

    // const onPressforward = async (jang: number) => {
    //     const curJang = jang - 1

    //     if (curJang === 0) {
    //         if (BOOK > 1) {
    //             defaultStorage.set("bible_book_connec", BOOK - 1)
    //             defaultStorage.set(
    //                 "bible_jang_connec",
    //                 BibleStep[BOOK - 2].count
    //             )
    //             dispatch(
    //                 illdocSelectSlice.actions.changePage({
    //                     book: BOOK - 1,
    //                     jang: BibleStep[BOOK - 2].count,
    //                 })
    //             )
    //         }
    //     } else {
    //         defaultStorage.set("bible_jang_connec", curJang)
    //         dispatch(
    //             illdocSelectSlice.actions.changePage({
    //                 book: BOOK,
    //                 jang: curJang,
    //             })
    //         )
    //     }

    //     dispatch(bibleTextSlice.actions.reset())
    // }

    // const onPressNext = (jang: number) => {
    //     const curJang = jang + 1
    //     const totalJang = BibleStep[BOOK - 1].count
    //     if (curJang > totalJang) {
    //         if (BOOK === 66) {
    //             return
    //         } else {
    //             defaultStorage.set("bible_book_connec", BOOK + 1)
    //             defaultStorage.set("bible_jang_connec", 1)
    //             dispatch(
    //                 illdocSelectSlice.actions.changePage({
    //                     book: BOOK + 1,
    //                     jang: 1,
    //                 })
    //             )
    //         }
    //     } else {
    //         defaultStorage.set("bible_jang_connec", jang + 1)
    //         dispatch(
    //             illdocSelectSlice.actions.changePage({
    //                 book: BOOK,
    //                 jang: jang + 1,
    //             })
    //         )
    //     }
    //     dispatch(bibleTextSlice.actions.reset())
    // }

    return (
        <>
            <IconButton
                style={{ position: "absolute", bottom: 0, left: 0 }}
                onPress={() => onPressforward(JANG)}
                icon={
                    <AntDesignIcon
                        name="caretleft"
                        size={30}
                        color={"#2AC1BC"}
                    />
                }
            />
            <Button
                alignSelf={"center"}
                borderRadius="full"
                bg={read ? color.bible : color.gray4}
                fontSize={12}
                _pressed={{ bg: color.bible }}
                _hover={{}}
                width={"120px"}
                height={"30px"}
                onPress={onReadPress}
                padding={0}
                style={{
                    position: "absolute",
                    left: Dimensions.get("screen").width / 2 - 60,
                    bottom: 5,
                }}
            >
                <Text
                    color={read ? color.white : color.black}
                    fontSize={"10px"}
                >
                    {read ? "안읽음 체크" : "읽었음 체크"}
                </Text>
            </Button>
            <IconButton
                style={{ position: "absolute", bottom: 0, right: 0 }}
                onPress={() => onPressNext(JANG)}
                icon={
                    <AntDesignIcon
                        name="caretright"
                        size={30}
                        color={"#2AC1BC"}
                    />
                }
                // style={{ position: 'absolute', top: -100, right: 10 }}
                // position={'absolute'}
                // top={-10}
            />
        </>
    )
}
