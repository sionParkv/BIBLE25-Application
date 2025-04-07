export const API_CONFIG = {
    BIBLE25_BACKEND_URL: process.env.BIBLE25_BACKEND_URL,
    BIBLE25_USER_API: process.env.BIBLE25_USER_API ,
    BIBLE25_POINT_API: process.env.BIBLE25_POINT_API,
};

// 네이버 관련 설정
export const NAVER_CONFIG = {
    CONSUMER_KEY: process.env.NAVER_CONSUMER_KEY,
    CONSUMER_SECRET: process.env.NAVER_CONSUMER_SECRET ,
    APP_NAME: process.env.NAVER_APP_NAME,
    SERVICE_URL_SCHEME_IOS: process.env.NAVER_SERVICE_URL_SCHEME_IOS ,
    DISABLE_NAVER_APP_AUTH_IOS: process.env.NAVER_DISABLE_APP_AUTH_IOS ,
};

// 다우기술 API 관련 설정
export const DAWU_API_CONFIG = {
    BASE_URL: "https://box-api.addcon.co.kr" ,
    PARTNER_CODE: "PADBJZ" ,
    API_KEY: "V0SMlvCxHogSgFUwqhz8yv8JhrS72k59" ,
    ENCRYPTION_KEY: "KP9NjUi1RpNobLP539OlOxNIRXfFhwE7",
    ENCRYPTION_IV: "KP9NjUi1RpNobLP5",
};

// 앱 관련 설정
export const APP_CONFIG = {
    MINIMUM_POINTS_REQUIRED: parseInt(process.env.MINIMUM_POINTS_REQUIRED || '1000', 10),
};

// 인증 토큰 캐싱을 위한 객체
export const AUTH_CACHE = {
    accessToken: null,
    tokenExpireTime: 0,
};