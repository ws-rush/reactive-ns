import { FlickService } from '~/services/flick.service';
import { Link } from '~/lib/router';
import IconHeartLinear from '~icons/vuesax-linear/heart';
import IconStarBold from '~icons/vuesax-bold/star';

export function Home() {
  const flicks = FlickService.getFlicks();

  return (
    <gridlayout rows="*" height="100%" className="bg-[#fafafa] dark:bg-[#1a1a1a]">
      <listview
        separatorColor="transparent"
        className="bg-[#fafafa] dark:bg-[#1a1a1a] p-0 m-0"
      >
        {flicks.map((flick) => (
          <Link
            key={flick.id}
            to="/details/:id"
            params={{ id: flick.id }}
          >
            <gridlayout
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
                <flexboxlayout className="flex-row items-center justify-between mb-1.5">
                  <label
                    text={flick.title}
                    className="text-[20px] font-bold text-[#3a3a3a] dark:text-[#eeeeee]"
                  />
                  <flexboxlayout className="flex-row items-center">
                    <IconHeartLinear width={20} height={20} className="text-rose-500 mr-2.5" />
                    <IconStarBold width={20} height={20} className="text-amber-500 mr-1.5" />                  </flexboxlayout>
                </flexboxlayout>
                <label
                  text={flick.description}
                  textWrap={true}
                  className="text-[16.5px] text-[#808080] dark:text-[#aaaaaa] leading-[1.3]"
                />
              </stacklayout>
            </gridlayout>
          </Link>
        ))}
      </listview>
    </gridlayout>
  );
}
