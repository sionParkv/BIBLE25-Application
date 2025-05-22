package com.clsk.media;

import android.app.Activity;
import android.view.ViewGroup;
import android.view.Gravity;
import android.widget.RelativeLayout;
import android.widget.FrameLayout;
import android.util.Log;

import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import com.facebook.react.bridge.Promise;
import com.facebook.react.bridge.WritableMap;
import com.facebook.react.bridge.Arguments;
import com.facebook.react.modules.core.DeviceEventManagerModule;

import com.google.android.gms.ads.AdListener;
import com.google.android.gms.ads.AdRequest;
import com.google.android.gms.ads.AdSize;
import com.google.android.gms.ads.AdView;
import com.google.android.gms.ads.LoadAdError;
import com.google.android.gms.ads.MobileAds;
import com.google.android.gms.ads.initialization.InitializationStatus;
import com.google.android.gms.ads.initialization.OnInitializationCompleteListener;

import androidx.annotation.NonNull;

import java.util.HashMap;
import java.util.Map;

public class AdMobBannerModule extends ReactContextBaseJavaModule {

    private static final String TAG = "AdMobBannerModule";
    private ReactApplicationContext reactContext;
    private AdView mAdView;
    private boolean isInitialized = false;

    public AdMobBannerModule(ReactApplicationContext reactContext) {
        super(reactContext);
        this.reactContext = reactContext;
    }

    @Override
    public String getName() {
        return "AdMobBannerModule";
    }

    @Override
    public Map<String, Object> getConstants() {
        final Map<String, Object> constants = new HashMap<>();
        constants.put("BANNER", "BANNER");
        constants.put("LARGE_BANNER", "LARGE_BANNER");
        constants.put("MEDIUM_RECTANGLE", "MEDIUM_RECTANGLE");
        constants.put("FULL_BANNER", "FULL_BANNER");
        constants.put("LEADERBOARD", "LEADERBOARD");
        constants.put("SMART_BANNER", "SMART_BANNER");
        return constants;
    }

    @ReactMethod
    public void initialize(Promise promise) {
        Activity currentActivity = getCurrentActivity();
        if (currentActivity == null) {
            promise.reject("ACTIVITY_NULL", "Current activity is null");
            return;
        }

        currentActivity.runOnUiThread(new Runnable() {
            @Override
            public void run() {
                MobileAds.initialize(currentActivity, new OnInitializationCompleteListener() {
                    @Override
                    public void onInitializationComplete(@NonNull InitializationStatus initializationStatus) {
                        Log.d(TAG, "AdMob initialization complete");
                        isInitialized = true;
                        promise.resolve("AdMob initialized successfully");

                        // 초기화 완료 이벤트 전송
                        sendEvent("onAdMobInitialized", null);
                    }
                });
            }
        });
    }

    @ReactMethod
    public void createBannerAd(String adUnitId, String adSize, String position, Promise promise) {
        createBannerAdWithMargin(adUnitId, adSize, position, 200, promise);
    }

