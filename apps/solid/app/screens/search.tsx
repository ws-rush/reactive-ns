import { createSignal } from 'solid-js';
import { Frame } from '@nativescript/core';
import { Header } from '~/components/header';

export interface Item {
  id: number;
  title: string;
  description: string;
}

export const allItems: Item[] = [
  { id: 1, title: 'Frame', description: 'A stack machine for pages — owns the backstack, one current page, transitions.' },
  { id: 2, title: 'Page', description: 'One screen: exactly one child view plus an ActionBar slot.' },
  { id: 3, title: 'TabView', description: 'Top-level navigation: which section am I in. No backstack involved.' },
  { id: 4, title: 'NavigationEntry', description: 'The instructions for one navigation: target, data, history rules, transition.' },
  { id: 5, title: 'Modal', description: 'Lives outside every backstack — showing or closing one never touches any Frame.' },
];

export function Search() {
  const [query, setQuery] = createSignal('');

  const results = () => allItems.filter((item) =>
    item.title.toLowerCase().includes(query().toLowerCase())
  );

  return (
    <page>
      <Header title="Search" showBack />
      <scrollview height="100%" class="bg-[#fafafa] dark:bg-[#1a1a1a]">
      <stacklayout class="p-5">
        <textfield
          hint="Search primitives…"
          text={query()}
          on:textChange={(event: { value: string }) => setQuery(event.value)}
          class="p-3 mb-4 rounded-lg bg-white dark:bg-[#2a2a2a] text-[#2b2b2b] dark:text-[#eeeeee]"
        />
        {results().length === 0 ? (
          <label text="No matches" class="text-center mt-4 text-[#777777] dark:text-[#aaaaaa]" />
        ) : (
          results().map((item) => (
            <gridlayout
              on:tap={() =>
                Frame.topmost()?.navigate({
                  moduleName: 'screens/details',
                  context: { id: item.id },
                })
              }
              class="mb-2.5 p-3.5 rounded-lg bg-white dark:bg-[#2a2a2a]"
            >
              <label
                text={item.title}
                verticalAlignment="center"
                class="text-[#2b2b2b] dark:text-[#eeeeee] font-medium"
              />
            </gridlayout>
          ))
        )}
        </stacklayout>
      </scrollview>
    </page>
  );
}

export default Search;


