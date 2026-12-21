import { describe, it, expect } from 'vitest';
import { defineConfig } from '../../packages/woofer/src/config/defineConfig';

describe('defineConfig', () => {
  it('유효한 설정 객체를 전달하면 그대로 반환해야 한다', () => {
    // given
    const input = {
      name: 'My App',
      slug: 'my-app',
      version: '1.0.0',
      scheme: 'myapp',
      webUrl: 'https://my-app.vercel.app',
      orientation: 'portrait' as const,
      icon: './assets/icon.png',
      splash: {
        image: './assets/splash.png',
        backgroundColor: '#ffffff',
        resizeMode: 'contain' as const,
      },
      ios: {
        bundleIdentifier: 'com.example.myapp',
        deploymentTarget: '15.0',
        buildNumber: '1',
      },
      android: {
        package: 'com.example.myapp',
        minSdkVersion: 26,
        versionCode: 1,
      },
    };

    // when
    const result = defineConfig(input);

    // then
    expect(result).toEqual(input);
  });
});