    @ReactMethod
    public void createBannerAdWithMargin(String adUnitId, String adSize, String position, int topMargin, Promise promise) {
        Activity currentActivity = getCurrentActivity();
        if (currentActivity == null) {
            promise.reject("ACTIVITY_NULL", "Current activity is null");
            return;
        }

        if (!isInitialized) {
            promise.reject("NOT_INITIALIZED", "AdMob not initialized. Call initialize() first");
            return;
        }

        currentActivity.runOnUiThread(new Runnable() {
            @Override
            public void run() {
                try {
                    // 기존 AdView 제거
                    if (mAdView != null) {
                        ViewGroup parent = (ViewGroup) mAdView.getParent();
                        if (parent != null) {
                            parent.removeView(mAdView);
                        }
                        mAdView.destroy();
                    }

                    // 새 AdView 생성
                    mAdView = new AdView(currentActivity);
                    mAdView.setAdUnitId(adUnitId);
                    mAdView.setAdSize(getAdSize(adSize));

                    // AdListener 설정
                    mAdView.setAdListener(new AdListener() {
                        @Override
                        public void onAdClicked() {
                            Log.d(TAG, "Ad clicked");
                            sendEvent("onAdClicked", null);
                        }

                        @Override
                        public void onAdClosed() {
                            Log.d(TAG, "Ad closed");
                            sendEvent("onAdClosed", null);
                        }

                        @Override
                        public void onAdFailedToLoad(LoadAdError adError) {
                            Log.e(TAG, "Ad failed to load: " + adError.getMessage());
                            WritableMap params = Arguments.createMap();
                            params.putString("error", adError.getMessage());
                            params.putInt("errorCode", adError.getCode());
                            sendEvent("onAdFailedToLoad", params);
                        }

                        @Override
                        public void onAdImpression() {
                            Log.d(TAG, "Ad impression recorded");
                            sendEvent("onAdImpression", null);
                        }

                        @Override
                        public void onAdLoaded() {
                            Log.d(TAG, "Ad loaded successfully");
                            sendEvent("onAdLoaded", null);
                        }

                        @Override
                        public void onAdOpened() {
                            Log.d(TAG, "Ad opened");
                            sendEvent("onAdOpened", null);
                        }
                    });

                    // 레이아웃에 AdView 추가 (topMargin 적용)
                    addAdViewToLayoutWithMargin(position, topMargin);

                    promise.resolve("Banner ad created successfully with topMargin: " + topMargin);

                } catch (Exception e) {
                    Log.e(TAG, "Error creating banner ad", e);
                    promise.reject("CREATE_AD_ERROR", e.getMessage());
                }
            }
        });
    }

    @ReactMethod
    public void loadAd(Promise promise) {
        Activity currentActivity = getCurrentActivity();
        if (currentActivity == null) {
            promise.reject("ACTIVITY_NULL", "Current activity is null");
            return;
        }

        if (mAdView == null) {
            promise.reject("AD_VIEW_NULL", "AdView not created. Call createBannerAd() first");
            return;
        }

        currentActivity.runOnUiThread(new Runnable() {
            @Override
            public void run() {
                try {
                    AdRequest adRequest = new AdRequest.Builder().build();
                    mAdView.loadAd(adRequest);
                    promise.resolve("Ad load request sent");
                } catch (Exception e) {
                    Log.e(TAG, "Error loading ad", e);
                    promise.reject("LOAD_AD_ERROR", e.getMessage());
                }
            }
        });
    }

    @ReactMethod
    public void showBanner(Promise promise) {
        Activity currentActivity = getCurrentActivity();
        if (currentActivity == null) {
            promise.reject("ACTIVITY_NULL", "Current activity is null");
            return;
        }

        if (mAdView == null) {
            promise.reject("AD_VIEW_NULL", "AdView not created");
            return;
        }

        currentActivity.runOnUiThread(new Runnable() {
            @Override
            public void run() {
                try {
                    mAdView.setVisibility(AdView.VISIBLE);
                    promise.resolve("Banner shown");
                } catch (Exception e) {
                    promise.reject("SHOW_BANNER_ERROR", e.getMessage());
                }
            }
        });
    }

    @ReactMethod
    public void hideBanner(Promise promise) {
        Activity currentActivity = getCurrentActivity();
        if (currentActivity == null) {
            promise.reject("ACTIVITY_NULL", "Current activity is null");
            return;
        }

        if (mAdView == null) {
            promise.reject("AD_VIEW_NULL", "AdView not created");
            return;
        }

        currentActivity.runOnUiThread(new Runnable() {
            @Override
            public void run() {
                try {
                    mAdView.setVisibility(AdView.GONE);
                    promise.resolve("Banner hidden");
                } catch (Exception e) {
                    promise.reject("HIDE_BANNER_ERROR", e.getMessage());
                }
            }
        });
    }

