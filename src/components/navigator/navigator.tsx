import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createDrawerNavigator } from '@react-navigation/drawer';
import {
  CardStyleInterpolators,
  createStackNavigator
} from '@react-navigation/stack';
import DrawerLayout from '../layout/drawer/drawer';
import { route } from '../../utils';
import HeaderBackButton from '../section/headerBackButton';

const DrawerNavigator = () => {
  const Drawer = createDrawerNavigator();
  return (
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
    </Drawer.Navigator>
  );
};

export const AppNavigator = () => {
  const Stack = createStackNavigator();

  return (
    //  /<NavigationContainer independent={true}>
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        cardStyle: { backgroundColor: '#fff' },
        cardStyleInterpolator: CardStyleInterpolators.forHorizontalIOS
      }}
    >
      <Stack.Screen
        key={'DrawerScreens'}
        name={'DrawerScreens'}
        component={DrawerNavigator}
      />
      <Stack.Screen
        key={route[1].name}
        name={route[1].name}
        component={route[1].component}
        options={{ header: () => <HeaderBackButton />, headerShown: false }}
      />
      <Stack.Screen
        key={route[2].name}
        name={route[2].name}
        component={route[2].component}
        options={{ header: () => <HeaderBackButton />, headerShown: false }}
      />
      <Stack.Screen
        key={route[3].name}
        name={route[3].name}
        component={route[3].component}
        options={{ header: () => <HeaderBackButton />, headerShown: false }}
      />
      <Stack.Screen
        key={route[4].name}
        name={route[4].name}
        component={route[4].component}
        options={{ header: () => <HeaderBackButton />, headerShown: false }}
      />
      <Stack.Screen
        key={route[5].name}
        name={route[5].name}
        component={route[5].component}
        options={{ header: () => <HeaderBackButton />, headerShown: false }}
      />
      <Stack.Screen
        key={route[6].name}
        name={route[6].name}
        component={route[6].component}
        options={{ header: () => <HeaderBackButton />, headerShown: false }}
      />
      <Stack.Screen
        key={route[7].name}
        name={route[7].name}
        component={route[7].component}
        options={{ header: () => <HeaderBackButton />, headerShown: false }}
      />
      <Stack.Screen
        key={route[8].name}
        name={route[8].name}
        component={route[8].component}
        options={{ header: () => <HeaderBackButton />, headerShown: false }}
      />
      <Stack.Screen
        key={route[9].name}
        name={route[9].name}
        component={route[9].component}
        options={{ header: () => <HeaderBackButton />, headerShown: false }}
      />
      <Stack.Screen
        key={route[10].name}
        name={route[10].name}
        component={route[10].component}
        options={{ header: () => <HeaderBackButton />, headerShown: false }}
      />
      <Stack.Screen
        key={route[11].name}
        name={route[11].name}
        component={route[11].component}
        options={{ header: () => <HeaderBackButton />, headerShown: false }}
      />
      <Stack.Screen
        key={route[12].name}
        name={route[12].name}
        component={route[12].component}
        options={{ header: () => <HeaderBackButton />, headerShown: false }}
      />
      <Stack.Screen
        key={route[13].name}
        name={route[13].name}
        component={route[13].component}
        options={{ header: () => <HeaderBackButton />, headerShown: false }}
      />
      <Stack.Screen
        key={route[14].name}
        name={route[14].name}
        component={route[14].component}
        options={{ header: () => <HeaderBackButton />, headerShown: false }}
      />
      <Stack.Screen
        key={route[15].name}
        name={route[15].name}
        component={route[15].component}
        options={{ header: () => <HeaderBackButton />, headerShown: false }}
      />
      <Stack.Screen
        key={route[16].name}
        name={route[16].name}
        component={route[16].component}
        options={{ header: () => <HeaderBackButton />, headerShown: false }}
      />
      <Stack.Screen
        key={route[17].name}
        name={route[17].name}
        component={route[17].component}
        options={{ header: () => <HeaderBackButton />, headerShown: false }}
      />
      <Stack.Screen
        key={route[18].name}
        name={route[18].name}
        component={route[18].component}
        options={{ header: () => <HeaderBackButton />, headerShown: false }}
      />
      <Stack.Screen
        key={route[19].name}
        name={route[19].name}
        component={route[19].component}
        options={{ header: () => <HeaderBackButton />, headerShown: false }}
      />
      <Stack.Screen
        key={route[20].name}
        name={route[20].name}
        component={route[20].component}
        options={{ header: () => <HeaderBackButton />, headerShown: false }}
      />
      <Stack.Screen
        key={route[21].name}
        name={route[21].name}
        component={route[21].component}
        options={{ header: () => <HeaderBackButton />, headerShown: false }}
      />
      <Stack.Screen
        key={route[22].name}
        name={route[22].name}
        component={route[22].component}
        options={{ header: () => <HeaderBackButton />, headerShown: false }}
      />

      <Stack.Screen
        key={route[23].name}
        name={route[23].name}
        component={route[23].component}
        options={{ header: () => <HeaderBackButton />, headerShown: false }}
      />
      <Stack.Screen
        key={route[24].name}
        name={route[24].name}
        component={route[24].component}
        options={{ header: () => <HeaderBackButton />, headerShown: false }}
      />
      <Stack.Screen
        key={route[25].name}
        name={route[25].name}
        component={route[25].component}
        options={{ header: () => <HeaderBackButton />, headerShown: false }}
      />
      <Stack.Screen
        key={route[26].name}
        name={route[26].name}
        component={route[26].component}
        options={{ header: () => <HeaderBackButton />, headerShown: false }}
      />
      <Stack.Screen
        key={route[27].name}
        name={route[27].name}
        component={route[27].component}
        options={{ header: () => <HeaderBackButton />, headerShown: false }}
      />
      <Stack.Screen
        key={route[28].name}
        name={route[28].name}
        component={route[28].component}
        options={{ header: () => <HeaderBackButton />, headerShown: false }}
      />
    </Stack.Navigator>
    // </NavigationContainer>
  );
};
