import { afterEach, describe, expect, it, vi } from 'vitest';
import { haptic, hapticPatterns } from '../src/lib/feedback/haptics';

afterEach(() => vi.unstubAllGlobals());

describe('haptic feedback', () => {
  it('has a distinct pattern for every kind', () => {
    const patterns = Object.values(hapticPatterns).map((pattern) => JSON.stringify(pattern));
    expect(patterns).toHaveLength(6);
    expect(new Set(patterns).size).toBe(patterns.length);
  });

  it('does nothing when it is turned off', () => {
    const vibrate = vi.fn();
    vi.stubGlobal('window', {});
    vi.stubGlobal('navigator', { vibrate, userAgent: 'Android' });
    haptic('tap', false);
    expect(vibrate).not.toHaveBeenCalled();
  });

  it('uses the Vibration API pattern when there is no Telegram', () => {
    const vibrate = vi.fn();
    vi.stubGlobal('window', {});
    vi.stubGlobal('navigator', { vibrate, userAgent: 'Android' });
    haptic('win', true);
    expect(vibrate).toHaveBeenCalledWith(hapticPatterns.win);
  });

  it('prefers Telegram haptics inside the Mini App', () => {
    const impactOccurred = vi.fn();
    const notificationOccurred = vi.fn();
    const selectionChanged = vi.fn();
    const vibrate = vi.fn();
    vi.stubGlobal('window', {
      Telegram: { WebApp: { HapticFeedback: { impactOccurred, notificationOccurred, selectionChanged } } },
    });
    vi.stubGlobal('navigator', { vibrate, userAgent: 'Android' });
    haptic('tap', true);
    haptic('select', true);
    haptic('error', true);
    haptic('win', true);
    expect(impactOccurred).toHaveBeenCalledWith('light');
    expect(selectionChanged).toHaveBeenCalled();
    expect(notificationOccurred).toHaveBeenCalledWith('error');
    expect(notificationOccurred).toHaveBeenCalledWith('success');
    expect(vibrate).not.toHaveBeenCalled();
  });
});
