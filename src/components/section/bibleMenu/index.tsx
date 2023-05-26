import { Box, Button, Image, HStack, Pressable } from 'native-base';

export default function BibleMenu() {
  return (
    <HStack w={'30%'} marginBottom={1}>
      <Pressable style={{ marginRight: 15 }}>
        <Image size={5} source={require('../../../assets/img/sound.png')} alt="sound" />
      </Pressable>

      <Pressable style={{ marginRight: 15 }}>
        <Image size={5} source={require('../../../assets/img/vector.png')} alt="vector" />
      </Pressable>

      <Pressable style={{ marginRight: 15 }}>
        <Image size={5} source={require('../../../assets/img/note.png')} alt="note" />
      </Pressable>
      <Pressable style={{ marginRight: 15 }}>
        <Image size={5} source={require('../../../assets/img/setting.png')} alt="settig" />
      </Pressable>

      <Pressable style={{ marginRight: 15 }}>
        <Image size={5} source={require('../../../assets/img/search.png')} alt="search" />
      </Pressable>
    </HStack>
  );
}
