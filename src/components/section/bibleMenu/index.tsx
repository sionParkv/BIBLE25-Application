import { Image, HStack, Pressable } from 'native-base';
import { useDispatch, useSelector } from 'react-redux';
import { menuSlice } from '../../../provider/redux/slice';
import { useBaseStyle, useNativeNavigation } from '../../../hooks';
import useAlert from '../../../hooks/modal/useAlert';
import { isEmpty } from 'lodash';
import { BIBLE_MESSAGE } from '../../../utils';
import { WithLocalSvg } from 'react-native-svg';
import souund_on from '../../../assets/svg/sound_on.svg';
import souund_off from '../../../assets/svg/sound_off.svg';
import star_on from '../../../assets/svg/star_on.svg';
import star_off from '../../../assets/svg/star_off.svg';
import note_on from '../../../assets/svg/note_on.svg';
import note_off from '../../../assets/svg/note_off.svg';
import setting_off from '../../../assets/svg/setting_off.svg';

export default function BibleMenu() {
  const { color } = useBaseStyle();

  const stateMap = (state: combineType) => {
    return {
      menuState: state.menu as menuStateType,
      bibleTextState: state.bible as bibleTextType
    };
  };

  const { menuState, bibleTextState } = useSelector(stateMap);
  const datas = menuState.option as { [key: string]: boolean };
  const { navigation } = useNativeNavigation();
  const { Alert, onOpen } = useAlert({ title: BIBLE_MESSAGE[0].kor });
  const dispatch = useDispatch();

  //이건 무슨 용도 일까...ㅠ.ㅠ 바뻐서 놔둠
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

  const iconSize = 22;

  return (
    <>
      {Alert}
      <HStack
        marginLeft={8}
        justifyContent={'space-between'}
        space={3}
        // style={{ backgroundColor: 'red' }}
      >
        <Pressable onPress={() => onPress('sound')}>
          {datas.sound ? (
            <WithLocalSvg width={22} height={22} asset={souund_on} />
          ) : (
            <WithLocalSvg width={22} height={22} asset={souund_off} />
      <HStack marginLeft={8} justifyContent={'space-between'} space={3}>
        <Pressable onPress={() => onPress('sound')}>
          {datas.sound ? (
            <WithLocalSvg
              width={iconSize}
              height={iconSize}
              asset={souund_on}
            />
          ) : (
            <WithLocalSvg
              width={iconSize}
              height={iconSize}
              asset={souund_off}
            />
          )}
        </Pressable>

        <Pressable onPress={() => onPress('vector')}>
          {datas.vector ? (
            <WithLocalSvg width={22} height={22} asset={star_on} />
          ) : (
            <WithLocalSvg width={22} height={22} asset={star_off} />
            <WithLocalSvg width={iconSize} height={iconSize} asset={star_on} />
          ) : (
            <WithLocalSvg width={iconSize} height={iconSize} asset={star_off} />
          )}
        </Pressable>

        <Pressable onPress={() => onPress('note')}>
          {datas.note ? (
            <WithLocalSvg width={22} height={22} asset={note_on} />
          ) : (
            <WithLocalSvg width={22} height={22} asset={note_off} />
          )}
        </Pressable>
        <Pressable onPress={() => onPress('setting')}>
          <WithLocalSvg width={22} height={22} asset={setting_off} />

            <WithLocalSvg width={iconSize} height={iconSize} asset={note_on} />
          ) : (
            <WithLocalSvg width={iconSize} height={iconSize} asset={note_off} />
          )}
        </Pressable>
        <Pressable onPress={() => onPress('setting')}>
          <WithLocalSvg
            width={iconSize}
            height={iconSize}
            asset={setting_off}
          />
        </Pressable>
      </HStack>
    </>
  );
}
