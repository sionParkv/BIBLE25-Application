import React from 'react';
import { View} from 'react-native';
import { BannerAd, BannerAdSize, TestIds } from 'react-native-google-mobile-ads';

const BannerAdComponent = () => {
    const adUnitId = 'ca-app-pub-1162719494234001/2683008272';

    return (
        <View>
            <BannerAd unitId={adUnitId} size={'FULL_BANNER'} />
        </View>
    );
};

export default BannerAdComponent;