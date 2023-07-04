import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import DrawerLayout from '../layout/drawer/drawer';
import { route } from '../../utils';

const Drawer = createDrawerNavigator();
// ! 고정 요소들은 map 제거 요청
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
          swipeEnabled: false
        }}
      >
        <Drawer.Screen
          key={route[0].name}
          name={route[0].name}
          component={route[0].component}
        />
        <Drawer.Screen
          key={route[1].name}
          name={route[1].name}
          component={route[1].component}
        />
        <Drawer.Screen
          key={route[2].name}
          name={route[2].name}
          component={route[2].component}
        />
        <Drawer.Screen
          key={route[3].name}
          name={route[3].name}
          component={route[3].component}
        />
        <Drawer.Screen
          key={route[4].name}
          name={route[4].name}
          component={route[4].component}
        />
        <Drawer.Screen
          key={route[5].name}
          name={route[5].name}
          component={route[5].component}
        />
        <Drawer.Screen
          key={route[6].name}
          name={route[6].name}
          component={route[6].component}
        />
        <Drawer.Screen
          key={route[7].name}
          name={route[7].name}
          component={route[7].component}
        />
        <Drawer.Screen
          key={route[8].name}
          name={route[8].name}
          component={route[8].component}
        />
        <Drawer.Screen
          key={route[9].name}
          name={route[9].name}
          component={route[9].component}
        />
        <Drawer.Screen
          key={route[10].name}
          name={route[10].name}
          component={route[10].component}
        />
        <Drawer.Screen
          key={route[11].name}
          name={route[11].name}
          component={route[11].component}
        />
        <Drawer.Screen
          key={route[12].name}
          name={route[12].name}
          component={route[12].component}
        />
        <Drawer.Screen
          key={route[13].name}
          name={route[13].name}
          component={route[13].component}
        />
        <Drawer.Screen
          key={route[14].name}
          name={route[14].name}
          component={route[14].component}
        />
        <Drawer.Screen
          key={route[15].name}
          name={route[15].name}
          component={route[15].component}
        />
        <Drawer.Screen
          key={route[16].name}
          name={route[16].name}
          component={route[16].component}
        />
        <Drawer.Screen
          key={route[17].name}
          name={route[17].name}
          component={route[17].component}
        />
      </Drawer.Navigator>
    </NavigationContainer>
  );
};
