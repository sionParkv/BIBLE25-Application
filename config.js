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
    BASE_URL: process.env.DAWU_BASE_URL ,
    PARTNER_CODE: process.env.DAWU_PARTNER_CODE ,
    API_KEY: process.env.DAWU_API_KEY ,
    ENCRYPTION_KEY: process.env.DAWU_ENCRYPTION_KEY,
    ENCRYPTION_IV: process.env.DAWU_ENCRYPTION_IV,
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