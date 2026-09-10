import { useState } from 'react';
import { Frame } from '@nativescript/core';
import { FlickService } from '~/services/flick.service';
import { Header } from '~/components/header';
import { BottomNavigation } from '~/components/bottom-navigation';
import IconHeartLinear from '~icons/vuesax-linear/heart';
import IconHeartBold from '~icons/vuesax-bold/heart';
import IconStarBold from '~icons/vuesax-bold/star';

export function Feed() {
  const allFlicks = FlickService.getFlicks();
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'musicals' | 'favorites'>('all');
  const [favorites, setFavorites] = useState<Record<number, boolean>>({ 1: true });

  const toggleFavorite = (id: number) => {
    setFavorites((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const flicks = allFlicks.filter((flick) => {
    if (selectedCategory === 'musicals') {
      return flick.genre?.toLowerCase() === 'musical';
    }
    if (selectedCategory === 'favorites') {
      return !!favorites[flick.id];
    }
    return true;
  });

  return (
    <page>
      <Header title="Feed" showSearch />
      <gridlayout rows="*, auto" height="100%">
        <gridlayout row="0" rows="auto, *" className="bg-[#fafafa] dark:bg-[#1a1a1a]">
      {/* Feed Category Filter Chips */}
      <scrollview row="0" orientation="horizontal" scrollBarIndicatorVisible={false} className="px-3 py-2.5">
        <stacklayout orientation="horizontal">
          <button
            text="All Stories"
            onTap={() => setSelectedCategory('all')}
            className={`mr-2 px-4 py-1.5 rounded-full text-xs font-semibold ${
              selectedCategory === 'all'
                ? 'bg-blue-600 text-white'
                : 'bg-white dark:bg-[#2a2a2a] text-[#555555] dark:text-[#cccccc]'
            }`}
          />
          <button
            text="Musicals"
            onTap={() => setSelectedCategory('musicals')}
            className={`mr-2 px-4 py-1.5 rounded-full text-xs font-semibold ${
              selectedCategory === 'musicals'
                ? 'bg-blue-600 text-white'
                : 'bg-white dark:bg-[#2a2a2a] text-[#555555] dark:text-[#cccccc]'
            }`}
          />
          <button
            text="Favorites"
            onTap={() => setSelectedCategory('favorites')}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold ${
              selectedCategory === 'favorites'
                ? 'bg-blue-600 text-white'
                : 'bg-white dark:bg-[#2a2a2a] text-[#555555] dark:text-[#cccccc]'
            }`}
          />
        </stacklayout>
      </scrollview>

      {/* Feed List */}
      <gridlayout row="1" rows="*">
        {flicks.length === 0 ? (
          <stacklayout className="items-center justify-center p-8" verticalAlignment="center">
            <IconHeartLinear width={48} height={48} className="text-gray-400 mb-3" />
            <label
              text="No stories found"
              className="text-lg font-bold text-[#3a3a3a] dark:text-[#eeeeee] mb-1 text-center"
            />
            <label
              text={
                selectedCategory === 'favorites'
                  ? 'Tap the heart on any story in your feed to save it here.'
                  : 'Check back later for new updates.'
              }
              textWrap={true}
              className="text-sm text-center text-[#808080] dark:text-[#aaaaaa]"
            />
          </stacklayout>
        ) : (
          <listview
            separatorColor="transparent"
            className="bg-[#fafafa] dark:bg-[#1a1a1a] p-0 m-0"
          >
            {flicks.map((flick) => (
              <gridlayout
                key={flick.id}
                rows="190, auto"
                columns="*"
                onTap={() =>
                  Frame.topmost()?.navigate({
                    moduleName: 'screens/details',
                    context: { id: flick.id },
                  })
                }
                  className="mx-3 my-2 p-0 rounded-2xl bg-white dark:bg-[#2a2a2a] shadow-card dark:shadow-card-dark"
                >
                  <image
                    row="0"
                    stretch="aspectFill"
                    src={flick.image}
                    className="rounded-t-2xl"
                  />
                  <stacklayout row="1" className="pt-3.5 px-5 pb-5">
                    <flexboxlayout className="flex-row items-center justify-between mb-1.5">
                      <label
                        text={flick.title}
                        className="text-[20px] font-bold text-[#3a3a3a] dark:text-[#eeeeee]"
                      />
                      <flexboxlayout className="flex-row items-center">
                        <contentview
                          className="mr-2.5 p-1"
                          onTap={() => {
                            toggleFavorite(flick.id);
                            return false;
                          }}
                        >
                          {favorites[flick.id] ? (
                            <IconHeartBold width={20} height={20} className="text-rose-500" />
                          ) : (
                            <IconHeartLinear width={20} height={20} className="text-rose-500" />
                          )}
                        </contentview>
                        <IconStarBold width={20} height={20} className="text-amber-500 mr-1.5" />
                      </flexboxlayout>
                    </flexboxlayout>
                    <label
                      text={flick.description}
                      textWrap={true}
                      className="text-[16.5px] text-[#808080] dark:text-[#aaaaaa] leading-[1.3]"
                    />
                  </stacklayout>
              </gridlayout>
            ))}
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
