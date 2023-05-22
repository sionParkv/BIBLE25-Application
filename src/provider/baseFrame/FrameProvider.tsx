import React, {PropsWithChildren} from 'react';
import {
  SafeAreaProvider,
  initialWindowMetrics,
} from 'react-native-safe-area-context';
import {NativeBaseProvider} from 'native-base';

type FrameProviderProps = PropsWithChildren<{}>;

//https://www.npmjs.com/package/react-native-safe-area-context
//https://docs.nativebase.io/setup-provider

export const FrameProvider = ({children}: FrameProviderProps) => {
  return (
    <SafeAreaProvider initialMetrics={initialWindowMetrics}>
      <NativeBaseProvider>{children}</NativeBaseProvider>
    </SafeAreaProvider>
  );
};
