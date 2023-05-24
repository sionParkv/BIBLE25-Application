import { Box, HStack, Image, Text, VStack } from 'native-base';
import { sectionNavigationData } from '../../../utils/nav';
import { useBaseStyle } from '../../../hooks';
import { DO_NOT_USE_OR_YOU_WILL_BE_FIRED_EXPERIMENTAL_FORM_ACTIONS, createContext } from 'react';

interface Props {
  navigate: any;
}

function DivideLayout(children: React.ReactNode, index: number) {
  return index ? <>{children}</> : <VStack>{children}</VStack>;
}

export default function Navigation({ navigate }: Props) {
  const { color } = useBaseStyle();
  return (
    <HStack>
      {sectionNavigationData.map(({ name, img }, index) => (
        /*         <DivideLayout index={index}>
         */ <Box bg={color.white}>
          <Image source={img} size={10} />
          <Text>{name}</Text>
        </Box>
        /*         </DivideLayout>
         */
      ))}
    </HStack>
  );
}
