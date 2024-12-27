//
//  IDFA.m
//  bible_app_project
//
//  Created by JEONGYEONG on 2024/12/11.
//
#import <React/RCTBridgeModule.h>
@interface RCT_EXTERN_MODULE(IDFAModule, NSObject)
RCT_EXTERN_METHOD(getIDFA:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject)
@end