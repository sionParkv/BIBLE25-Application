import { Button, FormControl, HStack, IconButton, Input, Modal, Text } from 'native-base';
import EntypoIcon from 'react-native-vector-icons/Entypo';
import { useBaseStyle, useSqlite } from '../../hooks';
import { useState } from 'react';
import { bookmark } from '../../utils';

interface Props {
  type: '형광펜' | '북마크';
  isOpen: boolean;
  onClose: () => void;
}

export default function highLightModal({ type, isOpen, onClose }: Props) {
  const [lightColor, setLightColor] = useState<string>('');
  const { color } = useBaseStyle();

  const onPress = (color: string) => {
    setLightColor(color);
  };

  const { data: insertObj } = useSqlite({
    db: bookmark,
    sqlName: 'book_mark',
    columns: ['book', 'jang', 'jul', 'is_time', 'color', 'language', 'title'],
    dmlType: 'INSERT',
    conditionType: {},
  });

  const style = {
    m: '8px',
    borderRadius: 'full',
    p: '3',
    padding: 0,
    w: 30,
    h: 30,
    marginRight: 6,
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <Modal.Content>
        <Modal.CloseButton />
        <Modal.Header borderBottomColor={'#F5F5F5'}>{type}</Modal.Header>

        <Modal.Body borderBottomColor={'#F5F5F5'}>
          {type === '북마크' && (
            <Input placeholder="북마크 이름 입력" height={'35px'} marginBottom={1} />
          )}

          <HStack alignSelf={'center'}>
            <IconButton
              {...style}
              bg={color.lightOrange}
              onPress={() => onPress('orange')}
              icon={
                lightColor === 'orange' ? (
                  <EntypoIcon color={color.white} name={'check'} size={15} />
                ) : (
                  <></>
                )
              }
            />
            <IconButton
              {...style}
              bg={color.lightYellow}
              onPress={() => onPress('yellow')}
              icon={
                lightColor === 'yellow' ? (
                  <EntypoIcon color={color.white} name={'check'} size={15} />
                ) : (
                  <></>
                )
              }
            />
            <IconButton
              {...style}
              bg={color.lightGreen}
              onPress={() => onPress('green')}
              icon={
                lightColor === 'green' ? (
                  <EntypoIcon color={color.white} name={'check'} size={15} />
                ) : (
                  <></>
                )
              }
            />
            <IconButton
              {...style}
              bg={color.lightSkyBlue}
              onPress={() => onPress('skyblue')}
              icon={
                lightColor === 'skyblue' ? (
                  <EntypoIcon color={color.white} name={'check'} size={15} />
                ) : (
                  <></>
                )
              }
            />
          </HStack>

          <HStack alignSelf={'center'}>
            <IconButton
              {...style}
              bg={color.lightBlue}
              onPress={() => onPress('blue')}
              icon={
                lightColor === 'blue' ? (
                  <EntypoIcon color={color.white} name={'check'} size={15} />
                ) : (
                  <></>
                )
              }
            />
            <IconButton
              {...style}
              bg={color.lightPurple}
              onPress={() => onPress('purple')}
              icon={
                lightColor === 'purple' ? (
                  <EntypoIcon color={color.white} name={'check'} size={15} />
                ) : (
                  <></>
                )
              }
            />
            <IconButton
              {...style}
              bg={color.lightPink}
              onPress={() => onPress('pink')}
              icon={
                lightColor === 'pink' ? (
                  <EntypoIcon color={color.white} name={'check'} size={15} />
                ) : (
                  <></>
                )
              }
            />
            <IconButton
              {...style}
              bg={'none'}
              onPress={() => onPress('')}
              icon={<EntypoIcon color={color.gray5} name={'block'} size={30} />}
              _hover={{
                bg: color.white,
              }}
              _pressed={{
                bg: color.white,
              }}
            />
          </HStack>
        </Modal.Body>

        <Modal.Footer borderTopColor={'#F5F5F5'} alignSelf={'baseline'}>
          <Button bg={color.bible} width={'70px'} height={'40px'} onPress={onClose}>
            저장
          </Button>
          <Button
            bg={color.white}
            borderColor={color.gray6}
            borderWidth={1}
            width={'70px'}
            height={'40px'}
            marginLeft={2}
            onPress={onClose}
          >
            <Text style={{ color: color.gray7 }}>취소</Text>
          </Button>
        </Modal.Footer>
      </Modal.Content>
    </Modal>
  );
}
