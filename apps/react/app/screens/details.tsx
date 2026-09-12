import { useState } from 'react';
import { Frame } from '@nativescript/core';
import { FlickService } from '~/services/flick.service';
import { Header } from '~/components/header';
import { BottomSheetModal } from '~/components/bottom-sheet-modal';
import IconMessageTextLinear from '~icons/vuesax-linear/message-text';
import { allItems, type Item } from './search';
import type { FlickModel } from '~/models/flick.model';

interface Comment {
  id: string;
  author: string;
  avatar: string;
  avatarBg: string;
  time: string;
  text: string;
}

const INITIAL_COMMENTS: Record<number, Comment[]> = {
  1: [
    {
      id: 'c1',
      author: 'Sarah Chen',
      avatar: 'SC',
      avatarBg: 'bg-indigo-500',
      time: '2h ago',
      text: 'The music and sets in Anastasia are absolutely breathtaking! Highly recommend seeing it live.',
    },
    {
      id: 'c2',
      author: 'Marcus Brody',
      avatar: 'MB',
      avatarBg: 'bg-emerald-500',
      time: '5h ago',
      text: 'One of the best Broadway adaptations. "Journey to the Past" brought tears to my eyes.',
    },
    {
      id: 'c3',
      author: 'Elena Rostova',
      avatar: 'ER',
      avatarBg: 'bg-amber-500',
      time: '1d ago',
      text: 'The costume design is so intricate and stunning. 10/10 experience!',
    },
  ],
  2: [
    {
      id: 'c4',
      author: 'Alex Turner',
      avatar: 'AT',
      avatarBg: 'bg-purple-500',
      time: '3h ago',
      text: 'Hilarious from start to finish! The energy of Beetlejuice is completely unmatched.',
    },
    {
      id: 'c5',
      author: 'Chloe Vance',
      avatar: 'CV',
      avatarBg: 'bg-rose-500',
      time: '1d ago',
      text: 'The fourth wall breaks and stage effects were incredible!',
    },
  ],
  3: [
    {
      id: 'c6',
      author: 'David Kim',
      avatar: 'DK',
      avatarBg: 'bg-blue-500',
      time: '4h ago',
      text: 'Brilliant satire and catchy songs. The Book of Mormon lived up to all the hype.',
    },
  ],
};

const DEFAULT_COMMENTS: Comment[] = [
  {
    id: 'c-def-1',
    author: 'Jordan Lee',
    avatar: 'JL',
    avatarBg: 'bg-blue-500',
    time: '3h ago',
    text: 'Great details and documentation on this primitive!',
  },
  {
    id: 'c-def-2',
    author: 'Sam Taylor',
    avatar: 'ST',
    avatarBg: 'bg-purple-500',
    time: '1d ago',
    text: 'Super helpful reference, love the clean architecture.',
  },
];

export interface DetailsProps {
  id?: string | number;
}

type DetailsItem = Pick<Item, 'id' | 'title' | 'description'>;

interface DetailsContentProps {
  flick?: FlickModel;
  item?: DetailsItem;
  comments: Comment[];
  onOpenComments: () => void;
}

