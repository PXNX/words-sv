/*
 * Sharing a public profile was removed. Learners who published one before still have its share
 * code on the device; `withdrawSharedProfile` takes that profile down on the server once (when
 * online) so their name and character do not stay public with no way to stop it.
 */
import { callApi } from '#lib/api/client.js';
import { PublicProfilePublishSchema } from '#lib/api/schemas.js';
import { deviceId } from '#lib/streak/clientStreak.js';

const CODE_KEY = 'wordcircle-public-profile-code-v1';

function storedCode(): string | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage.getItem(CODE_KEY);
  } catch {
    return null;
  }
}

let withdrawing: Promise<boolean> | null = null;

/** Deletes a profile shared earlier; true when one was taken down, false when there was none or it failed (retried next start). */
export function withdrawSharedProfile(): Promise<boolean> {
  if (!storedCode()) return Promise.resolve(false);
  withdrawing ??= callApi('/api/profile/public', PublicProfilePublishSchema, {
    body: { deviceId: deviceId(), action: 'unpublish' },
  })
    .then(() => {
      try {
        localStorage.removeItem(CODE_KEY);
      } catch {
        /* tried again next start */
      }
      return true;
    })
    .catch(() => false)
    .finally(() => {
      withdrawing = null;
    });
  return withdrawing;
}
