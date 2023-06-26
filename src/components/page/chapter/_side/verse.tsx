import { Button, HStack, Text, VStack } from 'native-base';
import { useBaseStyle } from '../../../../hooks';
import { memo, useState } from 'react';
import NumberList from '../../../section/numberList';
interface Props {
  count: number;
  onPress: (index: number) => void;
}
export default function VerseSubPage({ count, onPress }: Props) {
  return <NumberList count={count} onPress={onPress} />;
}
