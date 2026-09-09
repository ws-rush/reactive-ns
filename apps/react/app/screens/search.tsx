import { useState } from 'react';
import { Link } from '~/lib/router';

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
  const [query, setQuery] = useState('');

  const results = allItems.filter((item) =>
    item.title.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <scrollview height="100%" className="bg-[#fafafa] dark:bg-[#1a1a1a]">
      <stacklayout className="p-5">
        <textfield
          hint="Search primitives…"
          text={query}
          onTextChange={(args: any) => setQuery(args.value || '')}
          className="p-3 mb-4 rounded-lg bg-white dark:bg-[#2a2a2a] text-[#2b2b2b] dark:text-[#eeeeee]"
        />
        {results.length === 0 ? (
          <label text="No matches" className="text-center mt-4 text-[#777777] dark:text-[#aaaaaa]" />
        ) : (
          results.map((item) => (
            <Link
              key={item.id}
              to="/details/:id"
              params={{ id: item.id }}
            >
              <button
                text={item.title}
                className="mb-2.5 p-3 rounded-lg bg-white dark:bg-[#2a2a2a] text-[#2b2b2b] dark:text-[#eeeeee] font-medium text-left"
              />
            </Link>
          ))
        )}
      </stacklayout>
    </scrollview>
  );
}