function DetailsContent({ flick, item, comments, onOpenComments }: DetailsContentProps) {
  return (
    <scrollview row="0" className="bg-[#fafafa] dark:bg-[#1a1a1a]">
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
            {flick.details.map((detail) => (
              <stacklayout
                key={`${detail.title}-${detail.body}`}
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

        <gridlayout
          columns="auto, *, auto"
          className="mt-1 mb-4 p-4 rounded-xl bg-white dark:bg-[#2a2a2a] shadow-card dark:shadow-card-dark items-center"
          onTap={onOpenComments}
        >
          <IconMessageTextLinear col="0" width={24} height={24} className="text-blue-600 dark:text-blue-400 mr-3" />
          <stacklayout col="1">
            <label
              text="Comments & Discussion"
              className="text-base font-bold text-[#3a3a3a] dark:text-[#eeeeee]"
            />
            <label
              text={`${comments.length} comment${comments.length === 1 ? '' : 's'} · Tap to view & reply`}
              className="text-xs text-[#777777] dark:text-[#aaaaaa] mt-0.5"
            />
          </stacklayout>
          <label
            col="2"
            text="View"
            className="text-sm font-semibold text-blue-600 dark:text-blue-400 px-2 py-1"
          />
        </gridlayout>

        <gridlayout
          height={48}
          verticalAlignment="center"
          className="mt-2 rounded-xl bg-blue-600"
          onTap={() => {
            const frame = Frame.topmost();
            if (frame?.canGoBack()) frame.goBack();
            else
              frame?.navigate({
                moduleName: 'screens/feed',
                clearHistory: true,
                animated: false,
              });
          }}
        >
          <label
            text="Go back"
            verticalAlignment="center"
            horizontalAlignment="center"
            className="text-white font-semibold text-base text-center"
          />
        </gridlayout>
      </stacklayout>
    </scrollview>
  );
}

interface CommentsContentProps {
  comments: Comment[];
  newCommentText: string;
  onCommentTextChange: (text: string) => void;
  onAddComment: () => void;
}

function CommentsContent({
  comments,
  newCommentText,
  onCommentTextChange,
  onAddComment,
}: CommentsContentProps) {
  return (
    <gridlayout rows="*, auto" height="100%">
      <scrollview row="0" className="px-4 py-2">
        <stacklayout className="pb-2">
          {comments.map((comment) => (
            <gridlayout
              key={comment.id}
              columns="auto, *"
              className="mb-3 p-3.5 rounded-2xl bg-gray-50 dark:bg-[#2a2a2a]"
            >
              <stacklayout
                col="0"
                className={`w-10 h-10 rounded-full ${comment.avatarBg} items-center justify-center mr-3`}
                verticalAlignment="top"
              >
                <label
                  text={comment.avatar}
                  className="text-xs font-bold text-white text-center"
                />
              </stacklayout>

              <stacklayout col="1">
                <flexboxlayout className="flex-row justify-between items-center mb-1">
                  <label
                    text={comment.author}
                    className="text-sm font-bold text-[#3a3a3a] dark:text-[#eeeeee]"
                  />
                  <label
                    text={comment.time}
                    className="text-[11px] text-[#888888] dark:text-[#999999]"
                  />
                </flexboxlayout>
                <label
                  text={comment.text}
                  textWrap={true}
                  className="text-sm text-[#555555] dark:text-[#cccccc] leading-snug"
                />
              </stacklayout>
            </gridlayout>
          ))}
        </stacklayout>
      </scrollview>

      <gridlayout
        row="1"
        columns="*, auto"
        className="p-3 bg-white dark:bg-[#202020] border-t border-gray-100 dark:border-gray-800 items-center"
      >
        <textfield
          col="0"
          hint="Write a comment..."
          text={newCommentText}
          onTextChange={(e: any) => onCommentTextChange(e.value || '')}
          className="p-3 rounded-xl bg-gray-100 dark:bg-[#2c2c2c] text-[#2b2b2b] dark:text-[#eeeeee] mr-2 text-sm"
        />
        <gridlayout
          col="1"
          verticalAlignment="center"
          height={44}
          onTap={onAddComment}
          className={`px-5 rounded-xl ${
            newCommentText.trim()
              ? 'bg-blue-600'
              : 'bg-gray-200 dark:bg-gray-700'
          }`}
        >
          <label
            text="Post"
            verticalAlignment="center"
            horizontalAlignment="center"
            className={`font-semibold text-sm text-center ${
              newCommentText.trim()
                ? 'text-white'
                : 'text-gray-400 dark:text-gray-400'
            }`}
          />
        </gridlayout>
      </gridlayout>
    </gridlayout>
  );
}

export function Details({ id }: DetailsProps = {}) {
  const flick = id ? FlickService.getFlickById(Number(id)) : undefined;
  const searchItem = !flick && id ? allItems.find((i) => i.id === Number(id)) : undefined;
  const item: DetailsItem | undefined = flick
    ? { id: flick.id, title: flick.title, description: flick.description }
    : searchItem;
  const itemId = flick?.id ?? searchItem?.id ?? 0;

  const [isCommentsOpen, setIsCommentsOpen] = useState(false);
  const [comments, setComments] = useState<Comment[]>(() => {
    return INITIAL_COMMENTS[itemId] || DEFAULT_COMMENTS;
  });
  const [newCommentText, setNewCommentText] = useState('');

  const handleAddComment = () => {
    if (!newCommentText.trim()) return;
    const newComment: Comment = {
      id: `c-${Date.now()}`,
      author: 'You',
      avatar: 'ME',
      avatarBg: 'bg-blue-600',
      time: 'Just now',
      text: newCommentText.trim(),
    };
    setComments((prev) => [newComment, ...prev]);
    setNewCommentText('');
  };

  return (
    <page>
      <Header title={item?.title || 'Details'} showBack />
      <gridlayout rows="*" height="100%">
        <DetailsContent
          flick={flick}
          item={item}
          comments={comments}
          onOpenComments={() => setIsCommentsOpen(true)}
        />
        <BottomSheetModal
          isOpen={isCommentsOpen}
          onClose={() => setIsCommentsOpen(false)}
          title={`Comments (${comments.length})`}
          subtitle={item?.title || 'Discussion'}
          initialHeightRatio={0.55}
          maxHeightRatio={0.88}
        >
          <CommentsContent
            comments={comments}
            newCommentText={newCommentText}
            onCommentTextChange={setNewCommentText}
            onAddComment={handleAddComment}
          />
        </BottomSheetModal>
      </gridlayout>
    </page>
  );
}

export default Details;
