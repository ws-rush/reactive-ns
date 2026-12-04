import { createSignal } from 'solid-js';
import { Frame } from '@nativescript/core';
import { FlickService } from '~/services/flick.service';
import { Header } from '~/components/header';
import { BottomNavigation } from '~/components/bottom-navigation';
import IconHeartLinear from '~icons/vuesax-linear/heart';
import IconHeartBold from '~icons/vuesax-bold/heart';
import IconStarBold from '~icons/vuesax-bold/star';
import IconCategoryLinear from '~icons/vuesax-linear/category';
import IconCategoryBold from '~icons/vuesax-bold/category';
import IconMusicLinear from '~icons/vuesax-linear/music';
import IconMusicBold from '~icons/vuesax-bold/music';

type FilterCategory = 'all' | 'musicals' | 'favorites';

interface FilterItem {
  id: FilterCategory;
  label: string;
  iconLinear: typeof IconHeartLinear;
  iconBold: typeof IconHeartBold;
}

const FILTER_ITEMS: FilterItem[] = [
  {
    id: 'all',
    label: 'All Stories',
    iconLinear: IconCategoryLinear,
    iconBold: IconCategoryBold,
  },
  {
    id: 'musicals',
    label: 'Musicals',
    iconLinear: IconMusicLinear,
    iconBold: IconMusicBold,
  },
  {
    id: 'favorites',
    label: 'Favorites',
    iconLinear: IconHeartLinear,
    iconBold: IconHeartBold,
  },
];

export function Feed() {
  const allFlicks = FlickService.getFlicks();
  const [selectedCategory, setSelectedCategory] = createSignal<FilterCategory>('all');
  const [favorites, setFavorites] = createSignal<Record<number, boolean>>({ 1: true });

  const toggleFavorite = (id: number) => {
    setFavorites((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const favoritesCount = () => Object.values(favorites()).filter(Boolean).length;

  const flicks = () => allFlicks.filter((flick) => {
    if (selectedCategory() === 'musicals') {
      return flick.genre?.toLowerCase() === 'musical';
    }
    if (selectedCategory() === 'favorites') {
      return !!favorites()[flick.id];
    }
    return true;
  });

  return (
    <page>
      <Header title="Feed" showSearch />
      <gridlayout rows="*, auto" height="100%">
        <gridlayout row="0" rows="auto, *" class="bg-[#fafafa] dark:bg-[#1a1a1a]">
      <scrollview
        row="0"
        orientation="horizontal"
        scrollBarIndicatorVisible={false}
        height={56}
        class="bg-[#fafafa] dark:bg-[#1a1a1a]"
      >
        <stacklayout orientation="horizontal" class="px-3.5 py-2" verticalAlignment="center">
          {FILTER_ITEMS.map((item) => {
            const isSelected = selectedCategory() === item.id;
            const Icon = isSelected ? item.iconBold : item.iconLinear;
            const isFavorites = item.id === 'favorites';

            return (
              <gridlayout
                columns="auto, auto, auto"
                verticalAlignment="center"
                height={38}
                on:tap={() => setSelectedCategory(item.id)}
                class={`mr-2.5 px-3.5 rounded-full border ${
                  isSelected
                    ? 'bg-blue-600 border-blue-600'
                    : 'bg-white dark:bg-[#262626] border-gray-200/90 dark:border-[#383838]'
                }`}
              >
                <Icon
                  col="0"
                  width={16}
                  height={16}
                  verticalAlignment="center"
                  class={`mr-1.5 ${
                    isSelected
                      ? 'text-white'
                      : isFavorites
                      ? 'text-rose-500'
                      : 'text-[#666666] dark:text-[#aaaaaa]'
                  }`}
                />
                <label
                  col="1"
                  text={item.label}
                  verticalAlignment="center"
                  class={`text-xs font-semibold ${
                    isSelected
                      ? 'text-white'
                      : 'text-[#444444] dark:text-[#cccccc]'
                  }`}
                />
                {isFavorites && favoritesCount() > 0 ? (
                  <label
                    col="2"
                    text={`${favoritesCount()}`}
                    verticalAlignment="center"
                    class={`ml-1.5 px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                      isSelected
                        ? 'bg-blue-700 text-white'
                        : 'bg-rose-100 dark:bg-rose-900/60 text-rose-600 dark:text-rose-300'
                    }`}
                  />
                ) : null}
              </gridlayout>
            );
          })}
        </stacklayout>
      </scrollview>
      <gridlayout row="1" rows="*">
        {flicks().length === 0 ? (
          <stacklayout class="items-center justify-center p-8" verticalAlignment="center">
            <IconHeartLinear width={48} height={48} class="text-gray-400 mb-3" />
            <label
              text="No stories found"
              class="text-lg font-bold text-[#3a3a3a] dark:text-[#eeeeee] mb-1 text-center"
            />
            <label
              text={
                selectedCategory() === 'favorites'
                  ? 'Tap the heart on any story in your feed to save it here.'
                  : 'Check back later for new updates.'
              }
              textWrap={true}
              class="text-sm text-center text-[#808080] dark:text-[#aaaaaa]"
            />
          </stacklayout>
        ) : (
          <listview
            separatorColor="transparent"
            class="bg-[#fafafa] dark:bg-[#1a1a1a] p-0 m-0"
          >
            {flicks().map((flick) => {
              const openDetails = () => Frame.topmost()?.navigate({
                moduleName: 'screens/details',
                context: { id: flick.id },
              });
              return (
              <gridlayout
                rows="190, auto"
                columns="*"
                  class="mx-3 my-2 p-0 rounded-2xl bg-white dark:bg-[#2a2a2a] shadow-card dark:shadow-card-dark"
                >
                  <image
                    row="0"
                    on:tap={openDetails}
                    stretch="aspectFill"
                    src={flick.image}
                    class="rounded-t-2xl"
                  />
                  <stacklayout row="1" class="pt-3.5 px-5 pb-5">
                    <flexboxlayout class="flex-row items-center justify-between mb-1.5">
                      <label
                        text={flick.title}
                        on:tap={openDetails}
                        class="text-[20px] font-bold text-[#3a3a3a] dark:text-[#eeeeee]"
                      />
                      <flexboxlayout class="flex-row items-center">
                        <contentview
                          accessibilityLabel={`${favorites()[flick.id] ? 'Unsave' : 'Save'} ${flick.title}`}
                          class="mr-2.5 p-1"
                          on:tap={() => toggleFavorite(flick.id)}
                        >
                          {favorites()[flick.id] ? (
                            <IconHeartBold width={20} height={20} class="text-rose-500" />
                          ) : (
                            <IconHeartLinear width={20} height={20} class="text-rose-500" />
                          )}
                        </contentview>
                        <IconStarBold width={20} height={20} on:tap={openDetails} class="text-amber-500 mr-1.5" />
                      </flexboxlayout>
                    </flexboxlayout>
                    <label
                      text={flick.description}
                      on:tap={openDetails}
                      textWrap={true}
                      class="text-[16.5px] text-[#808080] dark:text-[#aaaaaa] leading-[1.3]"
                    />
                  </stacklayout>
              </gridlayout>
              );
            })}
          </listview>
        )}
          </gridlayout>
        </gridlayout>
        <gridlayout row="1">
          <BottomNavigation currentTab="feed" />
        </gridlayout>
      </gridlayout>
    </page>
  );
}

export default Feed;
