import {
  CardStyleInterpolators,
  createStackNavigator
} from '@react-navigation/stack';

import { createDrawerNavigator } from '@react-navigation/drawer';
import ReactNativeIdfaAaid from '@sparkfabrik/react-native-idfa-aaid';
import axios from 'axios';
import React, { useEffect, useState } from 'react';
import { route } from '../../utils';
import DrawerLayout from '../layout/drawer/drawer';
import HeaderBackButton from '../section/headerBackButton';

const DrawerNavigator = () => {
  const Drawer = createDrawerNavigator();
  const [isAdid, setIsAdid] = useState<boolean>(false);
  useEffect(() => {
    (async () => {
      const adid = await ReactNativeIdfaAaid.getAdvertisingInfo();
      const response = await axios.get(
        `https://bible25backend.givemeprice.co.kr/login/finduser`,
        {
          params: { adid: adid.id }
        }
      );
      response.data ? setIsAdid(true) : setIsAdid(false);
    })();
    return () => {};
  }, []);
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
      {isAdid ? (
        <Drawer.Screen
          key={route[0].name}
          name={route[0].name}
          component={route[0].component}
        />
      ) : (
        <Drawer.Screen
          key={route[34].name}
          name={route[34].name}
          component={route[34].component}
        />
      )}
      <Drawer.Screen
        key={route[9].name}
        name={route[9].name}
        component={route[9].component}
      />
    </Drawer.Navigator>
  );
};

export const AppNavigator = () => {
  const Stack = createStackNavigator();

  return (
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
        key={route[0].name}
        name={route[0].name}
        component={route[0].component}
      />
      <Stack.Screen
        key={route[1].name}
        name={route[1].name}
        component={route[1].component}
      />
      <Stack.Screen
        key={route[2].name}
        name={route[2].name}
        component={route[2].component}
      />
      <Stack.Screen
        key={route[3].name}
        name={route[3].name}
        component={route[3].component}
      />
      <Stack.Screen
        key={route[4].name}
        name={route[4].name}
        component={route[4].component}
      />
      <Stack.Screen
        key={route[5].name}
        name={route[5].name}
        component={route[5].component}
      />
      <Stack.Screen
        key={route[6].name}
        name={route[6].name}
        component={route[6].component}
      />
      <Stack.Screen
        key={route[7].name}
        name={route[7].name}
        component={route[7].component}
      />
      <Stack.Screen
        key={route[8].name}
        name={route[8].name}
        component={route[8].component}
      />
      <Stack.Screen
        key={route[9].name}
        name={route[9].name}
        component={route[9].component}
      />
      <Stack.Screen
        key={route[10].name}
        name={route[10].name}
        component={route[10].component}
      />
      <Stack.Screen
        key={route[11].name}
        name={route[11].name}
        component={route[11].component}
        options={{
          header: () => <HeaderBackButton />,
          headerShown: false
        }}
      />
      <Stack.Screen
        key={route[12].name}
        name={route[12].name}
        component={route[12].component}
      />
      <Stack.Screen
        key={route[13].name}
        name={route[13].name}
        component={route[13].component}
      />
      <Stack.Screen
        key={route[14].name}
        name={route[14].name}
        component={route[14].component}
      />
      <Stack.Screen
        key={route[15].name}
        name={route[15].name}
        component={route[15].component}
      />
      <Stack.Screen
        key={route[16].name}
        name={route[16].name}
        component={route[16].component}
      />
      <Stack.Screen
        key={route[17].name}
        name={route[17].name}
        component={route[17].component}
      />
      <Stack.Screen
        key={route[18].name}
        name={route[18].name}
        component={route[18].component}
      />
      <Stack.Screen
        key={route[19].name}
        name={route[19].name}
        component={route[19].component}
      />
      <Stack.Screen
        key={route[20].name}
        name={route[20].name}
        component={route[20].component}
      />
      <Stack.Screen
        key={route[21].name}
        name={route[21].name}
        component={route[21].component}
      />
      <Stack.Screen
        key={route[22].name}
        name={route[22].name}
        component={route[22].component}
      />

      <Stack.Screen
        key={route[23].name}
        name={route[23].name}
        component={route[23].component}
      />
      <Stack.Screen
        key={route[24].name}
        name={route[24].name}
        component={route[24].component}
      />
      <Stack.Screen
        key={route[25].name}
        name={route[25].name}
        component={route[25].component}
      />
      <Stack.Screen
        key={route[26].name}
        name={route[26].name}
        component={route[26].component}
      />
      <Stack.Screen
        key={route[27].name}
        name={route[27].name}
        component={route[27].component}
      />
      <Stack.Screen
        key={route[28].name}
        name={route[28].name}
        component={route[28].component}
      />
      <Stack.Screen
        key={route[29].name}
        name={route[29].name}
        component={route[29].component}
        // options={{ header: () => <HeaderBackButton />, headerShown: false }}
      />
      <Stack.Screen
        key={route[30].name}
        name={route[30].name}
        component={route[30].component}
      />
      <Stack.Screen
        key={route[31].name}
        name={route[31].name}
        component={route[31].component}
      />
      <Stack.Screen
        key={route[32].name}
        name={route[32].name}
        component={route[32].component}
      />
      <Stack.Screen
        key={route[33].name}
        name={route[33].name}
        component={route[33].component}
      />
      <Stack.Screen
        key={route[34].name}
        name={route[34].name}
        component={route[34].component}
      />
    </Stack.Navigator>
    // </NavigationContainer>
  );
};
