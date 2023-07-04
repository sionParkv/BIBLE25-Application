import { Image, HStack, Pressable } from 'native-base';
import { useDispatch, useSelector } from 'react-redux';
import { menuSlice } from '../../../provider/redux/slice';
import { useBaseStyle, useNativeNavigation } from '../../../hooks';
import useAlert from '../../../hooks/modal/useAlert';
import { isEmpty } from 'lodash';
import { BIBLE_MESSAGE } from '../../../utils';
import { WithLocalSvg } from 'react-native-svg';

export default function BibleMenu() {
  const { color } = useBaseStyle();

  const stateMap = (state: combineType) => {
    return {
      menuState: state.menu as menuStateType,
      bibleTextState: state.bible as bibleTextType,
    };
  };

  const { menuState, bibleTextState } = useSelector(stateMap);

  const datas = menuState.option as { [key: string]: boolean };

  const { navigation } = useNativeNavigation();

  const { Alert, onOpen } = useAlert({ title: BIBLE_MESSAGE[0].kor });

  const dispatch = useDispatch();

  const onPress = (params: string) => {
    const change = { [params]: !datas[params] };

    const result = { ...datas, ...change };

    params === 'setting'
      ? navigation.navigate('SettingScreen', {})
      : params === 'note'
      ? isEmpty(bibleTextState.value)
        ? onOpen()
        : dispatch(menuSlice.actions.change({ option: result }))
      : dispatch(menuSlice.actions.change({ option: result }));
  };

  return (
    <>
      {Alert}
      <HStack w={'40%'} marginBottom={1}>
        <Pressable
          style={{ marginRight: 15 }}
          onPress={() => {
            onPress('sound');
          }}
        >
          {datas.sound ? (
            <WithLocalSvg
              width={22}
              height={22}
              asset={require(`../../../assets/svg/sound_on.svg`)}
            />
          ) : (
            <WithLocalSvg
              width={22}
              height={22}
              asset={require(`../../../assets/svg/sound_off.svg`)}
            />
          )}
        </Pressable>

        <Pressable
          style={{ marginRight: 15 }}
          onPress={() => {
            onPress('vector');
          }}
        >
          {datas.vector ? (
            <WithLocalSvg
              width={22}
              height={22}
              asset={require(`../../../assets/svg/star_on.svg`)}
            />
          ) : (
            <WithLocalSvg
              width={22}
              height={22}
              asset={require(`../../../assets/svg/star_off.svg`)}
            />
          )}
        </Pressable>

        <Pressable
          style={{ marginRight: 15 }}
          onPress={() => {
            onPress('note');
          }}
        >
          {datas.note ? (
            <WithLocalSvg
              width={22}
              height={22}
              asset={require(`../../../assets/svg/note_on.svg`)}
            />
          ) : (
            <WithLocalSvg
              width={22}
              height={22}
              asset={require(`../../../assets/svg/note_off.svg`)}
            />
          )}
        </Pressable>
        <Pressable
          style={{ marginRight: 15 }}
          onPress={() => {
            onPress('setting');
          }}
        >
          <WithLocalSvg
            color={color.bible}
            width={22}
            height={22}
            asset={require('../../../assets/svg/setting_off.svg')}
          />
        </Pressable>

        {/* <Pressable
          style={{ marginRight: 15 }}
          onPress={() => {
            onPress('search');
          }}
        >
          <Image
            size={5}
            source={require('../../../assets/img/search.png')}
            alt="search"
          />
        </Pressable> */}
      </HStack>
    </>
  );
}
