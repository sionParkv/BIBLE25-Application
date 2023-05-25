import React, { PropsWithChildren } from 'react';
import { SafeAreaProvider, initialWindowMetrics } from 'react-native-safe-area-context';
import { NativeBaseProvider } from 'native-base';

type FrameProviderProps = PropsWithChildren<{}>;

export const FrameProvider = ({ children }: FrameProviderProps) => {
  return (
    <SafeAreaProvider initialMetrics={initialWindowMetrics}>
      <NativeBaseProvider>{children}</NativeBaseProvider>
    </SafeAreaProvider>
  );
};
