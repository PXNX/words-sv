import { describe, expect, it } from 'vitest';
import { ROUTES, routeFor } from '../server/main.js';

describe('api routing', () => {
  it('finds the endpoint after the last /api/, ignoring a prefix and trailing slashes', () => {
    expect(routeFor('/api/telegram/device')).toBe(ROUTES['telegram/device']);
    expect(routeFor('/api/profile/public')).toBe(ROUTES['profile/public']);
    expect(routeFor('/some/prefix/api/store/')).toBe(ROUTES.store);
  });

  it('rejects paths without a known endpoint', () => {
    expect(routeFor('/api/unknown')).toBeUndefined();
    expect(routeFor('/nothing')).toBeUndefined();
    expect(routeFor('/')).toBeUndefined();
  });

  it('has a handler for every registered endpoint', () => {
    for (const [path, handler] of Object.entries(ROUTES)) {
      expect(typeof handler, path).toBe('function');
      expect(routeFor(`/api/${path}`), path).toBe(handler);
    }
  });
});
