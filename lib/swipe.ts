export type SwipeDirection = 'previous' | 'next';

export const SWIPE_START_PX = 8;
export const SWIPE_THRESHOLD_PX = 56;
export const SWIPE_AXIS_RATIO = 1.2;
export const SWIPE_EDGE_RESISTANCE = 0.25;

type SwipeDirectionOptions = {
  canPrevious: boolean;
  canNext: boolean;
  threshold?: number;
};

export function constrainSwipeOffset(
  deltaX: number,
  canPrevious: boolean,
  canNext: boolean,
): number {
  if (deltaX === 0) return 0;
  const allowed = deltaX < 0 ? canNext : canPrevious;
  return allowed ? deltaX : deltaX * SWIPE_EDGE_RESISTANCE;
}

export function resolveSwipeDirection(
  deltaX: number,
  deltaY: number,
  {
    canPrevious,
    canNext,
    threshold = SWIPE_THRESHOLD_PX,
  }: SwipeDirectionOptions,
): SwipeDirection | null {
  if (Math.abs(deltaX) < threshold) return null;
  if (Math.abs(deltaX) < Math.abs(deltaY) * SWIPE_AXIS_RATIO) return null;
  if (deltaX < 0) return canNext ? 'next' : null;
  return canPrevious ? 'previous' : null;
}
