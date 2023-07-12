import { Box, Button, Slider, Text, VStack } from 'native-base';
import {
  useBaseStyle,
  useNativeNavigation,
  useSwrFetcher
} from '../../../hooks';
import FontAwesomeIcons from 'react-native-vector-icons/FontAwesome';
import { memo, useEffect, useMemo, useState } from 'react';
import Sound from 'react-native-sound';
import { api } from '../../../api/define';
import { useDispatch } from 'react-redux';

import { BibleStep } from '../../../utils/define';
import { useIsFocused } from '@react-navigation/native';
import { Platform, TouchableOpacity, Linking } from 'react-native';
import { defaultStorage } from '../../../utils/mmkv';
import TrackPlayer, { useActiveTrack } from 'react-native-track-player';
import { SetupService } from '../../../services';
import { gAudioMainUrl } from '../../../constant/global';

export const bibleAudioList = [
  'Gen',
  'Exo',
  'Lev',
  'Num',
  'Deu',
  'Jos',
  'Jud',
  'Rut',
  '1Sa',
  '2Sa',
  '1Ki',
  '2Ki',
  '1Ch',
  '2Ch',
  'Ezr',
  'Neh',
  'Est',
  'Job',
  'Psa',
  'Pro',
  'Ecc',
  'Son',
  'Isa',
  'Jer',
  'Lam',
  'Eze',
  'Dan',
  'Hos',
  'Joe',
  'Amo',
  'Oba',
  'Jon',
  'Mic',
  'Nah',
  'Hab',
  'Zep',
  'Hag',
  'Zec',
  'Mal',
  'Mat',
  'Mar',
  'Luk',
  'Joh',
  'Act',
  'Rom',
  '1Co',
  '2Co',
  'Gal',
  'Eph',
  'Phi',
  'Col',
  '1Th',
  '2Th',
  '1Ti',
  '2Ti',
  'Tit',
  'Phi',
  'Heb',
  'Jam',
  '1Pe',
  '2Pe',
  '1Jo',
  '2Jo',
  '3Jo',
  'Jud',
  'Rev',
  '',
  '',
  ''
];

function useSetupPlayer() {
  const [playerReady, setPlayerReady] = useState<boolean>(false);

  useEffect(() => {
    let unmounted = false;
    (async () => {
      await SetupService();
      if (unmounted) return;
      setPlayerReady(true);
      const queue = await TrackPlayer.getQueue();
      if (unmounted) return;
    })();
    return () => {
      unmounted = true;
    };
  }, []);
  return playerReady;
}

interface Props {
  onTrigger: () => void;
}

const getAudioName = (book: number, jang: number) => {
  return bibleAudioList[book - 1] + jang.toString().padStart(3, '0') + '.mp3';
};

