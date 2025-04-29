import {s3Database, s3Storage} from "@hot-updater/aws";
import {bare} from "@hot-updater/bare";
import {defineConfig} from "hot-updater";

const HOT_UPDATER_S3_BUCKET_NAME = "bible25-hot-updater-storage";
const HOT_UPDATER_S3_REGION = "ap-northeast-2";
const HOT_UPDATER_S3_ACCESS_KEY_ID = "AKIAXCX7H42YLAGQTLEG";
const HOT_UPDATER_S3_SECRET_ACCESS_KEY = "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";
const HOT_UPDATER_CLOUDFRONT_DISTRIBUTION_ID = "E2X3IY4AS1I86V";

const commonOptions = {
  bucketName: HOT_UPDATER_S3_BUCKET_NAME,
  region: HOT_UPDATER_S3_REGION,
  credentials: {
    accessKeyId: HOT_UPDATER_S3_ACCESS_KEY_ID,
    secretAccessKey: HOT_UPDATER_S3_SECRET_ACCESS_KEY,
  },
};

export default defineConfig({
  build: bare({enableHermes: true}),
  storage: s3Storage(commonOptions),
  database: s3Database({
    ...commonOptions,
    cloudfrontDistributionId: HOT_UPDATER_CLOUDFRONT_DISTRIBUTION_ID,
  }),
});
