import type { Language } from '#lib/data/vocabulary.js';
import { WORLD_TOPICS } from './worldTopics.js';

export type TopicLang = Language;

export interface GrammarExample {
  de: string;
  en: string;
  /** The sentence in the language being learned, when that is neither German nor English. */
  target?: string;
  note?: { de: string; en: string };
}

export interface GrammarPractice {
  prompt: { de: string; en: string };
  /** The sentence with its gap in the language being learned, when that is neither German nor English. */
  target?: string;
  choices: string[];
  correct: string;
  explanation: { de: string; en: string };
}

export interface GrammarTopic {
  id: string;
  lang: TopicLang;
  level: 'A1' | 'A2' | 'B1';
  title: { de: string; en: string };
  summary: { de: string; en: string };
  rule: { de: string; en: string };
  examples: GrammarExample[];
  practice: GrammarPractice[];
}

const BASE_TOPICS: GrammarTopic[] = [
  {
    id: 'de-articles',
    lang: 'de',
    level: 'A1',
    title: { de: 'Artikel: der, die, das', en: 'Articles: der, die, das' },
    summary: { de: 'Deutsche Nomen haben ein grammatisches Geschlecht.', en: 'German nouns have grammatical gender.' },
    rule: {
      de: 'Im Deutschen hat jedes Nomen ein Geschlecht: maskulin (der), feminin (die) oder neutrum (das). Im Plural steht meist "die". Das Geschlecht lernt man am besten zusammen mit dem Wort.',
      en: 'In German, every noun has a gender: masculine (der), feminine (die), or neuter (das). In plural, the article is usually "die". Learn gender together with the noun.',
    },
    examples: [
      { de: 'der Mann', en: 'the man', note: { de: 'maskulin', en: 'masculine' } },
      { de: 'die Frau', en: 'the woman', note: { de: 'feminin', en: 'feminine' } },
      { de: 'das Kind', en: 'the child', note: { de: 'neutrum', en: 'neuter' } },
      { de: 'die Kinder', en: 'the children', note: { de: 'Plural', en: 'plural' } },
    ],
    practice: [
      {
        prompt: { de: '___ Tisch ist groß.', en: '___ table is big.' },
        choices: ['Der', 'Die', 'Das'],
        correct: 'Der',
        explanation: { de: '"Tisch" ist maskulin: der Tisch.', en: '"Tisch" is masculine: der Tisch.' },
      },
      {
        prompt: { de: '___ Lampe ist neu.', en: '___ lamp is new.' },
        choices: ['Der', 'Die', 'Das'],
        correct: 'Die',
        explanation: { de: '"Lampe" ist feminin: die Lampe.', en: '"Lampe" is feminine: die Lampe.' },
      },
      {
        prompt: { de: '___ Buch liegt hier.', en: '___ book is here.' },
        choices: ['Der', 'Die', 'Das'],
        correct: 'Das',
        explanation: { de: '"Buch" ist neutrum: das Buch.', en: '"Buch" is neuter: das Buch.' },
      },
    ],
  },
  {
    id: 'de-akkusativ',
    lang: 'de',
    level: 'A1',
    title: { de: 'Akkusativ: das direkte Objekt', en: 'Accusative: the direct object' },
    summary: { de: 'Den Akkusativ nutzt man für das direkte Objekt.', en: 'Use the accusative for the direct object.' },
    rule: {
      de: 'Der Akkusativ antwortet auf "wen oder was?". Im maskulinen Singular ändert sich der Artikel: der → den. Feminin, neutrum und Plural bleiben oft gleich: die, das, die.',
      en: 'The accusative answers "whom or what?". In masculine singular, the article changes: der → den. Feminine, neuter and plural often stay the same: die, das, die.',
    },
    examples: [
      {
        de: 'Ich sehe den Mann.',
        en: 'I see the man.',
        note: { de: 'der → den (maskulin)', en: 'der → den (masculine)' },
      },
      { de: 'Sie hat die Tasche.', en: 'She has the bag.', note: { de: 'die bleibt die', en: 'die stays die' } },
      { de: 'Wir kaufen das Brot.', en: 'We buy the bread.', note: { de: 'das bleibt das', en: 'das stays das' } },
    ],
    practice: [
      {
        prompt: { de: 'Ich kenne ___ Lehrer.', en: 'I know ___ teacher.' },
        choices: ['der', 'den', 'dem'],
        correct: 'den',
        explanation: { de: 'Direktes Objekt, maskulin: den Lehrer.', en: 'Direct object, masculine: den Lehrer.' },
      },
      {
        prompt: { de: 'Er liest ___ Zeitung.', en: 'He reads ___ newspaper.' },
        choices: ['die', 'der', 'den'],
        correct: 'die',
        explanation: { de: 'Feminin im Akkusativ bleibt "die".', en: 'Feminine accusative stays "die".' },
      },
      {
        prompt: { de: 'Wir haben ___ Auto.', en: 'We have ___ car.' },
        choices: ['das', 'dem', 'den'],
        correct: 'das',
        explanation: { de: 'Neutrum im Akkusativ bleibt "das".', en: 'Neuter accusative stays "das".' },
      },
    ],
  },
  {
    id: 'de-dativ',
    lang: 'de',
    level: 'A2',
    title: { de: 'Dativ: das indirekte Objekt', en: 'Dative: the indirect object' },
    summary: {
      de: 'Der Dativ zeigt oft, wem etwas gegeben oder gesagt wird.',
      en: 'The dative often shows to whom something is given or said.',
    },
    rule: {
      de: 'Der Dativ antwortet auf "wem?". Artikel ändern sich: der/das → dem, die → der, Plural die → den (+n am Nomen oft). Häufige Dativverben: helfen, danken, gehören, gefallen.',
      en: 'The dative answers "to whom?". Articles change: der/das → dem, die → der, plural die → den (+n on noun often). Common dative verbs: helfen, danken, gehören, gefallen.',
    },
    examples: [
      { de: 'Ich helfe dem Kind.', en: 'I help the child.', note: { de: 'helfen + Dativ', en: 'helfen + dative' } },
      {
        de: 'Sie gibt der Frau das Buch.',
        en: 'She gives the woman the book.',
        note: { de: 'der Frau = Dativ, das Buch = Akkusativ', en: 'der Frau = dative, das Buch = accusative' },
      },
      {
        de: 'Wir danken den Gästen.',
        en: 'We thank the guests.',
        note: { de: 'Plural Dativ: den Gästen', en: 'Plural dative: den Gästen' },
      },
    ],
    practice: [
      {
        prompt: { de: 'Ich helfe ___ Mann.', en: 'I help ___ man.' },
        choices: ['der', 'den', 'dem'],
        correct: 'dem',
        explanation: {
          de: 'helfen braucht Dativ, maskulin: dem Mann.',
          en: 'helfen takes dative, masculine: dem Mann.',
        },
      },
      {
        prompt: { de: 'Das gehört ___ Frau.', en: 'That belongs to ___ woman.' },
        choices: ['die', 'der', 'dem'],
        correct: 'der',
        explanation: { de: 'gehören + Dativ, feminin: der Frau.', en: 'gehören + dative, feminine: der Frau.' },
      },
      {
        prompt: { de: 'Er schenkt ___ Kind ein Spiel.', en: 'He gives ___ child a game.' },
        choices: ['das', 'dem', 'den'],
        correct: 'dem',
        explanation: { de: 'Indirektes Objekt, neutrum: dem Kind.', en: 'Indirect object, neuter: dem Kind.' },
      },
    ],
  },
  {
    id: 'de-perfekt',
    lang: 'de',
    level: 'A2',
    title: { de: 'Perfekt: Vergangenheit im Gespräch', en: 'Perfect tense: past in conversation' },
    summary: {
      de: 'Im gesprochenen Deutsch nutzt man meist das Perfekt.',
      en: 'In spoken German, the perfect tense is most common for past events.',
    },
    rule: {
      de: 'Das Perfekt bildet man mit haben/sein + Partizip II. Die meisten Verben nehmen "haben". Bewegungs- und Zustandswechselverben nehmen oft "sein" (gehen, kommen, werden, sterben). Partizip II: ge- + Stamm + -t (schwach) oder unregelmäßige Form (stark).',
      en: 'Form the perfect with haben/sein + past participle. Most verbs take "haben". Movement and change-of-state verbs often take "sein" (gehen, kommen, werden, sterben). Participle: ge- + stem + -t (weak) or irregular form (strong).',
    },
    examples: [
      {
        de: 'Ich habe gekocht.',
        en: 'I have cooked.',
        note: { de: 'haben + Partizip II', en: 'haben + past participle' },
      },
      {
        de: 'Sie ist nach Hause gegangen.',
        en: 'She went home.',
        note: { de: 'Bewegung → sein', en: 'movement → sein' },
      },
      {
        de: 'Wir haben das Buch gelesen.',
        en: 'We have read the book.',
        note: { de: 'starkes Verb: gelesen', en: 'strong verb: gelesen' },
      },
    ],
    practice: [
      {
        prompt: { de: 'Ich ___ gestern gearbeitet.', en: 'I ___ worked yesterday.' },
        choices: ['habe', 'bin', 'hat'],
        correct: 'habe',
        explanation: {
          de: 'arbeiten nimmt "haben": ich habe gearbeitet.',
          en: 'arbeiten takes "haben": ich habe gearbeitet.',
        },
      },
      {
        prompt: { de: 'Er ___ schnell gelaufen.', en: 'He ___ run quickly.' },
        choices: ['hat', 'ist', 'bin'],
        correct: 'ist',
        explanation: { de: 'laufen (Bewegung) nimmt "sein".', en: 'laufen (movement) takes "sein".' },
      },
      {
        prompt: { de: 'Wir ___ Pizza gegessen.', en: 'We ___ eaten pizza.' },
        choices: ['haben', 'sind', 'seid'],
        correct: 'haben',
        explanation: { de: 'essen nimmt "haben": wir haben gegessen.', en: 'essen takes "haben": wir haben gegessen.' },
      },
    ],
  },
  {
    id: 'de-word-order',
    lang: 'de',
    level: 'A1',
    title: { de: 'Wortstellung: Verb auf Position 2', en: 'Word order: verb in position 2' },
    summary: {
      de: 'Im deutschen Hauptsatz steht das konjugierte Verb auf Position 2.',
      en: 'In a German main clause, the conjugated verb is in position 2.',
    },
    rule: {
      de: 'Im Aussagesatz steht das konjugierte Verb immer auf Position 2. Position 1 kann das Subjekt sein, aber auch Zeit, Ort oder Objekt. Das Subjekt steht dann oft auf Position 3.',
      en: 'In a statement, the conjugated verb is always in position 2. Position 1 can be the subject, but also time, place, or object. The subject then often moves to position 3.',
    },
    examples: [
      {
        de: 'Ich lerne heute Deutsch.',
        en: 'I am learning German today.',
        note: { de: 'Subjekt auf Position 1', en: 'Subject in position 1' },
      },
      {
        de: 'Heute lerne ich Deutsch.',
        en: 'Today I am learning German.',
        note: { de: 'Zeit auf Position 1, Verb bleibt auf 2', en: 'Time in position 1, verb stays in 2' },
      },
      { de: 'Jetzt trinke ich Kaffee.', en: 'Now I am drinking coffee.' },
    ],
    practice: [
      {
        prompt: { de: 'Welcher Satz ist richtig?', en: 'Which sentence is correct?' },
        choices: ['Heute ich gehe ins Kino.', 'Heute gehe ich ins Kino.', 'Heute gehe ins Kino ich.'],
        correct: 'Heute gehe ich ins Kino.',
        explanation: {
          de: 'Verb bleibt auf Position 2: Heute (1) gehe (2) ich (3)...',
          en: 'Verb stays in position 2: Heute (1) gehe (2) ich (3)...',
        },
      },
      {
        prompt: { de: 'Welcher Satz ist richtig?', en: 'Which sentence is correct?' },
        choices: ['Morgen wir fahren nach Berlin.', 'Morgen fahren wir nach Berlin.', 'Wir morgen fahren nach Berlin.'],
        correct: 'Morgen fahren wir nach Berlin.',
        explanation: {
          de: 'Nach Zeitangabe auf Position 1 kommt das Verb.',
          en: 'After a time phrase in position 1 comes the verb.',
        },
      },
    ],
  },
  {
    id: 'en-present-simple',
    lang: 'en',
    level: 'A1',
    title: { de: 'Simple Present: Gewohnheiten und Fakten', en: 'Simple Present: habits and facts' },
    summary: { de: 'Für Routinen, Fakten und allgemeine Wahrheiten.', en: 'For routines, facts, and general truths.' },
    rule: {
      de: 'Das Simple Present benutzt man für Gewohnheiten und Fakten. Bei he/she/it kommt -s ans Verb: he works, she likes. Verneinung: do/does not + Grundform. Frage: Do/Does + Subjekt + Grundform?',
      en: 'Use simple present for habits and facts. With he/she/it add -s: he works, she likes. Negation: do/does not + base form. Question: Do/Does + subject + base form?',
    },
    examples: [
      { de: 'I work every day.', en: 'I work every day.' },
      { de: 'She likes coffee.', en: 'She likes coffee.', note: { de: 'he/she/it + -s', en: 'he/she/it + -s' } },
      { de: 'Do you speak English?', en: 'Do you speak English?' },
    ],
    practice: [
      {
        prompt: { de: 'She ___ to school every day.', en: 'She ___ to school every day.' },
        choices: ['go', 'goes', 'going'],
        correct: 'goes',
        explanation: { de: 'Bei he/she/it: go → goes.', en: 'With he/she/it: go → goes.' },
      },
      {
        prompt: { de: 'They ___ coffee in the morning.', en: 'They ___ coffee in the morning.' },
        choices: ['drinks', 'drink', 'drinking'],
        correct: 'drink',
        explanation: { de: 'Bei they bleibt die Grundform: drink.', en: 'With they use base form: drink.' },
      },
    ],
  },
  {
    id: 'en-past-simple',
    lang: 'en',
    level: 'A2',
    title: { de: 'Simple Past: abgeschlossene Vergangenheit', en: 'Simple Past: completed past' },
    summary: { de: 'Für abgeschlossene Handlungen in der Vergangenheit.', en: 'For completed actions in the past.' },
    rule: {
      de: 'Das Simple Past beschreibt abgeschlossene Handlungen. Regelmäßige Verben: -ed (worked). Unregelmäßige Verben haben eigene Formen (go → went). Verneinung: did not + Grundform. Frage: Did + Subjekt + Grundform?',
      en: 'Simple past describes completed actions. Regular verbs: -ed (worked). Irregular verbs have their own forms (go → went). Negation: did not + base form. Question: Did + subject + base form?',
    },
    examples: [
      {
        de: 'I visited Berlin last year.',
        en: 'I visited Berlin last year.',
        note: { de: 'regelmäßig: visit → visited', en: 'regular: visit → visited' },
      },
      {
        de: 'She went home early.',
        en: 'She went home early.',
        note: { de: 'unregelmäßig: go → went', en: 'irregular: go → went' },
      },
    ],
    practice: [
      {
        prompt: { de: 'Yesterday I ___ a movie.', en: 'Yesterday I ___ a movie.' },
        choices: ['watch', 'watched', 'watching'],
        correct: 'watched',
        explanation: { de: 'Vergangenheit, regelmäßig: watched.', en: 'Past, regular: watched.' },
      },
      {
        prompt: { de: 'They ___ to the park last Sunday.', en: 'They ___ to the park last Sunday.' },
        choices: ['go', 'went', 'gone'],
        correct: 'went',
        explanation: { de: 'go ist unregelmäßig: went.', en: 'go is irregular: went.' },
      },
    ],
  },
  {
    id: 'de-adjektivendung',
    lang: 'de',
    level: 'A2',
    title: { de: 'Adjektivendungen: Grundmuster', en: 'Adjective endings: basic patterns' },
    summary: { de: 'Adjektive vor Nomen ändern ihre Endung.', en: 'Adjectives before nouns change their ending.' },
    rule: {
      de: 'Nach dem bestimmten Artikel (der/die/das) bekommen Adjektive oft -e oder -en: der kleine Mann, den kleinen Mann, die kleine Frau, das kleine Kind. Nach einem unbestimmten Artikel (ein/eine) sind die Endungen ähnlich dem bestimmten Artikel: ein kleiner Mann, eine kleine Frau, ein kleines Kind.',
      en: 'After definite articles (der/die/das), adjectives often take -e or -en: der kleine Mann, den kleinen Mann, die kleine Frau, das kleine Kind. After indefinite articles, endings resemble definite article signals: ein kleiner Mann, eine kleine Frau, ein kleines Kind.',
    },
    examples: [
      { de: 'der kleine Hund', en: 'the small dog', note: { de: 'Nominativ maskulin', en: 'nominative masculine' } },
      {
        de: 'ich sehe den kleinen Hund',
        en: 'I see the small dog',
        note: { de: 'Akkusativ maskulin → -en', en: 'accusative masculine → -en' },
      },
      { de: 'eine kleine Katze', en: 'a small cat', note: { de: 'feminin', en: 'feminine' } },
    ],
    practice: [
      {
        prompt: { de: 'Ich sehe den klein___ Hund.', en: 'I see the small dog.' },
        choices: ['e', 'en', 'es'],
        correct: 'en',
        explanation: {
          de: 'Akkusativ maskulin nach bestimmtem Artikel: den kleinen Hund.',
          en: 'Accusative masculine after definite article: den kleinen Hund.',
        },
      },
      {
        prompt: { de: 'Das ist ein gut___ Buch.', en: 'That is a good book.' },
        choices: ['e', 'es', 'en'],
        correct: 'es',
        explanation: {
          de: 'Neutrum Nominativ mit ein: ein gutes Buch.',
          en: 'Neuter nominative with ein: ein gutes Buch.',
        },
      },
    ],
  },
  {
    id: 'de-modalverben',
    lang: 'de',
    level: 'A1',
    title: { de: 'Modalverben: können, müssen, wollen', en: 'Modal verbs: können, müssen, wollen' },
    summary: {
      de: 'Modalverben ändern die Bedeutung des Hauptverbs.',
      en: 'Modal verbs change the meaning of the main verb.',
    },
    rule: {
      de: 'Modalverben stehen auf Position 2, das Hauptverb steht am Satzende im Infinitiv. Häufige Modalverben: können (ability), müssen (necessity), wollen (want), dürfen (permission), sollen (should).',
      en: 'Modal verbs go in position 2; the main verb goes to the end in infinitive form. Common modals: können (can), müssen (must), wollen (want), dürfen (may), sollen (should).',
    },
    examples: [
      { de: 'Ich kann schwimmen.', en: 'I can swim.' },
      { de: 'Wir müssen heute lernen.', en: 'We must study today.' },
      { de: 'Sie will Kaffee trinken.', en: 'She wants to drink coffee.' },
    ],
    practice: [
      {
        prompt: { de: 'Ich ___ Deutsch sprechen.', en: 'I ___ speak German.' },
        choices: ['kann', 'kannst', 'können'],
        correct: 'kann',
        explanation: {
          de: 'ich kann – Modalverb konjugiert, Hauptverb am Ende.',
          en: 'ich kann – modal conjugated, main verb at end.',
        },
      },
      {
        prompt: { de: 'Du ___ deine Hausaufgaben machen.', en: 'You ___ do your homework.' },
        choices: ['muss', 'musst', 'müssen'],
        correct: 'musst',
        explanation: { de: 'du musst – 2. Person Singular.', en: 'du musst – 2nd person singular.' },
      },
    ],
  },
  {
    id: 'de-praepositionen',
    lang: 'de',
    level: 'A2',
    title: { de: 'Präpositionen: Dativ oder Akkusativ', en: 'Prepositions: dative or accusative' },
    summary: {
      de: 'Manche Präpositionen verlangen immer Dativ oder Akkusativ, manche wechseln.',
      en: 'Some prepositions always take dative or accusative; some switch.',
    },
    rule: {
      de: 'Immer Dativ: mit, nach, bei, seit, von, zu, aus. Immer Akkusativ: für, durch, ohne, um, gegen. Wechselpräpositionen (in, an, auf, über, unter, vor, hinter, neben, zwischen): Dativ für Ort (wo?), Akkusativ für Richtung (wohin?).',
      en: 'Always dative: mit, nach, bei, seit, von, zu, aus. Always accusative: für, durch, ohne, um, gegen. Two-way prepositions (in, an, auf...): dative for location (where?), accusative for direction (where to?).',
    },
    examples: [
      { de: 'Ich fahre mit dem Bus.', en: 'I go by bus.', note: { de: 'mit + Dativ', en: 'mit + dative' } },
      {
        de: 'Das Geschenk ist für den Vater.',
        en: 'The gift is for the father.',
        note: { de: 'für + Akkusativ', en: 'für + accusative' },
      },
      {
        de: 'Ich gehe in die Schule.',
        en: 'I go to school.',
        note: { de: 'Richtung → Akkusativ', en: 'direction → accusative' },
      },
      { de: 'Ich bin in der Schule.', en: 'I am at school.', note: { de: 'Ort → Dativ', en: 'location → dative' } },
    ],
    practice: [
      {
        prompt: { de: 'Ich gehe mit ___ Freundin ins Kino.', en: 'I go to the cinema with ___ friend.' },
        choices: ['meine', 'meiner', 'meinen'],
        correct: 'meiner',
        explanation: { de: 'mit verlangt Dativ: mit meiner Freundin.', en: 'mit takes dative: mit meiner Freundin.' },
      },
      {
        prompt: { de: 'Er stellt das Buch auf ___ Tisch.', en: 'He puts the book on ___ table.' },
        choices: ['den', 'dem', 'der'],
        correct: 'den',
        explanation: {
          de: 'Richtung (wohin?) → Akkusativ: auf den Tisch.',
          en: 'Direction (where to?) → accusative: auf den Tisch.',
        },
      },
    ],
  },
  {
    id: 'de-weil-dass',
    lang: 'de',
    level: 'B1',
    title: { de: 'Nebensätze: weil und dass', en: 'Subordinate clauses: weil and dass' },
    summary: {
      de: 'Im Nebensatz steht das konjugierte Verb am Ende.',
      en: 'In a subordinate clause, the conjugated verb goes to the end.',
    },
    rule: {
      de: 'Nach Konjunktionen wie weil, dass, wenn, obwohl steht das konjugierte Verb am Satzende. Der Nebensatz kann vor oder nach dem Hauptsatz stehen. Steht er zuerst, beginnt der Hauptsatz mit dem Verb.',
      en: 'After conjunctions like weil, dass, wenn, obwohl, the conjugated verb moves to the end. The subordinate clause can come before or after the main clause. If it comes first, the main clause starts with the verb.',
    },
    examples: [
      { de: 'Ich bleibe zu Hause, weil ich müde bin.', en: 'I stay home because I am tired.' },
      { de: 'Ich weiß, dass du recht hast.', en: 'I know that you are right.' },
      {
        de: 'Weil es regnet, nehme ich einen Schirm.',
        en: 'Because it rains, I take an umbrella.',
        note: { de: 'Nebensatz zuerst → Verb im Hauptsatz zuerst', en: 'Subclause first → verb first in main clause' },
      },
    ],
    practice: [
      {
        prompt: { de: 'Welcher Satz ist richtig?', en: 'Which sentence is correct?' },
        choices: [
          'Ich lerne Deutsch, weil ich will in Deutschland arbeiten.',
          'Ich lerne Deutsch, weil ich in Deutschland arbeiten will.',
          'Ich lerne Deutsch, weil will ich in Deutschland arbeiten.',
        ],
        correct: 'Ich lerne Deutsch, weil ich in Deutschland arbeiten will.',
        explanation: {
          de: 'Im weil-Satz steht das Verb "will" am Ende.',
          en: 'In the weil-clause, the verb "will" goes to the end.',
        },
      },
    ],
  },
  {
    id: 'en-articles',
    lang: 'en',
    level: 'A1',
    title: { de: 'Englische Artikel: a, an, the', en: 'English articles: a, an, the' },
    summary: { de: 'Wann benutzt man a/an und wann the?', en: 'When to use a/an and when to use the?' },
    rule: {
      de: 'a/an für etwas Unbestimmtes oder zum ersten Mal genanntes: a book, an apple. "an" vor Vokal-Laut. "the" für etwas Bestimmtes, Bekanntes oder Einzigartiges: the sun, the book I bought. Kein Artikel bei allgemeinen Pluralen und vielen Abstrakta.',
      en: 'Use a/an for something non-specific or mentioned for the first time: a book, an apple. "an" before vowel sounds. Use "the" for specific, known, or unique things: the sun, the book I bought. No article for general plurals and many abstract nouns.',
    },
    examples: [
      {
        de: 'I saw a cat. The cat was black.',
        en: 'I saw a cat. The cat was black.',
        note: { de: 'erst a, dann the', en: 'first a, then the' },
      },
      {
        de: 'She is an engineer.',
        en: 'She is an engineer.',
        note: { de: 'an vor Vokal-Laut', en: 'an before vowel sound' },
      },
    ],
    practice: [
      {
        prompt: { de: 'I need ___ umbrella.', en: 'I need ___ umbrella.' },
        choices: ['a', 'an', 'the'],
        correct: 'an',
        explanation: {
          de: '"umbrella" beginnt mit Vokal-Laut → an.',
          en: '"umbrella" starts with a vowel sound → an.',
        },
      },
      {
        prompt: { de: '___ moon is bright tonight.', en: '___ moon is bright tonight.' },
        choices: ['A', 'An', 'The'],
        correct: 'The',
        explanation: { de: 'Etwas Einzigartiges/bekanntes → the.', en: 'Something unique/known → the.' },
      },
    ],
  },
  {
    id: 'en-present-continuous',
    lang: 'en',
    level: 'A1',
    title: { de: 'Present Continuous: gerade jetzt', en: 'Present Continuous: happening now' },
    summary: { de: 'Für Handlungen, die gerade passieren.', en: 'For actions happening right now.' },
    rule: {
      de: 'Present Continuous: am/is/are + Verb-ing. Man nutzt es für Dinge, die gerade passieren oder temporär sind. Signalwörter: now, at the moment, right now.',
      en: 'Present continuous: am/is/are + verb-ing. Use it for things happening now or temporarily. Signal words: now, at the moment, right now.',
    },
    examples: [
      { de: 'I am reading a book right now.', en: 'I am reading a book right now.' },
      { de: 'She is working at the moment.', en: 'She is working at the moment.' },
    ],
    practice: [
      {
        prompt: { de: 'Look! It ___ outside.', en: 'Look! It ___ outside.' },
        choices: ['rains', 'is raining', 'rain'],
        correct: 'is raining',
        explanation: { de: 'Gerade jetzt passiert es → is raining.', en: 'Happening now → is raining.' },
      },
      {
        prompt: { de: 'They ___ football right now.', en: 'They ___ football right now.' },
        choices: ['play', 'are playing', 'plays'],
        correct: 'are playing',
        explanation: { de: 'they + are + verb-ing.', en: 'they + are + verb-ing.' },
      },
    ],
  },
  {
    id: 'en-present-perfect',
    lang: 'en',
    level: 'A2',
    title: { de: 'Present Perfect oder Simple Past?', en: 'Present Perfect or Past Simple?' },
    summary: {
      de: 'Erfahrungen und Ergebnisse gegen abgeschlossene Vergangenheit.',
      en: 'Experiences and results versus a finished past.',
    },
    rule: {
      de: 'Present Perfect: have/has + 3. Form – wenn die Zeit nicht genannt oder wichtig ist (I have seen this film). Simple Past: für eine abgeschlossene Handlung mit Zeitpunkt (I saw it yesterday). Signalwörter: already, yet, ever, never, just → Present Perfect; yesterday, last week, in 2020 → Simple Past.',
      en: 'Present perfect: have/has + past participle when the time is unnamed or irrelevant (I have seen this film). Past simple for a finished action at a known time (I saw it yesterday). Signal words: already, yet, ever, never, just → present perfect; yesterday, last week, in 2020 → past simple.',
    },
    examples: [
      {
        de: 'I have never eaten sushi.',
        en: 'I have never eaten sushi.',
        note: { de: 'Erfahrung, kein Zeitpunkt', en: 'experience, no time' },
      },
      {
        de: 'We went to Berlin in 2020.',
        en: 'We went to Berlin in 2020.',
        note: { de: 'abgeschlossen, Zeitpunkt genannt', en: 'finished, time named' },
      },
      { de: 'She has just finished her homework.', en: 'She has just finished her homework.' },
    ],
    practice: [
      {
        prompt: {
          de: 'I ___ my keys – I cannot find them anywhere.',
          en: 'I ___ my keys – I cannot find them anywhere.',
        },
        choices: ['lost', 'have lost', 'losing'],
        correct: 'have lost',
        explanation: { de: 'Das Ergebnis zählt jetzt → have lost.', en: 'The result matters now → have lost.' },
      },
      {
        prompt: { de: 'We ___ the museum last Monday.', en: 'We ___ the museum last Monday.' },
        choices: ['have visited', 'visited', 'visit'],
        correct: 'visited',
        explanation: {
          de: 'last Monday ist ein abgeschlossener Zeitpunkt → Simple Past.',
          en: 'last Monday is a finished time → past simple.',
        },
      },
      {
        prompt: { de: 'Have you ever ___ to Ireland?', en: 'Have you ever ___ to Ireland?' },
        choices: ['be', 'been', 'went'],
        correct: 'been',
        explanation: { de: 'have + 3. Form: be → been.', en: 'have + past participle: be → been.' },
      },
    ],
  },
  {
    id: 'en-conditionals',
    lang: 'en',
    level: 'B1',
    title: { de: 'If-Sätze: Typ 1 und 2', en: 'Conditionals: type 1 and 2' },
    summary: {
      de: 'Was wirklich passiert – und was nur möglich wäre.',
      en: 'What really happens – and what would only be possible.',
    },
    rule: {
      de: 'Typ 1 (real): If + Present, will + Grundform – If it rains, I will stay home. Typ 2 (unwirklich): If + Past, would + Grundform – If I had more time, I would travel. Typ 2 beschreibt etwas, das jetzt nicht so ist.',
      en: 'Type 1 (real): if + present, will + base form – If it rains, I will stay home. Type 2 (unreal): if + past, would + base form – If I had more time, I would travel. Type 2 describes something that is not true now.',
    },
    examples: [
      {
        de: 'If you study, you will pass the exam.',
        en: 'If you study, you will pass the exam.',
        note: { de: 'Typ 1: realistisch', en: 'type 1: realistic' },
      },
      {
        de: 'If I were rich, I would buy a boat.',
        en: 'If I were rich, I would buy a boat.',
        note: { de: 'Typ 2: nur gedacht', en: 'type 2: imagined' },
      },
    ],
    practice: [
      {
        prompt: {
          de: 'If it ___ tomorrow, we will cancel the picnic.',
          en: 'If it ___ tomorrow, we will cancel the picnic.',
        },
        choices: ['rains', 'rained', 'will rain'],
        correct: 'rains',
        explanation: {
          de: 'Typ 1: nach if steht das Present, nicht will.',
          en: 'Type 1: after if use the present, not will.',
        },
      },
      {
        prompt: { de: 'If I ___ you, I would apologise.', en: 'If I ___ you, I would apologise.' },
        choices: ['am', 'were', 'will be'],
        correct: 'were',
        explanation: { de: 'Typ 2: if + Past; bei be nimmt man were.', en: 'Type 2: if + past; with be use were.' },
      },
      {
        prompt: { de: 'She would come if you ___ her.', en: 'She would come if you ___ her.' },
        choices: ['ask', 'asked', 'will ask'],
        correct: 'asked',
        explanation: { de: 'would im Hauptsatz → Past nach if.', en: 'would in the main clause → past after if.' },
      },
    ],
  },
  {
    id: 'en-comparatives',
    lang: 'en',
    level: 'A2',
    title: { de: 'Steigerung: bigger, the biggest', en: 'Comparatives: bigger, the biggest' },
    summary: {
      de: 'Kurze und lange Adjektive steigern sich unterschiedlich.',
      en: 'Short and long adjectives compare differently.',
    },
    rule: {
      de: 'Kurze Adjektive: -er / the -est (big → bigger → the biggest; bei einem Vokal + Konsonanten wird der Konsonant verdoppelt). Lange Adjektive: more / the most (interesting → more interesting). Unregelmäßig: good → better → best, bad → worse → worst. Vergleich: than (bigger than me); Gleichheit: as … as.',
      en: 'Short adjectives: -er / the -est (big → bigger → the biggest; double the final consonant after one vowel). Long adjectives: more / the most (interesting → more interesting). Irregular: good → better → best, bad → worse → worst. Compare with than; equality with as … as.',
    },
    examples: [
      { de: 'This bag is heavier than mine.', en: 'This bag is heavier than mine.' },
      { de: 'It is the most beautiful city I know.', en: 'It is the most beautiful city I know.' },
    ],
    practice: [
      {
        prompt: { de: 'My brother is ___ than me.', en: 'My brother is ___ than me.' },
        choices: ['tall', 'taller', 'tallest'],
        correct: 'taller',
        explanation: { de: 'Vergleich mit than → -er.', en: 'Comparison with than → -er.' },
      },
      {
        prompt: { de: 'That was the ___ film of the year.', en: 'That was the ___ film of the year.' },
        choices: ['good', 'better', 'best'],
        correct: 'best',
        explanation: { de: 'Superlativ von good ist best.', en: 'The superlative of good is best.' },
      },
      {
        prompt: { de: 'This task is ___ than the last one.', en: 'This task is ___ than the last one.' },
        choices: ['difficult', 'more difficult', 'most difficult'],
        correct: 'more difficult',
        explanation: { de: 'Langes Adjektiv: more + Adjektiv.', en: 'Long adjective: more + adjective.' },
      },
    ],
  },
  {
    id: 'de-konjunktiv-2',
    lang: 'de',
    level: 'B1',
    title: { de: 'Konjunktiv II: Wünsche und Höflichkeit', en: 'Konjunktiv II: wishes and politeness' },
    summary: { de: 'Für unwirkliche Wünsche und höfliche Bitten.', en: 'For unreal wishes and polite requests.' },
    rule: {
      de: 'Der Konjunktiv II drückt aus, was (noch) nicht Wirklichkeit ist: Wünsche, Träume, höfliche Bitten. Meist: würde + Infinitiv (Ich würde gern kommen). Die wichtigsten Formen sind wäre, hätte, könnte, müsste, wüsste (Wenn ich nur Zeit hätte!). Für die Vergangenheit: hätte/wäre + Partizip II (Ich hätte mehr lernen sollen).',
      en: 'Konjunktiv II expresses what is not (yet) real: wishes, dreams, polite requests. Mostly würde + infinitive (Ich würde gern kommen). The most important forms are wäre, hätte, könnte, müsste, wüsste (Wenn ich nur Zeit hätte!). For the past: hätte/wäre + past participle (Ich hätte mehr lernen sollen).',
    },
    examples: [
      { de: 'Wenn ich reich wäre, würde ich reisen.', en: 'If I were rich, I would travel.' },
      {
        de: 'Könnten Sie das wiederholen?',
        en: 'Could you repeat that?',
        note: { de: 'höflicher als Können Sie …?', en: 'more polite than Können Sie …?' },
      },
      { de: 'Ich hätte gern einen Kaffee.', en: 'I would like a coffee.' },
    ],
    practice: [
      {
        prompt: { de: 'Wenn ich mehr Zeit ___, würde ich mehr lesen.', en: 'If I ___ more time, I would read more.' },
        choices: ['hätte', 'habe', 'hat'],
        correct: 'hätte',
        explanation: { de: 'Unwirklicher Wunsch → Konjunktiv II: hätte.', en: 'Unreal wish → Konjunktiv II: hätte.' },
      },
      {
        prompt: { de: '___ Sie mir bitte helfen?', en: '___ you help me, please?' },
        choices: ['Könnten', 'Können', 'Konnten'],
        correct: 'Könnten',
        explanation: { de: 'Höfliche Bitte → Könnten.', en: 'Polite request → Könnten.' },
      },
      {
        prompt: { de: 'Ich ___ gern ein Wasser.', en: 'I ___ like a water.' },
        choices: ['hätte', 'habe', 'hatte'],
        correct: 'hätte',
        explanation: { de: 'Höflicher Wunsch → hätte.', en: 'Polite wish → hätte.' },
      },
    ],
  },
  {
    id: 'de-passiv',
    lang: 'de',
    level: 'B1',
    title: { de: 'Passiv: werden + Partizip II', en: 'Passive: werden + past participle' },
    summary: {
      de: 'Wenn die Handlung wichtiger ist als der Handelnde.',
      en: 'When the action matters more than who does it.',
    },
    rule: {
      de: 'Im Passiv steht die Handlung im Mittelpunkt: werden + Partizip II. Gegenwart: Das Haus wird gebaut. Vergangenheit: Das Haus wurde gebaut. Perfekt: Das Haus ist gebaut worden. Der Handelnde kann mit von + Dativ genannt werden: von Mia.',
      en: 'In the passive the action is the focus: werden + past participle. Present: Das Haus wird gebaut. Past: Das Haus wurde gebaut. Perfect: Das Haus ist gebaut worden. Who did it can be added with von + dative: von Mia.',
    },
    examples: [
      { de: 'Die Prüfung wird morgen geschrieben.', en: 'The exam is written tomorrow.' },
      {
        de: 'Das Brot wurde frisch gebacken.',
        en: 'The bread was baked fresh.',
        note: { de: 'Vergangenheit: wurde', en: 'past: wurde' },
      },
      { de: 'Das Buch wurde von Mia geschrieben.', en: 'The book was written by Mia.' },
    ],
    practice: [
      {
        prompt: { de: 'Die Tür ___ jeden Abend abgeschlossen.', en: 'The door ___ locked every evening.' },
        choices: ['wird', 'ist', 'hat'],
        correct: 'wird',
        explanation: { de: 'Gegenwart Passiv: wird + Partizip II.', en: 'Present passive: wird + past participle.' },
      },
      {
        prompt: { de: 'Das Auto ___ letzte Woche repariert.', en: 'The car ___ repaired last week.' },
        choices: ['wurde', 'wird', 'war'],
        correct: 'wurde',
        explanation: { de: 'Vergangenheit Passiv: wurde + Partizip II.', en: 'Past passive: wurde + past participle.' },
      },
      {
        prompt: { de: 'Das Buch ___ von Mia geschrieben.', en: 'The book ___ written by Mia.' },
        choices: ['wurde', 'wird', 'hat'],
        correct: 'wurde',
        explanation: { de: 'Es ist vorbei → wurde + Partizip II.', en: 'It is over → wurde + past participle.' },
      },
    ],
  },
  {
    id: 'de-wechselpraepositionen',
    lang: 'de',
    level: 'A2',
    title: { de: 'Wechselpräpositionen: wo oder wohin?', en: 'Two-way prepositions: where or where to?' },
    summary: {
      de: 'Akkusativ für die Richtung, Dativ für den Ort.',
      en: 'Accusative for direction, dative for place.',
    },
    rule: {
      de: 'an, auf, in, über, unter, vor, hinter, neben und zwischen stehen mit zwei Fällen: Akkusativ, wenn etwas irgendwohin bewegt wird (Wohin? – Ich lege das Buch auf den Tisch). Dativ, wenn etwas irgendwo ist (Wo? – Das Buch liegt auf dem Tisch). Fragen helfen: Wohin? → Akkusativ, Wo? → Dativ.',
      en: 'an, auf, in, über, unter, vor, hinter, neben and zwischen take two cases: accusative when something moves somewhere (Wohin? – Ich lege das Buch auf den Tisch). Dative when something is somewhere (Wo? – Das Buch liegt auf dem Tisch). The question helps: where to? → accusative, where? → dative.',
    },
    examples: [
      {
        de: 'Ich gehe in die Schule.',
        en: 'I go into the school.',
        note: { de: 'Wohin? → Akkusativ', en: 'where to? → accusative' },
      },
      { de: 'Ich bin in der Schule.', en: 'I am in the school.', note: { de: 'Wo? → Dativ', en: 'where? → dative' } },
    ],
    practice: [
      {
        prompt: { de: 'Ich lege das Buch auf ___ Tisch.', en: 'I put the book on the table.' },
        choices: ['den', 'dem', 'der'],
        correct: 'den',
        explanation: {
          de: 'Wohin? → Akkusativ, Tisch ist maskulin: den Tisch.',
          en: 'Where to? → accusative, Tisch is masculine: den Tisch.',
        },
      },
      {
        prompt: { de: 'Das Buch liegt auf ___ Tisch.', en: 'The book is lying on the table.' },
        choices: ['den', 'dem', 'der'],
        correct: 'dem',
        explanation: { de: 'Wo? → Dativ, maskulin: dem Tisch.', en: 'Where? → dative, masculine: dem Tisch.' },
      },
      {
        prompt: { de: 'Die Katze springt in ___ Tasche.', en: 'The cat jumps into the bag.' },
        choices: ['die', 'der', 'den'],
        correct: 'die',
        explanation: {
          de: 'Wohin? → Akkusativ, Tasche ist feminin: die Tasche.',
          en: 'Where to? → accusative, Tasche is feminine: die Tasche.',
        },
      },
      {
        prompt: { de: 'Die Katze schläft in ___ Tasche.', en: 'The cat sleeps in the bag.' },
        choices: ['die', 'der', 'den'],
        correct: 'der',
        explanation: { de: 'Wo? → Dativ, feminin: der Tasche.', en: 'Where? → dative, feminine: der Tasche.' },
      },
    ],
  },
];

