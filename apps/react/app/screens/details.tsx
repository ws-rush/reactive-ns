import { FlickService } from '~/services/flick.service';
import { useParams, Link } from '~/lib/router';
import { allItems } from './search';

export function Details() {
  const { id } = useParams<{ id?: string }>();

  const flick = id ? FlickService.getFlickById(Number(id)) : undefined;
  const searchItem = !flick && id ? allItems.find((i) => i.id === Number(id)) : undefined;

  const item = flick
    ? { id: flick.id, title: flick.title, description: flick.description }
    : searchItem;

  return (
    <scrollview height="100%" className="bg-[#fafafa] dark:bg-[#1a1a1a]">
      <stacklayout className="p-5">
        {flick?.image && (
          <image
            src={flick.image}
            stretch="aspectFill"
            className="rounded-2xl mb-4 h-56"
          />
        )}

        {flick?.genre && (
          <label
            text={flick.genre}
            className="text-xs font-semibold text-blue-600 dark:text-blue-400 uppercase tracking-wide mb-1"
          />
        )}

        <label
          text={item?.title || 'Details'}
          className="text-3xl font-bold text-[#2b2b2b] dark:text-[#eeeeee]"
          textWrap={true}
        />

        {item?.id !== undefined && (
          <label
            text={`Item #${item.id}`}
            className="text-sm text-[#777777] dark:text-[#aaaaaa] mb-3"
          />
        )}

        <label
          text={item?.description}
          className="text-base text-[#555555] dark:text-[#cccccc] mb-5 leading-snug"
          textWrap={true}
        />

        {flick?.details && flick.details.length > 0 && (
          <stacklayout className="mt-2 mb-4">
            <label
              text="Details"
              className="text-xl font-bold text-[#3a3a3a] dark:text-[#eeeeee] mb-3"
            />
            {flick.details.map((detail, idx) => (
              <stacklayout
                key={idx}
                className="mb-3 p-4 rounded-xl bg-white dark:bg-[#2a2a2a] shadow-card dark:shadow-card-dark"
              >
                <label
                  text={detail.title}
                  className="text-sm font-bold text-[#3a3a3a] dark:text-[#eeeeee] mb-1"
                  textWrap={true}
                />
                <label
                  text={detail.body}
                  textWrap={true}
                  className="text-sm text-[#777777] dark:text-[#aaaaaa] leading-normal"
                />
              </stacklayout>
            ))}
          </stacklayout>
        )}

        <Link back fallbackTo="/">
          <button
            text="Go back"
            className="mt-4 p-3 rounded-lg bg-blue-600 text-white font-semibold text-center"
          />
        </Link>
      </stacklayout>
    </scrollview>
  );
}


