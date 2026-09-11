import { useState } from 'react';
import { Frame } from '@nativescript/core';
import { Header } from '../components/header';
import IconUserBold from '~icons/vuesax-bold/user';
import IconSmsLinear from '~icons/vuesax-linear/sms';
import IconCallLinear from '~icons/vuesax-linear/call';
import IconKeyLinear from '~icons/vuesax-linear/key';
import IconShieldTickLinear from '~icons/vuesax-linear/shield-tick';
import IconVerifyLinear from '~icons/vuesax-linear/verify';

export function Account() {
  const [name, setName] = useState('Alex Morgan');
  const [email, setEmail] = useState('alex.morgan@reactive.dev');
  const [phone, setPhone] = useState('+1 (555) 234-5678');
  const [twoFactor, setTwoFactor] = useState(true);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <page>
      <Header
        title="Account Details"
        showBack
        fallbackModuleName="screens/settings"
      />
      <scrollview height="100%" className="bg-[#fafafa] dark:bg-[#1a1a1a]">
      <stacklayout className="px-4 py-4">

        {/* Profile Avatar Card */}
        <stacklayout className="items-center justify-center p-6 rounded-2xl bg-white dark:bg-[#2a2a2a] shadow-card dark:shadow-card-dark mb-5 text-center">
          <gridlayout className="w-20 h-20 rounded-full bg-blue-100 dark:bg-blue-900/40 items-center justify-center mb-3">
            <IconUserBold width={42} height={42} className="text-blue-600 dark:text-blue-400" />
          </gridlayout>
          <flexboxlayout className="flex-row items-center justify-center mb-1">
            <label
              text={name}
              className="text-xl font-bold text-[#2b2b2b] dark:text-[#eeeeee] mr-1.5"
            />
            <IconVerifyLinear width={18} height={18} className="text-blue-600 dark:text-blue-400" />
          </flexboxlayout>
          <label
            text={email}
            className="text-xs text-[#808080] dark:text-[#aaaaaa] mb-2"
          />
          <flexboxlayout className="flex-row items-center">
            <label
              text="PRO SUBSCRIBER"
              className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-blue-600 text-white"
            />
            <label
              text="Active since 2024"
              className="text-xs text-[#808080] dark:text-[#aaaaaa] ml-2"
            />
          </flexboxlayout>
        </stacklayout>

        {/* Personal Details Section */}
        <label
          text="PERSONAL DETAILS"
          className="text-xs font-bold text-[#888888] dark:text-[#777777] px-2 mb-2 tracking-wider"
        />
        <stacklayout className="rounded-2xl bg-white dark:bg-[#2a2a2a] shadow-card dark:shadow-card-dark mb-5 p-4">
          {/* Full Name */}
          <label text="Full Name" className="text-xs font-semibold text-[#808080] dark:text-[#aaaaaa] mb-1" />
          <textfield
            text={name}
            onTextChange={(e: any) => setName(e.value || '')}
            className="p-3 mb-3.5 rounded-xl bg-[#f5f5f7] dark:bg-[#1e1e1e] text-[#2b2b2b] dark:text-[#eeeeee]"
          />

          {/* Email */}
          <flexboxlayout className="flex-row items-center mb-1">
            <IconSmsLinear width={14} height={14} className="text-[#808080] dark:text-[#aaaaaa] mr-1" />
            <label text="Email Address" className="text-xs font-semibold text-[#808080] dark:text-[#aaaaaa]" />
          </flexboxlayout>
          <textfield
            text={email}
            onTextChange={(e: any) => setEmail(e.value || '')}
            className="p-3 mb-3.5 rounded-xl bg-[#f5f5f7] dark:bg-[#1e1e1e] text-[#2b2b2b] dark:text-[#eeeeee]"
          />

          {/* Phone */}
          <flexboxlayout className="flex-row items-center mb-1">
            <IconCallLinear width={14} height={14} className="text-[#808080] dark:text-[#aaaaaa] mr-1" />
            <label text="Phone Number" className="text-xs font-semibold text-[#808080] dark:text-[#aaaaaa]" />
          </flexboxlayout>
          <textfield
            text={phone}
            onTextChange={(e: any) => setPhone(e.value || '')}
            className="p-3 rounded-xl bg-[#f5f5f7] dark:bg-[#1e1e1e] text-[#2b2b2b] dark:text-[#eeeeee]"
          />
        </stacklayout>

        {/* Security & Authentication */}
        <label
          text="SECURITY & AUTHENTICATION"
          className="text-xs font-bold text-[#888888] dark:text-[#777777] px-2 mb-2 tracking-wider"
        />
        <stacklayout className="rounded-2xl bg-white dark:bg-[#2a2a2a] shadow-card dark:shadow-card-dark mb-5 overflow-hidden">
          {/* Password */}
          <gridlayout columns="auto, *, auto" className="p-3.5 items-center">
            <flexboxlayout
              col="0"
              className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-950/60 items-center justify-center mr-3"
            >
              <IconKeyLinear width={20} height={20} className="text-amber-600 dark:text-amber-400" />
            </flexboxlayout>
            <stacklayout col="1" verticalAlignment="center">
              <label
                text="Password"
                className="text-[15px] font-semibold text-[#2b2b2b] dark:text-[#eeeeee]"
              />
              <label
                text="Last changed 3 months ago"
                className="text-xs text-[#808080] dark:text-[#aaaaaa] mt-0.5"
              />
            </stacklayout>
            <gridlayout
              col="2"
              height={32}
              verticalAlignment="center"
              className="px-3 rounded-lg bg-gray-100 dark:bg-[#383838]"
            >
              <label
                text="Change"
                verticalAlignment="center"
                horizontalAlignment="center"
                className="text-xs font-semibold text-gray-700 dark:text-gray-200 text-center"
              />
            </gridlayout>
          </gridlayout>

          <stacklayout className="h-[1px] bg-[#f0f0f0] dark:bg-[#333333] ml-14 mr-3" />

          {/* Two Factor */}
          <gridlayout columns="auto, *, auto" className="p-3.5 items-center">
            <flexboxlayout
              col="0"
              className="w-9 h-9 rounded-xl bg-green-50 dark:bg-green-950/60 items-center justify-center mr-3"
            >
              <IconShieldTickLinear width={20} height={20} className="text-green-600 dark:text-green-400" />
            </flexboxlayout>
            <stacklayout col="1" verticalAlignment="center">
              <label
                text="Two-Factor Auth"
                className="text-[15px] font-semibold text-[#2b2b2b] dark:text-[#eeeeee]"
              />
              <label
                text="Extra layer of protection"
                className="text-xs text-[#808080] dark:text-[#aaaaaa] mt-0.5"
              />
            </stacklayout>
            <switch
              col="2"
              checked={twoFactor}
              onCheckedChange={(e: any) => setTwoFactor(e.value ?? !twoFactor)}
            />
          </gridlayout>
        </stacklayout>

        {/* Save button & feedback */}
        <gridlayout
          height={48}
          verticalAlignment="center"
          onTap={handleSave}
          className={`mb-3 rounded-xl ${
            saved ? 'bg-emerald-600' : 'bg-blue-600'
          }`}
        >
          <label
            text={saved ? '✓ Changes Saved!' : 'Save Changes'}
            verticalAlignment="center"
            horizontalAlignment="center"
            className="font-bold text-center text-white text-base"
          />
        </gridlayout>

        {/* Back to Settings button */}
        <gridlayout
          height={48}
          verticalAlignment="center"
          onTap={() => {
            const frame = Frame.topmost();
            if (frame?.canGoBack()) frame.goBack();
            else
              frame?.navigate({
                moduleName: 'screens/settings',
                clearHistory: true,
                animated: false,
              });
          }}
          className="mb-6 rounded-xl bg-gray-200 dark:bg-[#2a2a2a]"
        >
          <label
            text="Back to Settings"
            verticalAlignment="center"
            horizontalAlignment="center"
            className="text-[#333333] dark:text-[#dddddd] font-semibold text-center text-base"
          />
        </gridlayout>
        </stacklayout>
      </scrollview>
    </page>
  );
}

export default Account;
