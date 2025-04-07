<<<<<<< HEAD
import React from "react";
import { View } from "react-native";
import { BannerAd, BannerAdSize } from "react-native-google-mobile-ads";
=======
import React, { useEffect, useState } from "react";
import { View, StyleSheet, ActivityIndicator } from "react-native";
import {
    BannerAd,
    BannerAdSize,
    AdEventType,
} from "react-native-google-mobile-ads";
>>>>>>> 1b82a3c2ed8e1c4255598cb4512fb5e3d620a312

const RetryBannerAd = () => {
    const adUnitId = "ca-app-pub-1162719494234001/2683008272";
    const [isLoading, setIsLoading] = useState(true);
    const [adFailedToLoad, setAdFailedToLoad] = useState(false);

    const handleAdEvent = (type) => {
        if (type === AdEventType.LOADED) {
            setIsLoading(false);
            setAdFailedToLoad(false);
        } else if (type === AdEventType.ERROR) {
            setIsLoading(false);
            setAdFailedToLoad(true);
        }
    };

    return (
        <View style={styles.container}>
            {isLoading && (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="small" color="#0000ff" />
                </View>
            )}

            <View style={styles.adContainer}>
                <BannerAd
                    unitId={adUnitId}
                    size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
                    requestOptions={{
                        requestNonPersonalizedAdsOnly: true,
                    }}
                    onAdLoaded={() => handleAdEvent(AdEventType.LOADED)}
                    onAdFailedToLoad={() => handleAdEvent(AdEventType.ERROR)}
                />
            </View>

            {adFailedToLoad && <View style={styles.adSpaceFailed} />}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        width: '100%',
        alignItems: 'center',
        marginVertical: 4,
        height: '100%',
    },
    loadingContainer: {
        height: 50,
        width: '100%',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#f8f8f8',
    },
    adContainer: {
        width: '100%',
        alignItems: 'center',
    },
    adSpaceFailed: {
        height: 2,
    }
});

export default RetryBannerAd;