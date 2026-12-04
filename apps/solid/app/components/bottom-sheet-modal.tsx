import { createEffect, createSignal, onCleanup, Show, untrack, type Element } from 'solid-js';
import { CoreTypes, Screen, type Animation, type PanGestureEventData, type View } from '@nativescript/core';
import IconArrowUp1Linear from '~icons/vuesax-linear/arrow-up-1';
import IconArrowDownLinear from '~icons/vuesax-linear/arrow-down';

export interface BottomSheetModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  initialHeightRatio?: number;
  maxHeightRatio?: number;
  class?: string;
  children: Element;
}

type SheetPhase = 'closed' | 'medium' | 'expanded';

export function BottomSheetModal(props: BottomSheetModalProps) {
  const screenHeight = Screen.mainScreen.heightDIPs || 750;
  const maxHeight = Math.round(screenHeight * Math.min(0.95, props.maxHeightRatio ?? 0.88));
  const mediumHeight = Math.round(screenHeight * Math.max(0.35, props.initialHeightRatio ?? 0.55));
  const [phase, setPhase] = createSignal<SheetPhase>('closed');
  const [sheetHeight, setSheetHeight] = createSignal(mediumHeight);
  const animations = new Set<Animation>();
  let sheet: View | undefined;
  let backdrop: View | undefined;
  let closing = false;
  let disposed = false;
  let transition = 0;
  let dragStartY = 0;
  let startHeight = mediumHeight;

  const cancelAnimations = () => {
    for (const animation of animations) {
      if (animation.isPlaying) animation.cancel();
    }
    animations.clear();
  };

  const animate = async (view: View, options: Parameters<View['animate']>[0]) => {
    const animation = view.createAnimation(options);
    animations.add(animation);
    try {
      await animation.play();
    } catch {
      // Native cancellation rejects the animation promise.
    } finally {
      animations.delete(animation);
    }
  };

  const enter = () => {
    if (disposed || closing || !sheet || !backdrop) return;
    sheet.translateY = mediumHeight;
    backdrop.opacity = 0;
    void animate(backdrop, { opacity: 1, duration: 220, curve: CoreTypes.AnimationCurve.easeOut });
    void animate(sheet, { translate: { x: 0, y: 0 }, duration: 280, curve: CoreTypes.AnimationCurve.easeOut });
  };

  const dismiss = async () => {
    if (disposed || closing || phase() === 'closed') return;
    closing = true;
    const currentTransition = ++transition;
    cancelAnimations();
    const pending: Promise<void>[] = [];
    if (sheet) {
      const height = typeof sheet.height === 'number' ? sheet.height : sheetHeight();
      pending.push(animate(sheet, {
        translate: { x: 0, y: height + 60 },
        duration: 220,
        curve: CoreTypes.AnimationCurve.easeIn,
      }));
    }
    if (backdrop) {
      pending.push(animate(backdrop, { opacity: 0, duration: 200, curve: CoreTypes.AnimationCurve.easeIn }));
    }
    await Promise.all(pending);
    if (disposed || currentTransition !== transition) return;
    setPhase('closed');
    sheet = undefined;
    backdrop = undefined;
    closing = false;
    if (props.isOpen) props.onClose();
  };

  createEffect(() => props.isOpen, open => untrack(() => {
    if (open) {
      ++transition;
      cancelAnimations();
      closing = false;
      setSheetHeight(mediumHeight);
      setPhase('medium');
      if (sheet?.isLoaded) {
        sheet.height = mediumHeight;
        enter();
      }
    } else {
      void dismiss();
    }
  }));

  onCleanup(() => {
    disposed = true;
    ++transition;
    cancelAnimations();
    sheet = undefined;
    backdrop = undefined;
  });

  const snap = (next: 'medium' | 'expanded') => {
    if (!sheet || closing) return;
    const height = next === 'expanded' ? maxHeight : mediumHeight;
    cancelAnimations();
    setSheetHeight(height);
    setPhase(next);
    sheet.height = height;
    sheet.translateY = 0;
    if (backdrop) backdrop.opacity = 1;
  };

  const toggle = () => snap(phase() === 'expanded' ? 'medium' : 'expanded');

  const onPan = (args: PanGestureEventData) => {
    if (!sheet || closing) return;
    if (args.state === 1) {
      cancelAnimations();
      dragStartY = args.deltaY;
      startHeight = typeof sheet.height === 'number' ? sheet.height : sheetHeight();
      sheet.translateY = 0;
      if (backdrop) backdrop.opacity = 1;
    } else if (args.state === 2) {
      const delta = args.deltaY - dragStartY;
      if (delta < 0) {
        sheet.height = Math.min(maxHeight, startHeight - delta);
        sheet.translateY = 0;
      } else if (startHeight > mediumHeight + 20) {
        sheet.height = Math.max(mediumHeight, startHeight - delta);
        sheet.translateY = 0;
      } else {
        sheet.height = mediumHeight;
        sheet.translateY = Math.max(0, delta);
      }
    } else if (args.state === 3 || args.state === 0) {
      const currentY = sheet.translateY || 0;
      const height = typeof sheet.height === 'number' ? sheet.height : sheetHeight();
      if (currentY > 80) {
        void dismiss();
      } else if (currentY > 0) {
        void animate(sheet, { translate: { x: 0, y: 0 }, duration: 180, curve: CoreTypes.AnimationCurve.easeOut });
      } else {
        snap(height > (maxHeight + mediumHeight) / 2 ? 'expanded' : 'medium');
      }
    }
  };

  return (
    <Show when={phase() !== 'closed'}>
      <gridlayout row="0" col="0" rows="*" columns="*" height="100%" width="100%" on:loaded={enter}>
        <gridlayout
          ref={(view: View) => { backdrop = view; }}
          row="0"
          col="0"
          height="100%"
          width="100%"
          opacity={0}
          class="bg-black/60"
          on:tap={() => { void dismiss(); }}
        />
        <gridlayout
          ref={(view: View) => { sheet = view; }}
          row="0"
          col="0"
          rows="auto, *"
          height={sheetHeight()}
          width="100%"
          translateY={mediumHeight}
          verticalAlignment="bottom"
          class={`bg-white dark:bg-[#202020] rounded-t-3xl shadow-2xl ${props.class ?? ''}`}
        >
          <stacklayout row="0" class="pt-3 px-5 pb-2 border-b border-gray-100 dark:border-gray-800" on:pan={onPan}>
            <stacklayout horizontalAlignment="center" class="w-12 h-1.5 rounded-full bg-gray-300 dark:bg-gray-600 mb-2.5" on:tap={toggle} />
            <gridlayout columns="*, auto, auto" class="items-center mb-1">
              <stacklayout col="0">
                <Show when={props.title}>
                  <label text={props.title} class="text-lg font-bold text-[#222222] dark:text-[#eeeeee]" />
                </Show>
                <Show when={props.subtitle}>
                  <label text={props.subtitle} class="text-xs text-gray-500 dark:text-gray-400" />
                </Show>
              </stacklayout>
              <gridlayout
                col="1"
                columns="auto, auto"
                verticalAlignment="center"
                height={32}
                on:tap={toggle}
                class="mr-2 px-3 rounded-full bg-blue-50 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-900/50"
              >
                <Show when={phase() === 'expanded'} fallback={
                  <IconArrowUp1Linear col="0" width={14} height={14} verticalAlignment="center" class="text-blue-600 dark:text-blue-400 mr-1.5" />
                }>
                  <IconArrowDownLinear col="0" width={14} height={14} verticalAlignment="center" class="text-blue-600 dark:text-blue-400 mr-1.5" />
                </Show>
                <label col="1" text={phase() === 'expanded' ? 'Collapse' : 'Expand'} verticalAlignment="center" class="text-xs font-semibold text-blue-600 dark:text-blue-400" />
              </gridlayout>
              <gridlayout
                col="2"
                width={32}
                height={32}
                verticalAlignment="center"
                horizontalAlignment="center"
                class="rounded-full bg-gray-100 dark:bg-[#2c2c2c] border border-gray-200/60 dark:border-[#383838]"
                on:tap={() => { void dismiss(); }}
              >
                <label text="✕" verticalAlignment="center" horizontalAlignment="center" class="text-xs font-bold text-gray-500 dark:text-gray-400 text-center" />
              </gridlayout>
            </gridlayout>
          </stacklayout>
          <gridlayout row="1" height="100%">{props.children}</gridlayout>
        </gridlayout>
      </gridlayout>
    </Show>
  );
}
