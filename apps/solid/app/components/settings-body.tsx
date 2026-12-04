import { Frame } from '@nativescript/core';
import IconUserLinear from '~icons/vuesax-linear/user';
import IconNotificationLinear from '~icons/vuesax-linear/notification';
import IconMoonLinear from '~icons/vuesax-linear/moon';
import IconVideoPlayLinear from '~icons/vuesax-linear/video-play';
import IconWifiLinear from '~icons/vuesax-linear/wifi';
import IconTrashLinear from '~icons/vuesax-linear/trash';
import IconShieldSecurityLinear from '~icons/vuesax-linear/shield-security';
import IconInfoCircleLinear from '~icons/vuesax-linear/info-circle';
import IconArrowRight1Linear from '~icons/vuesax-linear/arrow-right-1';

type BooleanSetter = (value: boolean | ((previous: boolean) => boolean)) => void;

interface SettingsBodyProps {
  notifications: boolean;
  setNotifications: BooleanSetter;
  isDark: boolean;
  toggleDarkMode: (value: boolean) => void;
  autoplay: boolean;
  setAutoplay: BooleanSetter;
  wifiOnly: boolean;
  setWifiOnly: BooleanSetter;
  biometrics: boolean;
  setBiometrics: BooleanSetter;
  cacheCleared: boolean;
  onClearCache: () => void;
}

function UserProfileCard() {
  return (
    <gridlayout
      columns="auto, *, auto"
      class="p-4 rounded-2xl bg-white dark:bg-[#2a2a2a] shadow-card dark:shadow-card-dark mb-5 items-center"
      on:tap={() =>
        Frame.topmost()?.navigate({ moduleName: 'screens/account' })
      }
    >
      <flexboxlayout
        col="0"
        class="w-14 h-14 rounded-full bg-blue-100 dark:bg-blue-900/40 items-center justify-center mr-3.5"
      >
        <IconUserLinear width={28} height={28} class="text-blue-600 dark:text-blue-400" />
      </flexboxlayout>
      <stacklayout col="1" verticalAlignment="center">
        <flexboxlayout class="flex-row items-center">
          <label
            text="Alex Morgan"
            class="text-lg font-bold text-[#2b2b2b] dark:text-[#eeeeee] mr-2"
          />
          <label
            text="PRO"
            class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-600 text-white"
          />
        </flexboxlayout>
        <label
          text="alex.morgan@reactive.dev"
          class="text-xs text-[#808080] dark:text-[#aaaaaa] mt-0.5"
        />
        <label
          text="Edit Profile & Account Details →"
          class="text-[11px] font-semibold text-blue-600 dark:text-blue-400 mt-1"
        />
      </stacklayout>
      <flexboxlayout col="2" class="items-center justify-center pl-2">
        <IconArrowRight1Linear width={20} height={20} class="text-[#888888] dark:text-[#777777]" />
      </flexboxlayout>
    </gridlayout>
  );
}

