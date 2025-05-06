// services/AudioPlayerService.ts
import TrackPlayer, {
    Capability,
    AppKilledPlaybackBehavior,
    Event
} from 'react-native-track-player';

import { defaultStorage } from '../utils/mmkv';
import { Platform } from 'react-native';
import {bibleAudioList} from "./PlaybackService";

// TrackPlayer 초기화 함수
export const setupPlayer = async (): Promise<boolean> => {
    try {
        // TrackPlayer가 이미 설정되어 있는지 확인
        let isSetup = false;
        try {
            isSetup = await TrackPlayer.isServiceRunning();
        } catch (error) {
            isSetup = false;
        }

        if (!isSetup) {
            await TrackPlayer.setupPlayer({
                autoHandleInterruptions: false,
                waitForBuffer: true
            });
        }

        // 플레이어 옵션 업데이트
        await TrackPlayer.updateOptions({
            capabilities: [
                Capability.Play,
                Capability.Pause,
                Capability.Stop,
                Capability.SeekTo,
                Capability.Skip,
            ],
            compactCapabilities: [
                Capability.Play,
                Capability.Pause,
            ],
            // 안드로이드 특화 설정
            android: {
                // 백그라운드 재생 유지를 위한 핵심 설정
                // @ts-ignore - AppKilledPlaybackBehavior가 TrackPlayer 4.x에서 이름이 변경될 수 있음
                appKilledPlaybackBehavior: TrackPlayer.AppKilledPlaybackBehavior?.ContinuePlayback ?? 0,
                alwaysPauseOnInterruption: false,
                stoppingAppPausesPlayback: false,
            },
            // 알림 설정
            notification: {
                channel: {
                    id: 'bible-audio',
                    name: '성경 오디오',
                    importance: 'high',
                },
                stopWithApp: false,
            }
        });

        return true;
    } catch (error) {
        console.error('TrackPlayer 초기화 실패:', error);
        return false;
    }
};

// 오디오 URL 생성 함수
export const getSoundUrl = (book: number, jang: number): string => {
    const baseUrl = process.env.AUDIO_BASE_URL || 'https://your-audio-url.com/';
    return `${baseUrl}${bibleAudioList[book - 1]}${String(jang).padStart(3, '0')}.mp3`;
};

// 재생 속도 변경 함수
export const changePlaybackSpeed = async (currentSpeed: number): Promise<number> => {
    let newSpeed = 1;
    if (currentSpeed === 1) {
        newSpeed = 1.2;
    } else if (currentSpeed === 1.2) {
        newSpeed = 1.5;
    } else if (currentSpeed === 1.5) {
        newSpeed = 1;
    }

    try {
        await TrackPlayer.setRate(newSpeed);
        defaultStorage.set("last_audio_speed", newSpeed);
        return newSpeed;
    } catch (error) {
        console.error('속도 변경 오류:', error);
        return currentSpeed; // 변경 실패 시 현재 속도 반환
    }
};

// 배속 이름 가져오기
export const getSpeedName = (speed: number): string => {
    switch (speed) {
        case 1:
            return '1';
        case 1.2:
            return '2';
        case 1.5:
            return '4';
        default:
            return '1';
    }
};

// 자동 다음 장 설정 토글
export const toggleAutoNextChapter = (currentValue: boolean): boolean => {
    const newValue = !currentValue;
    defaultStorage.set("auto_next_chapter_enabled", newValue);
    return newValue;
};

// 사용자 설정 불러오기
export const loadUserPreferences = () => {
    const soundSpeed = defaultStorage.getNumber("last_audio_speed") ?? 1;
    const autoNextEnabled = defaultStorage.getBoolean("auto_next_chapter_enabled") ?? true;

    return {
        soundSpeed,
        autoNextEnabled
    };
};

// 트랙 로드 함수
export const loadTrack = async (book: number, jang: number): Promise<boolean> => {
    try {
        await TrackPlayer.reset();

        await TrackPlayer.add({
            id: 'bible',
            url: getSoundUrl(book, jang),
            title: `${bibleAudioList[book - 1]} ${jang}`,
            artist: 'Bible Audio',
            artwork: require('../assets/img/bibile25.png'),
        });

        return true;
    } catch (error) {
        console.error('트랙 로딩 실패:', error);
        return false;
    }
};