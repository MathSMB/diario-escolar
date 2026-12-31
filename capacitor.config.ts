/// <reference types="@capacitor/local-notifications" />
import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.refugiofamiliar.app',
  appName: 'Refúgio Familiar',
  webDir: 'dist',
  plugins: {
    LocalNotifications: {
      smallIcon: 'ic_stat_refugio',
      iconColor: '#BC7C67',
    },
  },
};

export default config;
