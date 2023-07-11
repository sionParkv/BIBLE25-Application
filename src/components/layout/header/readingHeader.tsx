import {
  Box,
  HStack,
  StatusBar,
  VStack,
  Text,
  Image,
  Flex,
  Button,
  Menu
} from 'native-base';
import { useBaseStyle, useNativeNavigation } from '../../../hooks';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { memo, useState } from 'react';
import { gFontTitle } from '../../../constant/global';

interface Props {
  list: string[];
  menuIndex: number;
  onMenuChange: (index: number) => void;
  onBibleChange: (bible: '구약' | '신약') => void;
}
function ReadingHeaderLayout({
  list,
  menuIndex,
  onMenuChange,
  onBibleChange
}: Props) {
  const { color } = useBaseStyle();
  const { navigation } = useNativeNavigation();
  const [trigger] = useState(false);

  const width = 100 / list.length;

  const onGoBack = () => {
    navigation.goBack();
  };

  console.log(list);

  return (
    <>
      <StatusBar barStyle="light-content" />
      <Box safeAreaTop bg={color.status} />
      <VStack
        borderBottomWidth={'1'}
        borderBottomColor={color.status}
        bg={color.white}
      >
        <HStack
          alignItems="center"
          height={'60px'}
          justifyContent="space-evenly"
          borderBottomColor={color.status}
          borderBottomWidth={'1'}
        >
          <Flex w={'90%'} flexDirection={'row'}>
            <Icon
              name="arrow-back-ios"
              color="black"
              size={26}
              style={{ padding: 5, marginLeft: 5 }}
              onPress={onGoBack}
            />

            <Text
              fontSize="24"
              marginLeft={2}
              style={{ color: color.black }}
              fontFamily={gFontTitle}
            >
              성경일독
            </Text>
          </Flex>
          <Menu
            w="100"
            shouldOverlapWithTrigger={trigger}
            trigger={(triggerProps) => {
              return (
                <Button
                  bg={color.white}
                  _pressed={{
                    bg: color.white
                  }}
                  {...triggerProps}
                >
                  <Image
                    size={5}
                    source={require('../../../assets/img/read_setting.png')}
                    alt="setting"
                  />
                </Button>
              );
            }}
          >
            <Menu.Item onPress={() => onBibleChange('구약')}>구약</Menu.Item>
            <Menu.Item onPress={() => onBibleChange('신약')}>신약</Menu.Item>
          </Menu>
        </HStack>
        <HStack alignItems="center">
          {list.map((name, index) => (
            <Button
              w={`${width}%`}
              borderRadius={'none'}
              bg={index === menuIndex ? color.bible : color.white}
              fontSize={13}
              key={name}
              onPress={() => onMenuChange(index)}
            >
              <Text
                style={{
                  color: index === menuIndex ? color.white : color.black,
                  fontWeight: '900'
                }}
              >
                {name}
              </Text>
            </Button>
          ))}
        </HStack>
      </VStack>
    </>
  );
}
export default memo(ReadingHeaderLayout);
