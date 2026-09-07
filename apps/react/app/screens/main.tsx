import { Frame } from '@nativescript/core';

interface MainProps {
  frameId?: string;
}

interface Item {
  id: number;
  title: string;
  description: string;
}

const items: Item[] = [
  { id: 1, title: 'Frame', description: 'A stack machine for pages — owns the backstack, one current page, transitions.' },
  { id: 2, title: 'Page', description: 'One screen: exactly one child view plus an ActionBar slot.' },
  { id: 3, title: 'TabView', description: 'Top-level navigation: which section am I in. No backstack involved.' },
  { id: 4, title: 'NavigationEntry', description: 'The instructions for one navigation: target, data, history rules, transition.' },
];

export function Main({ frameId }: MainProps) {
  return (
    <page onNavigatedTo={() => console.log('[main] navigatedTo')}>
      <actionbar title="Main" />
      <stacklayout class="p-20">
        <label text="Pick a primitive" class="h2 text-center m-b-15" textWrap={true} />
        {items.map((item) => (
          <button
            key={item.id}
            text={`${item.id}. ${item.title}`}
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
        ))}
      </stacklayout>
    </page>
  );
}

export const MainScreen = Main;
export default Main;
