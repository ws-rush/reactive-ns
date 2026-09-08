import { Frame } from '@nativescript/core';

interface DetailsProps {
  item: {
    id: number;
    title: string;
    description: string;
  };
}

export function Details({ item }: DetailsProps) {
  const goBack = (args: any) => {
    const frame = args?.object?.page?.frame || Frame.topmost();
    if (frame?.canGoBack()) frame.goBack();
  };

  return (
    <page
      onNavigatingTo={() => console.log('[details] navigatingTo')}
      onNavigatedTo={() => console.log('[details] navigatedTo')}
      className="bg-[#fafafa] dark:bg-[#1a1a1a]"
    >
      <actionbar
        title={item?.title || 'Details'}
        className="bg-white dark:bg-[#212121] text-[#2b2b2b] dark:text-[#eeeeee]"
      >
        <navigationbutton text="Back" onTap={goBack} />
      </actionbar>
      <stacklayout className="p-5">
        <label text={item?.title} className="text-3xl font-bold text-center text-[#2b2b2b] dark:text-[#eeeeee]" textWrap={true} />
        <label text={`Item #${item?.id}`} className="text-sm text-center text-[#777777] dark:text-[#aaaaaa] mb-4" />
        <label text={item?.description} className="text-lg text-center text-[#777777] dark:text-[#aaaaaa]" textWrap={true} />
        <button text="Go back" className="mt-4 p-3 rounded-lg bg-blue-600 text-white font-semibold" onTap={goBack} />
      </stacklayout>
    </page>
  );
}

export const DetailsScreen = Details;
export default Details;
