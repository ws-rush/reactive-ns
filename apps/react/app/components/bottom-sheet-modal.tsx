import {
  useEffect,
  useRef,
  useState,
  useCallback,
  type ReactNode,
  type ReactPortal,
} from 'react';
import { reconciler } from '@nativescript-community/react';
import { document } from 'dominative';
import { Frame, Screen, CoreTypes, type PanGestureEventData } from '@nativescript/core';

/**
 * Creates a React portal targeting a dominative host node.
 * Children remain in the same React tree, sharing state and context.
 */
export function createPortal(
  children: ReactNode,
  container: any,
  key?: string | null
): ReactPortal {
  return reconciler.createPortal(children, container, null, key);
}

export interface BottomSheetModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  /** Percentage of screen height when opened (default: 0.55 = 55%) */
  initialHeightRatio?: number;
  /** Maximum percentage of screen height when expanded (default: 0.88 = 88%) */
  maxHeightRatio?: number;
  className?: string;
  children: ReactNode | ((helpers: { close: () => void; expand: () => void; collapse: () => void; isExpanded: boolean }) => ReactNode);
}

export function BottomSheetModal({
  isOpen,
  onClose,
  title,
  subtitle,
  initialHeightRatio = 0.55,
  maxHeightRatio = 0.88,
  className = '',
  children,
}: BottomSheetModalProps) {
  const [container, setContainer] = useState<any>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const screenH = Screen.mainScreen.heightDIPs || 750;
  const maxHeight = Math.round(screenH * Math.min(0.95, maxHeightRatio));
  const mediumHeight = Math.round(screenH * Math.max(0.35, initialHeightRatio));

  const [sheetHeight, setSheetHeight] = useState(mediumHeight);
  const [isExpanded, setIsExpanded] = useState(false);

  const sheetRef = useRef<any>(null);
  const backdropRef = useRef<any>(null);
  const isClosingRef = useRef(false);

  const dragStartYRef = useRef(0);
  const startHeightRef = useRef(mediumHeight);
  const currentHeightRef = useRef(mediumHeight);
  currentHeightRef.current = sheetHeight;

  // Mount the overlay into the current routed Page, above its screen content.
  useEffect(() => {
    if (!isOpen) {
      setContainer(null);
      isClosingRef.current = false;
      return;
    }

    const target = Frame.topmost()?.currentPage?.content
      ?? (document.body as any)?.content
      ?? document.body;
    if (!target) return;

    const overlay = document.createElement('GridLayout');
    overlay.rows = '*';
    overlay.columns = '*';
    overlay.height = '100%';
    overlay.width = '100%';
    if (target.rows && target.rows.length > 1) {
      overlay.row = 0;
      overlay.rowSpan = 10;
      overlay.col = 0;
    }

    target.appendChild(overlay);
    setContainer(overlay);
    setSheetHeight(mediumHeight);
    setIsExpanded(false);

    return () => {
      try {
        if (overlay.parentNode) {
          (overlay.parentNode as any).removeChild(overlay);
        }
      } catch {
        // The Page may already have been removed by a native back navigation.
      }
    };
  }, [isOpen, mediumHeight]);

  // Entrance animation
  useEffect(() => {
    if (!container || !isOpen) return;

    const sheet = sheetRef.current;
    const backdrop = backdropRef.current;

    if (backdrop) {
      backdrop.opacity = 0;
      backdrop.animate({
        opacity: 1,
        duration: 220,
        curve: CoreTypes.AnimationCurve.easeOut,
      }).catch(() => {});
    }

    if (sheet) {
      sheet.translateY = mediumHeight;
      sheet.animate({
        translate: { x: 0, y: 0 },
        duration: 280,
        curve: CoreTypes.AnimationCurve.easeOut,
      }).catch(() => {});
    }
  }, [container, isOpen, mediumHeight]);

  // Smooth dismiss animation
  const animateDismiss = useCallback(() => {
    if (isClosingRef.current) return;
    isClosingRef.current = true;

    const sheet = sheetRef.current;
    const backdrop = backdropRef.current;

    const animations: Promise<any>[] = [];

    if (sheet) {
      const exitDistance = (sheet.height || currentHeightRef.current || mediumHeight) + 60;
      animations.push(
        sheet.animate({
          translate: { x: 0, y: exitDistance },
          duration: 220,
          curve: CoreTypes.AnimationCurve.easeIn,
        })
      );
    }

    if (backdrop) {
      animations.push(
        backdrop.animate({
          opacity: 0,
          duration: 200,
          curve: CoreTypes.AnimationCurve.easeIn,
        })
      );
    }

    Promise.all(animations)
      .catch(() => {})
      .finally(() => {
        onCloseRef.current?.();
      });
  }, [mediumHeight]);

  // Snap to expanded or collapsed
  const expand = useCallback(() => {
    setSheetHeight(maxHeight);
    setIsExpanded(true);
    if (sheetRef.current) {
      sheetRef.current.height = maxHeight;
      sheetRef.current.translateY = 0;
    }
  }, [maxHeight]);

  const collapse = useCallback(() => {
    setSheetHeight(mediumHeight);
    setIsExpanded(false);
    if (sheetRef.current) {
      sheetRef.current.height = mediumHeight;
      sheetRef.current.translateY = 0;
    }
  }, [mediumHeight]);

  // Pan gesture tracking for drag-to-resize and drag-down-to-close
  const onPan = useCallback(
    (args: PanGestureEventData) => {
      const sheet = sheetRef.current;
      if (!sheet || isClosingRef.current) return;

      if (args.state === 1) {
        // Drag began
        dragStartYRef.current = args.deltaY;
        startHeightRef.current = currentHeightRef.current;
      } else if (args.state === 2) {
        // Drag in progress
        const delta = args.deltaY - dragStartYRef.current;

        if (delta < 0) {
          // Dragging UP -> expand height
          const newH = Math.min(maxHeight, startHeightRef.current - delta);
          sheet.height = newH;
          sheet.translateY = 0;
        } else {
          // Dragging DOWN
          if (startHeightRef.current > mediumHeight + 20) {
            // Shrink from expanded height down to mediumHeight
            const newH = Math.max(mediumHeight, startHeightRef.current - delta);
            sheet.height = newH;
            sheet.translateY = 0;
          } else {
            // Pull down from medium height -> translate sheet down
            sheet.height = mediumHeight;
            sheet.translateY = Math.max(0, delta);
          }
        }
      } else if (args.state === 3 || args.state === 0) {
        // Drag ended / cancelled
        const currentY = sheet.translateY || 0;
        const currentH = typeof sheet.height === 'number' ? sheet.height : currentHeightRef.current;

        if (currentY > 80) {
          // Dragged down past threshold -> CLOSE
          animateDismiss();
        } else if (currentY > 0) {
          // Snap back up to 0 translateY
          sheet.animate({
            translate: { x: 0, y: 0 },
            duration: 180,
            curve: CoreTypes.AnimationCurve.easeOut,
          }).catch(() => {});
        } else {
          // Check snap point between medium and max
          const midPoint = (maxHeight + mediumHeight) / 2;
          if (currentH > midPoint) {
            expand();
          } else {
            collapse();
          }
        }
      }
    },
    [maxHeight, mediumHeight, animateDismiss, expand, collapse]
  );

  if (!isOpen || !container) {
    return null;
  }

  const content =
    typeof children === 'function'
      ? children({ close: animateDismiss, expand, collapse, isExpanded })
      : children;

  return createPortal(
    <gridlayout rows="*" columns="*" height="100%" width="100%">
      {/* Dimmed Backdrop */}
      <gridlayout
        ref={backdropRef}
        row="0"
        col="0"
        height="100%"
        width="100%"
        className="bg-black/60"
        onTap={animateDismiss}
      />

      {/* Full-width Draggable Bottom Sheet */}
      <gridlayout
        ref={sheetRef}
        row="0"
        col="0"
        rows="auto, *"
        height={sheetHeight}
        width="100%"
        verticalAlignment="bottom"
        className={`bg-white dark:bg-[#202020] rounded-t-3xl shadow-2xl ${className}`}
      >
        {/* Interactive Drag Handle & Header (Pan gesture attached here) */}
        <stacklayout
          row="0"
          className="pt-3 px-5 pb-2 border-b border-gray-100 dark:border-gray-800"
          onPan={onPan}
        >
          {/* Centered Drag Pill Indicator */}
          <stacklayout
            horizontalAlignment="center"
            className="w-12 h-1.5 rounded-full bg-gray-300 dark:bg-gray-600 mb-2.5"
            onTap={() => (isExpanded ? collapse() : expand())}
          />

          {/* Header row */}
          <gridlayout columns="*, auto, auto" className="items-center mb-1">
            <stacklayout col="0">
              {title && (
                <label
                  text={title}
                  className="text-lg font-bold text-[#222222] dark:text-[#eeeeee]"
                />
              )}
              {subtitle && (
                <label
                  text={subtitle}
                  className="text-xs text-gray-500 dark:text-gray-400"
                />
              )}
            </stacklayout>

            {/* Expand / Collapse toggle button */}
            <button
              col="1"
              text={isExpanded ? '⤓ Collapse' : '⤒ Expand'}
              className="text-xs font-semibold text-blue-600 dark:text-blue-400 bg-transparent px-2.5 py-1 mr-1"
              onTap={() => (isExpanded ? collapse() : expand())}
            />

            {/* Close button */}
            <button
              col="2"
              text="✕"
              className="text-base font-bold text-gray-400 dark:text-gray-300 bg-transparent px-2 py-1"
              onTap={animateDismiss}
            />
          </gridlayout>
        </stacklayout>

        {/* Content Area */}
        <gridlayout row="1" height="100%">
          {content}
        </gridlayout>
      </gridlayout>
    </gridlayout>,
    container
  );
}
