import { useState } from 'react';
import { Main } from './screens/main';
import { Search } from './screens/search';

/**
 * App root with bottom tabs.
 *
 * Each <tabviewitem> holds its own <frame id>, giving every tab an independent
 * native backstack. Screens return their own <page> components, and forward
 * navigation is driven directly by NativeScript's Frame.navigate({ moduleName }).
 */
export function App() {
  const [selectedTab, setSelectedTab] = useState(0);

  return (
    <tabview
      selectedIndex={selectedTab}
      onSelectedIndexChanged={(args) => setSelectedTab(args.newIndex)}
      androidTabsPosition="bottom"
    >
      <tabviewitem title="Home">
        <frame id="home">
          <Main frameId="home" />
        </frame>
      </tabviewitem>
      <tabviewitem title="Search">
        <frame id="search">
          <Search frameId="search" />
        </frame>
      </tabviewitem>
    </tabview>
  );
}
