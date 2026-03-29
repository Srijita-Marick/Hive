import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.hive.roommates',
  appName: 'Hive',
  webDir: 'out',
  server: {
    url: 'https://hive-roomies.com',
    cleartext: true,
  },
  ios: {
    contentInset: 'automatic',
  },
};

export default config;
