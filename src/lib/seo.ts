// Per-route page metadata. Shared by the layout (document title during client navigation)
// and scripts/og.ts (static <head> tags and Open Graph images written after the build).

export const SITE_NAME = 'WordCircle';
export const DEFAULT_SITE_URL = 'https://words-sv.vercel.app';

export type PageMeta = {
  /** Page title without the site suffix. */
  title: string;
  /** Meta/OG description. */
  description: string;
  /** Small uppercase label on the OG image. */
  kicker: string;
  /** material-symbols icon name drawn on the OG image; null draws the brand mark. */
  icon: string | null;
  /** Slug of the OG image to reuse instead of generating one for this route. */
  image?: string;
};

const HOME: PageMeta = {
  title: 'Dein Worttraining',
  description:
    'WordCircle – zweisprachiges Worttraining mit Wortkreis, Wordle, Hangman, Vokabelquiz und Grammatikübungen.',
  kicker: 'Spiel wählen',
  icon: null,
};

export const pages: Record<string, PageMeta> = {
  '/': HOME,
  '/circle': {
    title: 'Circle',
    description: 'Ziehe Buchstaben im Wortkreis zu Wörtern und löse das verbundene Kreuzworträtsel.',
    kicker: 'Wortspiel',
    icon: 'crossword-rounded',
  },
  '/circle/definitions': {
    title: 'Kreuzwort',
    description: 'Das Kreuzworträtsel mit Definitionen: Tippe auf ein Feld, um die Bedeutung des Wortes zu sehen.',
    kicker: 'Wortspiel',
    icon: 'fact-check-rounded',
  },
  '/wordle': {
    title: 'Wordle',
    description: 'Finde das gesuchte Wort mit fünf Buchstaben.',
    kicker: 'Wortspiel',
    icon: 'spellcheck-rounded',
  },
  '/hangman': {
    title: 'Hangman',
    description: 'Errate das versteckte Wort Buchstabe für Buchstabe.',
    kicker: 'Wortspiel',
    icon: 'extension-rounded',
  },
  '/anagram': {
    title: 'Anagramm',
    description: 'Bringe die Buchstaben durcheinander gewürfelter Wörter in die richtige Reihenfolge.',
    kicker: 'Wortspiel',
    icon: 'shuffle-rounded',
  },
  '/pairs': {
    title: 'Paare',
    description:
      'Finde zusammengehörige Wort- und Bedeutungs-Paare – drehe die Karten um und merke dir, wo sie liegen.',
    kicker: 'Wortspiel',
    icon: 'grid-view-rounded',
  },
  '/scribble': {
    title: 'Scribble',
    description: 'Zeichne Wörter und errate Zeichnungen – allein, zu zweit oder in deiner Telegram-Gruppe.',
    kicker: 'Wortspiel',
    icon: 'brush-rounded',
  },
  '/script': {
    title: 'Schrift',
    description:
      'Lerne die kyrillischen Buchstaben der Ukraine und wie sie gelesen werden – mit Karteikarten und Quiz.',
    kicker: 'Wortschatz',
    icon: 'translate-rounded',
  },
  '/taboo': {
    title: 'Taboo',
    description:
      'Beschreibe ein Wort, ohne es oder seine Wortfamilie zu nennen – und sammle Punkte für die treffenden Stichwörter.',
    kicker: 'Wortspiel',
    icon: 'record-voice-over-rounded',
  },
  '/vocab': {
    title: 'Word Quiz',
    description: 'Wiederhole Wörter mit Ton und schnellen Auswahlfragen.',
    kicker: 'Vokabeln',
    icon: 'quiz-rounded',
  },
  '/placement': {
    title: 'Einstufungstest',
    description: 'Finde in drei Minuten heraus, welches Niveau zu dir passt.',
    kicker: 'Niveau',
    icon: 'fact-check-rounded',
  },
  '/mock': {
    title: 'Probetest',
    description: 'Ein Probetest pro Niveau: Lesen, Hören, Sprache und Schreiben, bewertet wie eine Prüfung.',
    kicker: 'Niveau',
    icon: 'assignment-rounded',
  },
  '/dictionary': {
    title: 'Wörterbuch',
    description: 'Schlag jedes Wort deiner Lernsprache nach, mit Formen und Zusammensetzungen – auch offline.',
    kicker: 'Nachschlagen',
    icon: 'menu-book-rounded',
  },
  '/credits': {
    title: 'Quellen und Dank',
    description:
      'Schriften, Symbole, Stimmen, Sprachmodelle und Software, auf denen WordCircle aufbaut, mit ihren Lizenzen.',
    kicker: 'Rechtliches',
    icon: 'favorite-rounded',
  },
  '/insights': {
    title: 'Einblicke',
    description: 'Was dein eigenes Üben zeigt: Aktivität, Rückkehr, Übungen im Vergleich – berechnet auf deinem Gerät.',
    kicker: 'Fortschritt',
    icon: 'leaderboard-rounded',
  },
  '/changelog': {
    title: 'Was ist neu',
    description: 'Alle Versionen von WordCircle mit ihren Neuerungen und Korrekturen.',
    kicker: 'Versionen',
    icon: 'update-rounded',
  },
  '/docs': {
    title: 'Dokumentation',
    description: 'Wie WordCircle funktioniert: Stimmen, Offline-Nutzung, Experimente und mehr, direkt in der App.',
    kicker: 'Doku',
    icon: 'description-rounded',
  },
  '/docs/[slug]': {
    title: 'Dokumentation',
    description: 'Eine technische Seite aus dem WordCircle-Projekt, direkt in der App gelesen.',
    kicker: 'Doku',
    icon: 'description-rounded',
  },
  '/sentence': {
    title: 'Kurzer Satz',
    description: 'Schreibe ein oder zwei deutsche Sätze zu einem Thema und lass sie bewerten.',
    kicker: 'Schreiben',
    icon: 'ink-pen-rounded',
  },
  '/sentence/full': {
    title: 'Ganzer Text',
    description: 'Schreibe einen ganzen deutschen Text zu einem Thema und lass ihn bewerten.',
    kicker: 'Schreiben',
    icon: 'article-rounded',
  },
  '/pronunciation': {
    title: 'Aussprache',
    description: 'Höre Aufnahmen und übe die Aussprache neuer Wörter.',
    kicker: 'Vokabeln',
    icon: 'mic-rounded',
  },
  '/shadowing': {
    title: 'Nachsprechen',
    description: 'Höre Sätze, sprich sie laut nach und trainiere Rhythmus, Aussprache und Flüssigkeit.',
    kicker: 'Sprechen',
    icon: 'mic-rounded',
  },
  '/speaking': {
    title: 'Sprechimpulse',
    description: 'Antworte laut auf offene Fragen und übe freies Sprechen mit hilfreichen Schlüsselwörtern.',
    kicker: 'Sprechen',
    icon: 'mic-rounded',
  },
  '/alltag': {
    title: 'Emoji',
    description: 'Präpositionen, Zahlen und Farben für den Alltag.',
    kicker: 'Vokabeln',
    icon: 'sentiment-satisfied-rounded',
  },
  '/grammar': {
    title: 'Grammatik',
    description: 'Lücken füllen, Formen bestimmen, Sätze bauen und falsche Freunde erkennen.',
    kicker: 'Grammatik',
    icon: 'edit-note-rounded',
  },
  '/grammar/topics': {
    title: 'Grammatik-Themen',
    description: 'Vertiefe Grammatik mit klaren Regeln, Beispielen und kurzen Übungen – Thema für Thema.',
    kicker: 'Grammatik',
    icon: 'school-rounded',
  },
  '/stories': {
    title: 'Geschichten',
    description: 'Lies eine kurze Geschichte und rede mit.',
    kicker: 'Lesen',
    icon: 'auto-stories-rounded',
  },
  '/reading': {
    title: 'Lesen',
    description: 'Lies Geschichten und Lesetexte als zusammenhängenden Text.',
    kicker: 'Lesen',
    icon: 'menu-book-rounded',
  },
  '/listen': {
    title: 'Geschichten hören',
    description: 'Höre kurze Geschichten mit natürlichen Stimmen und steuere die Wiedergabe.',
    kicker: 'Hören',
    icon: 'headphones-rounded',
  },
  '/listening-lab': {
    title: 'Hör-Labor',
    description:
      'Trainiere dein Hörverstehen mit Hintergrundgeräuschen wie Flughafen oder Baustelle und mit Akzenten wie Schottisch, Indisch, Australisch oder Schweizerdeutsch.',
    kicker: 'Hören',
    icon: 'headphones-rounded',
  },
  '/conversation': {
    title: 'Gespräch',
    description:
      'Plaudere laut mit Figuren aus den Geschichten – komplett auf deinem Gerät – und übe Wörter deines Levels.',
    kicker: 'Geschichten',
    icon: 'forum-rounded',
  },
  '/repeat': {
    title: 'Wiederholen',
    description: 'Alle fälligen Wörter aus Vokabeln, Grammatik, Lesen und Aussprache in einer gemischten Wiederholung.',
    kicker: 'Wiederholung',
    icon: 'replay-rounded',
  },
  '/imprint': {
    title: 'Legal notice',
    description: 'Provider information for WordCircle under § 5 DDG.',
    kicker: 'Legal',
    icon: 'gavel-rounded',
  },
  '/privacy': {
    title: 'Privacy policy',
    description: 'What data WordCircle, the Telegram bot and the Mini App process, and your rights.',
    kicker: 'Legal',
    icon: 'shield-person-rounded',
  },
  '/terms': {
    title: 'Terms of use and purchase',
    description: 'Terms for WordCircle and for Pro and other purchases with Telegram Stars.',
    kicker: 'Legal',
    icon: 'description-rounded',
  },
  '/withdrawal': {
    title: 'Withdrawal and cancellation',
    description: 'How to unlink your account, cancel Pro, object to processing and have a payment checked.',
    kicker: 'Legal',
    icon: 'gavel-rounded',
  },
  '/progress': {
    title: 'Dein Fortschritt',
    description: 'Deine tägliche Serie und dein Lernfortschritt auf einen Blick.',
    kicker: 'Fortschritt',
    icon: 'local-fire-department-rounded',
  },
  '/settings': {
    title: 'Einstellungen',
    description: 'Lernsprache, Oberflächensprache, Niveau und Darstellung anpassen.',
    kicker: 'WordCircle',
    icon: 'settings-rounded',
  },
  '/settings/voices': {
    title: 'Stimmen und KI-Modelle',
    description: 'Vorlesestimmen testen und die KI-Modelle für Stimmen und Spracherkennung verwalten.',
    kicker: 'Einstellungen',
    icon: 'graphic-eq-rounded',
  },
  '/profile': {
    title: 'Dein Profil',
    description: 'Dein Profil: Figur und Aussehen, deine Serie und Freunde einladen.',
    kicker: 'Profil',
    icon: 'account-circle-rounded',
  },
  '/play': {
    title: 'Zusammen spielen',
    description:
      'Tritt live gegen Freunde an oder ratet gemeinsam: Wordle, Anagramm, Scribble, Tabu und mehr, nur mit einem Code.',
    kicker: 'Mit Freunden',
    icon: 'groups-rounded',
  },
  '/join': {
    title: 'Einladung zu WordCircle',
    description: 'Ein Freund lädt dich zu WordCircle ein: gemeinsam Wörter lernen, mit einem Willkommensgeschenk.',
    kicker: 'Einladung',
    icon: 'featured-seasonal-and-gifts-rounded',
  },
  '/admin': {
    title: 'Statistik-Admin',
    description: 'Interne Auswertung der Nutzungsstatistik.',
    kicker: 'Intern',
    icon: 'leaderboard-rounded',
  },
};

export function pageMeta(pathname: string): PageMeta {
  const path = pathname.replace(/\/+$/, '') || '/';
  return pages[path] ?? HOME;
}

export function pageTitle(pathname: string): string {
  // A route always has page metadata; the fallback keeps a missing entry from crashing.
  const path = pathname.replace(/\/+$/, '') || '/';
  const home = pageMeta('/');
  const current = pageMeta(path);
  return path === '/' ? `${SITE_NAME} – ${home.title}` : `${current.title} · ${SITE_NAME}`;
}

export function imageSlug(pathname: string): string {
  const path = pathname.replace(/\/+$/, '') || '/';
  return pages[path]?.image ?? (path === '/' ? 'home' : path.slice(1).replaceAll('/', '-'));
}
