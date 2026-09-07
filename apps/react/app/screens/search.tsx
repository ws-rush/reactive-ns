import { useState } from 'react';
import { Frame } from '@nativescript/core';

interface SearchProps {
  frameId?: string;
}

interface Item {
  id: number;
  title: string;
  description: string;
}

const allItems: Item[] = [
  { id: 1, title: 'Frame', description: 'A stack machine for pages — owns the backstack, one current page, transitions.' },
  { id: 2, title: 'Page', description: 'One screen: exactly one child view plus an ActionBar slot.' },
  { id: 3, title: 'TabView', description: 'Top-level navigation: which section am I in. No backstack involved.' },
  { id: 4, title: 'NavigationEntry', description: 'The instructions for one navigation: target, data, history rules, transition.' },
  { id: 5, title: 'Modal', description: 'Lives outside every backstack — showing or closing one never touches any Frame.' },
];

export function Search({ frameId }: SearchProps) {
  const [query, setQuery] = useState('');

  const results = allItems.filter((item) =>
    item.title.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <page onNavigatedTo={() => console.log('[search] navigatedTo')}>
      <actionbar title="Search" />
      <stacklayout class="p-20">
        <textfield
          hint="Search primitives…"
          text={query}
          onTextChange={(args: any) => setQuery(args.value)}
          class="m-b-15"
        />
        {results.length === 0 ? (
          <label text="No matches" class="text-center m-t-15" />
        ) : (
          results.map((item) => (
            <button
              key={item.id}
              text={item.title}
              class="m-b-10"
              onTap={(args: any) => {
                const frame = args?.object?.page?.frame || Frame.topmost();
                frame.navigate({
                  moduleName: 'screens/details',
                  context: { item },
                  transition: { name: 'slide' },
                });
              }}
            />
          ))
        )}
      </stacklayout>
    </page>
  );
}

export const SearchScreen = Search;
export default Search;
