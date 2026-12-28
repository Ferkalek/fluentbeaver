import { describe, expect, it } from 'vitest';
import {
  SWIPE_EDGE_RESISTANCE,
  SWIPE_THRESHOLD_PX,
  constrainSwipeOffset,
  resolveSwipeDirection,
} from '../swipe';

describe('constrainSwipeOffset', () => {
  it('allows dragging toward an available word', () => {
    expect(constrainSwipeOffset(-80, true, true)).toBe(-80);
    expect(constrainSwipeOffset(80, true, true)).toBe(80);
  });

  it('resists dragging past the first or last word', () => {
    expect(constrainSwipeOffset(80, false, true)).toBe(80 * SWIPE_EDGE_RESISTANCE);
    expect(constrainSwipeOffset(-80, true, false)).toBe(-80 * SWIPE_EDGE_RESISTANCE);
    expect(constrainSwipeOffset(0, false, false)).toBe(0);
  });
});

describe('resolveSwipeDirection', () => {
  const options = { canPrevious: true, canNext: true };

  it('moves to the next word when swiping left far enough', () => {
    expect(resolveSwipeDirection(-SWIPE_THRESHOLD_PX, 0, options)).toBe('next');
  });

  it('moves to the previous word when swiping right far enough', () => {
    expect(resolveSwipeDirection(SWIPE_THRESHOLD_PX, 0, options)).toBe('previous');
  });

  it('ignores short or mostly vertical swipes', () => {
    expect(resolveSwipeDirection(-SWIPE_THRESHOLD_PX + 1, 0, options)).toBeNull();
    expect(resolveSwipeDirection(-80, 80, options)).toBeNull();
  });

  it('ignores swipes toward a missing neighbor', () => {
    expect(resolveSwipeDirection(80, 0, { canPrevious: false, canNext: true })).toBeNull();
    expect(resolveSwipeDirection(-80, 0, { canPrevious: true, canNext: false })).toBeNull();
  });
});
