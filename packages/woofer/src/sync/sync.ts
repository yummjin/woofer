import path from 'node:path';
import { existsSync } from 'node:fs';
import { loadConfig } from '../config/loadConfig';
import { validateAssets } from './validateAssets';
import { syncIosInfoPlist } from './ios/syncIosInfoPlist';
import { syncIosPbxproj } from './ios/syncIosPbxproj';
import { syncIosIcons } from './ios/syncIosIcons';
import { syncIosSplash } from './ios/syncIosSplash';
import { syncAndroidStrings } from './android/syncAndroidStrings';
import { syncAndroidBuildGradle } from './android/syncAndroidBuildGradle';
import { syncAndroidIcons } from './android/syncAndroidIcons';
import { syncAndroidSplash } from './android/syncAndroidSplash';

export async function sync(projectDir: string): Promise<void> {
  const config = await loadConfig(projectDir);

  if (config.ios && !existsSync(path.join(projectDir, 'ios'))) {
    console.error('ios/ 프로젝트가 없습니다. create-woofer로 먼저 생성하세요.');
    process.exit(1);
  }

  if (config.android && !existsSync(path.join(projectDir, 'android'))) {
    console.error('android/ 프로젝트가 없습니다. create-woofer로 먼저 생성하세요.');
    process.exit(1);
  }

  await validateAssets(config, projectDir);

  const iconPath = path.resolve(projectDir, config.icon);
  const splashPath = path.resolve(projectDir, config.splash.image);
  const changedFiles: string[] = [];

  if (config.ios) {
    const { bundleIdentifier, buildNumber } = config.ios;

    await syncIosInfoPlist({
      projectDir,
      appName: config.name,
      bundleIdentifier,
      version: config.version,
      buildNumber,
    });
    changedFiles.push('ios/**/Info.plist');

    await syncIosPbxproj({ projectDir, bundleIdentifier });
    changedFiles.push('ios/**/project.pbxproj');

    await syncIosIcons({ projectDir, iconPath });
    changedFiles.push('ios/**/AppIcon.appiconset/');

    await syncIosSplash({
      projectDir,
      splashPath,
      backgroundColor: config.splash.backgroundColor,
      resizeMode: config.splash.resizeMode,
    });
    changedFiles.push('ios/**/LaunchImage.imageset/');
  }

  if (config.android) {
    const { package: applicationId, versionCode } = config.android;
    const adaptiveIconForeground = config.android.adaptiveIcon
      ? path.resolve(projectDir, config.android.adaptiveIcon.foregroundImage)
      : undefined;

    await syncAndroidStrings({ projectDir, appName: config.name });
    changedFiles.push('android/app/src/main/res/values/strings.xml');

    await syncAndroidBuildGradle({
      projectDir,
      applicationId,
      versionCode,
      versionName: config.version,
    });
    changedFiles.push('android/app/build.gradle.kts');

    await syncAndroidIcons({ projectDir, iconPath, adaptiveIconForeground });
    changedFiles.push('android/app/src/main/res/mipmap-*/ic_launcher.png');

    await syncAndroidSplash({ projectDir, splashPath });
    changedFiles.push('android/app/src/main/res/drawable/splash.png');
  }

  console.log('sync 완료. 변경된 파일:');
  for (const file of changedFiles) {
    console.log(`  - ${file}`);
  }
}