    @ReactMethod
    public void destroyBanner(Promise promise) {
        Activity currentActivity = getCurrentActivity();
        if (currentActivity == null) {
            promise.reject("ACTIVITY_NULL", "Current activity is null");
            return;
        }

        currentActivity.runOnUiThread(new Runnable() {
            @Override
            public void run() {
                try {
                    if (mAdView != null) {
                        ViewGroup parent = (ViewGroup) mAdView.getParent();
                        if (parent != null) {
                            parent.removeView(mAdView);
                        }
                        mAdView.destroy();
                        mAdView = null;
                    }
                    promise.resolve("Banner destroyed");
                } catch (Exception e) {
                    promise.reject("DESTROY_BANNER_ERROR", e.getMessage());
                }
            }
        });
    }

    private AdSize getAdSize(String size) {
        switch (size) {
            case "BANNER":
                return AdSize.BANNER;
            case "LARGE_BANNER":
                return AdSize.LARGE_BANNER;
            case "MEDIUM_RECTANGLE":
                return AdSize.MEDIUM_RECTANGLE;
            case "FULL_BANNER":
                return AdSize.FULL_BANNER;
            case "LEADERBOARD":
                return AdSize.LEADERBOARD;
            case "SMART_BANNER":
                return AdSize.SMART_BANNER;
            default:
                return AdSize.BANNER;
        }
    }

    private void addAdViewToLayoutWithMargin(String position, int topMargin) {
        Activity currentActivity = getCurrentActivity();
        if (currentActivity == null) return;

        // 메인 스레드에서 실행되도록 보장
        currentActivity.runOnUiThread(new Runnable() {
            @Override
            public void run() {
                try {
                    ViewGroup rootView = (ViewGroup) currentActivity.findViewById(android.R.id.content);
                    if (rootView == null) return;

                    // 기존에 AdView가 다른 부모에 있다면 제거
                    if (mAdView.getParent() != null) {
                        ViewGroup parent = (ViewGroup) mAdView.getParent();
                        parent.removeView(mAdView);
                    }

                    // FrameLayout 사용으로 단순화
                    android.widget.FrameLayout.LayoutParams layoutParams =
                        new android.widget.FrameLayout.LayoutParams(
                            android.widget.FrameLayout.LayoutParams.WRAP_CONTENT,
                            android.widget.FrameLayout.LayoutParams.WRAP_CONTENT
                        );

                    // 위치 설정 (topMargin 매개변수 사용)
                    switch (position.toLowerCase()) {
                        case "top":
                            layoutParams.gravity = android.view.Gravity.TOP | android.view.Gravity.CENTER_HORIZONTAL;
                            layoutParams.topMargin = topMargin; // 사용자 지정 상단 마진
                            break;
                        case "bottom":
                        default:
                            layoutParams.gravity = android.view.Gravity.BOTTOM | android.view.Gravity.CENTER_HORIZONTAL;
                            layoutParams.bottomMargin = 50; // 하단 여백
                            break;
                    }

                    mAdView.setLayoutParams(layoutParams);

                    // 직접 루트 뷰에 추가
                    if (rootView instanceof android.widget.FrameLayout) {
                        ((android.widget.FrameLayout) rootView).addView(mAdView);
                    } else {
                        // FrameLayout이 아닌 경우 첫 번째 자식이 FrameLayout인지 확인
                        if (rootView.getChildCount() > 0 &&
                            rootView.getChildAt(0) instanceof android.widget.FrameLayout) {
                            ((android.widget.FrameLayout) rootView.getChildAt(0)).addView(mAdView);
                        } else {
                            Log.w(TAG, "Cannot add AdView: Root view is not FrameLayout");
                        }
                    }

                    Log.d(TAG, "AdView added with topMargin: " + topMargin + "px");

                } catch (Exception e) {
                    Log.e(TAG, "Error adding AdView to layout", e);
                }
            }
        });
    }

    // 기존 메서드는 호환성을 위해 유지 (기본 200px 마진 사용)
    private void addAdViewToLayout(String position) {
        addAdViewToLayoutWithMargin(position, 200);
    }

    private void sendEvent(String eventName, WritableMap params) {
        if (reactContext.hasActiveCatalystInstance()) {
            reactContext
                .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter.class)
                .emit(eventName, params);
        }
    }
}