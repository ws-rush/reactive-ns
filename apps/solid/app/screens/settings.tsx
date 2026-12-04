import { createSignal } from 'solid-js';
import { Application } from '@nativescript/core';
import { Header } from '../components/header';
import { BottomNavigation } from '../components/bottom-navigation';
import { SettingsBody } from '../components/settings-body';

export function Settings() {
  const [notifications, setNotifications] = createSignal(true);
  const [isDark, setIsDark] = createSignal(
    Application.getRootView()?.cssClasses.has('ns-dark')
      ?? Application.primaryWindow?.systemAppearance() === 'dark'
  );
  const [autoplay, setAutoplay] = createSignal(true);
  const [wifiOnly, setWifiOnly] = createSignal(false);
  const [biometrics, setBiometrics] = createSignal(false);
  const [cacheCleared, setCacheCleared] = createSignal(false);

  const toggleDarkMode = (val: boolean) => {
    setIsDark(val);
    Application.systemAppearanceChanged(Application.getRootView(), val ? 'dark' : 'light');
  };

  const handleClearCache = () => {
    setCacheCleared(true);
  };

  return (
    <page>
      <Header title="Settings" />
      <gridlayout rows="*, auto" height="100%">
        <scrollview row="0" class="bg-[#fafafa] dark:bg-[#1a1a1a]">
      <SettingsBody
        notifications={notifications()}
        setNotifications={setNotifications}
        isDark={isDark()}
        toggleDarkMode={toggleDarkMode}
        autoplay={autoplay()}
        setAutoplay={setAutoplay}
        wifiOnly={wifiOnly()}
        setWifiOnly={setWifiOnly}
        biometrics={biometrics()}
        setBiometrics={setBiometrics}
        cacheCleared={cacheCleared()}
        onClearCache={handleClearCache}
      />
        </scrollview>
        <gridlayout row="1">
          <BottomNavigation currentTab="settings" />
        </gridlayout>
      </gridlayout>
    </page>
  );
}

export default Settings;
