import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createDrawerNavigator } from '@react-navigation/drawer';
import Header from '../layout/header';
import { route } from '../../utils';
import DrawerLayout from '../layout/drawer';

export const Navigator = () => {
  const Drawer = createDrawerNavigator();
  return (
    <NavigationContainer>
      <Drawer.Navigator
        initialRouteName="Home"
        drawerContent={(props) => DrawerLayout({ props })}
        screenOptions={{ header: (props) => Header({ props }) }}
      >
        {route.map(({ name, component }) => (
          <Drawer.Screen key={name} name={name} component={component} />
        ))}
      </Drawer.Navigator>
    </NavigationContainer>
  );
};
