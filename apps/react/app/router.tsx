import { createNativeScriptRouter } from './lib/router';
import { Header } from './components/header';
import { BottomNavigation } from './components/bottom-navigation';
import { Feed } from './screens/feed';
import { Settings } from './screens/settings';
import { Account } from './screens/account';
import { Search } from './screens/search';
import { Details } from './screens/details';

export const router = createNativeScriptRouter({
  routes: {
    feed: {
      path: '/',
      component: Feed,
      header: () => <Header key="feed" title="Feed" showSearch />,
      bottomNavigation: () => <BottomNavigation key="feed" currentTab="feed" />,
      staticData: { title: 'Feed', showBottomNav: true },
    },
    settings: {
      path: '/settings',
      component: Settings,
      header: () => <Header key="settings" title="Settings" />,
      bottomNavigation: () => <BottomNavigation key="settings" currentTab="settings" />,
      staticData: { title: 'Settings', showBottomNav: true },
    },
    account: {
      path: '/settings/account',
      component: Account,
      header: () => <Header key="account" title="Account Details" showBack fallbackTo="/settings" />,
      staticData: { title: 'Account Details', showBottomNav: false },
    },
    search: {
      path: '/search',
      component: Search,
      header: () => <Header key="search" title="Search" showBack />,
      staticData: { title: 'Search' },
    },
    details: {
      path: '/details/:id?',
      component: Details,
      header: () => <Header key="details" showBack />,
      staticData: { title: 'Details' },
    },
  },
  initialPath: '/',
});
