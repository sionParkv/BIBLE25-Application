import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import HeaderLayout from '../layout/header/header';
import { route } from '../../utils';
import DrawerLayout from '../layout/drawer/drawer';

export const Navigator = () => {
  const Drawer = createDrawerNavigator();
  const Stack = createNativeStackNavigator();
  return (
    <NavigationContainer>
      <Drawer.Navigator
        initialRouteName="BibleScreen"
        drawerContent={(props) => DrawerLayout({ props })}
        screenOptions={{ header: (props) => HeaderLayout({ props }), drawerType: 'front' }}
      >
        {route.map(({ name, component }) => (
          <Stack.Screen key={name} name={name} component={component} />
        ))}
      </Drawer.Navigator>
    </NavigationContainer>
  );
};
