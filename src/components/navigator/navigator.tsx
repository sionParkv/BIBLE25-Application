import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import DrawerLayout from '../layout/drawer/drawer';
import { route } from '../../utils';

const Drawer = createDrawerNavigator();

export const Navigator = () => {
  const Stack = createNativeStackNavigator();
  return (
    <NavigationContainer>
      <Drawer.Navigator
        initialRouteName="HomeScreen"
        backBehavior="history"
        drawerContent={(props) => DrawerLayout({ props })}
        screenOptions={{
          header: () => {
            return <></>;
          },
          drawerType: 'front',
          swipeEnabled: false,
        }}
      >
        {route.map(({ name, component }) => (
          <Drawer.Screen key={name} name={name} component={component} />
        ))}
      </Drawer.Navigator>
    </NavigationContainer>
  );
};
