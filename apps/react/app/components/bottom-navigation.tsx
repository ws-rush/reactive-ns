import { Frame } from '@nativescript/core';
import IconFeedBold from '~icons/vuesax-bold/document-text';
import IconFeedLinear from '~icons/vuesax-linear/document-text';
import IconSettingsBold from '~icons/vuesax-bold/setting-2';
import IconSettingsLinear from '~icons/vuesax-linear/setting-2';

export interface BottomNavigationProps {
  currentTab?: 'feed' | 'settings';
}

export function BottomNavigation({
  currentTab = 'feed',
}: BottomNavigationProps = {}) {
  const isFeed = currentTab === 'feed';
  const isSettings = currentTab === 'settings';

  const navigate = (moduleName: 'screens/feed' | 'screens/settings') => {
    if (
      (moduleName === 'screens/feed' && isFeed) ||
      (moduleName === 'screens/settings' && isSettings)
    ) {
      return;
    }
    Frame.topmost()?.navigate({ moduleName });
  };

  return (
    <gridlayout
      columns="*, *"
      rows="auto"
      height={64}
      className="bg-white dark:bg-[#212121] border-t border-gray-200 dark:border-[#333333]"
    >
      <gridlayout
        col="0"
        onTap={() => navigate('screens/feed')}
        className="items-center justify-center py-1"
      >
        <stacklayout horizontalAlignment="center" verticalAlignment="center" className="items-center">
          {isFeed ? (
            <IconFeedBold width={24} height={24} className="text-blue-600 dark:text-blue-400" />
          ) : (
            <IconFeedLinear width={24} height={24} className="text-[#8e8e93] dark:text-[#8e8e93]" />
          )}
          <label
            text="Feed"
            className={`text-xs mt-1 text-center ${
              isFeed
                ? 'text-blue-600 dark:text-blue-400 font-bold'
                : 'text-[#8e8e93] dark:text-[#8e8e93] font-medium'
            }`}
          />
        </stacklayout>
      </gridlayout>

      <gridlayout
        col="1"
        onTap={() => navigate('screens/settings')}
        className="items-center justify-center py-1"
      >
        <stacklayout horizontalAlignment="center" verticalAlignment="center" className="items-center">
          {isSettings ? (
            <IconSettingsBold width={24} height={24} className="text-blue-600 dark:text-blue-400" />
          ) : (
            <IconSettingsLinear width={24} height={24} className="text-[#8e8e93] dark:text-[#8e8e93]" />
          )}
          <label
            text="Settings"
            className={`text-xs mt-1 text-center ${
              isSettings
                ? 'text-blue-600 dark:text-blue-400 font-bold'
                : 'text-[#8e8e93] dark:text-[#8e8e93] font-medium'
            }`}
          />
        </stacklayout>
      </gridlayout>
    </gridlayout>
  );
}
