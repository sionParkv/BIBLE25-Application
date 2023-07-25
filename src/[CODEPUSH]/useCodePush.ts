import { useEffect, useState } from 'react';
import CodePush, { DownloadProgress } from 'react-native-code-push';

const useCodePush = () => {
  const [isUpdating, setIsUpdating] = useState(true);
  const [syncProgress, setSyncProgress] = useState<DownloadProgress | null>(
    null
  );
  const [codePushAppVersion, setCodePushAppVersion] = useState<string>('');

  useEffect(() => {
    const checkAndGetCodePush = async () => {
      try {
        const update = await CodePush.checkForUpdate();

        console.log(update);
        // 필수(mandatory) 업데이트가 존재하는 경우 업데이트 프로세스 실행
        if (update && update?.isMandatory) {
          setCodePushAppVersion(update.appVersion);
          const newPackage = await update.download((progress) => {
            setSyncProgress(progress);
          });
          await newPackage.install(CodePush.InstallMode.IMMEDIATE);
          setTimeout(() => {
            CodePush.allowRestart();
          }, 3000);
          return;
        }
        // 필수(mandatory) 업데이트가 존재하지 않는 경우 isUpdating 상태 false로 변경
        setIsUpdating(false);
        return;
      } catch (err) {
        setIsUpdating(false);
      }
    };

    checkAndGetCodePush();
  }, []);

  return { isUpdating, syncProgress, codePushAppVersion };
};

export default useCodePush;