export const GRAMMAR_TOPICS: GrammarTopic[] = [...BASE_TOPICS, ...WORLD_TOPICS];

/** The sentence in the language being learned. */
export function exampleSentence(example: GrammarExample, lang: TopicLang): string {
  if (example.target) return example.target;
  return lang === 'de' ? example.de : example.en;
}

/** The meaning shown on the other side of an example, in the interface language when known. */
export function exampleMeaning(example: GrammarExample, lang: TopicLang, interfaceLocale: string): string {
  if (lang === 'de') return example.en;
  if (lang === 'en') return example.de;
  return interfaceLocale === 'de' ? example.de : example.en;
}

export function practiceSentence(practice: GrammarPractice, lang: TopicLang): string {
  if (practice.target) return practice.target;
  return lang === 'de' ? practice.prompt.de : practice.prompt.en;
}

/** The translation of a practice sentence, or null when there is none beyond the sentence itself. */
export function practiceGloss(practice: GrammarPractice, lang: TopicLang): { de: string; en: string } | null {
  const sentence = practiceSentence(practice, lang);
  const de = practice.prompt.de === sentence ? '' : practice.prompt.de;
  const en = practice.prompt.en === sentence ? '' : practice.prompt.en;
  if (!de && !en) return null;
  return { de: de || en, en: en || de };
}

export function topicsForLang(lang: string): GrammarTopic[] {
  return GRAMMAR_TOPICS.filter((t) => t.lang === lang);
}

export function topicById(id: string): GrammarTopic | undefined {
  return GRAMMAR_TOPICS.find((t) => t.id === id);
}

export function topicLangs(): TopicLang[] {
  return [...new Set(GRAMMAR_TOPICS.map((t) => t.lang))];
}

/**
 * The choices of a practice in a fresh order, so the right answer is not always where it was
 * written. `random` makes it deterministic in tests; the same seed keeps a shown question stable.
 */
export function shuffleChoices(choices: readonly string[], random: () => number = Math.random): string[] {
  const order = [...choices];
  for (let index = order.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(random() * (index + 1));
    [order[index], order[swap]] = [order[swap]!, order[index]!];
  }
  return order;
}
