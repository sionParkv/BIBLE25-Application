import { useIsFocused } from "@react-navigation/native";
import { useCallback, useEffect, useState } from "react";
import { bibleSetting, defineSQL, fetchSql } from "../../../utils";
import FooterLayout from "../../layout/footer/footer";
import ReadingHeaderLayout from "../../layout/header/readingHeader";
import New from "./_side/new";
import Old from "./_side/old";
import SettingSidePage from "./_side/setting";
import { Platform, View } from "react-native";
import BannerAdMain from "../../../adforus/BannerAdMain";

export default function ReadingBibleScreen() {
  const [menuIndex, setMenuIndex] = useState<number>(0);
  const [mark, setmark] = useState<any>(null);
  const isFocused = useIsFocused();
  const onMenuChange = useCallback(
    (index: number) => {
      setMenuIndex(index);
    },
    [menuIndex]
  );
  const settingSelectSql = `${defineSQL(["*"], "SELECT", "reading_table", {
    WHERE: { read: "?" },
  })}`;
  useEffect(() => {
    if (isFocused) {
      console.log(isFocused);
      fetchSql(bibleSetting, settingSelectSql, ["true"]).then((res) => {
        setmark(res);
      });
    }
  }, [isFocused]);
  const handleChangeUpdateData = async () => {
    const data = await fetchSql(bibleSetting, settingSelectSql, ["true"]);
    console.log(data);
    setmark(data);
  };

  return (
    <>
      <ReadingHeaderLayout
        {...{
          list: ["구약", "신약", "설정"],
          menuIndex,
          onMenuChange,
        }}
      />
      {/* {Platform.OS === "android" && (
        <View style={{ marginTop: 15 }}>
          <BannerAdMain />
        </View>
      )} */}
      {menuIndex === 0 ? (
        <>
          {isFocused && mark && <Old readState={mark} menuIndex={menuIndex} />}
        </>
      ) : menuIndex === 1 ? (
        <>
          {isFocused && mark && <New readState={mark} menuIndex={menuIndex} />}
        </>
      ) : (
        <SettingSidePage readState={mark} onTrigger={handleChangeUpdateData} />
      )}
      <FooterLayout />
    </>
  );
}
