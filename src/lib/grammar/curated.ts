// Gap-fill grammar items outside the German engine: the written practices from the grammar topics
// plus hand-checked extras, so the grammar fill mode has material in every learning language.
import type { Language, VocabularyLevel } from '#lib/data/vocabulary.js';
import { GRAMMAR_TOPICS, practiceSentence, type GrammarTopic } from './topics.js';

export type CuratedGrammarItem = {
  id: string;
  lang: Language;
  level: GrammarTopic['level'];
  topicId: string;
  before: string;
  after: string;
  choices: string[];
  correct: string;
};

const LEVEL_RANK: Record<VocabularyLevel, number> = { a1: 0, a2: 1, b1: 2, b2: 3, c1: 4, c2: 5 };
const TOPIC_RANK: Record<GrammarTopic['level'], number> = { A1: 0, A2: 1, B1: 2 };

function splitGap(sentence: string): { before: string; after: string } | null {
  const gap = sentence.indexOf('___');
  if (gap < 0) return null;
  return { before: sentence.slice(0, gap), after: sentence.slice(gap + 3).trimStart() };
}

function fromSentence(
  id: string,
  lang: Language,
  level: GrammarTopic['level'],
  topicId: string,
  sentence: string,
  choices: string[],
  correct: string,
): CuratedGrammarItem | null {
  const parts = splitGap(sentence);
  if (!parts || !choices.includes(correct) || new Set(choices).size !== choices.length) return null;
  return { id, lang, level, topicId, ...parts, choices, correct };
}

const TOPIC_ITEMS: CuratedGrammarItem[] = GRAMMAR_TOPICS.filter((topic) => topic.lang !== 'de').flatMap((topic) =>
  topic.practice.flatMap((practice, index) => {
    const practiceId = `${topic.id}:${index}`;
    const item = fromSentence(
      practiceId,
      topic.lang,
      topic.level,
      topic.id,
      practiceSentence(practice, topic.lang),
      [...practice.choices],
      practice.correct,
    );
    return item ? [item] : [];
  }),
);

const extra = (
  lang: Language,
  level: GrammarTopic['level'],
  topicId: string,
  index: number,
  sentence: string,
  choices: string[],
  correct: string,
): CuratedGrammarItem => {
  const id = `${topicId}-${index}`;
  const item = fromSentence(id, lang, level, topicId, sentence, choices, correct);
  if (!item) throw new Error(`Invalid curated grammar item ${id}`);
  return item;
};

