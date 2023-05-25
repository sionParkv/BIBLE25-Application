import React from 'react';
import { Box, StatusBar } from 'native-base';
import { DrawerHeaderProps } from '@react-navigation/drawer';
import { useBaseStyle } from '../../../hooks/style/useBaseStyle';
import HomeHeader from './@form/homeHeader';
import SectionHeader from './@form/sectionHeader';
interface Props {
  props: DrawerHeaderProps;
}

export default function Header({ props }: Props) {
  const { color } = useBaseStyle();
  const { toggleDrawer, goBack } = props.navigation;

  const RouteComponent = () => {
    const { name } = props.route;

    switch (name) {
      case 'HomeScreen':
        return <HomeHeader toggleDrawer={toggleDrawer} />;
      case 'BibleScreen':
        return <SectionHeader toggleDrawer={toggleDrawer} goBack={goBack} />;
      default:
        return <></>;
    }
  };

  return (
    <>
      <StatusBar barStyle="light-content" />
      <Box safeAreaTop bg={color.status} />
      <RouteComponent />
    </>
  );
}
