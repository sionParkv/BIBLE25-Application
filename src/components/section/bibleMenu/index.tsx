import { Image, HStack, Pressable } from 'native-base';
import { useDispatch, useSelector } from 'react-redux';
import { menuSlice } from '../../../provider/redux/slice';
import { useEffect } from 'react';
import { useNativeNavigation } from '../../../hooks';

export default function BibleMenu() {
  const states = useSelector((state: combineType) => state.menu) as menuStateType;
  const datas = states.option as { [key: string]: boolean };
  const { navigation } = useNativeNavigation();

  const dispatch = useDispatch();

  const onPress = (params: string) => {
    const change = { [params]: !datas[params] };

    const result = { ...datas, ...change };

    params === 'setting'
      ? navigation.navigate('SettingScreen', {})
      : dispatch(menuSlice.actions.change({ option: result }));
  };

  return (
    <HStack w={'30%'} marginBottom={1}>
      <Pressable
        style={{ marginRight: 15 }}
        onPress={() => {
          onPress('sound');
        }}
      >
        <Image size={5} source={require('../../../assets/img/sound.png')} alt="sound" />
      </Pressable>

      <Pressable
        style={{ marginRight: 15 }}
        onPress={() => {
          onPress('vector');
        }}
      >
        <Image size={5} source={require('../../../assets/img/vector.png')} alt="vector" />
      </Pressable>

      <Pressable
        style={{ marginRight: 15 }}
        onPress={() => {
          onPress('note');
        }}
      >
        <Image size={5} source={require('../../../assets/img/note.png')} alt="note" />
      </Pressable>
      <Pressable
        style={{ marginRight: 15 }}
        onPress={() => {
          onPress('setting');
        }}
      >
        <Image size={5} source={require('../../../assets/img/setting.png')} alt="setting" />
      </Pressable>

      <Pressable
        style={{ marginRight: 15 }}
        onPress={() => {
          onPress('search');
        }}
      >
        <Image size={5} source={require('../../../assets/img/search.png')} alt="search" />
      </Pressable>
    </HStack>
  );
}
