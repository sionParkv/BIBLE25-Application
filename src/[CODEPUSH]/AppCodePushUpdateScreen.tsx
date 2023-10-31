import { ImageBackground, Text, useWindowDimensions } from 'react-native';
import { DownloadProgress } from 'react-native-code-push';
import { ProgressBar } from 'react-native-paper';

export type AppCodePushUpdateScreenProps = {
  syncProgress: null | DownloadProgress;
  appVersion: string;
};

export const AppCodePushUpdateScreen = ({
  syncProgress
}: // appVersion,
AppCodePushUpdateScreenProps) => {
  const { width: deviceWidth } = useWindowDimensions();

  const isCheckingUpdate = syncProgress === null;
  const progress =
    syncProgress === null
      ? 0
      : syncProgress.receivedBytes / syncProgress.receivedBytes;

  return (
    <ImageBackground
      style={{
        flex: 1,
        justifyContent: 'flex-end',
        alignItems: 'center',
        width: deviceWidth,
        paddingHorizontal: 20,
        paddingBottom: 20
      }}
      source={require('./codePushUpdate.png')}
    >
      <Text style={{ fontSize: 14, opacity: isCheckingUpdate ? 0 : 1 }}>
        최적의 사용경험을 위해 업데이트 중입니다.
      </Text>
      <ProgressBar
        color="#2AC1BC"
        progress={progress}
        style={{
          marginTop: 8,
          height: 8,
          borderRadius: 4,
          width: deviceWidth - 40,
          backgroundColor: '#d8d8d8',
          opacity: isCheckingUpdate ? 0 : 1
        }}
      />
      <Text
        style={{
          fontSize: 10,
          alignSelf: 'flex-end',
          opacity: isCheckingUpdate ? 0 : 1
        }}
      >
        {/* v.{appVersion} */}
      </Text>
    </ImageBackground>
  );
};
