import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.hive.roommates',
  appName: 'Hive',
  webDir: 'out',
  server: {
    url: process.env.NODE_ENV === 'production' ? 'https://hive-roomies.com' : 'http://localhost:3000',
    cleartext: true,
  },
  ios: {
    contentInset: 'automatic',
  },
};

export default config;
