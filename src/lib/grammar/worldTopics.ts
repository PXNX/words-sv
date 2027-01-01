// Grammar topics for the other learning languages. Their rules and examples are glossed in German
// and English; the practice sentences are in the language being learned.
import type { GrammarExample, GrammarPractice, GrammarTopic } from './topics.js';

const example = (target: string, de: string, en: string, note?: { de: string; en: string }): GrammarExample => ({
  de,
  en,
  target,
  ...(note ? { note } : {}),
});

const practice = (
  target: string,
  choices: string[],
  correct: string,
  explanationDe: string,
  explanationEn: string,
  glossDe = '',
  glossEn = '',
): GrammarPractice => ({
  prompt: { de: glossDe || target, en: glossEn || target },
  target,
  choices,
  correct,
  explanation: { de: explanationDe, en: explanationEn },
});

export const WORLD_TOPICS: GrammarTopic[] = [
  // French
  {
    id: 'fr-present',
    lang: 'fr',
    level: 'A1',
    title: { de: 'Präsens: être, avoir und -er-Verben', en: 'Present: être, avoir and -er verbs' },
    summary: {
      de: 'Die wichtigsten Verben im Präsens konjugieren.',
      en: 'Conjugate the most important verbs in the present tense.',
    },
    rule: {
      de: 'Im Präsens ändern sich die Endungen je nach Person: je parle, tu parles, il parle, nous parlons, vous parlez, ils parlent. être und avoir sind unregelmäßig: je suis, tu es, il est; j’ai, tu as, il a.',
      en: 'Present-tense endings change with the person: je parle, tu parles, il parle, nous parlons, vous parlez, ils parlent. être and avoir are irregular: je suis, tu es, il est; j’ai, tu as, il a.',
    },
    examples: [
      example('Je suis étudiant.', 'Ich bin Student.', 'I am a student.', {
        de: 'être: je suis',
        en: 'être: je suis',
      }),
      example('Nous avons deux livres.', 'Wir haben zwei Bücher.', 'We have two books.', {
        de: 'avoir: nous avons',
        en: 'avoir: nous avons',
      }),
      example('Elle habite à Paris.', 'Sie wohnt in Paris.', 'She lives in Paris.', {
        de: '-er-Verb: elle habite',
        en: '-er verb: elle habite',
      }),
    ],
    practice: [
      practice('Je ___ étudiant.', ['suis', 'es', 'est'], 'suis', 'être: je suis.', 'être: je suis.'),
      practice('Nous ___ deux livres.', ['avons', 'avez', 'ont'], 'avons', 'avoir: nous avons.', 'avoir: nous avons.'),
      practice(
        'Elle ___ à Paris.',
        ['habite', 'habites', 'habitent'],
        'habite',
        'elle + -er-Verb endet auf -e: elle habite.',
        'elle + -er verb ends in -e: elle habite.',
      ),
      practice(
        'Ils ___ à l’école.',
        ['vont', 'va', 'allez'],
        'vont',
        'aller ist unregelmäßig: ils vont.',
        'aller is irregular: ils vont.',
      ),
    ],
  },
  {
    id: 'fr-passe-compose',
    lang: 'fr',
    level: 'A2',
    title: { de: 'Passé composé', en: 'Passé composé' },
    summary: {
      de: 'Über Vergangenes mit avoir oder être + Partizip sprechen.',
      en: 'Talk about the past with avoir or être + past participle.',
    },
    rule: {
      de: 'Das Passé composé bildet man mit avoir oder être im Präsens + Partizip II. Die meisten Verben nehmen avoir: j’ai mangé. Bewegungs- und Zustandsverben nehmen être: je suis allé, elle est partie.',
      en: 'Form the passé composé with avoir or être in the present + past participle. Most verbs take avoir: j’ai mangé. Movement and change-of-state verbs take être: je suis allé, elle est partie.',
    },
    examples: [
      example('Hier, j’ai mangé une pomme.', 'Gestern habe ich einen Apfel gegessen.', 'Yesterday I ate an apple.'),
      example('Nous sommes allés au cinéma.', 'Wir sind ins Kino gegangen.', 'We went to the cinema.'),
      example('Elle est partie.', 'Sie ist gegangen.', 'She left.'),
    ],
    practice: [
      practice(
        'Hier, j’___ mangé une pomme.',
        ['ai', 'es', 'suis'],
        'ai',
        'manger nimmt avoir: j’ai mangé.',
        'manger takes avoir: j’ai mangé.',
      ),
      practice(
        'Nous ___ allés au cinéma.',
        ['sommes', 'avons', 'êtes'],
        'sommes',
        'aller nimmt être: nous sommes allés.',
        'aller takes être: nous sommes allés.',
      ),
      practice(
        'Ils ___ arrivés hier.',
        ['sont', 'ont', 'est'],
        'sont',
        'arriver nimmt être: ils sont arrivés.',
        'arriver takes être: ils sont arrivés.',
      ),
    ],
  },
  // Italian
  {
    id: 'it-present',
    lang: 'it',
    level: 'A1',
    title: { de: 'Präsens: essere, avere und -are-Verben', en: 'Present: essere, avere and -are verbs' },
    summary: {
      de: 'Die wichtigsten Verben im Präsens konjugieren.',
      en: 'Conjugate the most important verbs in the present tense.',
    },
    rule: {
      de: 'Im Präsens enden -are-Verben auf -o, -i, -a, -iamo, -ate, -ano: parlo, parli, parla, parliamo, parlate, parlano. essere und avere sind unregelmäßig: io sono, tu sei, lui è; ho, hai, ha, abbiamo, avete, hanno.',
      en: 'In the present, -are verbs end in -o, -i, -a, -iamo, -ate, -ano: parlo, parli, parla, parliamo, parlate, parlano. essere and avere are irregular: io sono, tu sei, lui è; ho, hai, ha, abbiamo, avete, hanno.',
    },
    examples: [
      example('Io sono studente.', 'Ich bin Student.', 'I am a student.', {
        de: 'essere: io sono',
        en: 'essere: io sono',
      }),
      example('Abbiamo due libri.', 'Wir haben zwei Bücher.', 'We have two books.', {
        de: 'avere: abbiamo',
        en: 'avere: abbiamo',
      }),
      example('Lui abita a Roma.', 'Er wohnt in Rom.', 'He lives in Rome.', {
        de: '-are-Verb: lui abita',
        en: '-are verb: lui abita',
      }),
    ],
    practice: [
      practice('Io ___ studente.', ['sono', 'sei', 'è'], 'sono', 'essere: io sono.', 'essere: io sono.'),
      practice(
        'Noi ___ due libri.',
        ['abbiamo', 'avete', 'hanno'],
        'abbiamo',
        'avere: noi abbiamo.',
        'avere: noi abbiamo.',
      ),
      practice(
        'Lui ___ a Roma.',
        ['abita', 'abiti', 'abitano'],
        'abita',
        'lui + -are-Verb endet auf -a: lui abita.',
        'lui + -are verb ends in -a: lui abita.',
      ),
      practice(
        'Loro ___ a scuola.',
        ['vanno', 'va', 'andate'],
        'vanno',
        'andare ist unregelmäßig: loro vanno.',
        'andare is irregular: loro vanno.',
      ),
    ],
  },
  {
    id: 'it-passato-prossimo',
    lang: 'it',
    level: 'A2',
    title: { de: 'Passato prossimo', en: 'Passato prossimo' },
    summary: {
      de: 'Über Vergangenes mit avere oder essere + Partizip sprechen.',
      en: 'Talk about the past with avere or essere + past participle.',
    },
    rule: {
      de: 'Das Passato prossimo bildet man mit avere oder essere im Präsens + Partizip. Die meisten Verben nehmen avere: ho mangiato. Bewegungs- und Zustandsverben nehmen essere: sono andato, lei è partita.',
      en: 'Form the passato prossimo with avere or essere in the present + past participle. Most verbs take avere: ho mangiato. Movement and change-of-state verbs take essere: sono andato, lei è partita.',
    },
    examples: [
      example('Ieri ho mangiato una pizza.', 'Gestern habe ich eine Pizza gegessen.', 'Yesterday I ate a pizza.'),
      example('Siamo andati al cinema.', 'Wir sind ins Kino gegangen.', 'We went to the cinema.'),
      example('Lei è partita.', 'Sie ist abgereist.', 'She left.'),
    ],
    practice: [
      practice(
        'Ieri ho ___ una pizza.',
        ['mangiato', 'mangiare', 'mangia'],
        'mangiato',
        'mangiare nimmt avere: ho mangiato.',
        'mangiare takes avere: ho mangiato.',
      ),
      practice(
        'Siamo ___ al cinema.',
        ['andati', 'andato', 'andare'],
        'andati',
        'andare nimmt essere: siamo andati.',
        'andare takes essere: siamo andati.',
      ),
      practice(
        'Loro ___ arrivati ieri.',
        ['sono', 'hanno', 'è'],
        'sono',
        'arrivare nimmt essere: sono arrivati.',
        'arrivare takes essere: sono arrivati.',
      ),
    ],
  },
  // Spanish
  {
    id: 'es-present',
    lang: 'es',
    level: 'A1',
    title: { de: 'Präsens: ser, estar und tener', en: 'Present: ser, estar and tener' },
    summary: {
      de: 'Sein, sich befinden und haben im Präsens.',
      en: 'To be, to be located and to have in the present.',
    },
    rule: {
      de: 'ser beschreibt Identität und Herkunft: soy estudiante. estar beschreibt Ort und Zustand: estoy en casa. tener heißt haben: tengo, tienes, tiene, tenemos, tenéis, tienen. -ir-Verben: vivo, vives, vive, vivimos, vivís, viven.',
      en: 'ser describes identity and origin: soy estudiante. estar describes place and state: estoy en casa. tener means to have: tengo, tienes, tiene, tenemos, tenéis, tienen. -ir verbs: vivo, vives, vive, vivimos, vivís, viven.',
    },
    examples: [
      example('Yo soy estudiante.', 'Ich bin Student.', 'I am a student.', { de: 'ser: yo soy', en: 'ser: yo soy' }),
      example('Estoy en casa.', 'Ich bin zu Hause.', 'I am at home.', { de: 'estar: estoy', en: 'estar: estoy' }),
      example('Tenemos dos libros.', 'Wir haben zwei Bücher.', 'We have two books.', {
        de: 'tener: tenemos',
        en: 'tener: tenemos',
      }),
    ],
    practice: [
      practice('Yo ___ estudiante.', ['soy', 'eres', 'es'], 'soy', 'ser: yo soy.', 'ser: yo soy.'),
      practice(
        'Nosotros ___ dos libros.',
        ['tenemos', 'tenéis', 'tienen'],
        'tenemos',
        'tener: nosotros tenemos.',
        'tener: nosotros tenemos.',
      ),
      practice('Él ___ en Madrid.', ['vive', 'vives', 'viven'], 'vive', 'vivir: él vive.', 'vivir: él vive.'),
      practice(
        'Estoy ___ casa.',
        ['en', 'a', 'de'],
        'en',
        'estar en casa: en für den Ort.',
        'estar en casa: en for location.',
      ),
    ],
  },
  {
    id: 'es-pasado',
    lang: 'es',
    level: 'A2',
    title: { de: 'Vergangenheit: Indefinido und Perfecto', en: 'Past: indefinido and perfecto' },
    summary: {
      de: 'Abgeschlossene Vergangenheit und Erfahrungen unterscheiden.',
      en: 'Distinguish completed past actions from experiences.',
    },
    rule: {
      de: 'Das Pretérito indefinido nennt eine abgeschlossene Handlung mit Zeitpunkt: ayer comí, fuimos al cine. Das Pretérito perfecto (he/has/ha + Partizip) beschreibt Erfahrungen oder Zeiträume bis jetzt: he vivido aquí diez años.',
      en: 'The pretérito indefinido names a completed action at a point in time: ayer comí, fuimos al cine. The pretérito perfecto (he/has/ha + past participle) describes experiences or time up to now: he vivido aquí diez años.',
    },
    examples: [
      example('Ayer comí una manzana.', 'Gestern aß ich einen Apfel.', 'Yesterday I ate an apple.'),
      example('He vivido aquí diez años.', 'Ich habe zehn Jahre hier gelebt.', 'I have lived here for ten years.'),
      example('Fuimos al cine.', 'Wir gingen ins Kino.', 'We went to the cinema.'),
    ],
    practice: [
      practice(
        'Ayer ___ una manzana.',
        ['comí', 'como', 'comer'],
        'comí',
        'ayer + Indefinido: comí.',
        'ayer + indefinido: comí.',
      ),
      practice(
        'Nosotros ___ ido al cine.',
        ['hemos', 'habemos', 'somos'],
        'hemos',
        'Perfecto: hemos + Partizip.',
        'Perfecto: hemos + participle.',
      ),
      practice(
        'Ayer ___ al cine.',
        ['fuimos', 'vamos', 'iremos'],
        'fuimos',
        'ayer + ir: fuimos.',
        'ayer + ir: fuimos.',
      ),
    ],
  },
  // Portuguese
  {
    id: 'pt-present',
    lang: 'pt',
    level: 'A1',
    title: { de: 'Präsens: ser, estar und ter', en: 'Present: ser, estar and ter' },
    summary: {
      de: 'Sein, sich befinden und haben im Präsens.',
      en: 'To be, to be located and to have in the present.',
    },
    rule: {
      de: 'ser beschreibt Identität: eu sou estudante. estar beschreibt Ort und Zustand: ele está em casa. ter heißt haben: tenho, tens, tem, temos, tendes, têm. -ar-Verben: moro, moras, mora, moramos, morais, moram.',
      en: 'ser describes identity: eu sou estudante. estar describes place and state: ele está em casa. ter means to have: tenho, tens, tem, temos, tendes, têm. -ar verbs: moro, moras, mora, moramos, morais, moram.',
    },
    examples: [
      example('Eu sou estudante.', 'Ich bin Student.', 'I am a student.', { de: 'ser: eu sou', en: 'ser: eu sou' }),
      example('Ele está em casa.', 'Er ist zu Hause.', 'He is at home.', {
        de: 'estar: ele está',
        en: 'estar: ele está',
      }),
      example('Temos dois livros.', 'Wir haben zwei Bücher.', 'We have two books.', {
        de: 'ter: temos',
        en: 'ter: temos',
      }),
    ],
    practice: [
      practice('Eu ___ estudante.', ['sou', 'és', 'é'], 'sou', 'ser: eu sou.', 'ser: eu sou.'),
      practice('Nós ___ dois livros.', ['temos', 'tendes', 'têm'], 'temos', 'ter: nós temos.', 'ter: nós temos.'),
      practice('Ele ___ em Lisboa.', ['mora', 'moras', 'moram'], 'mora', 'morar: ele mora.', 'morar: ele mora.'),
      practice('Ela ___ em casa.', ['está', 'estou', 'estão'], 'está', 'estar: ela está.', 'estar: ela está.'),
    ],
  },
  {
    id: 'pt-passado',
    lang: 'pt',
    level: 'A2',
    title: { de: 'Pretérito perfeito', en: 'Pretérito perfeito' },
    summary: { de: 'Abgeschlossene Handlungen in der Vergangenheit.', en: 'Completed actions in the past.' },
    rule: {
      de: 'Das Pretérito perfeito beschreibt abgeschlossene Handlungen: ontem comi, eles chegaram ontem. Regelmäßige -ar-Verben enden auf -ei, -aste, -ou, -ámos, -astes, -aram; -er/-ir auf -i, -este, -eu, -emos, -estes, -eram.',
      en: 'The pretérito perfeito describes completed actions: ontem comi, eles chegaram ontem. Regular -ar verbs end in -ei, -aste, -ou, -ámos, -astes, -aram; -er/-ir verbs in -i, -este, -eu, -emos, -estes, -eram.',
    },
    examples: [
      example('Ontem comi uma maçã.', 'Gestern aß ich einen Apfel.', 'Yesterday I ate an apple.'),
      example('Já visitámos o Porto.', 'Wir haben schon Porto besucht.', 'We have already visited Porto.'),
      example('Eles chegaram ontem.', 'Sie kamen gestern an.', 'They arrived yesterday.'),
    ],
    practice: [
      practice(
        'Ontem eu ___ uma maçã.',
        ['comi', 'como', 'comer'],
        'comi',
        'ontem + perfeito: comi.',
        'ontem + perfeito: comi.',
      ),
      practice(
        'Nós ___ ido ao cinema.',
        ['temos', 'hemos', 'somos'],
        'temos',
        'Perfeito compostos: temos ido.',
        'Compound perfect: temos ido.',
      ),
      practice(
        'Eles ___ ontem.',
        ['chegaram', 'chegam', 'chegarão'],
        'chegaram',
        'ontem + chegar: chegaram.',
        'ontem + chegar: chegaram.',
      ),
    ],
  },
  // Russian
  {
    id: 'ru-present',
    lang: 'ru',
    level: 'A1',
    title: { de: 'Präsens: Personalendungen', en: 'Present tense: personal endings' },
    summary: { de: 'Verben im Präsens nach Person und Zahl.', en: 'Present-tense verbs by person and number.' },
    rule: {
      de: 'Russische Verben ändern im Präsens Person und Zahl: я живу, ты живёшь, он живёт, мы живём, вы живёте, они живут. Die Endungen hängen von der Konjugationsklasse ab.',
      en: 'Russian verbs change person and number in the present: я живу, ты живёшь, он живёт, мы живём, вы живёте, они живут. The endings depend on the conjugation class.',
    },
    examples: [
      example('Я студент.', 'Ich bin Student.', 'I am a student.'),
      example('Он живёт в Москве.', 'Er wohnt in Moskau.', 'He lives in Moscow.', { de: 'он живёт', en: 'он живёт' }),
      example('Мы говорим по-русски.', 'Wir sprechen Russisch.', 'We speak Russian.', {
        de: 'мы говорим',
        en: 'мы говорим',
      }),
    ],
    practice: [
      practice(
        'Он ___ в Москве.',
        ['живёт', 'живу', 'живут'],
        'живёт',
        'он живёт: 3. Person Singular.',
        'он живёт: third person singular.',
      ),
      practice(
        'Мы ___ по-русски.',
        ['говорим', 'говоришь', 'говорят'],
        'говорим',
        'мы говорим: 1. Person Plural.',
        'мы говорим: first person plural.',
      ),
      practice(
        'Дети ___ в парке.',
        ['играют', 'играет', 'играю'],
        'играют',
        'дети + 3. Person Plural: играют.',
        'дети + third person plural: играют.',
      ),
      practice(
        'У нас ___ два билета.',
        ['есть', 'было', 'будут'],
        'есть',
        'у нас есть: es gibt / wir haben.',
        'у нас есть: we have.',
      ),
    ],
  },
  {
    id: 'ru-past',
    lang: 'ru',
    level: 'A2',
    title: { de: 'Präteritum: Genus und Zahl', en: 'Past tense: gender and number' },
    summary: {
      de: 'Das russische Präteritum richtet sich nach dem Subjekt.',
      en: 'The Russian past tense agrees with its subject.',
    },
    rule: {
      de: 'Das Präteritum endet im Maskulinum auf -л (он читал), im Femininum auf -ла (она читала), im Neutrum auf -ло (оно читало) und im Plural auf -ли (они читали).',
      en: 'The past tense ends in -л masculine (он читал), -ла feminine (она читала), -ло neuter (оно читало) and -ли plural (они читали).',
    },
    examples: [
      example('Вчера он читал книгу.', 'Gestern las er ein Buch.', 'Yesterday he read a book.'),
      example('Вчера она читала книгу.', 'Gestern las sie ein Buch.', 'Yesterday she read a book.'),
      example('Мы ходили в кино.', 'Wir gingen ins Kino.', 'We went to the cinema.'),
    ],
    practice: [
      practice(
        'Вчера она ___ книгу.',
        ['читала', 'читал', 'читали'],
        'читала',
        'она + Femininum: читала.',
        'она + feminine: читала.',
      ),
      practice(
        'Мы вчера ___ в кино.',
        ['ходили', 'ходил', 'ходила'],
        'ходили',
        'мы + Plural: ходили.',
        'мы + plural: ходили.',
      ),
      practice('Он ___ в Москве.', ['жил', 'жила', 'жили'], 'жил', 'он + Maskulinum: жил.', 'он + masculine: жил.'),
    ],
  },
  // Ukrainian
  {
    id: 'uk-present',
    lang: 'uk',
    level: 'A1',
    title: { de: 'Präsens: Personalendungen', en: 'Present tense: personal endings' },
    summary: { de: 'Verben im Präsens nach Person und Zahl.', en: 'Present-tense verbs by person and number.' },
    rule: {
      de: 'Ukrainische Verben ändern im Präsens Person und Zahl: я живу, ти живеш, він живе, ми живемо, ви живете, вони живуть. Die Endungen hängen von der Konjugationsklasse ab.',
      en: 'Ukrainian verbs change person and number in the present: я живу, ти живеш, він живе, ми живемо, ви живете, вони живуть. The endings depend on the conjugation class.',
    },
    examples: [
      example('Я студент.', 'Ich bin Student.', 'I am a student.'),
      example('Він живе в Києві.', 'Er wohnt in Kyjiw.', 'He lives in Kyiv.'),
      example('Ми говоримо українською.', 'Wir sprechen Ukrainisch.', 'We speak Ukrainian.'),
    ],
    practice: [
      practice(
        'Він ___ у Києві.',
        ['живе', 'живу', 'живуть'],
        'живе',
        'він живе: 3. Person Singular.',
        'він живе: third person singular.',
      ),
      practice(
        'Ми ___ українською.',
        ['говоримо', 'говориш', 'говорять'],
        'говоримо',
        'ми говоримо: 1. Person Plural.',
        'ми говоримо: first person plural.',
      ),
      practice(
        'Діти ___ у парку.',
        ['граються', 'грається', 'граюся'],
        'граються',
        'діти + 3. Person Plural: граються.',
        'діти + third person plural: граються.',
      ),
      practice('У нас ___ два квитки.', ['є', 'було', 'будуть'], 'є', 'у нас є: wir haben.', 'у нас є: we have.'),
    ],
  },
  {
    id: 'uk-past',
    lang: 'uk',
    level: 'A2',
    title: { de: 'Präteritum: Genus und Zahl', en: 'Past tense: gender and number' },
    summary: {
      de: 'Das ukrainische Präteritum richtet sich nach dem Subjekt.',
      en: 'The Ukrainian past tense agrees with its subject.',
    },
    rule: {
      de: 'Das Präteritum endet im Maskulinum auf -в (він читав), im Femininum auf -ла (вона читала), im Neutrum auf -ло (воно читало) und im Plural auf -ли (вони читали).',
      en: 'The past tense ends in -в masculine (він читав), -ла feminine (вона читала), -ло neuter (воно читало) and -ли plural (вони читали).',
    },
    examples: [
      example('Учора він читав книгу.', 'Gestern las er ein Buch.', 'Yesterday he read a book.'),
      example('Учора вона читала книгу.', 'Gestern las sie ein Buch.', 'Yesterday she read a book.'),
      example('Ми ходили в кіно.', 'Wir gingen ins Kino.', 'We went to the cinema.'),
    ],
    practice: [
      practice(
        'Учора вона ___ книгу.',
        ['читала', 'читав', 'читали'],
        'читала',
        'вона + Femininum: читала.',
        'вона + feminine: читала.',
      ),
      practice(
        'Ми вчора ___ в кіно.',
        ['ходили', 'ходив', 'ходила'],
        'ходили',
        'ми + Plural: ходили.',
        'ми + plural: ходили.',
      ),
      practice('Він ___ у Києві.', ['жив', 'жила', 'жили'], 'жив', 'він + Maskulinum: жив.', 'він + masculine: жив.'),
    ],
  },
  // Greek
  {
    id: 'el-present',
    lang: 'el',
    level: 'A1',
    title: { de: 'Präsens: είμαι, έχω und regelmäßige Verben', en: 'Present: είμαι, έχω and regular verbs' },
    summary: {
      de: 'Die wichtigsten Verben im Präsens konjugieren.',
      en: 'Conjugate the most important verbs in the present.',
    },
    rule: {
      de: 'είμαι (sein) und έχω (haben) sind unregelmäßig: είμαι, είσαι, είναι, είμαστε, είστε, είναι; έχω, έχεις, έχει, έχουμε, έχετε, έχουν. Regelmäßige Verben enden im Präsens auf -ω, -εις, -ει, -ουμε, -ετε, -ουν.',
      en: 'είμαι (to be) and έχω (to have) are irregular: είμαι, είσαι, είναι, είμαστε, είστε, είναι; έχω, έχεις, έχει, έχουμε, έχετε, έχουν. Regular verbs end in -ω, -εις, -ει, -ουμε, -ετε, -ουν.',
    },
    examples: [
      example('Εγώ είμαι φοιτητής.', 'Ich bin Student.', 'I am a student.'),
      example('Αυτός μένει στην Αθήνα.', 'Er wohnt in Athen.', 'He lives in Athens.'),
      example('Έχουμε δύο εισιτήρια.', 'Wir haben zwei Tickets.', 'We have two tickets.'),
    ],
    practice: [
      practice(
        'Εγώ ___ φοιτητής.',
        ['είμαι', 'είσαι', 'είναι'],
        'είμαι',
        'είμαι: 1. Person Singular.',
        'είμαι: first person singular.',
      ),
      practice(
        'Εμείς ___ δύο εισιτήρια.',
        ['έχουμε', 'έχετε', 'έχουν'],
        'έχουμε',
        'έχω: εμείς έχουμε.',
        'έχω: εμείς έχουμε.',
      ),
      practice(
        'Τα παιδιά ___ στο πάρκο.',
        ['παίζουν', 'παίζει', 'παίζω'],
        'παίζουν',
        'τα παιδιά + 3. Person Plural: παίζουν.',
        'τα παιδιά + third person plural: παίζουν.',
      ),
      practice(
        'Το σπίτι ___ μεγάλο.',
        ['είναι', 'είσαι', 'είμαι'],
        'είναι',
        'το σπίτι είναι: 3. Person Singular.',
        'το σπίτι είναι: third person singular.',
      ),
    ],
  },
  {
    id: 'el-aorist',
    lang: 'el',
    level: 'A2',
    title: { de: 'Aorist: Vergangenheit', en: 'Aorist: past tense' },
    summary: { de: 'Abgeschlossene Handlungen in der Vergangenheit.', en: 'Completed actions in the past.' },
    rule: {
      de: 'Der Aorist beschreibt eine abgeschlossene Handlung: χθες διάβασα, πήγαμε, έφαγα. Viele Verben ändern den Stamm und nehmen eine Vergangenheitsendung; die Endungen lauten -α, -ες, -ε, -αμε, -ατε, -αν.',
      en: 'The aorist describes a completed action: χθες διάβασα, πήγαμε, έφαγα. Many verbs change their stem and take past endings: -α, -ες, -ε, -αμε, -ατε, -αν.',
    },
    examples: [
      example('Χθες διάβασα ένα βιβλίο.', 'Gestern las ich ein Buch.', 'Yesterday I read a book.'),
      example('Πήγαμε στον κινηματογράφο.', 'Wir gingen ins Kino.', 'We went to the cinema.'),
      example('Έφαγα μια πίτσα.', 'Ich aß eine Pizza.', 'I ate a pizza.'),
    ],
    practice: [
      practice(
        'Χθες ___ ένα βιβλίο.',
        ['διάβασα', 'διαβάζω', 'διαβάσω'],
        'διάβασα',
        'χθες + Aorist: διάβασα.',
        'χθες + aorist: διάβασα.',
      ),
      practice(
        'Πήγαμε ___ κινηματογράφο.',
        ['στον', 'στην', 'στη'],
        'στον',
        'κινηματογράφος ist maskulin: στον κινηματογράφο.',
        'κινηματογράφος is masculine: στον κινηματογράφο.',
      ),
      practice(
        'Το βιβλίο ___ το 2020.',
        ['δημοσιεύτηκε', 'δημοσιεύει', 'δημοσίευσε'],
        'δημοσιεύτηκε',
        'Passiv im Aorist: δημοσιεύτηκε.',
        'Aorist passive: δημοσιεύτηκε.',
      ),
    ],
  },
  // Arabic
  {
    id: 'ar-present',
    lang: 'ar',
    level: 'A1',
    title: { de: 'Präsens: Verbformen', en: 'Present tense: verb forms' },
    summary: { de: 'Präsensverben mit den passenden Vorsilben.', en: 'Present-tense verbs with the right prefixes.' },
    rule: {
      de: 'Das arabische Präsens bildet seine Form mit Vorsilben: أنا أشرب، هو يشرب، هي تشرب، نحن نشرب. Das Verb richtet sich nach Person und Genus.',
      en: 'Arabic present-tense verbs take person prefixes: أنا أشرب, هو يشرب, هي تشرب, نحن نشرب. The verb agrees with person and gender.',
    },
    examples: [
      example('أنا أشرب القهوة.', 'Ich trinke Kaffee.', 'I drink coffee.'),
      example('هي تجلس في البيت.', 'Sie sitzt zu Hause.', 'She sits at home.'),
      example('نحن نتعلم العربية.', 'Wir lernen Arabisch.', 'We learn Arabic.'),
    ],
    practice: [
      practice('أنا ___ القهوة.', ['أشرب', 'يشرب', 'تشرب'], 'أشرب', 'أنا + Präsens: أشرب.', 'أنا + present: أشرب.'),
      practice('هي ___ في البيت.', ['تجلس', 'يجلس', 'أجلس'], 'تجلس', 'هي + Präsens: تجلس.', 'هي + present: تجلس.'),
      practice(
        'نحن ___ العربية.',
        ['نتعلم', 'يتعلم', 'تتعلم'],
        'نتعلم',
        'نحن + Präsens: نتعلم.',
        'نحن + present: نتعلم.',
      ),
      practice(
        'هذا ___ جديد.',
        ['كتاب', 'كتابًا', 'كتب'],
        'كتاب',
        'Nominativ nach هذا: كتاب.',
        'Nominative after هذا: كتاب.',
      ),
    ],
  },
  {
    id: 'ar-past',
    lang: 'ar',
    level: 'A2',
    title: { de: 'Vergangenheit und Bedingungssätze', en: 'Past tense and conditionals' },
    summary: {
      de: 'Vergangene Handlungen und irreale Bedingungen ausdrücken.',
      en: 'Express past actions and unreal conditions.',
    },
    rule: {
      de: 'Die Vergangenheit steht ohne Vorsilben und ändert sich nach Person und Genus: كتب، كتبت، كتبنا، قرأنا. Irreale Bedingungen bildet man mit لو + Vergangenheit + لـ + Vergangenheit: لو كان لدي وقت لسافرت.',
      en: 'The past tense has no prefixes and changes by person and gender: كتب, كتبت, كتبنا, قرأنا. Unreal conditions use لو + past + لـ + past: لو كان لدي وقت لسافرت.',
    },
    examples: [
      example('أمس نحن قرأنا كتابًا.', 'Gestern lasen wir ein Buch.', 'Yesterday we read a book.'),
      example('ذهبت إلى المدرسة.', 'Ich ging zur Schule.', 'I went to school.'),
      example(
        'لو كان لدي وقت، لسافرت أكثر.',
        'Wenn ich Zeit hätte, würde ich mehr reisen.',
        'If I had time, I would travel more.',
      ),
    ],
    practice: [
      practice(
        'أمس نحن ___ كتابًا.',
        ['قرأنا', 'نقرأ', 'سنقرأ'],
        'قرأنا',
        'أمس + Vergangenheit: قرأنا.',
        'أمس + past: قرأنا.',
      ),
      practice(
        'لو كان لدي وقت، ___ أكثر.',
        ['لسافرت', 'أسافر', 'سأسافر'],
        'لسافرت',
        'Irrealer Konditional mit لـ: لسافرت.',
        'Unreal conditional with لـ: لسافرت.',
      ),
      practice(
        'أمس نحن ___ في الفندق.',
        ['بقينا', 'نبقى', 'سنبقى'],
        'بقينا',
        'أمس + Vergangenheit: بقينا.',
        'أمس + past: بقينا.',
      ),
    ],
  },
  // Persian
  {
    id: 'fa-present',
    lang: 'fa',
    level: 'A1',
    title: { de: 'Präsens: Verbformen und einfache Sätze', en: 'Present: verb forms and simple sentences' },
    summary: {
      de: 'Präsensverben und die Wortstellung im einfachen Satz.',
      en: 'Present verbs and word order in simple sentences.',
    },
    rule: {
      de: 'Im Präsens trägt das Verb die Vorsilbe می und die Personalendung: می‌روم، می‌روی، می‌رود، می‌رویم. Die Grundwortstellung ist Subjekt + Ergänzung + Verb; هستم/هستی/هستیم heißt sein.',
      en: 'Present verbs carry the prefix می and a personal ending: می‌روم, می‌روی, می‌رود, می‌رویم. Basic word order is subject + complement + verb; هستم/هستی/هستیم means to be.',
    },
    examples: [
      example('من به مدرسه می‌روم.', 'Ich gehe zur Schule.', 'I go to school.'),
      example('او هر روز به مدرسه می‌رود.', 'Er geht jeden Tag zur Schule.', 'He goes to school every day.'),
      example('ما آب می‌نوشیم.', 'Wir trinken Wasser.', 'We drink water.'),
    ],
    practice: [
      practice(
        'او هر روز به مدرسه ___.',
        ['می‌رود', 'می‌روم', 'می‌روی'],
        'می‌رود',
        'او + Präsens: می‌رود.',
        'او + present: می‌رود.',
      ),
      practice('ما در کلاس ___.', ['هستیم', 'هستم', 'هستید'], 'هستیم', 'ما + هستیم.', 'ما + هستیم.'),
      practice('کتاب ___ میز است.', ['روی', 'از', 'به'], 'روی', 'روی میز: auf dem Tisch.', 'روی میز: on the table.'),
      practice(
        'من آب ___.',
        ['می‌نوشم', 'می‌نوشد', 'می‌نوشی'],
        'می‌نوشم',
        'من + Präsens: می‌نوشم.',
        'من + present: می‌نوشم.',
      ),
    ],
  },
  {
    id: 'fa-past',
    lang: 'fa',
    level: 'A2',
    title: { de: 'Vergangenheit und Passiv', en: 'Past and passive' },
    summary: {
      de: 'Über Vergangenes berichten und Handlungen passiv ausdrücken.',
      en: 'Report past events and express actions passively.',
    },
    rule: {
      de: 'Die Vergangenheit endet auf -م، -ی، -یم، -ید، -ند: رفتیم، خواند، نوشته شد. Das Passiv besteht aus dem Partizip Perfekt + شدن: نوشته شد heißt „wurde geschrieben“.',
      en: 'The past ends in -م, -ی, -یم, -ید, -ند: رفتیم, خواند, نوشته شد. The passive is the past participle + شدن: نوشته شد means "was written".',
    },
    examples: [
      example('ما دیروز به بازار رفتیم.', 'Wir gingen gestern zum Markt.', 'We went to the market yesterday.'),
      example('دیروز او یک کتاب خواند.', 'Gestern las er ein Buch.', 'Yesterday he read a book.'),
      example('نامه دیروز نوشته شد.', 'Der Brief wurde gestern geschrieben.', 'The letter was written yesterday.'),
    ],
    practice: [
      practice(
        'ما دیروز به بازار ___.',
        ['رفتیم', 'می‌رویم', 'خواهیم رفت'],
        'رفتیم',
        'دیروز + Vergangenheit: رفتیم.',
        'دیروز + past: رفتیم.',
      ),
      practice(
        'دیروز او یک کتاب ___.',
        ['خواند', 'خواندن', 'بخواند'],
        'خواند',
        'دیروز + Vergangenheit: خواند.',
        'دیروز + past: خواند.',
      ),
      practice('نامه دیروز ___ شد.', ['نوشته', 'نوشتن', 'بنویسد'], 'نوشته', 'Passiv: نوشته شد.', 'Passive: نوشته شد.'),
    ],
  },
  // Japanese
  {
    id: 'ja-particles',
    lang: 'ja',
    level: 'A1',
    title: { de: 'Partikeln: は, が, を, に', en: 'Particles: は, が, を, に' },
    summary: {
      de: 'Die wichtigsten Satzpartikeln im Japanischen.',
      en: 'The most important sentence particles in Japanese.',
    },
    rule: {
      de: 'は markiert das Thema, を das direkte Objekt, に Ziel oder Ort und の Besitz: 私は本を読みます, これは私の本です. Das Prädikat steht am Satzende; です macht den Satz höflich.',
      en: 'は marks the topic, を the direct object, に a destination or place, and の possession: 私は本を読みます, これは私の本です. The predicate comes at the end; です makes the sentence polite.',
    },
    examples: [
      example('私は学生です。', 'Ich bin Student.', 'I am a student.'),
      example('これは本です。', 'Das ist ein Buch.', 'This is a book.'),
      example('私はコーヒーを飲みます。', 'Ich trinke Kaffee.', 'I drink coffee.'),
    ],
    practice: [
      practice('私は学生___。', ['です', 'を', 'に'], 'です', 'Höfliche Kopula: です.', 'Polite copula: です.'),
      practice('これ ___ 本です。', ['は', 'を', 'に'], 'は', 'Thema-Partikel は.', 'Topic particle は.'),
      practice('私は本___読みます。', ['を', 'が', 'に'], 'を', 'Direktes Objekt mit を.', 'Direct object with を.'),
      practice('これは私___本です。', ['の', 'を', 'に'], 'の', 'Besitz mit の.', 'Possession with の.'),
    ],
  },
  {
    id: 'ja-past',
    lang: 'ja',
    level: 'A2',
    title: { de: 'Vergangenheit: ました / ませんでした', en: 'Past tense: ました / ませんでした' },
    summary: { de: 'Höfliche Vergangenheit und Verneinung.', en: 'Polite past tense and negation.' },
    rule: {
      de: 'Die höfliche Vergangenheit endet auf ました: 見ました. Die höfliche Verneinung der Vergangenheit ist ませんでした: 見ませんでした. Nicht-Vergangenheit: 見ます; Verneinung: 見ません.',
      en: 'The polite past ends in ました: 見ました. The polite past negative is ませんでした: 見ませんでした. Non-past: 見ます; negative: 見ません.',
    },
    examples: [
      example('昨日、映画を見ました。', 'Gestern sah ich einen Film.', 'Yesterday I watched a movie.'),
      example('昨日、映画を見ませんでした。', 'Gestern sah ich keinen Film.', 'Yesterday I did not watch a movie.'),
      example('明日、映画を見ます。', 'Morgen sehe ich einen Film.', 'Tomorrow I will watch a movie.'),
    ],
    practice: [
      practice(
        '昨日、映画を___。',
        ['見ました', '見ます', '見ませんでした'],
        '見ました',
        'Gestern + Vergangenheit: 見ました.',
        'Yesterday + past: 見ました.',
      ),
      practice(
        '毎日、日本語を___。',
        ['勉強します', '勉強しました', '勉強する'],
        '勉強します',
        '毎日 + Nicht-Vergangenheit: 勉強します.',
        '毎日 + non-past: 勉強します.',
      ),
      practice(
        '明日、映画を___。',
        ['見ます', '見ました', '見ませんでした'],
        '見ます',
        '明日 + Nicht-Vergangenheit: 見ます.',
        'Tomorrow + non-past: 見ます.',
      ),
    ],
  },
  // Chinese
  {
    id: 'zh-basic',
    lang: 'zh',
    level: 'A1',
    title: { de: '是, 在 und die Satzstellung', en: '是, 在 and sentence order' },
    summary: { de: 'Wer oder was jemand ist und wo etwas ist.', en: 'Who or what someone is, and where something is.' },
    rule: {
      de: '是 verbindet Subjekt und Prädikat: 我是学生. 在 bedeutet „sein/sein bei“ für Orte: 他在学校, 猫在桌子上. Die Wortstellung ist Subjekt + Ort + Prädikat.',
      en: '是 links subject and predicate: 我是学生. 在 means "to be at" for places: 他在学校, 猫在桌子上. Word order is subject + place + predicate.',
    },
    examples: [
      example('我是学生。', 'Ich bin Student.', 'I am a student.'),
      example('他在学校。', 'Er ist in der Schule.', 'He is at school.'),
      example('猫在桌子上。', 'Die Katze ist auf dem Tisch.', 'The cat is on the table.'),
    ],
    practice: [
      practice('我 ___ 学生。', ['是', '有', '在'], '是', 'Identität mit 是.', 'Identity with 是.'),
      practice('他 ___ 学校。', ['在学校', '是学校', '有学校'], '在学校', 'Ort mit 在.', 'Place with 在.'),
      practice('猫 ___ 桌子上。', ['在', '是', '有'], '在', 'Ort mit 在.', 'Place with 在.'),
      practice('我们 ___ 中国人。', ['是', '有', '在'], '是', 'Identität mit 是.', 'Identity with 是.'),
    ],
  },
  {
    id: 'zh-past',
    lang: 'zh',
    level: 'A2',
    title: { de: '了, 比 und 被', en: '了, 比 and 被' },
    summary: {
      de: 'Vergangenheit, Vergleich und Passiv im Chinesischen.',
      en: 'Past, comparison and passive in Chinese.',
    },
    rule: {
      de: '了 nach dem Verb markiert eine abgeschlossene Handlung: 昨天我看了一部电影. 比 vergleicht: 他比我高. 被 bildet das Passiv: 这本书被很多人喜欢.',
      en: '了 after the verb marks a completed action: 昨天我看了一部电影. 比 compares: 他比我高. 被 forms the passive: 这本书被很多人喜欢.',
    },
    examples: [
      example('昨天我看了一部电影。', 'Gestern sah ich einen Film.', 'Yesterday I watched a movie.'),
      example('他比我高。', 'Er ist größer als ich.', 'He is taller than me.'),
      example(
        '这本书被很多人喜欢。',
        'Dieses Buch wird von vielen Menschen gemocht.',
        'This book is liked by many people.',
      ),
    ],
    practice: [
      practice(
        '昨天我 ___ 了一部电影。',
        ['看', '听', '读'],
        '看',
        'Filme schaut man mit 看.',
        'Movies are watched with 看.',
      ),
      practice('他 ___ 我高。', ['比', '从', '跟'], '比', 'Vergleich mit 比.', 'Comparison with 比.'),
      practice('这本书 ___ 很多人喜欢。', ['被', '把', '给'], '被', 'Passiv mit 被.', 'Passive with 被.'),
    ],
  },
];
