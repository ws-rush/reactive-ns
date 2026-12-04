import { createSignal, onCleanup } from 'solid-js';
import { Frame } from '@nativescript/core';
import { Header } from '../components/header';
import IconUserBold from '~icons/vuesax-bold/user';
import IconSmsLinear from '~icons/vuesax-linear/sms';
import IconCallLinear from '~icons/vuesax-linear/call';
import IconKeyLinear from '~icons/vuesax-linear/key';
import IconShieldTickLinear from '~icons/vuesax-linear/shield-tick';
import IconVerifyLinear from '~icons/vuesax-linear/verify';

export function Account() {
  const [name, setName] = createSignal('Alex Morgan');
  const [email, setEmail] = createSignal('alex.morgan@reactive.dev');
  const [phone, setPhone] = createSignal('+1 (555) 234-5678');
  const [twoFactor, setTwoFactor] = createSignal(true);
  const [saved, setSaved] = createSignal(false);

  let saveTimer: ReturnType<typeof setTimeout> | undefined;

  onCleanup(() => clearTimeout(saveTimer));

  const handleSave = () => {
    clearTimeout(saveTimer);
    setSaved(true);
    saveTimer = setTimeout(() => {
      setSaved(false);
      saveTimer = undefined;
    }, 2500);
  };

  return (
    <page>
      <Header
        title="Account Details"
        showBack
        fallbackModuleName="screens/settings"
      />
      <scrollview height="100%" class="bg-[#fafafa] dark:bg-[#1a1a1a]">
      <stacklayout class="px-4 py-4">

        <stacklayout class="items-center justify-center p-6 rounded-2xl bg-white dark:bg-[#2a2a2a] shadow-card dark:shadow-card-dark mb-5 text-center">
          <gridlayout class="w-20 h-20 rounded-full bg-blue-100 dark:bg-blue-900/40 items-center justify-center mb-3">
            <IconUserBold width={42} height={42} class="text-blue-600 dark:text-blue-400" />
          </gridlayout>
          <flexboxlayout class="flex-row items-center justify-center mb-1">
            <label
              text={name()}
              class="text-xl font-bold text-[#2b2b2b] dark:text-[#eeeeee] mr-1.5"
            />
            <IconVerifyLinear width={18} height={18} class="text-blue-600 dark:text-blue-400" />
          </flexboxlayout>
          <label
            text={email()}
            class="text-xs text-[#808080] dark:text-[#aaaaaa] mb-2"
          />
          <flexboxlayout class="flex-row items-center">
            <label
              text="PRO SUBSCRIBER"
              class="text-[10px] font-bold px-2.5 py-1 rounded-full bg-blue-600 text-white"
            />
            <label
              text="Active since 2024"
              class="text-xs text-[#808080] dark:text-[#aaaaaa] ml-2"
            />
          </flexboxlayout>
        </stacklayout>

        <label
          text="PERSONAL DETAILS"
          class="text-xs font-bold text-[#888888] dark:text-[#777777] px-2 mb-2 tracking-wider"
        />
        <stacklayout class="rounded-2xl bg-white dark:bg-[#2a2a2a] shadow-card dark:shadow-card-dark mb-5 p-4">
          <label text="Full Name" class="text-xs font-semibold text-[#808080] dark:text-[#aaaaaa] mb-1" />
          <textfield
            text={name()}
            on:textChange={(event: { value: string }) => setName(event.value)}
            class="p-3 mb-3.5 rounded-xl bg-[#f5f5f7] dark:bg-[#1e1e1e] text-[#2b2b2b] dark:text-[#eeeeee]"
          />

          <flexboxlayout class="flex-row items-center mb-1">
            <IconSmsLinear width={14} height={14} class="text-[#808080] dark:text-[#aaaaaa] mr-1" />
            <label text="Email Address" class="text-xs font-semibold text-[#808080] dark:text-[#aaaaaa]" />
          </flexboxlayout>
          <textfield
            text={email()}
            on:textChange={(event: { value: string }) => setEmail(event.value)}
            class="p-3 mb-3.5 rounded-xl bg-[#f5f5f7] dark:bg-[#1e1e1e] text-[#2b2b2b] dark:text-[#eeeeee]"
          />

          <flexboxlayout class="flex-row items-center mb-1">
            <IconCallLinear width={14} height={14} class="text-[#808080] dark:text-[#aaaaaa] mr-1" />
            <label text="Phone Number" class="text-xs font-semibold text-[#808080] dark:text-[#aaaaaa]" />
          </flexboxlayout>
          <textfield
            text={phone()}
            on:textChange={(event: { value: string }) => setPhone(event.value)}
            class="p-3 rounded-xl bg-[#f5f5f7] dark:bg-[#1e1e1e] text-[#2b2b2b] dark:text-[#eeeeee]"
          />
        </stacklayout>

        <label
          text="SECURITY & AUTHENTICATION"
          class="text-xs font-bold text-[#888888] dark:text-[#777777] px-2 mb-2 tracking-wider"
        />
        <stacklayout class="rounded-2xl bg-white dark:bg-[#2a2a2a] shadow-card dark:shadow-card-dark mb-5 overflow-hidden">
          <gridlayout columns="auto, *, auto" class="p-3.5 items-center">
            <flexboxlayout
              col="0"
              class="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-950/60 items-center justify-center mr-3"
            >
              <IconKeyLinear width={20} height={20} class="text-amber-600 dark:text-amber-400" />
            </flexboxlayout>
            <stacklayout col="1" verticalAlignment="center">
              <label
                text="Password"
                class="text-[15px] font-semibold text-[#2b2b2b] dark:text-[#eeeeee]"
              />
              <label
                text="Last changed 3 months ago"
                class="text-xs text-[#808080] dark:text-[#aaaaaa] mt-0.5"
              />
            </stacklayout>
            <gridlayout
              col="2"
              height={32}
              verticalAlignment="center"
              class="px-3 rounded-lg bg-gray-100 dark:bg-[#383838]"
            >
              <label
                text="Change"
                verticalAlignment="center"
                horizontalAlignment="center"
                class="text-xs font-semibold text-gray-700 dark:text-gray-200 text-center"
              />
            </gridlayout>
          </gridlayout>

          <stacklayout class="h-[1px] bg-[#f0f0f0] dark:bg-[#333333] ml-14 mr-3" />

          <gridlayout columns="auto, *, auto" class="p-3.5 items-center">
            <flexboxlayout
              col="0"
              class="w-9 h-9 rounded-xl bg-green-50 dark:bg-green-950/60 items-center justify-center mr-3"
            >
              <IconShieldTickLinear width={20} height={20} class="text-green-600 dark:text-green-400" />
            </flexboxlayout>
            <stacklayout col="1" verticalAlignment="center">
              <label
                text="Two-Factor Auth"
                class="text-[15px] font-semibold text-[#2b2b2b] dark:text-[#eeeeee]"
              />
              <label
                text="Extra layer of protection"
                class="text-xs text-[#808080] dark:text-[#aaaaaa] mt-0.5"
              />
            </stacklayout>
            <switch
              col="2"
              checked={twoFactor()}
              on:checkedChange={(event: { value: boolean }) => setTwoFactor(event.value)}
            />
          </gridlayout>
        </stacklayout>

        <gridlayout
          height={48}
          verticalAlignment="center"
          on:tap={handleSave}
          class={`mb-3 rounded-xl ${
            saved() ? 'bg-emerald-600' : 'bg-blue-600'
          }`}
        >
          <label
            text={saved() ? '✓ Changes Saved!' : 'Save Changes'}
            verticalAlignment="center"
            horizontalAlignment="center"
            class="font-bold text-center text-white text-base"
          />
        </gridlayout>

        <gridlayout
          height={48}
          verticalAlignment="center"
          on:tap={() => {
            const frame = Frame.topmost();
            if (frame?.canGoBack()) frame.goBack();
            else
              frame?.navigate({
                moduleName: 'screens/settings',
                clearHistory: true,
                animated: false,
              });
          }}
          class="mb-6 rounded-xl bg-gray-200 dark:bg-[#2a2a2a]"
        >
          <label
            text="Back to Settings"
            verticalAlignment="center"
            horizontalAlignment="center"
            class="text-[#333333] dark:text-[#dddddd] font-semibold text-center text-base"
          />
        </gridlayout>
        </stacklayout>
      </scrollview>
    </page>
  );
}

export default Account;
