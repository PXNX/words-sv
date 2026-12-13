export interface SpeakingPrompt {
  id: string;
  lang: 'de' | 'en';
  level: 'A1' | 'A2' | 'B1';
  prompt: { de: string; en: string };
  hint: { de: string; en: string };
  keywords: string[];
}

export const SPEAKING_PROMPTS: SpeakingPrompt[] = [
  {
    id: 'de-intro',
    lang: 'de',
    level: 'A1',
    prompt: { de: 'Stell dich kurz vor.', en: 'Introduce yourself briefly.' },
    hint: { de: 'Name, Herkunft, Sprache', en: 'Name, origin, language' },
    keywords: ['heiße', 'bin', 'komme', 'spreche'],
  },
  {
    id: 'de-day',
    lang: 'de',
    level: 'A1',
    prompt: { de: 'Was machst du heute?', en: 'What are you doing today?' },
    hint: { de: 'heute, ich, gehe, arbeite, lerne', en: 'today, I, go, work, learn' },
    keywords: ['heute', 'ich', 'gehe', 'arbeite', 'lerne'],
  },
  {
    id: 'de-food',
    lang: 'de',
    level: 'A1',
    prompt: { de: 'Was isst du gern?', en: 'What do you like to eat?' },
    hint: { de: 'ich esse gern...', en: 'I like to eat...' },
    keywords: ['esse', 'gern', 'mag'],
  },
  {
    id: 'de-weather',
    lang: 'de',
    level: 'A2',
    prompt: { de: 'Wie ist das Wetter heute?', en: 'How is the weather today?' },
    hint: { de: 'Es ist sonnig/kalt/warm...', en: 'It is sunny/cold/warm...' },
    keywords: ['sonnig', 'kalt', 'warm', 'regnet', 'wetter'],
  },
  {
    id: 'de-travel',
    lang: 'de',
    level: 'A2',
    prompt: { de: 'Wohin möchtest du reisen und warum?', en: 'Where would you like to travel and why?' },
    hint: { de: 'Ich möchte nach ... weil ...', en: 'I would like to go to ... because ...' },
    keywords: ['reisen', 'möchte', 'weil', 'land'],
  },
  {
    id: 'de-opinion',
    lang: 'de',
    level: 'B1',
    prompt: {
      de: 'Ist es wichtig, Fremdsprachen zu lernen? Warum?',
      en: 'Is it important to learn foreign languages? Why?',
    },
    hint: { de: 'Meiner Meinung nach...', en: 'In my opinion...' },
    keywords: ['wichtig', 'sprachen', 'lernen', 'weil'],
  },
  {
    id: 'en-intro',
    lang: 'en',
    level: 'A1',
    prompt: { de: 'Stell dich kurz vor.', en: 'Introduce yourself briefly.' },
    hint: { de: 'Name, Herkunft, Sprache', en: 'Name, origin, language' },
    keywords: ['name', 'from', 'speak', 'am'],
  },
  {
    id: 'en-day',
    lang: 'en',
    level: 'A1',
    prompt: { de: 'Was machst du heute?', en: 'What are you doing today?' },
    hint: { de: 'heute, ich, gehe, arbeite, lerne', en: 'today, I, go, work, learn' },
    keywords: ['today', 'going', 'work', 'study'],
  },
  {
    id: 'en-hobby',
    lang: 'en',
    level: 'A2',
    prompt: { de: 'Was sind deine Hobbys?', en: 'What are your hobbies?' },
    hint: { de: 'In meiner Freizeit...', en: 'In my free time...' },
    keywords: ['like', 'enjoy', 'free', 'time'],
  },
  {
    id: 'en-travel',
    lang: 'en',
    level: 'B1',
    prompt: { de: 'Beschreibe eine Reise, die dir gefallen hat.', en: 'Describe a trip you enjoyed.' },
    hint: { de: 'Wo, wann, was hast du gemacht?', en: 'Where, when, what did you do?' },
    keywords: ['went', 'visited', 'enjoyed', 'trip'],
  },
];

export function promptsForLang(lang: string): SpeakingPrompt[] {
  return SPEAKING_PROMPTS.filter((p) => p.lang === lang);
}