export function SettingsBody(props: SettingsBodyProps) {
  return (
          <stacklayout class="px-4 py-4">
        <UserProfileCard />

        <label
          text="PREFERENCES"
          class="text-xs font-bold text-[#888888] dark:text-[#777777] px-2 mb-2 tracking-wider"
        />
        <stacklayout class="rounded-2xl bg-white dark:bg-[#2a2a2a] shadow-card dark:shadow-card-dark mb-5 overflow-hidden">
          <gridlayout columns="auto, *, auto" class="p-3.5 items-center">
            <flexboxlayout
              col="0"
              class="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/60 items-center justify-center mr-3"
            >
              <IconNotificationLinear width={20} height={20} class="text-blue-600 dark:text-blue-400" />
            </flexboxlayout>
            <stacklayout col="1" verticalAlignment="center">
              <label
                text="Push Notifications"
                class="text-[15px] font-semibold text-[#2b2b2b] dark:text-[#eeeeee]"
              />
              <label
                text="Alerts for newly added stories"
                class="text-xs text-[#808080] dark:text-[#aaaaaa] mt-0.5"
              />
            </stacklayout>
            <switch
              col="2"
              checked={props.notifications}
              on:checkedChange={(event: { value: boolean }) => props.setNotifications(event.value)}
            />
          </gridlayout>

          <stacklayout class="h-[1px] bg-[#f0f0f0] dark:bg-[#333333] ml-14 mr-3" />

          <gridlayout columns="auto, *, auto" class="p-3.5 items-center">
            <flexboxlayout
              col="0"
              class="w-9 h-9 rounded-xl bg-purple-50 dark:bg-purple-950/60 items-center justify-center mr-3"
            >
              <IconMoonLinear width={20} height={20} class="text-purple-600 dark:text-purple-400" />
            </flexboxlayout>
            <stacklayout col="1" verticalAlignment="center">
              <label
                text="Dark Theme"
                class="text-[15px] font-semibold text-[#2b2b2b] dark:text-[#eeeeee]"
              />
              <label
                text="Switch dark / light mode"
                class="text-xs text-[#808080] dark:text-[#aaaaaa] mt-0.5"
              />
            </stacklayout>
            <switch
              col="2"
              checked={props.isDark}
              on:checkedChange={(event: { value: boolean }) => props.toggleDarkMode(event.value)}
            />
          </gridlayout>

          <stacklayout class="h-[1px] bg-[#f0f0f0] dark:bg-[#333333] ml-14 mr-3" />

          <gridlayout columns="auto, *, auto" class="p-3.5 items-center">
            <flexboxlayout
              col="0"
              class="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-950/60 items-center justify-center mr-3"
            >
              <IconVideoPlayLinear width={20} height={20} class="text-amber-600 dark:text-amber-400" />
            </flexboxlayout>
            <stacklayout col="1" verticalAlignment="center">
              <label
                text="Auto-play Previews"
                class="text-[15px] font-semibold text-[#2b2b2b] dark:text-[#eeeeee]"
              />
              <label
                text="Play trailers when opening details"
                class="text-xs text-[#808080] dark:text-[#aaaaaa] mt-0.5"
              />
            </stacklayout>
            <switch
              col="2"
              checked={props.autoplay}
              on:checkedChange={(event: { value: boolean }) => props.setAutoplay(event.value)}
            />
          </gridlayout>
        </stacklayout>

        <label
          text="DATA & STORAGE"
          class="text-xs font-bold text-[#888888] dark:text-[#777777] px-2 mb-2 tracking-wider"
        />
        <stacklayout class="rounded-2xl bg-white dark:bg-[#2a2a2a] shadow-card dark:shadow-card-dark mb-5 overflow-hidden">
          <gridlayout columns="auto, *, auto" class="p-3.5 items-center">
            <flexboxlayout
              col="0"
              class="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 items-center justify-center mr-3"
            >
              <IconWifiLinear width={20} height={20} class="text-emerald-600 dark:text-emerald-400" />
            </flexboxlayout>
            <stacklayout col="1" verticalAlignment="center">
              <label
                text="Wi-Fi Only Streaming"
                class="text-[15px] font-semibold text-[#2b2b2b] dark:text-[#eeeeee]"
              />
              <label
                text="Save cellular data while browsing"
                class="text-xs text-[#808080] dark:text-[#aaaaaa] mt-0.5"
              />
            </stacklayout>
            <switch
              col="2"
              checked={props.wifiOnly}
              on:checkedChange={(event: { value: boolean }) => props.setWifiOnly(event.value)}
            />
          </gridlayout>

          <stacklayout class="h-[1px] bg-[#f0f0f0] dark:bg-[#333333] ml-14 mr-3" />

          <gridlayout columns="auto, *, auto" class="p-3.5 items-center">
            <flexboxlayout
              col="0"
              class="w-9 h-9 rounded-xl bg-rose-50 dark:bg-rose-950/60 items-center justify-center mr-3"
            >
              <IconTrashLinear width={20} height={20} class="text-rose-600 dark:text-rose-400" />
            </flexboxlayout>
            <stacklayout col="1" verticalAlignment="center">
              <label
                text="Clear Cache"
                class="text-[15px] font-semibold text-[#2b2b2b] dark:text-[#eeeeee]"
              />
              <label
                text={props.cacheCleared ? 'Cache is clean (0 KB)' : 'Local media and temporary data'}
                class="text-xs text-[#808080] dark:text-[#aaaaaa] mt-0.5"
              />
            </stacklayout>
            <gridlayout
              col="2"
              height={32}
              verticalAlignment="center"
              on:tap={props.onClearCache}
              class={`px-3 rounded-lg ${
                props.cacheCleared
                  ? 'bg-emerald-100 dark:bg-emerald-950'
                  : 'bg-gray-100 dark:bg-[#383838]'
              }`}
            >
              <label
                text={props.cacheCleared ? 'Cleaned' : 'Clear 128 MB'}
                verticalAlignment="center"
                horizontalAlignment="center"
                class={`text-xs font-semibold text-center ${
                  props.cacheCleared
                    ? 'text-emerald-700 dark:text-emerald-300'
                    : 'text-gray-700 dark:text-gray-200'
                }`}
              />
            </gridlayout>
          </gridlayout>
        </stacklayout>

        <label
          text="SECURITY & ABOUT"
          class="text-xs font-bold text-[#888888] dark:text-[#777777] px-2 mb-2 tracking-wider"
        />
        <stacklayout class="rounded-2xl bg-white dark:bg-[#2a2a2a] shadow-card dark:shadow-card-dark mb-5 overflow-hidden">
          <gridlayout
            columns="auto, *, auto"
            class="p-3.5 items-center"
            on:tap={() =>
              Frame.topmost()?.navigate({ moduleName: 'screens/account' })
            }
          >
            <flexboxlayout
              col="0"
              class="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/60 items-center justify-center mr-3"
            >
              <IconUserLinear width={20} height={20} class="text-blue-600 dark:text-blue-400" />
            </flexboxlayout>
            <stacklayout col="1" verticalAlignment="center">
              <label
                text="Account Details"
                class="text-[15px] font-semibold text-[#2b2b2b] dark:text-[#eeeeee]"
              />
              <label
                text="Personal info, password & security"
                class="text-xs text-[#808080] dark:text-[#aaaaaa] mt-0.5"
              />
            </stacklayout>
            <flexboxlayout col="2" class="items-center justify-center pr-1">
              <IconArrowRight1Linear width={18} height={18} class="text-[#888888] dark:text-[#777777]" />
            </flexboxlayout>
          </gridlayout>

          <stacklayout class="h-[1px] bg-[#f0f0f0] dark:bg-[#333333] ml-14 mr-3" />

          <gridlayout columns="auto, *, auto" class="p-3.5 items-center">
            <flexboxlayout
              col="0"
              class="w-9 h-9 rounded-xl bg-teal-50 dark:bg-teal-950/60 items-center justify-center mr-3"
            >
              <IconShieldSecurityLinear width={20} height={20} class="text-teal-600 dark:text-teal-400" />
            </flexboxlayout>
            <stacklayout col="1" verticalAlignment="center">
              <label
                text="Biometric Lock"
                class="text-[15px] font-semibold text-[#2b2b2b] dark:text-[#eeeeee]"
              />
              <label
                text="Protect app with Face ID or PIN"
                class="text-xs text-[#808080] dark:text-[#aaaaaa] mt-0.5"
              />
            </stacklayout>
            <switch
              col="2"
              checked={props.biometrics}
              on:checkedChange={(event: { value: boolean }) => props.setBiometrics(event.value)}
            />
          </gridlayout>

          <stacklayout class="h-[1px] bg-[#f0f0f0] dark:bg-[#333333] ml-14 mr-3" />

          <gridlayout columns="auto, *, auto" class="p-3.5 items-center">
            <flexboxlayout
              col="0"
              class="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 items-center justify-center mr-3"
            >
              <IconInfoCircleLinear width={20} height={20} class="text-indigo-600 dark:text-indigo-400" />
            </flexboxlayout>
            <stacklayout col="1" verticalAlignment="center">
              <label
                text="NativeFlix Mobile"
                class="text-[15px] font-semibold text-[#2b2b2b] dark:text-[#eeeeee]"
              />
              <label
                text="NativeScript 8.8 + Solid 2 + Vuesax"
                class="text-xs text-[#808080] dark:text-[#aaaaaa] mt-0.5"
              />
            </stacklayout>
            <label
              col="2"
              text="v1.0.0"
              class="text-xs font-semibold text-[#808080] dark:text-[#aaaaaa] mr-1"
            />
          </gridlayout>
        </stacklayout>
          </stacklayout>
  );
}
