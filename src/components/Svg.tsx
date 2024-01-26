import { SvgProps } from 'react-native-svg';

interface Props {
  Svg: React.FC<SvgProps>;
  width?: number;
  height?: number;
}

export default function Svg({ Svg, width = 18, height = 18 }: Props) {
  return <Svg width={width} height={height} />;
}
