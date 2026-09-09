import { createNativeScriptRouter } from './lib/router';
import { Header } from './components/header';
import { Home } from './screens/home';
import { Search } from './screens/search';
import { Details } from './screens/details';

export const router = createNativeScriptRouter({
  routes: {
    home: {
      path: '/',
      component: Home,
      header: () => <Header key="home" showSearch />,
      staticData: { title: 'NativeFlix' },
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
