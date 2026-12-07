/*
 * The opt-in public profile: publishing sends only the learner's identity snapshot (name,
 * character, language levels, streak) to the server under a random share code, so a friend can
 * open /profile/<code>. Nothing is published until they ask for it, and unpublishing deletes it.
 */
import { callApi, ApiError } from '#lib/api/client.js';
import { PublicProfilePublishSchema, PublicProfileSchema } from '#lib/api/schemas.js';
import { settings } from '#lib/state/settings.svelte.js';
import { deviceId } from '#lib/streak/clientStreak.js';
import { playableLanguages } from '#lib/data/vocabulary.js';
import { readVocabularyProgressByLanguage } from '#lib/vocab/spacedRepetition.js';
import { languageLevels } from './languageLevels.js';
import { defaultAvatar } from './avatar.js';

export type SharedProfile = { name: string; avatar: Record<string, string>; levels: Array<{ code: string; level: string | null }>; streak: number; updatedAt?: string | null };

const CODE_KEY = 'wordcircle-public-profile-code-v1';

function loadCode(): string | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage.getItem(CODE_KEY);
  } catch {
    return null;
  }
}

function rememberCode(code: string | null) {
  try {
    if (code) localStorage.setItem(CODE_KEY, code);
    else localStorage.removeItem(CODE_KEY);
  } catch {
    // Blocked storage: the code lasts for this visit only.
  }
}

// The share code survives a reload, so the profile page can still show and stop the shared profile.
export const publicProfileState = $state<{ code: string | null; busy: boolean; failed: boolean }>({ code: loadCode(), busy: false, failed: false });

/** The identity snapshot to publish, built the same way the profile page shows it. */
export function profileSnapshot(): SharedProfile {
  const levels = languageLevels(readVocabularyProgressByLanguage(playableLanguages.map((language) => language.code)), playableLanguages);
  return {
    name: settings.firstName || 'WordCircle',
    avatar: (settings.avatar ?? defaultAvatar) as unknown as Record<string, string>,
    levels: levels.map((entry) => ({ code: entry.code, level: entry.level })),
    streak: settings.streak.streakCount
  };
}

/** Publishes (or updates) the profile and remembers its share code; null when the device is not linked. */
export async function publishProfile(): Promise<string | null> {
  publicProfileState.busy = true;
  publicProfileState.failed = false;
  try {
    const answer = await callApi('/api/profile/public', PublicProfilePublishSchema, { body: { deviceId: deviceId(), action: 'publish', profile: profileSnapshot() } });
    publicProfileState.code = answer.code ?? null;
    rememberCode(publicProfileState.code);
    return publicProfileState.code;
  } catch (error) {
    publicProfileState.failed = true;
    throw error;
  } finally {
    publicProfileState.busy = false;
  }
}

/** Takes the profile down again. */
export async function unpublishProfile(): Promise<void> {
  publicProfileState.busy = true;
  publicProfileState.failed = false;
  try {
    await callApi('/api/profile/public', PublicProfilePublishSchema, { body: { deviceId: deviceId(), action: 'unpublish' } });
    publicProfileState.code = null;
    rememberCode(null);
  } catch (error) {
    publicProfileState.failed = true;
    throw error;
  } finally {
    publicProfileState.busy = false;
  }
}

/** Reads someone else's shared profile; null when the code is unknown. */
export async function fetchPublicProfile(code: string): Promise<SharedProfile | null> {
  try {
    const answer = await callApi('/api/profile/public', PublicProfileSchema, { fetcher: (path, init) => fetch(`${path}?code=${encodeURIComponent(code)}`, init) });
    return answer.profile;
  } catch (error) {
    if (error instanceof ApiError && (error.code === 'not_found' || error.status === 404)) return null;
    throw error;
  }
}