const EXTRA_ITEMS: CuratedGrammarItem[] = [
  // English
  extra('en', 'A1', 'en-basics', 1, 'She has ___ orange.', ['a', 'an', 'the'], 'an'),
  extra('en', 'A1', 'en-basics', 2, '___ sun rises in the east.', ['A', 'An', 'The'], 'The'),
  extra('en', 'A1', 'en-basics', 3, 'They ___ football every Sunday.', ['play', 'plays', 'playing'], 'play'),
  extra('en', 'A1', 'en-basics', 4, 'He ___ not like tea.', ['do', 'does', 'is'], 'does'),
  extra('en', 'A2', 'en-basics', 5, 'I ___ here since 2020.', ['live', 'lived', 'have lived'], 'have lived'),
  extra('en', 'B1', 'en-basics', 6, 'If I ___ more time, I would travel.', ['have', 'had', 'will have'], 'had'),
  // French
  extra('fr', 'A1', 'fr-basics', 1, 'Je ___ une pomme.', ['mange', 'manges', 'mangent'], 'mange'),
  extra('fr', 'A1', 'fr-basics', 2, 'Elle est ___ Italie.', ['en', 'au', 'à'], 'en'),
  extra('fr', 'A1', 'fr-basics', 3, 'Nous avons ___ chat.', ['un', 'une', 'des'], 'un'),
  extra('fr', 'A1', 'fr-basics', 4, 'Il y a ___ livres sur la table.', ['un', 'une', 'des'], 'des'),
  extra('fr', 'A1', 'fr-basics', 5, 'Vous ___ français ?', ['parlez', 'parles', 'parlent'], 'parlez'),
  extra('fr', 'A2', 'fr-basics', 6, 'Je vais ___ école.', ['à la', 'à l’', 'au'], 'à l’'),
  // Italian
  extra('it', 'A1', 'it-basics', 1, 'Io ___ una pizza.', ['mangio', 'mangi', 'mangia'], 'mangio'),
  extra('it', 'A1', 'it-basics', 2, 'Noi ___ studenti.', ['siamo', 'siete', 'sono'], 'siamo'),
  extra('it', 'A1', 'it-basics', 3, 'Vado ___ scuola.', ['a', 'in', 'da'], 'a'),
  extra('it', 'A1', 'it-basics', 4, 'Ho ___ mela.', ['un', 'una', 'uno'], 'una'),
  extra('it', 'A1', 'it-basics', 5, 'Questi ___ miei libri.', ['sono', 'è', 'siamo'], 'sono'),
  extra('it', 'A2', 'it-basics', 6, 'Ieri ___ andato al parco.', ['ho', 'sono', 'hai'], 'sono'),
  // Spanish
  extra('es', 'A1', 'es-basics', 1, 'Yo ___ una manzana.', ['como', 'comes', 'come'], 'como'),
  extra('es', 'A1', 'es-basics', 2, 'Nosotros ___ estudiantes.', ['somos', 'son', 'estamos'], 'somos'),
  extra('es', 'A1', 'es-basics', 3, 'Voy ___ escuela.', ['a la', 'a', 'en'], 'a la'),
  extra('es', 'A1', 'es-basics', 4, 'Tengo ___ libro.', ['un', 'una', 'unos'], 'un'),
  extra('es', 'A1', 'es-basics', 5, '¿Dónde ___ tú?', ['estás', 'eres', 'está'], 'estás'),
  extra('es', 'A2', 'es-basics', 6, 'Ayer ___ una película.', ['vi', 'veo', 'veré'], 'vi'),
  // Portuguese
  extra('pt', 'A1', 'pt-basics', 1, 'Eu ___ uma maçã.', ['como', 'comes', 'come'], 'como'),
  extra('pt', 'A1', 'pt-basics', 2, 'Nós ___ estudantes.', ['somos', 'são', 'estamos'], 'somos'),
  extra('pt', 'A1', 'pt-basics', 3, 'Vou ___ escola.', ['à', 'a', 'em'], 'à'),
  extra('pt', 'A1', 'pt-basics', 4, 'Tenho ___ livro.', ['um', 'uma', 'uns'], 'um'),
  extra('pt', 'A1', 'pt-basics', 5, 'Ele ___ em casa.', ['está', 'estou', 'estão'], 'está'),
  extra('pt', 'A2', 'pt-basics', 6, 'Ontem ___ uma pizza.', ['comi', 'como', 'comerei'], 'comi'),
  // Russian
  extra('ru', 'A1', 'ru-basics', 1, 'Это ___ книга.', ['моя', 'мой', 'моё'], 'моя'),
  extra('ru', 'A1', 'ru-basics', 2, 'Он ___ по-русски.', ['говорит', 'говорю', 'говорят'], 'говорит'),
  extra('ru', 'A1', 'ru-basics', 3, 'Мы ___ в Москве.', ['живём', 'живёт', 'живу'], 'живём'),
  extra('ru', 'A1', 'ru-basics', 4, 'У меня ___ книга.', ['есть', 'был', 'буду'], 'есть'),
  extra('ru', 'A1', 'ru-basics', 5, 'Где ___ метро?', ['находится', 'находятся', 'нахожусь'], 'находится'),
  extra('ru', 'A1', 'ru-basics', 6, 'Я ___ чай.', ['пью', 'пьёт', 'пьёшь'], 'пью'),
  extra('ru', 'A2', 'ru-basics', 7, 'Вчера она ___ письмо.', ['писала', 'писал', 'писали'], 'писала'),
  extra('ru', 'A2', 'ru-basics', 8, 'Мы ___ в парк.', ['пошли', 'пошёл', 'пошла'], 'пошли'),
  // Ukrainian
  extra('uk', 'A1', 'uk-basics', 1, 'Це ___ книжка.', ['моя', 'мій', 'моє'], 'моя'),
  extra('uk', 'A1', 'uk-basics', 2, 'Він ___ українською.', ['говорить', 'говорю', 'говорять'], 'говорить'),
  extra('uk', 'A1', 'uk-basics', 3, 'Ми ___ в Києві.', ['живемо', 'живе', 'живу'], 'живемо'),
  extra('uk', 'A1', 'uk-basics', 4, 'У мене ___ книжка.', ['є', 'був', 'буду'], 'є'),
  extra('uk', 'A1', 'uk-basics', 5, 'Я ___ чай.', ['п’ю', 'п’є', 'п’єш'], 'п’ю'),
  extra('uk', 'A1', 'uk-basics', 6, 'Де ___ метро?', ['знаходиться', 'знаходяться', 'знаходжусь'], 'знаходиться'),
  extra('uk', 'A2', 'uk-basics', 7, 'Учора вона ___ листа.', ['писала', 'писав', 'писали'], 'писала'),
  extra('uk', 'A2', 'uk-basics', 8, 'Ми ___ в парк.', ['пішли', 'пішов', 'пішла'], 'пішли'),
  // Greek
  extra('el', 'A1', 'el-basics', 1, 'Εγώ ___ ένα βιβλίο.', ['έχω', 'έχεις', 'έχει'], 'έχω'),
  extra('el', 'A1', 'el-basics', 2, 'Αυτός ___ δάσκαλος.', ['είναι', 'είμαι', 'είσαι'], 'είναι'),
  extra('el', 'A1', 'el-basics', 3, 'Πηγαίνω ___ σχολείο.', ['στο', 'στη', 'στον'], 'στο'),
  extra('el', 'A1', 'el-basics', 4, 'Η γυναίκα ___ νερό.', ['πίνει', 'πίνω', 'πίνουν'], 'πίνει'),
  extra('el', 'A1', 'el-basics', 5, 'Το βιβλίο ___ στο τραπέζι.', ['είναι', 'έχει', 'έχω'], 'είναι'),
  extra('el', 'A1', 'el-basics', 6, 'Εμείς ___ στην Αθήνα.', ['μένουμε', 'μένει', 'μένω'], 'μένουμε'),
  extra('el', 'A2', 'el-basics', 7, 'Χθες ___ ένα γράμμα.', ['έγραψα', 'γράφω', 'γράψω'], 'έγραψα'),
  // Arabic
  extra('ar', 'A1', 'ar-basics', 1, 'أنا ___ إلى المدرسة.', ['أذهب', 'يذهب', 'تذهب'], 'أذهب'),
  extra('ar', 'A1', 'ar-basics', 2, 'هي ___ كتابًا.', ['تقرأ', 'يقرأ', 'أقرأ'], 'تقرأ'),
  extra('ar', 'A1', 'ar-basics', 3, 'نحن ___ في البيت.', ['نسكن', 'يسكن', 'تسكن'], 'نسكن'),
  extra('ar', 'A1', 'ar-basics', 4, 'هو ___ في المكتب.', ['يعمل', 'أعمل', 'تعمل'], 'يعمل'),
  extra('ar', 'A1', 'ar-basics', 5, 'أنا ___ القهوة كل صباح.', ['أشرب', 'يشرب', 'تشرب'], 'أشرب'),
  extra('ar', 'A2', 'ar-basics', 6, 'أمس ___ إلى السوق.', ['ذهبت', 'أذهب', 'سأذهب'], 'ذهبت'),
  extra('ar', 'A2', 'ar-basics', 7, 'لو كان لدي مال، ___ سيارة.', ['لاشتريت', 'أشتري', 'سأشتري'], 'لاشتريت'),
  // Persian
  extra('fa', 'A1', 'fa-basics', 1, 'من هر روز سر کار ___.', ['می‌روم', 'می‌رود', 'می‌روی'], 'می‌روم'),
  extra('fa', 'A1', 'fa-basics', 2, 'او در خانه ___.', ['است', 'هستم', 'هستی'], 'است'),
  extra('fa', 'A1', 'fa-basics', 3, 'او هر روز کتاب ___.', ['می‌خواند', 'می‌خوانم', 'می‌خوانی'], 'می‌خواند'),
  extra('fa', 'A1', 'fa-basics', 4, 'تو کجا ___؟', ['هستی', 'هستم', 'هستید'], 'هستی'),
  extra('fa', 'A1', 'fa-basics', 5, 'آن‌ها در پارک ___.', ['هستند', 'هستیم', 'هستید'], 'هستند'),
  extra('fa', 'A2', 'fa-basics', 6, 'دیروز او نامه ___.', ['نوشت', 'می‌نویسد', 'بنویسد'], 'نوشت'),
  extra('fa', 'A2', 'fa-basics', 7, 'این کتاب سال گذشته ___ شد.', ['چاپ', 'چاپی', 'چاپ کردن'], 'چاپ'),
  // Japanese
  extra('ja', 'A1', 'ja-basics', 1, '私は水を___。', ['飲みます', '飲む', '飲んで'], '飲みます'),
  extra('ja', 'A1', 'ja-basics', 2, '彼は先生___。', ['です', 'ます', 'だ'], 'です'),
  extra('ja', 'A1', 'ja-basics', 3, 'ここに本が___。', ['あります', 'います', 'です'], 'あります'),
  extra('ja', 'A1', 'ja-basics', 4, '教室に学生が___。', ['います', 'あります', 'です'], 'います'),
  extra('ja', 'A1', 'ja-basics', 5, 'これは___の本です。', ['私', 'わたしに', 'わたしへ'], '私'),
  extra('ja', 'A2', 'ja-basics', 6, '昨日、パンを___。', ['食べました', '食べます', '食べませんでした'], '食べました'),
  extra(
    'ja',
    'A2',
    'ja-basics',
    7,
    '昨日は雨では___。',
    ['ありませんでした', 'ありません', 'ある'],
    'ありませんでした',
  ),
  // Chinese
  extra('zh', 'A1', 'zh-basics', 1, '她 ___ 老师。', ['是', '有', '在'], '是'),
  extra('zh', 'A1', 'zh-basics', 2, '这本书 ___ 我的。', ['是', '在', '有'], '是'),
  extra('zh', 'A1', 'zh-basics', 3, '我家 ___ 北京。', ['在', '是', '有'], '在'),
  extra('zh', 'A1', 'zh-basics', 4, '桌子上 ___ 一本书。', ['有', '是', '在'], '有'),
  extra('zh', 'A1', 'zh-basics', 5, '我 ___ 咖啡。', ['喝', '吃', '看'], '喝'),
  extra('zh', 'A2', 'zh-basics', 6, '我去 ___ 北京。', ['过', '了', '着'], '过'),
  extra('zh', 'A2', 'zh-basics', 7, '___ 我来说，这很重要。', ['对', '跟', '向'], '对'),
];

export const CURATED_GRAMMAR_ITEMS: CuratedGrammarItem[] = [...TOPIC_ITEMS, ...EXTRA_ITEMS];

const byId = new Map(CURATED_GRAMMAR_ITEMS.map((item) => [item.id, item]));

export function curatedItemById(id: string): CuratedGrammarItem | undefined {
  return byId.get(id);
}

/** The curated items of a language that fit a learner's vocabulary level. */
export function curatedForLanguage(language: Language, level: VocabularyLevel): CuratedGrammarItem[] {
  const rank = LEVEL_RANK[level];
  return CURATED_GRAMMAR_ITEMS.filter((item) => item.lang === language && TOPIC_RANK[item.level] <= rank);
}