function PlayFooterLayout({ onTrigger }: Props) {
  const { color } = useBaseStyle();

  const trackName = 'bible';
  const BOOK = defaultStorage.getNumber('bible_book') ?? 1;
  const JANG = defaultStorage.getNumber('bible_jang') ?? 1;

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [totalDuration, setTotalDuration] = useState(0);
  const [soundSpeed, setSoundSpeed] = useState(1);
  const url = getAudioName(BOOK, JANG);
  const [audioUrl, setAudioUrl] = useState(url);

  // const track = useActiveTrack();
  // const isPlayerReady = useSetupPlayer();

  const [isloading, setIsLoading] = useState<boolean>(false);
  const { navigation, route } = useNativeNavigation();
  const [go, setGo] = useState(false);
  const dispatch = useDispatch();
  const isFocused = useIsFocused();

  useEffect(() => {
    // function deepLinkHandler(data: { url: string }) {
    //   console.log('deepLinkHandler', data.url);
    // }
    // This event will be fired when the app is already open and the notification is clicked
    // const subscription = Linking.addEventListener('url', deepLinkHandler);
    // // When you launch the closed app from the notification or any other link
    // Linking.getInitialURL().then((data?.name) => console.log('getInitialURL', data?.name));
    // return () => {
    //   subscription.remove();
    // };
    TrackPlayer.setupPlayer({});
  }, []);

  const playSound = (url: string) => {
    console.log(url);
    // TrackPlayer.setupPlayer({}).then(() => {
    //   TrackPlayer.remove(0);
    //   TrackPlayer.add({
    //     id: trackName,
    //     url
    //   });
    //   TrackPlayer.play();
    // });

    TrackPlayer.setQueue([]);
    TrackPlayer.add({
      id: trackName,
      url
    });
    TrackPlayer.play();
    setIsPlaying(true);

    //const position = await TrackPlayer.getPosition();
  };

  //최재익 확인 요청 하세요.
  const changeBasuk = (baesok: number) => {
    if (baesok === 1) {
      baesok = 1.5;
    } else if (baesok === 1.5) {
      baesok = 2;
    } else if (baesok === 2) {
      baesok = 1;
    } else {
      baesok = 1;
    }

    setSoundSpeed(baesok);

    TrackPlayer.setRate(baesok)
      .then(() => {
        // Playback rate has been updated
      })
      .catch((error) => {
        // An error occurred while setting the playback rate
        console.log('Error setting playback rate: ', error);
      });
  };

  const getBaeSokName = (): string => {
    let name = '1';
    if (soundSpeed === 1) {
      name = '1';
    } else if (soundSpeed === 1.5) {
      name = '2';
    } else if (soundSpeed === 2) {
      name = '4';
    } else {
      name = '1';
    }
    return name;
    //sound?.play();
  };

  const callMutation = (book: number, jang: number) => {
    const url = gAudioMainUrl + getAudioName(book, jang);
    setAudioUrl(url);
  };

  const onPressforward = async (jang: number) => {
    const curJang = jang - 1;

    if (curJang === 0) {
      if (BOOK > 1) {
        const curBook = BOOK + 1;
        defaultStorage.set('bible_book', curBook);
        defaultStorage.set('bible_jang', BibleStep[BOOK - 2].count);
        callMutation(curBook, BibleStep[BOOK - 2].count);
      }
    } else {
      defaultStorage.set('bible_jang', curJang);
      callMutation(BOOK, curJang);
    }
    onTrigger();
    playSound(audioUrl);
  };

  const onPressNext = (jang: number) => {
    console.log(BOOK, jang);
    const curJang = jang + 1;
    const totalJang = BibleStep[BOOK - 1].count;
    if (curJang > totalJang) {
      if (BOOK === 66) {
        return;
      } else {
        const curBook = BOOK + 1;
        defaultStorage.set('bible_book', curBook);
        defaultStorage.set('bible_jang', 1);
        callMutation(curBook, 1);
      }
    } else {
      defaultStorage.set('bible_jang', curJang);
      callMutation(BOOK, curJang);
    }
    playSound(audioUrl);
    onTrigger();
  };

  const onSliderValueChanged = (value: any) => {
    setCurrentTime(value);
  };

  const onPlaySwitch = () => {
    if (isPlaying) {
      TrackPlayer.pause();
    } else {
      playSound(audioUrl);
    }
    setIsPlaying(!isPlaying);
  };

  return (
    <>
      <Box bg="white" width="100%" height={85} alignSelf="center">
        <VStack>
          <Slider
            w="100%"
            value={currentTime}
            minValue={0}
            maxValue={totalDuration}
            accessibilityLabel="sound"
            onChange={onSliderValueChanged}
            step={1}
          >
            <Slider.Track>
              <Slider.FilledTrack bg={color.bible} />
            </Slider.Track>
          </Slider>
          <Box flexDirection={'row'} justifyContent={'space-around'} w={'100%'}>
            <Button
              variant={'bibleoutlined'}
              padding={1.4}
              marginTop={2}
              width={'50'}
              textAlign={'center'}
              height={7}
              onPress={() => changeBasuk(soundSpeed)}
            >
              <Text color={color.bible} fontSize={12} fontWeight={700}>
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
                name={isPlaying ? 'pause-circle' : 'play-circle'}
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
              variant={'bibleoutlined'}
              marginTop={2}
              padding={1.4}
              width={'50'}
              textAlign={'center'}
              height={8}
              onPress={() => navigation.navigate('HymnScreen', {})}
            >
              <Text color={color.bible} fontSize={13} fontWeight={700}>
                찬송가
              </Text>
            </Button>
          </Box>
        </VStack>
      </Box>
    </>
  );
}
export default memo(PlayFooterLayout);
