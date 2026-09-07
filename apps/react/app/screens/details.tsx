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
    >
      <actionbar title={item?.title || 'Details'}>
        <navigationbutton text="Back" onTap={goBack} />
      </actionbar>
      <stacklayout class="p-20">
        <label text={item?.title} class="h1 text-center" textWrap={true} />
        <label text={`Item #${item?.id}`} class="footnote text-center m-b-15" />
        <label text={item?.description} class="h2 text-center" textWrap={true} />
        <button text="Go back" class="-primary m-t-15" onTap={goBack} />
      </stacklayout>
    </page>
  );
}

export const DetailsScreen = Details;
export default Details;
