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

  // Clear systemIcon so NativeScript doesn't load legacy android.R.drawable.ic_menu_back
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

      // 1. Try to resolve standard AppCompat back arrow (homeAsUpIndicator) from theme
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
        // The AppCompat theme attribute is optional; use the resource fallback below.
      }

      // 2. Fallback to built-in abc_ic_ab_back_material or ic_arrow_back_black_24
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

      // Tint to match title text color (#3a3a3a in light mode, #eeeeee in dark mode)
      const isDark = Application.primaryWindow?.systemAppearance() === 'dark';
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

export function Header({
  title = 'NativeFlix',
  showBack = false,
  showSearch = false,
  fallbackModuleName = 'screens/feed',
  onBack,
}: HeaderProps = {}) {
  const handleBack = () => {
    if (onBack) return onBack();

    const frame = Frame.topmost();
    if (frame?.canGoBack()) frame.goBack();
    else
      frame?.navigate({
        moduleName: fallbackModuleName,
        clearHistory: true,
        animated: false,
      });
  };

  return (
    <actionbar flat="true" className="bg-white dark:bg-[#212121]">
      {showBack && (
        <>
          {(!isIOS || isAndroid) && (
            <navigationbutton
              text="Back"
              icon="res://abc_ic_ab_back_material"
              ref={configureAndroidNavigationButton}
              onTap={handleBack}
            />
          )}
          {isIOS && (
            <actionitem
              text="Back"
              ios:position="left"
              onTap={handleBack}
            />
          )}
        </>
      )}
      <prop className="titleView">
        <label
          text={title}
          className="text-lg font-bold text-[#3a3a3a] dark:text-[#eeeeee] text-center"
          horizontalAlignment="center"
          verticalAlignment="center"
        />
      </prop>
      {showSearch && (
        <actionitem
          text="Search"
          ios:position="right"
          android:position="actionBar"
          onTap={() =>
            Frame.topmost()?.navigate({ moduleName: 'screens/search' })
          }
        />
      )}
    </actionbar>
  );
}

