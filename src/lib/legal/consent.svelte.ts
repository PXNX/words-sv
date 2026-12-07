/*
 * Whether the learner accepted the terms, privacy note and withdrawal information before signing
 * in for the first time. Kept on the device (the date of the acceptance), so the consent step is
 * shown once, and the account card can point back at it.
 */
const KEY = 'wordcircle-terms-accepted-v1';

let accepted = $state(typeof localStorage === 'undefined' ? null : localStorage.getItem(KEY));

/** The day the terms were accepted (`YYYY-MM-DD`), or null when they were not. */
export function termsAccepted(): string | null {
  return accepted;
}

export function acceptTerms(): void {
  const day = new Date().toISOString().slice(0, 10);
  accepted = day;
  try {
    localStorage.setItem(KEY, day);
  } catch {
    // Blocked storage: the acceptance lasts for this visit only.
  }
}
