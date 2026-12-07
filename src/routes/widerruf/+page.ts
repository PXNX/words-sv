import { redirect } from '@sveltejs/kit';

// The legal page moved to an English URL; keep old links and bookmarks working.
export function load() {
  redirect(308, '/withdrawal');
}
