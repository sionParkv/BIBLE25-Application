import {
    Box,
    HStack,
    StatusBar,
    VStack,
    Text,
    Flex,
    IconButton
} from 'native-base';
import { useBaseStyle, useNativeNavigation } from '../../../hooks';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { gFontTitle } from '../../../constant/global';

interface Props {
    title: string;
    onNavigate?: () => void;
}

export default function BackMypageHeaderLayout({ title, onNavigate }: Props) {
    const { color } = useBaseStyle();
    const { navigation } = useNativeNavigation();

    const onGoBack = () => {
        navigation.goBack();
    };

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
                    justifyContent="space-between"
                    borderBottomColor={color.status}
                    borderBottomWidth={'1'}
                    position="relative"
                >
                    <IconButton
                        position="absolute"
                        left={0}
                        zIndex={1}
                        icon={
                            <Icon
                                name="arrow-back-ios"
                                color="black"
                                size={24}
                                style={{ paddingLeft: 5 }}
                            />
                        }
                        onPress={() => (onNavigate ? onNavigate() : onGoBack())}
                    />
                    <Text
                        fontSize="24"
                        flex={1}
                        textAlign="center"
                        style={{ color: "#2AC1BC" }}
                        fontFamily={gFontTitle}
                    >
                        {title}
                    </Text>
                </HStack>
            </VStack>
        </>
    );
}