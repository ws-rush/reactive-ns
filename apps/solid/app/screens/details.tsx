import { createMemo, createSignal, For, Show } from 'solid-js';
import { Frame } from '@nativescript/core';
import { FlickService } from '../services/flick.service';
import { Header } from '../components/header';
import { BottomSheetModal } from '../components/bottom-sheet-modal';
import IconMessageTextLinear from '~icons/vuesax-linear/message-text';
import { allItems, type Item } from './search';
import type { ScreenProps } from '@nativescript-community/solid-js';

interface Comment {
  id: string;
  author: string;
  avatar: string;
  avatarBg: string;
  time: string;
  text: string;
}

type DetailsItem = Pick<Item, 'id' | 'title' | 'description'>;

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

export default function Details(props: ScreenProps) {
  const id = createMemo(() => Number(props.context().id));
  const flick = createMemo(() => FlickService.getFlickById(id()));
  const searchItem = createMemo(() => !flick() ? allItems.find(item => item.id === id()) : undefined);
  const item = createMemo<DetailsItem | undefined>(() => flick() ?? searchItem());
  const itemId = createMemo(() => item()?.id ?? 0);
  const [comments, setComments] = createSignal<Comment[]>(() => INITIAL_COMMENTS[itemId()] || DEFAULT_COMMENTS);
  const [newCommentText, setNewCommentText] = createSignal(() => {
    itemId();
    return '';
  });
  const [isCommentsOpen, setIsCommentsOpen] = createSignal(false);

  const addComment = () => {
    const text = newCommentText().trim();
    if (!text) return;
    const comment: Comment = {
      id: `c-${Date.now()}`,
      author: 'You',
      avatar: 'ME',
      avatarBg: 'bg-blue-600',
      time: 'Just now',
      text,
    };
    setComments(previous => [comment, ...previous]);
    setNewCommentText('');
  };

  const goBack = () => {
    const frame = Frame.topmost();
    if (frame?.canGoBack()) frame.goBack();
    else frame?.navigate({ moduleName: 'screens/feed', clearHistory: true, animated: false });
  };

  return (
    <page>
      <Header title={item()?.title || 'Details'} showBack />
      <gridlayout rows="*" height="100%">
        <scrollview row="0" class="bg-[#fafafa] dark:bg-[#1a1a1a]">
          <stacklayout class="p-5">
            <Show when={flick()?.image}>
              <image src={flick()?.image} stretch="aspectFill" class="rounded-2xl mb-4 h-56" />
            </Show>
            <Show when={flick()?.genre}>
              <label text={flick()?.genre} class="text-xs font-semibold text-blue-600 dark:text-blue-400 uppercase tracking-wide mb-1" />
            </Show>
            <label text={item()?.title || 'Details'} class="text-3xl font-bold text-[#2b2b2b] dark:text-[#eeeeee]" textWrap={true} />
            <Show when={item()?.id !== undefined}>
              <label text={`Item #${item()?.id}`} class="text-sm text-[#777777] dark:text-[#aaaaaa] mb-3" />
            </Show>
            <label text={item()?.description} class="text-base text-[#555555] dark:text-[#cccccc] mb-5 leading-snug" textWrap={true} />
            <Show when={(flick()?.details.length ?? 0) > 0}>
              <stacklayout class="mt-2 mb-4">
                <label text="Details" class="text-xl font-bold text-[#3a3a3a] dark:text-[#eeeeee] mb-3" />
                <For each={flick()?.details}>{detail => (
                  <stacklayout class="mb-3 p-4 rounded-xl bg-white dark:bg-[#2a2a2a] shadow-card dark:shadow-card-dark">
                    <label text={detail.title} class="text-sm font-bold text-[#3a3a3a] dark:text-[#eeeeee] mb-1" textWrap={true} />
                    <label text={detail.body} textWrap={true} class="text-sm text-[#777777] dark:text-[#aaaaaa] leading-normal" />
                  </stacklayout>
                )}</For>
              </stacklayout>
            </Show>
            <gridlayout columns="auto, *, auto" class="mt-1 mb-4 p-4 rounded-xl bg-white dark:bg-[#2a2a2a] shadow-card dark:shadow-card-dark items-center" on:tap={() => setIsCommentsOpen(true)}>
              <IconMessageTextLinear col="0" width={24} height={24} class="text-blue-600 dark:text-blue-400 mr-3" />
              <stacklayout col="1">
                <label text="Comments & Discussion" class="text-base font-bold text-[#3a3a3a] dark:text-[#eeeeee]" />
                <label text={`${comments().length} comment${comments().length === 1 ? '' : 's'} · Tap to view & reply`} class="text-xs text-[#777777] dark:text-[#aaaaaa] mt-0.5" />
              </stacklayout>
              <label col="2" text="View" class="text-sm font-semibold text-blue-600 dark:text-blue-400 px-2 py-1" />
            </gridlayout>
            <gridlayout height={48} verticalAlignment="center" class="mt-2 rounded-xl bg-blue-600" on:tap={goBack}>
              <label text="Go back" verticalAlignment="center" horizontalAlignment="center" class="text-white font-semibold text-base text-center" />
            </gridlayout>
          </stacklayout>
        </scrollview>
        <BottomSheetModal
          isOpen={isCommentsOpen()}
          onClose={() => setIsCommentsOpen(false)}
          title={`Comments (${comments().length})`}
          subtitle={item()?.title || 'Discussion'}
          initialHeightRatio={0.55}
          maxHeightRatio={0.88}
        >
          <gridlayout rows="*, auto" height="100%">
            <scrollview row="0" class="px-4 py-2">
              <stacklayout class="pb-2">
                <For each={comments()}>{comment => (
                  <gridlayout columns="auto, *" class="mb-3 p-3.5 rounded-2xl bg-gray-50 dark:bg-[#2a2a2a]">
                    <stacklayout col="0" class={`w-10 h-10 rounded-full ${comment.avatarBg} items-center justify-center mr-3`} verticalAlignment="top">
                      <label text={comment.avatar} class="text-xs font-bold text-white text-center" />
                    </stacklayout>
                    <stacklayout col="1">
                      <flexboxlayout class="flex-row justify-between items-center mb-1">
                        <label text={comment.author} class="text-sm font-bold text-[#3a3a3a] dark:text-[#eeeeee]" />
                        <label text={comment.time} class="text-[11px] text-[#888888] dark:text-[#999999]" />
                      </flexboxlayout>
                      <label text={comment.text} textWrap={true} class="text-sm text-[#555555] dark:text-[#cccccc] leading-snug" />
                    </stacklayout>
                  </gridlayout>
                )}</For>
              </stacklayout>
            </scrollview>
            <gridlayout row="1" columns="*, auto" class="p-3 bg-white dark:bg-[#202020] border-t border-gray-100 dark:border-gray-800 items-center">
              <textfield
                col="0"
                hint="Write a comment..."
                text={newCommentText()}
                on:textChange={(event: { value: string }) => setNewCommentText(event.value)}
                class="p-3 rounded-xl bg-gray-100 dark:bg-[#2c2c2c] text-[#2b2b2b] dark:text-[#eeeeee] mr-2 text-sm"
              />
              <gridlayout col="1" verticalAlignment="center" height={44} on:tap={addComment} class={`px-5 rounded-xl ${newCommentText().trim() ? 'bg-blue-600' : 'bg-gray-200 dark:bg-gray-700'}`}>
                <label text="Post" verticalAlignment="center" horizontalAlignment="center" class={`font-semibold text-sm text-center ${newCommentText().trim() ? 'text-white' : 'text-gray-400 dark:text-gray-400'}`} />
              </gridlayout>
            </gridlayout>
          </gridlayout>
        </BottomSheetModal>
      </gridlayout>
    </page>
  );
}
