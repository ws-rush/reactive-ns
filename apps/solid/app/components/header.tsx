import {
  isIOS,
  isAndroid,
  Application,
  Color,
  Frame,
} from '@nativescript/core';

export interface HeaderProps {
  title?: string;
  showBack?: boolean;
  showSearch?: boolean;
  fallbackModuleName?: string;
  onBack?: () => void;
}

function configureAndroidNavigationButton(el: any) {
  if (!isAndroid || !el) return;

  if (el.android) {
    el.android.systemIcon = undefined;
  }

  const applyIcon = () => {
    const actionBar = el.actionBar;
    const toolbar = actionBar?.nativeViewProtected;
    if (!toolbar) return;

    try {
      const context = toolbar.getContext();
      let resId = 0;

      try {
        const androidGlobal = (globalThis as any).android;
        const androidxGlobal = (globalThis as any).androidx;
        if (androidGlobal?.util?.TypedValue && androidxGlobal?.appcompat?.R?.attr?.homeAsUpIndicator) {
          const typedValue = new androidGlobal.util.TypedValue();
          const attrId = androidxGlobal.appcompat.R.attr.homeAsUpIndicator;
          if (context.getTheme().resolveAttribute(attrId, typedValue, true)) {
            resId = typedValue.resourceId;
          }
        }
      } catch {
        resId = 0;
      }

      if (!resId) {
        const resources = context.getResources();
        const pkg = context.getPackageName();
        resId =
          resources.getIdentifier('abc_ic_ab_back_material', 'drawable', pkg) ||
          resources.getIdentifier('ic_arrow_back_black_24', 'drawable', pkg);
      }

      if (resId) {
        toolbar.setNavigationIcon(resId);
      }

      const isDark = Application.getRootView()?.cssClasses.has('ns-dark');
      const color = new Color(isDark ? '#eeeeee' : '#3a3a3a').android;
      const navIcon = toolbar.getNavigationIcon?.();
      if (navIcon?.setTint) {
        navIcon.setTint(color);
      }
    } catch (e) {
      console.warn('[Header] Failed to set navigation icon:', e);
    }
  };

  applyIcon();
  if (el.actionBar) {
    el.actionBar.on('loaded', applyIcon);
  }
}

export function Header(props: HeaderProps = {}) {
  const handleBack = () => {
    if (props.onBack) return props.onBack();

    const frame = Frame.topmost();
    if (frame?.canGoBack()) frame.goBack();
    else
      frame?.navigate({
        moduleName: props.fallbackModuleName ?? 'screens/feed',
        clearHistory: true,
        animated: false,
      });
  };

  return (
    <actionbar flat={true} class="bg-white dark:bg-[#212121]">
      {props.showBack && (
        <>
          {(!isIOS || isAndroid) && (
            <navigationbutton
              text="Back"
              icon="res://abc_ic_ab_back_material"
              ref={configureAndroidNavigationButton}
              on:tap={handleBack}
            />
          )}
          {isIOS && (
            <actionitem
              text="Back"
              ios:position="left"
              on:tap={handleBack}
            />
          )}
        </>
      )}
      <prop key="titleView">
        <label
          text={props.title ?? 'NativeFlix'}
          class="text-lg font-bold text-[#3a3a3a] dark:text-[#eeeeee] text-center"
          horizontalAlignment="center"
          verticalAlignment="center"
        />
      </prop>
      {props.showSearch && (
        <actionitem
          text="Search"
          ios:position="right"
          android:position="actionBar"
          on:tap={() =>
            Frame.topmost()?.navigate({ moduleName: 'screens/search' })
          }
        />
      )}
    </actionbar>
  );
}

