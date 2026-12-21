export interface WooferConfig {
  name: string;
  slug: string;
  version: string;
  scheme: string;
  webUrl: string;
  orientation?: 'portrait' | 'landscape' | 'default';
  icon: string;
  splash: {
    image: string;
    backgroundColor: string;
    resizeMode: 'contain' | 'cover';
  };
  ios?: {
    bundleIdentifier: string;
    deploymentTarget: string;
    buildNumber: string;
  };
  android?: {
    package: string;
    minSdkVersion: number;
    versionCode: number;
    adaptiveIcon?: {
      foregroundImage: string;
      backgroundColor: string;
    };
  };
}

export function defineConfig(config: WooferConfig): WooferConfig {
  return config;
}
