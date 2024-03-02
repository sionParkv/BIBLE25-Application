import { Box, Button, Slider, Text, VStack } from "native-base"
import { useBaseStyle, useNativeNavigation } from "../../../hooks"
import FontAwesomeIcons from "react-native-vector-icons/FontAwesome"
import { memo, useEffect, useMemo, useRef, useState } from "react"

import { BibleStep } from "../../../utils/define"
import { AppState, TouchableOpacity } from "react-native"
import { defaultStorage } from "../../../utils/mmkv"
import { useIsFocused } from "@react-navigation/native"
import TrackPlayer, {
    useActiveTrack,
    useProgress,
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

interface Props {
    onTrigger: () => void
    openSound: boolean
}

function IllDocPlayFooterLayout({ onTrigger, openSound }: Props) {
    const { color } = useBaseStyle()
    const dispatch = useDispatch()
    // const BOOK = useSelector(
    //     (state: any) => state.illDoc.book,
    //     (left, right) => left.book !== right.book
    // )
    // const JANG = useSelector(
    //     (state: any) => state.illDoc.jang,
    //     (left, right) => left.jang !== right.jang
    // )
    const BOOK = defaultStorage.getNumber("bible_book_connec") ?? 1
    const JANG = defaultStorage.getNumber("bible_jang_connec") ?? 1

    const [isPlaying, setIsPlaying] = useState(false)

    const [soundSpeed, setSoundSpeed] = useState(1)

    const { navigation } = useNativeNavigation()

    const [autoPlay, setAutoPlay] = useState<boolean>(false)

    const isFocused = useIsFocused()

    const progress = useProgress()

    const soundUrl = (book: number, jang: number) => {
        return `${process.env.AUDIO_BASE_URL}${
            bibleAudioList[book - 1]
        }${String(jang).padStart(3, "0")}.mp3`
    }

    useEffect(() => {
        TrackPlayer.reset()
        TrackPlayer.add([
            {
                id: "bible",
                url: soundUrl(BOOK, JANG),
            },
        ])
        const handleAppStateChange = (nextAppState: any) => {
            if (
                appState.current.match(/inactive|active/) &&
                nextAppState === "background"
            ) {
                TrackPlayer.pause()
                setIsPlaying(false)
            }
            appState.current = nextAppState
        }

        AppState.addEventListener("change", handleAppStateChange)

        if (!isFocused) {
            TrackPlayer.reset()
            TrackPlayer.stop()
            console.log("stop illdoc audio")
        }
    }, [BOOK, JANG, isFocused])

    const appState = useRef(AppState.currentState)

    const { buffered, position } = progress

    useMemo(async () => {
        const state = await TrackPlayer.getPlaybackState()

        if (state.state === "ready") {
            console.log(isPlaying)
            if (isPlaying) {
                setAutoPlay(true)
                onTrigger()
            }
        }
    }, [buffered, position])

    useMemo(async () => {
        if (autoPlay) {
            TrackPlayer.reset().then(() => {
                TrackPlayer.add([
                    {
                        id: "bible",
                        url: soundUrl(BOOK, JANG),
                    },
                ]).then(() => {
                    TrackPlayer.play()
                    setIsPlaying(true)
                })
            })
            setAutoPlay(false)
        }
    }, [BOOK, JANG, autoPlay])

    const playSound = () => {
        TrackPlayer.play()
        setIsPlaying(true)
    }

    const changeBasuk = async (baesok: number) => {
        if (baesok === 1) {
            baesok = 1.2
        } else if (baesok === 1.2) {
            baesok = 1.5
        } else if (baesok === 1.5) {
            baesok = 1
        } else {
            baesok = 1
        }
        try {
            await TrackPlayer.setRate(baesok)
            setSoundSpeed(baesok)
        } catch (error) {
            console.log(error)
        }
    }

    const getBaeSokName = (): string => {
        let name = "1"
        if (soundSpeed === 1) {
            name = "1"
        } else if (soundSpeed === 1.2) {
            name = "2"
        } else if (soundSpeed === 1.5) {
            name = "4"
        } else {
            name = "1"
        }
        return name
    }

    const onPressforward = async (jang: number) => {
        const curJang = jang - 1

        if (curJang === 0) {
            if (BOOK > 1) {
                // const curBook = BOOK + 1;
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
        onTrigger()
        setAutoPlay(true)
        setIsPlaying(false)
    }

    const onPressNext = (jang: number) => {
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
            defaultStorage.set("bible_jang_connec", curJang)
            dispatch(
                illdocSelectSlice.actions.changePage({
                    book: BOOK,
                    jang: jang + 1,
                })
            )
        }
        onTrigger()
        setAutoPlay(true)
        setIsPlaying(false)
    }

    const onSliderValueChanged = async (value: any) => {
        TrackPlayer.seekTo(value)
    }

    const onPlaySwitch = () => {
        if (isPlaying) {
            TrackPlayer.pause()
        } else {
            playSound()
        }
        setIsPlaying(!isPlaying)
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
                        maxValue={progress?.buffered}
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
                        <Button
                            variant={"bibleoutlined"}
                            marginTop={2}
                            padding={1.4}
                            width={"50"}
                            textAlign={"center"}
                            height={8}
                            onPress={() =>
                                navigation.navigate("HymnScreen", {})
                            }
                        >
                            <Text
                                color={color.bible}
                                fontSize={13}
                                fontWeight={700}
                            >
                                찬송가
                            </Text>
                        </Button>
                    </Box>
                </VStack>
            </Box>
        </>
    )
}
export default memo(IllDocPlayFooterLayout)
