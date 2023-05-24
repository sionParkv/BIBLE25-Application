import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createDrawerNavigator } from '@react-navigation/drawer';
import HeaderLayout from '../layout/header';
import { route } from '../../utils';
import DrawerLayout from '../layout/drawer';

export const Navigator = () => {
  const Drawer = createDrawerNavigator();
  return (
    <NavigationContainer>
      <Drawer.Navigator
        initialRouteName="HomeScreen"
        drawerContent={(props) => DrawerLayout({ props })}
        screenOptions={{ header: (props) => HeaderLayout({ props }), drawerType: 'front' }}
      >
        {route.map(({ name, component }) => (
          <Drawer.Screen key={name} name={name} component={component} />
        ))}
      </Drawer.Navigator>
    </NavigationContainer>
  );
};
