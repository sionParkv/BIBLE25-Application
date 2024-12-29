import React, { memo } from 'react';
import { View } from 'react-native';
import {AdPopcornNativeView} from "../../native/AdPopcornNative.ts";



const AdView = memo(() => (
    <View style={{ width: '100%' }}>
        <AdPopcornNativeView
            style={{ width: '100%', height: 80 }}
            placementId="4H8Bn3n05bzACG1"
            appKey="755912846"
            nativeWidth={410}
            nativeHeight={85}
        />
    </View>
));

export default AdView;