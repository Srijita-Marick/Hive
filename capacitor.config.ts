import type { CapacitorConfig } from '@capacitor/cli';

const devUrl = process.env.CAP_DEV_URL;

const config: CapacitorConfig = {
  appId: 'com.hive.roommates',
  appName: 'Hive',
  webDir: 'public',
  server: {
    url: devUrl || 'https://hive-roomies.com',
    cleartext: !!devUrl,
    errorPath: '/offline.html',
  },
  ios: {
    contentInset: 'never',
    backgroundColor: '#1E293B',
  },
};

export default config;
