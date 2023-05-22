import React from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import Header from '../layout/header';
import {route} from '../../utils';

export const Navigator = () => {
  const Stack = createNativeStackNavigator();

  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Home" screenOptions={{header: Header}}>
        {route.map(obj => (
          <Stack.Screen
            key={obj.name}
            name={obj.name}
            component={obj.component}
          />
        ))}
      </Stack.Navigator>
    </NavigationContainer>
  );
};
