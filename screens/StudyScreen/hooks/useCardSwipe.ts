import {
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type TransitionEvent as ReactTransitionEvent,
} from 'react';
import {
  SWIPE_AXIS_RATIO,
  SWIPE_START_PX,
  constrainSwipeOffset,
  resolveSwipeDirection,
  type SwipeDirection,
} from '@/lib/swipe';

type SwipeGesture = {
  pointerId: number;
  startX: number;
  startY: number;
  axis: 'pending' | 'horizontal' | 'vertical';
};

type UseCardSwipeOptions = {
  onPrevious?: () => void;
  onNext?: () => void;
};

const INTERACTIVE_SELECTOR = 'button, a, input, textarea, select, label';
const EXIT_FALLBACK_MS = 360;
const DRAG_FADE_DISTANCE = 420;
const MIN_DRAG_OPACITY = 0.72;

function isInteractiveTarget(target: EventTarget | null): boolean {
  return target instanceof Element && target.closest(INTERACTIVE_SELECTOR) !== null;
}

export function useCardSwipe({ onPrevious, onNext }: UseCardSwipeOptions) {
  const [offsetX, setOffsetX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [exiting, setExiting] = useState(false);
  const gestureRef = useRef<SwipeGesture | null>(null);
  const pendingDirectionRef = useRef<SwipeDirection | null>(null);
  const callbacksRef = useRef({ onPrevious, onNext });
  const suppressClickRef = useRef(false);
  const suppressTimerRef = useRef<number | null>(null);
  const exitTimerRef = useRef<number | null>(null);

  useEffect(() => {
    callbacksRef.current = { onPrevious, onNext };
  }, [onPrevious, onNext]);

  useEffect(
    () => () => {
      if (suppressTimerRef.current !== null) {
        window.clearTimeout(suppressTimerRef.current);
      }
      if (exitTimerRef.current !== null) {
        window.clearTimeout(exitTimerRef.current);
      }
    },
    [],
  );

  function completeExit() {
    const direction = pendingDirectionRef.current;
    if (!direction) return;

    pendingDirectionRef.current = null;
    if (exitTimerRef.current !== null) {
      window.clearTimeout(exitTimerRef.current);
      exitTimerRef.current = null;
    }

    setExiting(false);
    setDragging(false);
    setOffsetX(0);

    if (direction === 'previous') callbacksRef.current.onPrevious?.();
    else callbacksRef.current.onNext?.();
  }

  function handlePointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    if (gestureRef.current || pendingDirectionRef.current) return;
    if (isInteractiveTarget(event.target)) return;

    suppressClickRef.current = false;
    gestureRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      axis: 'pending',
    };
  }

  function handlePointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const gesture = gestureRef.current;
    if (!gesture || gesture.pointerId !== event.pointerId) return;

    const deltaX = event.clientX - gesture.startX;
    const deltaY = event.clientY - gesture.startY;

    if (gesture.axis === 'pending') {
      const absX = Math.abs(deltaX);
      const absY = Math.abs(deltaY);

      if (absX < SWIPE_START_PX && absY < SWIPE_START_PX) return;

      if (absX <= absY * SWIPE_AXIS_RATIO) {
        gesture.axis = 'vertical';
        return;
      }

      gesture.axis = 'horizontal';
      try {
        event.currentTarget.setPointerCapture(event.pointerId);
      } catch {
        // Pointer capture is best-effort; the gesture still works inside the card.
      }
      setDragging(true);
    }

    if (gesture.axis !== 'horizontal') return;

    setOffsetX(constrainSwipeOffset(deltaX, Boolean(onPrevious), Boolean(onNext)));
  }

  function finishGesture(event: ReactPointerEvent<HTMLDivElement>, cancelled: boolean) {
    const gesture = gestureRef.current;
    if (!gesture || gesture.pointerId !== event.pointerId) return;

    gestureRef.current = null;

    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }

    const horizontal = gesture.axis === 'horizontal';
    const direction =
      !cancelled && horizontal
        ? resolveSwipeDirection(
            event.clientX - gesture.startX,
            event.clientY - gesture.startY,
            { canPrevious: Boolean(onPrevious), canNext: Boolean(onNext) },
          )
        : null;

    if (horizontal) {
      suppressClickRef.current = true;
      if (suppressTimerRef.current !== null) {
        window.clearTimeout(suppressTimerRef.current);
      }
      suppressTimerRef.current = window.setTimeout(() => {
        suppressClickRef.current = false;
        suppressTimerRef.current = null;
      }, 0);
    }

    setDragging(false);

    if (direction) {
      const width = event.currentTarget.offsetWidth || 420;
      const exitOffset = (direction === 'next' ? -1 : 1) * (width + 72);

      pendingDirectionRef.current = direction;
      setExiting(true);
      setOffsetX(exitOffset);

      if (exitTimerRef.current !== null) {
        window.clearTimeout(exitTimerRef.current);
      }
      exitTimerRef.current = window.setTimeout(() => {
        exitTimerRef.current = null;
        completeExit();
      }, EXIT_FALLBACK_MS);
      return;
    }

    setOffsetX(0);
  }

  function handleTransitionEnd(event: ReactTransitionEvent<HTMLDivElement>) {
    if (event.target !== event.currentTarget) return;
    if (!exiting || event.propertyName !== 'transform') return;
    completeExit();
  }

  function consumeSuppressedClick(): boolean {
    if (!suppressClickRef.current) return false;
    suppressClickRef.current = false;
    return true;
  }

  const opacity = exiting
    ? 0
    : dragging
      ? Math.max(MIN_DRAG_OPACITY, 1 - Math.abs(offsetX) / DRAG_FADE_DISTANCE)
      : 1;

  return {
    offsetX,
    opacity,
    dragging,
    exiting,
    consumeSuppressedClick,
    onTransitionEnd: handleTransitionEnd,
    handlers: {
      onPointerDown: handlePointerDown,
      onPointerMove: handlePointerMove,
      onPointerUp: (event: ReactPointerEvent<HTMLDivElement>) => finishGesture(event, false),
      onPointerCancel: (event: ReactPointerEvent<HTMLDivElement>) => finishGesture(event, true),
    },
  };
}
