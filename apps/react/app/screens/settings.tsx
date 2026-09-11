import { useState } from 'react';
import { Application, Frame } from '@nativescript/core';
import { document } from 'dominative';
import { Header } from '../components/header';
import { BottomNavigation } from '../components/bottom-navigation';
import IconUserLinear from '~icons/vuesax-linear/user';
import IconNotificationLinear from '~icons/vuesax-linear/notification';
import IconMoonLinear from '~icons/vuesax-linear/moon';
import IconVideoPlayLinear from '~icons/vuesax-linear/video-play';
import IconWifiLinear from '~icons/vuesax-linear/wifi';
import IconTrashLinear from '~icons/vuesax-linear/trash';
import IconShieldSecurityLinear from '~icons/vuesax-linear/shield-security';
import IconInfoCircleLinear from '~icons/vuesax-linear/info-circle';
import IconArrowRight1Linear from '~icons/vuesax-linear/arrow-right-1';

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
      <stacklayout className="px-4 py-4">
        {/* User Profile Card */}
        <gridlayout
          columns="auto, *, auto"
          className="p-4 rounded-2xl bg-white dark:bg-[#2a2a2a] shadow-card dark:shadow-card-dark mb-5 items-center"
          onTap={() =>
            Frame.topmost()?.navigate({ moduleName: 'screens/account' })
          }
        >
          <flexboxlayout
            col="0"
            className="w-14 h-14 rounded-full bg-blue-100 dark:bg-blue-900/40 items-center justify-center mr-3.5"
          >
            <IconUserLinear width={28} height={28} className="text-blue-600 dark:text-blue-400" />
          </flexboxlayout>
          <stacklayout col="1" verticalAlignment="center">
            <flexboxlayout className="flex-row items-center">
              <label
                text="Alex Morgan"
                className="text-lg font-bold text-[#2b2b2b] dark:text-[#eeeeee] mr-2"
              />
              <label
                text="PRO"
                className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-600 text-white"
              />
            </flexboxlayout>
            <label
              text="alex.morgan@reactive.dev"
              className="text-xs text-[#808080] dark:text-[#aaaaaa] mt-0.5"
            />
            <label
              text="Edit Profile & Account Details →"
              className="text-[11px] font-semibold text-blue-600 dark:text-blue-400 mt-1"
            />
          </stacklayout>
          <flexboxlayout col="2" className="items-center justify-center pl-2">
            <IconArrowRight1Linear width={20} height={20} className="text-[#888888] dark:text-[#777777]" />
          </flexboxlayout>
        </gridlayout>

        {/* Section: Preferences */}
        <label
          text="PREFERENCES"
          className="text-xs font-bold text-[#888888] dark:text-[#777777] px-2 mb-2 tracking-wider"
        />
        <stacklayout className="rounded-2xl bg-white dark:bg-[#2a2a2a] shadow-card dark:shadow-card-dark mb-5 overflow-hidden">
          {/* Notifications */}
          <gridlayout columns="auto, *, auto" className="p-3.5 items-center">
            <flexboxlayout
              col="0"
              className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/60 items-center justify-center mr-3"
            >
              <IconNotificationLinear width={20} height={20} className="text-blue-600 dark:text-blue-400" />
            </flexboxlayout>
            <stacklayout col="1" verticalAlignment="center">
              <label
                text="Push Notifications"
                className="text-[15px] font-semibold text-[#2b2b2b] dark:text-[#eeeeee]"
              />
              <label
                text="Alerts for newly added stories"
                className="text-xs text-[#808080] dark:text-[#aaaaaa] mt-0.5"
              />
            </stacklayout>
            <switch
              col="2"
              checked={notifications}
              onCheckedChange={(e: any) => setNotifications(e.value ?? !notifications)}
            />
          </gridlayout>

          <stacklayout className="h-[1px] bg-[#f0f0f0] dark:bg-[#333333] ml-14 mr-3" />

          {/* Dark Theme */}
          <gridlayout columns="auto, *, auto" className="p-3.5 items-center">
            <flexboxlayout
              col="0"
              className="w-9 h-9 rounded-xl bg-purple-50 dark:bg-purple-950/60 items-center justify-center mr-3"
            >
              <IconMoonLinear width={20} height={20} className="text-purple-600 dark:text-purple-400" />
            </flexboxlayout>
            <stacklayout col="1" verticalAlignment="center">
              <label
                text="Dark Theme"
                className="text-[15px] font-semibold text-[#2b2b2b] dark:text-[#eeeeee]"
              />
              <label
                text="Switch dark / light mode"
                className="text-xs text-[#808080] dark:text-[#aaaaaa] mt-0.5"
              />
            </stacklayout>
            <switch
              col="2"
              checked={isDark}
              onCheckedChange={(e: any) => toggleDarkMode(e.value ?? !isDark)}
            />
          </gridlayout>

          <stacklayout className="h-[1px] bg-[#f0f0f0] dark:bg-[#333333] ml-14 mr-3" />

          {/* Autoplay */}
          <gridlayout columns="auto, *, auto" className="p-3.5 items-center">
            <flexboxlayout
              col="0"
              className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-950/60 items-center justify-center mr-3"
            >
              <IconVideoPlayLinear width={20} height={20} className="text-amber-600 dark:text-amber-400" />
            </flexboxlayout>
            <stacklayout col="1" verticalAlignment="center">
              <label
                text="Auto-play Previews"
                className="text-[15px] font-semibold text-[#2b2b2b] dark:text-[#eeeeee]"
              />
              <label
                text="Play trailers when opening details"
                className="text-xs text-[#808080] dark:text-[#aaaaaa] mt-0.5"
              />
            </stacklayout>
            <switch
              col="2"
              checked={autoplay}
              onCheckedChange={(e: any) => setAutoplay(e.value ?? !autoplay)}
            />
          </gridlayout>
        </stacklayout>

        {/* Section: Data & Storage */}
        <label
          text="DATA & STORAGE"
          className="text-xs font-bold text-[#888888] dark:text-[#777777] px-2 mb-2 tracking-wider"
        />
        <stacklayout className="rounded-2xl bg-white dark:bg-[#2a2a2a] shadow-card dark:shadow-card-dark mb-5 overflow-hidden">
          {/* Download over Wi-Fi */}
          <gridlayout columns="auto, *, auto" className="p-3.5 items-center">
            <flexboxlayout
              col="0"
              className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 items-center justify-center mr-3"
            >
              <IconWifiLinear width={20} height={20} className="text-emerald-600 dark:text-emerald-400" />
            </flexboxlayout>
            <stacklayout col="1" verticalAlignment="center">
              <label
                text="Wi-Fi Only Streaming"
                className="text-[15px] font-semibold text-[#2b2b2b] dark:text-[#eeeeee]"
              />
              <label
                text="Save cellular data while browsing"
                className="text-xs text-[#808080] dark:text-[#aaaaaa] mt-0.5"
              />
            </stacklayout>
            <switch
              col="2"
              checked={wifiOnly}
              onCheckedChange={(e: any) => setWifiOnly(e.value ?? !wifiOnly)}
            />
          </gridlayout>

          <stacklayout className="h-[1px] bg-[#f0f0f0] dark:bg-[#333333] ml-14 mr-3" />

          {/* Clear Cache */}
          <gridlayout columns="auto, *, auto" className="p-3.5 items-center">
            <flexboxlayout
              col="0"
              className="w-9 h-9 rounded-xl bg-rose-50 dark:bg-rose-950/60 items-center justify-center mr-3"
            >
              <IconTrashLinear width={20} height={20} className="text-rose-600 dark:text-rose-400" />
            </flexboxlayout>
            <stacklayout col="1" verticalAlignment="center">
              <label
                text="Clear Cache"
                className="text-[15px] font-semibold text-[#2b2b2b] dark:text-[#eeeeee]"
              />
              <label
                text={cacheCleared ? 'Cache is clean (0 KB)' : 'Local media and temporary data'}
                className="text-xs text-[#808080] dark:text-[#aaaaaa] mt-0.5"
              />
            </stacklayout>
            <gridlayout
              col="2"
              height={32}
              verticalAlignment="center"
              onTap={handleClearCache}
              className={`px-3 rounded-lg ${
                cacheCleared
                  ? 'bg-emerald-100 dark:bg-emerald-950'
                  : 'bg-gray-100 dark:bg-[#383838]'
              }`}
            >
              <label
                text={cacheCleared ? 'Cleaned' : 'Clear 128 MB'}
                verticalAlignment="center"
                horizontalAlignment="center"
                className={`text-xs font-semibold text-center ${
                  cacheCleared
                    ? 'text-emerald-700 dark:text-emerald-300'
                    : 'text-gray-700 dark:text-gray-200'
                }`}
              />
            </gridlayout>
          </gridlayout>
        </stacklayout>

        {/* Section: Security & About */}
        <label
          text="SECURITY & ABOUT"
          className="text-xs font-bold text-[#888888] dark:text-[#777777] px-2 mb-2 tracking-wider"
        />
        <stacklayout className="rounded-2xl bg-white dark:bg-[#2a2a2a] shadow-card dark:shadow-card-dark mb-5 overflow-hidden">
          {/* Account Details */}
          <gridlayout
            columns="auto, *, auto"
            className="p-3.5 items-center"
            onTap={() =>
              Frame.topmost()?.navigate({ moduleName: 'screens/account' })
            }
          >
            <flexboxlayout
              col="0"
              className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/60 items-center justify-center mr-3"
            >
              <IconUserLinear width={20} height={20} className="text-blue-600 dark:text-blue-400" />
            </flexboxlayout>
            <stacklayout col="1" verticalAlignment="center">
              <label
                text="Account Details"
                className="text-[15px] font-semibold text-[#2b2b2b] dark:text-[#eeeeee]"
              />
              <label
                text="Personal info, password & security"
                className="text-xs text-[#808080] dark:text-[#aaaaaa] mt-0.5"
              />
            </stacklayout>
            <flexboxlayout col="2" className="items-center justify-center pr-1">
              <IconArrowRight1Linear width={18} height={18} className="text-[#888888] dark:text-[#777777]" />
            </flexboxlayout>
          </gridlayout>

          <stacklayout className="h-[1px] bg-[#f0f0f0] dark:bg-[#333333] ml-14 mr-3" />

          {/* Biometrics */}
          <gridlayout columns="auto, *, auto" className="p-3.5 items-center">
            <flexboxlayout
              col="0"
              className="w-9 h-9 rounded-xl bg-teal-50 dark:bg-teal-950/60 items-center justify-center mr-3"
            >
              <IconShieldSecurityLinear width={20} height={20} className="text-teal-600 dark:text-teal-400" />
            </flexboxlayout>
            <stacklayout col="1" verticalAlignment="center">
              <label
                text="Biometric Lock"
                className="text-[15px] font-semibold text-[#2b2b2b] dark:text-[#eeeeee]"
              />
              <label
                text="Protect app with Face ID or PIN"
                className="text-xs text-[#808080] dark:text-[#aaaaaa] mt-0.5"
              />
            </stacklayout>
            <switch
              col="2"
              checked={biometrics}
              onCheckedChange={(e: any) => setBiometrics(e.value ?? !biometrics)}
            />
          </gridlayout>

          <stacklayout className="h-[1px] bg-[#f0f0f0] dark:bg-[#333333] ml-14 mr-3" />

          {/* App Info */}
          <gridlayout columns="auto, *, auto" className="p-3.5 items-center">
            <flexboxlayout
              col="0"
              className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 items-center justify-center mr-3"
            >
              <IconInfoCircleLinear width={20} height={20} className="text-indigo-600 dark:text-indigo-400" />
            </flexboxlayout>
            <stacklayout col="1" verticalAlignment="center">
              <label
                text="NativeFlix Mobile"
                className="text-[15px] font-semibold text-[#2b2b2b] dark:text-[#eeeeee]"
              />
              <label
                text="NativeScript 8.8 + React 19 + Vuesax"
                className="text-xs text-[#808080] dark:text-[#aaaaaa] mt-0.5"
              />
            </stacklayout>
            <label
              col="2"
              text="v1.0.0"
              className="text-xs font-semibold text-[#808080] dark:text-[#aaaaaa] mr-1"
            />
          </gridlayout>
        </stacklayout>
          </stacklayout>
        </scrollview>
        <gridlayout row="1">
          <BottomNavigation currentTab="settings" />
        </gridlayout>
      </gridlayout>
    </page>
  );
}

export default Settings;
