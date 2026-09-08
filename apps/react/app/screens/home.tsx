import { Frame } from '@nativescript/core';
import { FlickModel } from '~/models/flick.model';
import { FlickService } from '~/services/flick.service';

interface MainProps {
  frameId?: string;
}

export function Home({ frameId }: MainProps) {
  const flicks = FlickService.getFlicks();

  // const goBack = (args?: any) => {
  //   const frame = args?.object?.page?.frame || Frame.topmost();
  //   if (frame?.canGoBack()) frame.goBack();
  // };

  // const onShare = () => {
  //   console.log('[Home] Share clicked');
  // };

  return (
    <page
      onNavigatedTo={() => console.log('[main] navigatedTo')}
      className="bg-[#fafafa] dark:bg-[#1a1a1a]"
    >
      <actionbar
        flat="true"
        className="bg-white dark:bg-[#212121]"
      >
        {/* Left button: handled natively by dominative */}
        {/* <navigationbutton text="Back" onTap={goBack} /> */}

        {/* Custom Title View: mapped to actionBar.titleView via className */}
        <prop className="titleView">
          <label
            text="NativeFlix"
            className="text-lg font-bold text-[#3a3a3a] dark:text-[#eeeeee] text-center"
            horizontalAlignment="center"
            verticalAlignment="center"
          />
        </prop>

        {/* Right action item: handled natively by dominative */}
        {/* <actionitem text="Share" ios:position="right" onTap={onShare} /> */}
      </actionbar>
      <stacklayout height="100%" className="bg-[#fafafa] dark:bg-[#1a1a1a]">
        <listview
          separatorColor="transparent"
          className="bg-[#fafafa] dark:bg-[#1a1a1a] p-0 m-0"
          onItemTap={(e: any) => console.log('Tapped:', e.index)}
        >
          {flicks.map((flick) => (
            <gridlayout
              key={flick.id}
              rows="190, auto"
              columns="*"
              className="mx-3 my-2 p-0 rounded-2xl bg-white dark:bg-[#2a2a2a] shadow-card dark:shadow-card-dark"
            >
              <image
                row="0"
                stretch="aspectFill"
                src={flick.image}
                className="rounded-t-2xl"
              />
              <stacklayout row="1" className="pt-3.5 px-5 pb-5">
                <label
                  text={flick.title}
                  className="text-[20px] font-bold text-[#3a3a3a] dark:text-[#eeeeee] mb-1.5"
                />
                <label
                  text={flick.description}
                  textWrap={true}
                  className="text-[16.5px] text-[#808080] dark:text-[#aaaaaa] leading-[1.3]"
                />
              </stacklayout>
            </gridlayout>
          ))}
        </listview>
      </stacklayout>
    </page>
  );
}

export const HomeScreen = Home;
export default Home;
