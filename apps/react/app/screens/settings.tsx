import { useState } from 'react';
import { Application } from '@nativescript/core';
import { document } from 'dominative';
import { Header } from '../components/header';
import { BottomNavigation } from '../components/bottom-navigation';
import { SettingsBody } from '../components/settings-body';

export function Settings() {
  const [notifications, setNotifications] = useState(true);
  const [isDark, setIsDark] = useState(
    () => Application.primaryWindow?.systemAppearance() === 'dark'
  );
  const [autoplay, setAutoplay] = useState(true);
  const [wifiOnly, setWifiOnly] = useState(false);
  const [biometrics, setBiometrics] = useState(false);
  const [cacheCleared, setCacheCleared] = useState(false);

  const toggleDarkMode = (val: boolean) => {
    setIsDark(val);
    try {
      const root: any = document.documentElement || document.body;
      if (root?.classList?.add) {
        if (val) {
          root.classList.add('ns-dark');
        } else {
          root.classList.remove('ns-dark');
        }
      } else if (root) {
        const current = root.className || '';
        root.className = val
          ? `${current} ns-dark`.trim()
          : current.replace(/\bns-dark\b/g, '').trim();
      }
    } catch {
      // Theme classes are best-effort on platforms without a DOM classList bridge.
    }
  };

  const handleClearCache = () => {
    setCacheCleared(true);
  };

  return (
    <page>
      <Header title="Settings" />
      <gridlayout rows="*, auto" height="100%">
        <scrollview row="0" className="bg-[#fafafa] dark:bg-[#1a1a1a]">
      <SettingsBody
        notifications={notifications}
        setNotifications={setNotifications}
        isDark={isDark}
        toggleDarkMode={toggleDarkMode}
        autoplay={autoplay}
        setAutoplay={setAutoplay}
        wifiOnly={wifiOnly}
        setWifiOnly={setWifiOnly}
        biometrics={biometrics}
        setBiometrics={setBiometrics}
        cacheCleared={cacheCleared}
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
