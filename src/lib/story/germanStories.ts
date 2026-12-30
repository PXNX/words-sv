import { playableLanguages } from '#lib/data/vocabulary.js';
import type { Detail, Story, Text } from './stories';

/*
 * Stories written for German learners only (see `languages` on Story): everyday errands, a day at the
 * farm and the zoo, an engineering office, the beach at sunset and a noisy airport; Lilith's birthday,
 * Christmas, New Year's resolutions, fitness goals and saying goodbye to Opa. From B1 on, characters
 * also discuss and argue (beer, pets, music, food, wine, the Ausländerbehörde, social media, project
 * management, a court hearing, a language app), with deeper reasons and more statistics the higher
 * the level. The animals speak in sounds ("Muh!", "Törööö!"), which play in place of the word when
 * the story is read aloud.
 */

/*
 * German-only characters, drawn and voiced:
 * - Ali runs the döner shop on the corner. Warm, quick-witted and always busy; knows everyone in the
 *   street, calls regulars "Chef" or "mein Freund" and never forgets how they take their sauce.
 * - Robert is a handyman (Handwerker). Gruff, practical, few words; pencil behind his ear, a folding
 *   rule in his overalls. Fixes anything, sighs at how it was installed and always needs one more part.
 * - Bauer Fritz is a big, round farmer with a straw hat and a checked shirt. Slow, jovial and deeply
 *   rooted; loves a hearty meal, talks to his animals (Berta, Blitz) like to old friends, and knows
 *   the weather better than any app.
 * - Tobias is a lifeguard at the lake and the beach and a hardcore gym bro: huge shoulders, protein
 *   shakes, counts reps and calories and turns everything into a workout. Loud but kind-hearted and
 *   the first one in the water when someone needs help.
 * - Selma is a nurse. Calm, caring and unflappable after years of night shifts; explains things
 *   patiently, takes no nonsense about medicine and always has a plaster and good advice.
 * - Kumar from India is Mia and Tom's new flatmate. Cheerful, chaotic and messy: dishes pile up,
 *   socks turn up everywhere and his curry smells through the whole flat. Learning German with lots
 *   of enthusiasm and the occasional mix-up; Lilith adores him because he drops food.
 * - Simon is an engineer from Hamburg. Precise, a little nerdy, pens in his shirt pocket; plans everything,
 *   explains how things work in far too much detail and gets excited about well-built machines and bridges.
 *   A true northerner: says Moin at any time of day, nö for nein, schnacken for reden, Schietwetter for
 *   bad weather, and slips in the odd dat, wat, büschen and kiek mal.
 * - König Ludwig is a guide at Neuschwanstein who gives his tours in costume as Ludwig II, the Fairy-Tale
 *   King: crown, dark coat and moustache, grand gestures, a dry sense of humour and a melancholy streak.
 */

// The same text in every language slot, for stories limited to German learners.
export function german(text: string): Text {
  return Object.fromEntries(playableLanguages.map(({ code }) => [code, text])) as Text;
}

// One choice of a detail that varies between playthroughs (see Detail), in German.
function choice(words: Record<string, string>, ball?: string): Detail[number] {
  return { words: Object.fromEntries(Object.entries(words).map(([key, text]) => [key, german(text)])), ball };
}

export const germanStories: Story[] = [
  {
    id: 'a1-farm',
    level: 'a1',
    scene: 'farm',
    cast: ['mia', 'cow', 'horse', 'bird'],
    languages: ['de'],
    weathers: ['sunny', 'cloudy'],
    title: german('Auf dem Bauernhof'),
    beats: [
      { kind: 'narration', text: german('Mia ist auf dem Bauernhof von ihrer Tante. Es ist sechs Uhr morgens.') },
      {
        kind: 'narration',
        text: german('Die Kuh Berta ist schwarz und weiß. Sie steht auf der Wiese und frisst Gras.'),
      },
      { kind: 'line', speaker: 'cow', mood: 'happy', text: german('Muh!') },
      { kind: 'line', speaker: 'mia', text: german('Guten Morgen, Berta! Du gibst uns jeden Tag Milch. Danke!') },
      {
        kind: 'narration',
        enters: ['horse'],
        text: german('Neben dem Stall wartet das Pferd Blitz. Es ist braun und sehr schnell.'),
      },
      { kind: 'line', speaker: 'horse', mood: 'happy', text: german('Wieher!') },
      { kind: 'line', speaker: 'mia', text: german('Hallo {name}! Möchtest du Blitz eine Karotte geben?') },
      {
        kind: 'reply',
        to: 'mia',
        options: [german('Ja, gern!'), german('Ich bin eine Karotte.'), german('Gute Nacht, Blitz!')],
      },
      {
        kind: 'narration',
        enters: ['bird'],
        text: german('Auf dem Dach sitzt ein kleiner gelber Vogel. Er heißt Pieps.'),
      },
      { kind: 'line', speaker: 'bird', mood: 'happy', text: german('Piep, piep!') },
      { kind: 'line', speaker: 'mia', mood: 'happy', text: german('Pieps singt jeden Morgen. Er ist unser Wecker!') },
      {
        kind: 'question',
        prompt: german('Was gibt die Kuh Berta?'),
        options: [german('Milch'), german('Eier'), german('Wasser')],
      },
      {
        kind: 'question',
        prompt: german('Was frisst die Kuh?'),
        options: [german('Gras'), german('Fisch'), german('Kuchen')],
      },
      {
        kind: 'question',
        prompt: german('Welche Farbe hat das Pferd?'),
        options: [german('Braun'), german('Weiß'), german('Schwarz')],
      },
      {
        kind: 'question',
        prompt: german('Wo sitzt der Vogel?'),
        options: [german('Auf dem Dach'), german('Im Stall'), german('Auf der Kuh')],
      },
      {
        kind: 'question',
        prompt: german('Was macht Pieps jeden Morgen?'),
        options: [german('Er singt.'), german('Er schläft.'), german('Er frisst Gras.')],
      },
      {
        kind: 'question',
        prompt: german('Wie spät ist es, als Mia auf dem Bauernhof ist?'),
        options: [german('Sechs Uhr morgens'), german('Zwölf Uhr mittags'), german('Neun Uhr abends')],
      },
      {
        kind: 'question',
        prompt: german('Welche Farbe hat die Kuh?'),
        options: [german('Schwarz und weiß'), german('Braun'), german('Gelb')],
      },
      {
        kind: 'question',
        prompt: german('Welche Farbe hat der Vogel?'),
        options: [german('Gelb'), german('Rot'), german('Schwarz')],
      },
    ],
  },
  {
    id: 'a1-bakery',
    level: 'a1',
    scene: 'bakery',
    cast: ['tom', 'mia'],
    languages: ['de'],
    title: german('In der Bäckerei'),
    beats: [
      {
        kind: 'narration',
        text: german('Es ist sieben Uhr morgens. Tom arbeitet in einer Bäckerei. Es riecht nach frischem Brot.'),
      },
      { kind: 'line', speaker: 'mia', text: german('Guten Morgen! Ich hätte gern vier Brötchen, bitte.') },
      { kind: 'line', speaker: 'tom', text: german('Gern. Möchtest du auch eine Brezel? Sie ist noch warm.') },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'happy',
        text: german('Ja, eine Brezel, bitte. Und ein Stück Apfelkuchen für meine Oma.'),
      },
      { kind: 'line', speaker: 'tom', text: german('Hallo {name}! Und was möchtest du?') },
      {
        kind: 'reply',
        to: 'tom',
        options: [
          german('Ein Vollkornbrot, bitte.'),
          german('Ein Kilo Schrauben, bitte.'),
          german('Ich möchte schwimmen.'),
        ],
      },
      { kind: 'line', speaker: 'tom', text: german('Das macht zusammen zehn Euro fünfzig.') },
      { kind: 'line', speaker: 'mia', mood: 'happy', text: german('Hier, bitte. Einen schönen Tag noch!') },
      {
        kind: 'question',
        prompt: german('Wo arbeitet Tom?'),
        options: [german('In einer Bäckerei'), german('Im Zoo'), german('Am Flughafen')],
      },
      {
        kind: 'question',
        prompt: german('Wie viele Brötchen kauft Mia?'),
        options: [german('Vier'), german('Zwei'), german('Zehn')],
      },
      {
        kind: 'question',
        prompt: german('Wie ist die Brezel?'),
        options: [german('Noch warm'), german('Sehr alt'), german('Kalt')],
      },
      {
        kind: 'question',
        prompt: german('Für wen ist der Apfelkuchen?'),
        options: [german('Für Mias Oma'), german('Für Tom'), german('Für Lilith')],
      },
      {
        kind: 'question',
        prompt: german('Wie viel kostet alles zusammen?'),
        options: [german('Zehn Euro fünfzig'), german('Fünf Euro'), german('Zwanzig Euro')],
      },
    ],
  },
  {
    id: 'a2-zoo',
    level: 'a2',
    scene: 'zoo',
    cast: ['leo', 'giraffe', 'elephant', 'snake'],
    languages: ['de'],
    weathers: ['sunny', 'cloudy'],
    title: german('Im Zoo'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Am Samstag um zehn Uhr besucht Leo mit dir den Zoo. Der Eintritt kostet zwölf Euro. Zuerst geht ihr zu den Giraffen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        mood: 'happy',
        text: german('Schau mal, {name}! Das ist Gisela. Sie ist über fünf Meter groß und hat braune Flecken.'),
      },
      { kind: 'line', speaker: 'giraffe', mood: 'curious', text: german('Brummm …') },
      {
        kind: 'line',
        speaker: 'leo',
        text: german('Giraffen sind meistens still. Aber nachts summen sie ganz leise.'),
      },
      {
        kind: 'narration',
        enters: ['elephant'],
        text: german(
          'Neben dem Giraffengehege steht der Elefant Benno. Er ist grau, wiegt fast sechs Tonnen und spritzt mit seinem Rüssel Wasser in die Luft.',
        ),
      },
      { kind: 'line', speaker: 'elephant', mood: 'happy', text: german('Törööö!') },
      {
        kind: 'line',
        speaker: 'leo',
        mood: 'curious',
        text: german('Vorsicht, {name}, sonst wirst du nass! Hast du schon einmal einen Elefanten gesehen?'),
      },
      {
        kind: 'reply',
        to: 'leo',
        options: [
          german('Ja, im Fernsehen, aber noch nie in echt.'),
          german('Ja, er wohnt in meinem Kühlschrank.'),
          german('Nein, ich bin ein Elefant.'),
        ],
      },
      {
        kind: 'narration',
        enters: ['snake'],
        exits: ['giraffe', 'elephant'],
        text: german(
          'Zum Schluss geht ihr ins Reptilienhaus. Hinter dem Glas liegt eine grüne Schlange. Sie ist drei Meter lang.',
        ),
      },
      { kind: 'line', speaker: 'snake', text: german('Ssssss!') },
      {
        kind: 'line',
        speaker: 'leo',
        text: german(
          'Keine Angst. Zischi ist harmlos – sie zischt nur, wenn sie Hunger hat. Ihr Futter bekommt sie erst um drei Uhr.',
        ),
      },
      {
        kind: 'question',
        prompt: german('Wie groß ist die Giraffe?'),
        options: [german('Über fünf Meter'), german('Zwei Meter'), german('Zehn Zentimeter')],
      },
      {
        kind: 'question',
        prompt: german('Wann summen Giraffen?'),
        options: [german('Nachts'), german('Mittags'), german('Nur im Winter')],
      },
      {
        kind: 'question',
        prompt: german('Was macht der Elefant mit seinem Rüssel?'),
        options: [german('Er spritzt Wasser in die Luft.'), german('Er isst ein Eis.'), german('Er spielt Klavier.')],
      },
      {
        kind: 'question',
        prompt: german('Wo liegt die Schlange?'),
        options: [
          german('Im Reptilienhaus hinter dem Glas'),
          german('Im Giraffengehege'),
          german('Im Wasser beim Elefanten'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wann zischt Zischi?'),
        options: [german('Wenn sie Hunger hat'), german('Wenn es regnet'), german('Wenn Leo singt')],
      },
      {
        kind: 'question',
        prompt: german('Wie viel kostet der Eintritt?'),
        options: [german('Zwölf Euro'), german('Zwei Euro'), german('Zwanzig Euro')],
      },
      {
        kind: 'question',
        prompt: german('Welche Farbe hat der Elefant?'),
        options: [german('Grau'), german('Braun'), german('Grün')],
      },
      {
        kind: 'question',
        prompt: german('Wie lang ist die Schlange?'),
        options: [german('Drei Meter'), german('Dreißig Zentimeter'), german('Zehn Meter')],
      },
      {
        kind: 'question',
        prompt: german('Um wie viel Uhr bekommt Zischi ihr Futter?'),
        options: [german('Um drei Uhr'), german('Um zehn Uhr'), german('Um Mitternacht')],
      },
    ],
  },
  {
    id: 'a2-butcher',
    level: 'b1',
    scene: 'butcher',
    cast: ['paul', 'hans'],
    languages: ['de'],
    title: german('Beim Metzger'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Samstag, kurz nach neun Uhr, in der Metzgerei von Herrn Paul. Vor der Theke steht eine lange Schlange – und ganz vorne steht Hans.',
        ),
      },
      { kind: 'line', speaker: 'paul', mood: 'happy', text: german('Grüß Gott, Hans! Wie immer?') },
      {
        kind: 'line',
        speaker: 'hans',
        mood: 'happy',
        text: german(
          'Freilich! Sechs Weißwürste, zwei Paar Wiener und ein Pfund Leberkäs. Heut kommt mei ganze Familie.',
        ),
      },
      {
        kind: 'line',
        speaker: 'paul',
        text: german(
          'Gern. Der Leberkäse ist ganz frisch und schön braun, gerade aus dem Ofen. Darf es sonst noch etwas sein?',
        ),
      },
      {
        kind: 'line',
        speaker: 'hans',
        text: german('Ja mei, a bisserl Aufschnitt für die Kinder. Und was nimmst du, {name}?'),
      },
      {
        kind: 'reply',
        to: 'hans',
        options: [
          german('Zweihundert Gramm Schinken, bitte.'),
          german('Einen Liter Schinken, bitte.'),
          german('Ich hätte gern ein Fahrrad.'),
        ],
      },
      {
        kind: 'line',
        speaker: 'paul',
        mood: 'curious',
        text: german('Kommt sofort. Möchten Sie den Schinken in dünnen Scheiben?'),
      },
      {
        kind: 'line',
        speaker: 'hans',
        mood: 'happy',
        text: german('Und a Wurstsemmel für glei, sonst halt i bis Mittag ned durch!'),
      },
      {
        kind: 'line',
        speaker: 'paul',
        mood: 'happy',
        text: german('Für dich, Hans, geht die Wurstsemmel aufs Haus. Der Rest macht achtzehn Euro vierzig.'),
      },
      {
        kind: 'question',
        prompt: german('Wo kauft Hans ein?'),
        options: [german('In der Metzgerei'), german('In der Bäckerei'), german('Im Supermarkt')],
      },
      {
        kind: 'question',
        prompt: german('Warum kauft Hans so viel?'),
        options: [
          german('Weil seine ganze Familie kommt'),
          german('Weil er eine Metzgerei eröffnet'),
          german('Weil er Hunger auf Kuchen hat'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wie viel Leberkäse kauft Hans?'),
        options: [german('Ein Pfund'), german('Ein Kilo'), german('Hundert Gramm')],
      },
      {
        kind: 'question',
        prompt: german('Wie ist der Leberkäse?'),
        options: [german('Ganz frisch aus dem Ofen'), german('Schon eine Woche alt'), german('Tiefgefroren')],
      },
      {
        kind: 'question',
        prompt: german('Was bekommt Hans umsonst?'),
        options: [german('Eine Wurstsemmel'), german('Den Leberkäse'), german('Zwei Weißwürste')],
      },
      {
        kind: 'question',
        prompt: german('Wie viele Weißwürste kauft Hans?'),
        options: [german('Sechs'), german('Zwei'), german('Zehn')],
      },
      {
        kind: 'question',
        prompt: german('Wie viel muss Hans bezahlen?'),
        options: [german('Achtzehn Euro vierzig'), german('Acht Euro vierzehn'), german('Achtzig Euro')],
      },
      {
        kind: 'question',
        prompt: german('Wann ist Hans in der Metzgerei?'),
        options: [
          german('Am Samstag kurz nach neun Uhr'),
          german('Am Sonntagabend'),
          german('Am Freitag um Mitternacht'),
        ],
      },
    ],
  },
  {
    id: 'a2-boutique',
    level: 'a2',
    scene: 'boutique',
    cast: ['leo', 'kim'],
    languages: ['de'],
    title: german('Im Modegeschäft'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'In zwei Wochen heiratet Leos Schwester, und Leo braucht noch einen Anzug. Im Modegeschäft hilft ihm die Verkäuferin Kim.',
        ),
      },
      { kind: 'line', speaker: 'kim', text: german('Guten Tag! Kann ich Ihnen helfen?') },
      { kind: 'line', speaker: 'leo', text: german('Ja, bitte. Ich suche einen dunklen Anzug. Ich trage Größe 50.') },
      {
        kind: 'line',
        speaker: 'kim',
        text: german(
          'Hier haben wir einen in Dunkelblau für zweihundertfünfzig Euro. Die Umkleidekabine ist gleich da hinten.',
        ),
      },
      {
        kind: 'narration',
        text: german('Ein paar Minuten später kommt Leo aus der Kabine. Die Hose ist viel zu lang.'),
      },
      { kind: 'line', speaker: 'leo', mood: 'curious', text: german('{name}, was meinst du? Passt mir der Anzug?') },
      {
        kind: 'reply',
        to: 'leo',
        options: [
          german('Die Jacke passt gut, aber die Hose ist zu lang.'),
          german('Perfekt, die Hose muss so lang sein.'),
          german('Ich glaube, das ist ein Fahrrad.'),
        ],
      },
      {
        kind: 'line',
        speaker: 'kim',
        mood: 'happy',
        text: german('Kein Problem, wir kürzen die Hose kostenlos. Bis Freitag um zwölf Uhr ist sie fertig.'),
      },
      {
        kind: 'line',
        speaker: 'leo',
        mood: 'happy',
        text: german('Super! Und eine Krawatte brauche ich auch noch – vielleicht in Rot mit weißen Punkten?'),
      },
      {
        kind: 'question',
        prompt: german('Warum braucht Leo einen Anzug?'),
        options: [
          german('Für die Hochzeit seiner Schwester'),
          german('Für ein Vorstellungsgespräch'),
          german('Für eine Party im Büro'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Welche Farbe hat der Anzug?'),
        options: [german('Dunkelblau'), german('Hellgrau'), german('Grün')],
      },
      {
        kind: 'question',
        prompt: german('Was ist das Problem mit dem Anzug?'),
        options: [
          german('Die Hose ist zu lang.'),
          german('Die Jacke ist zu klein.'),
          german('Der Anzug ist zu teuer.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Bis wann ist die Hose fertig?'),
        options: [german('Bis Freitag um zwölf Uhr'), german('Bis morgen früh'), german('Bis nächsten Monat')],
      },
      {
        kind: 'question',
        prompt: german('Was möchte Leo noch kaufen?'),
        options: [german('Eine rote Krawatte mit weißen Punkten'), german('Rote Schuhe'), german('Einen roten Hut')],
      },
      {
        kind: 'question',
        prompt: german('Wann heiratet Leos Schwester?'),
        options: [german('In zwei Wochen'), german('Morgen'), german('Nächstes Jahr')],
      },
      {
        kind: 'question',
        prompt: german('Welche Größe trägt Leo?'),
        options: [german('Größe 50'), german('Größe 40'), german('Größe 60')],
      },
      {
        kind: 'question',
        prompt: german('Wie viel kostet der Anzug?'),
        options: [german('Zweihundertfünfzig Euro'), german('Fünfundzwanzig Euro'), german('Zweitausend Euro')],
      },
    ],
  },
  {
    id: 'a2-kumar',
    level: 'a2',
    scene: 'home',
    cast: ['kumar', 'mia', 'lilith', 'tom'],
    languages: ['de'],
    title: german('Kumar lernt Deutsch'),
    details: [
      [choice({ test: 'Donnerstag' }), choice({ test: 'Freitag' }), choice({ test: 'Montag' })],
      [
        choice({ book: 'blaues', colour: 'Blau' }),
        choice({ book: 'grünes', colour: 'Grün' }),
        choice({ book: 'gelbes', colour: 'Gelb' }),
        choice({ book: 'rotes', colour: 'Rot' }),
      ],
    ],
    beats: [
      {
        kind: 'narration',
        text: german(
          'Dienstagabend, halb acht. Kumar sitzt seit zwei Stunden am Küchentisch und lernt für seinen Deutschtest am {test}. Um ihn herum liegen drei Bücher, fünf bunte Stifte und eine Socke.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kumar',
        mood: 'sad',
        text: german(
          'Der, die, das … Warum braucht ein Tisch einen Artikel? In meiner Sprache ist ein Tisch einfach ein Tisch!',
        ),
      },
      { kind: 'narration', enters: ['mia'], text: german('Mia kommt in die Küche, um Tee zu kochen.') },
      { kind: 'line', speaker: 'mia', text: german('Na, Kumar, wie läuft es mit dem Deutsch?') },
      {
        kind: 'line',
        speaker: 'kumar',
        mood: 'worried',
        text: german(
          'Schlecht. Heute Morgen war ich beim Bäcker. Ich wollte sagen: „Ich hätte gern zwei Brötchen.“ Aber ich habe gesagt: „Ich bin zwei Brötchen.“',
        ),
      },
      { kind: 'line', speaker: 'mia', mood: 'laughing', text: german('Haha! Und was hat der Bäcker gemacht?') },
      {
        kind: 'line',
        speaker: 'kumar',
        mood: 'happy',
        text: german('Er hat gelacht und mir drei Brötchen gegeben. Eins war gratis.'),
      },
      {
        kind: 'narration',
        enters: ['lilith'],
        sfx: 'meow',
        text: german('Plötzlich springt Lilith auf den Tisch und setzt sich genau auf Kumars {book} Heft.'),
      },
      {
        kind: 'line',
        speaker: 'kumar',
        mood: 'surprised',
        text: german(
          'Lilith, nein! Das ist meine Hausaufgabe! … Moment. Heißt es der Katze, die Katze oder das Katze?',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'curious',
        text: german('Wie heißt es richtig?'),
      },
      { kind: 'reply', to: 'mia', options: [german('die Katze'), german('der Katze'), german('das Katze')] },
      {
        kind: 'line',
        speaker: 'kumar',
        mood: 'happy',
        text: german('Die Katze! Danke. Also: Die Katze sitzt auf meinem Heft – und die Katze hat Hunger, glaube ich.'),
      },
      {
        kind: 'narration',
        enters: ['tom'],
        text: german('Um acht Uhr kommt Tom nach Hause. Er trägt eine rote Tüte vom Supermarkt.'),
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'curious',
        text: german('Hallo zusammen! Kumar, du siehst aber traurig aus. Was ist los?'),
      },
      {
        kind: 'line',
        speaker: 'kumar',
        mood: 'sad',
        text: german(
          'Deutsch ist so schwer. Gestern war es so warm, und ich habe zu unserer Nachbarin gesagt: „Ich bin heiß.“ Sie hat mich sehr komisch angeschaut.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'laughing',
        text: german(
          'Haha, oh nein! Man sagt: „Mir ist heiß.“ Aber keine Sorge, mir ging es genauso. In London wollte ich ein Steak bestellen und habe gesagt: „I want to become a steak.“',
        ),
      },
      { kind: 'line', speaker: 'kumar', mood: 'laughing', text: german('Haha! Du wolltest ein Steak werden?') },
      {
        kind: 'question',
        prompt: german('Was wollte Tom in London eigentlich?'),
        options: [german('Ein Steak bestellen'), german('Ein Steak werden'), german('Koch werden')],
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'curious',
        text: german('Du lernst doch auch Deutsch. Wie lernst du neue Wörter?'),
      },
      {
        kind: 'reply',
        to: 'tom',
        options: [
          german('Jeden Tag ein bisschen, zum Beispiel zehn Minuten am Morgen.'),
          german('Nur einmal im Jahr, aber dann zehn Stunden lang.'),
          german('Ich lege das Wörterbuch unter mein Kissen.'),
        ],
      },
      {
        kind: 'line',
        speaker: 'kumar',
        mood: 'happy',
        text: german(
          'Zehn Minuten jeden Tag – das schaffe ich! Ab morgen lerne ich jeden Morgen um sieben Uhr. Mit Tee und ohne Socke auf dem Tisch.',
        ),
      },
      {
        kind: 'narration',
        sfx: 'purr',
        holds: { lilith: 'fish' },
        text: german(
          'Kumar holt sein Fischcurry aus dem Kühlschrank. Dabei fällt ein Stück Fisch auf den Boden – und Lilith ist sofort da.',
        ),
      },
      { kind: 'line', speaker: 'lilith', mood: 'happy', text: german('Miau! Kumar ist mein Lieblingsmensch.') },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'laughing',
        text: german('Siehst du, Kumar? Lilith versteht dich perfekt.'),
      },
      {
        kind: 'line',
        speaker: 'kumar',
        mood: 'happy',
        text: german('Dann übe ich ab jetzt mit Lilith. Sie lacht nie über meine Artikel.'),
      },
      {
        kind: 'question',
        prompt: german('Wann hat Kumar seinen Deutschtest?'),
        options: [german('Am {test}'), german('Am Dienstag'), german('Morgen früh')],
      },
      {
        kind: 'question',
        prompt: german('Wie lange lernt Kumar schon am Küchentisch?'),
        options: [german('Seit zwei Stunden'), german('Seit zehn Minuten'), german('Seit fünf Tagen')],
      },
      {
        kind: 'question',
        prompt: german('Wie viele Brötchen hat Kumar beim Bäcker bekommen?'),
        options: [german('Drei'), german('Zwei'), german('Eins')],
      },
      {
        kind: 'question',
        prompt: german('Welche Farbe hat Kumars Heft?'),
        options: [german('{colour}'), german('{colour#1}'), german('{colour#2}')],
      },
      {
        kind: 'question',
        prompt: german('Um wie viel Uhr kommt Tom nach Hause?'),
        options: [german('Um acht Uhr'), german('Um halb acht'), german('Um sieben Uhr')],
      },
      {
        kind: 'question',
        prompt: german('Was sagt man richtig, wenn es sehr warm ist?'),
        options: [german('Mir ist heiß.'), german('Ich bin heiß.'), german('Ich habe heiß.')],
      },
      {
        kind: 'question',
        prompt: german('Wann will Kumar ab morgen lernen?'),
        options: [german('Jeden Morgen um sieben Uhr'), german('Jeden Abend um zehn Uhr'), german('Nur am Wochenende')],
      },
      {
        kind: 'question',
        prompt: german('Warum mag Lilith Kumar so gern?'),
        options: [
          german('Weil er Essen fallen lässt'),
          german('Weil er mit ihr Deutsch lernt'),
          german('Weil er sie jeden Tag bürstet'),
        ],
      },
    ],
  },
  {
    id: 'b1-perfumery',
    level: 'b1',
    scene: 'perfumery',
    cast: ['oma', 'mia'],
    languages: ['de'],
    title: german('In der Parfümerie'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Oma hat bald Hochzeitstag. Sie sucht ein neues Parfüm und hat Mia gebeten, sie in die Parfümerie zu begleiten.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        mood: 'sad',
        text: german('Seit vierzig Jahren benutze ich dasselbe Parfüm. Aber leider wird es nicht mehr hergestellt.'),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: german(
          'Dann probieren wir einfach ein paar neue Düfte aus. Wie wäre es mit diesem hier? Es riecht nach Rosen und Vanille.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: german('Hm, das ist mir ein bisschen zu süß. Ich mag eher frische, leichte Düfte.'),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'curious',
        text: german('{name}, du hast doch eine gute Nase. Welchen Duft würdest du Oma empfehlen?'),
      },
      {
        kind: 'reply',
        to: 'mia',
        options: [
          german('Vielleicht etwas Frisches mit Zitrone und Lavendel?'),
          german('Am besten etwas, das nach Benzin riecht.'),
          german('Ich empfehle ein Paar Wanderschuhe.'),
        ],
      },
      {
        kind: 'line',
        speaker: 'oma',
        mood: 'happy',
        text: german(
          'Zitrone und Lavendel – das klingt wunderbar! Genau wie der Garten, in dem Opa mir damals den Heiratsantrag gemacht hat.',
        ),
      },
      {
        kind: 'narration',
        text: german('Die Verkäuferin sprüht den Duft auf einen Papierstreifen. Oma schließt die Augen und lächelt.'),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'happy',
        text: german('Den nehmen wir! Und eine kleine Probe für Opa gibt es gratis dazu.'),
      },
      {
        kind: 'question',
        prompt: german('Warum braucht Oma ein neues Parfüm?'),
        options: [
          german('Weil ihr altes nicht mehr hergestellt wird'),
          german('Weil sie ihr altes verloren hat'),
          german('Weil Opa es nicht mag'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was gefällt Oma an dem ersten Duft nicht?'),
        options: [german('Er ist ihr zu süß.'), german('Er ist zu teuer.'), german('Er riecht nach Zitrone.')],
      },
      {
        kind: 'question',
        prompt: german('Welche Düfte mag Oma?'),
        options: [german('Frische, leichte Düfte'), german('Schwere, süße Düfte'), german('Düfte nach Holz und Rauch')],
      },
      {
        kind: 'question',
        prompt: german('Woran erinnert Oma der neue Duft?'),
        options: [
          german('An den Garten, in dem Opa ihr den Antrag gemacht hat'),
          german('An ihre erste Wohnung'),
          german('An eine Reise nach Paris'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was gibt es gratis dazu?'),
        options: [german('Eine kleine Probe für Opa'), german('Eine Tasche'), german('Einen Lippenstift')],
      },
    ],
  },
  {
    id: 'a2-beach',
    level: 'a2',
    scene: 'beach',
    cast: ['mia', 'leo', 'hans'],
    languages: ['de'],
    weathers: ['sunny'],
    title: german('Sonnenuntergang am Strand'),
    beats: [
      {
        kind: 'narration',
        sfx: 'waves',
        text: german(
          'Mia und Leo machen Urlaub an der Ostsee. Am Abend treffen sie sich am Strand, um den Sonnenuntergang anzuschauen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        text: german('Schau mal, wie die Sonne langsam im Meer versinkt. Der Himmel ist ganz orange und rosa.'),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'happy',
        text: german('Wunderschön! Jetzt fehlt eigentlich nur noch ein kühles Getränk.'),
      },
      {
        kind: 'narration',
        enters: ['hans'],
        text: german('In diesem Moment stapft Hans mit einer Kühltasche über den Sand.'),
      },
      {
        kind: 'line',
        speaker: 'hans',
        mood: 'happy',
        text: german(
          'Hallo, ihr beiden! Ein Sonnenuntergang ohne Getränk ist wie ein Strand ohne Sand. Wer mag ein Bier?',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'happy',
        text: german('Du bist ein Schatz, Hans! {name}, magst du auch eins?'),
      },
      {
        kind: 'reply',
        to: 'mia',
        options: [
          german('Gern, aber für mich bitte ein alkoholfreies.'),
          german('Nein danke, ich trinke lieber Sand.'),
          german('Ja, aber nur, wenn die Sonne aufgeht.'),
        ],
      },
      {
        kind: 'line',
        speaker: 'hans',
        mood: 'happy',
        text: german('Gern, alkoholfrei hab ich auch dabei. Also dann: Prost auf den Urlaub!'),
      },
      {
        kind: 'narration',
        sfx: 'waves',
        text: german(
          'Die drei stoßen an. Die Wellen rauschen, und die letzten Sonnenstrahlen verschwinden hinter dem Horizont.',
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        mood: 'happy',
        text: german('Wisst ihr was? Das machen wir ab jetzt jeden Abend.'),
      },
      {
        kind: 'question',
        prompt: german('Wo machen Mia und Leo Urlaub?'),
        options: [german('An der Ostsee'), german('In den Alpen'), german('In Berlin')],
      },
      {
        kind: 'question',
        prompt: german('Welche Farben hat der Himmel?'),
        options: [german('Orange und Rosa'), german('Grau und Schwarz'), german('Grün und Blau')],
      },
      {
        kind: 'question',
        prompt: german('Was bringt Hans mit?'),
        options: [german('Eine Kühltasche mit Bier'), german('Einen Sonnenschirm'), german('Eine Gitarre')],
      },
      {
        kind: 'question',
        prompt: german('Womit vergleicht Hans einen Sonnenuntergang ohne Getränk?'),
        options: [
          german('Mit einem Strand ohne Sand'),
          german('Mit einem Winter ohne Schnee'),
          german('Mit einem Meer ohne Wasser'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was wollen die drei ab jetzt jeden Abend machen?'),
        options: [
          german('Den Sonnenuntergang zusammen anschauen'),
          german('Früh ins Bett gehen'),
          german('Im Meer schwimmen'),
        ],
      },
    ],
  },
  {
    id: 'b2-airport',
    level: 'b2',
    scene: 'airport',
    cast: ['tom', 'oma', 'sabine'],
    languages: ['de'],
    title: german('Am Flughafen'),
    beats: [
      {
        kind: 'narration',
        sfx: 'airplane',
        text: german(
          'Frankfurter Flughafen, Terminal 1. Tom holt seine Oma ab, die aus Lissabon zurückkommt. Draußen auf dem Vorfeld starten und landen ununterbrochen Flugzeuge.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        mood: 'happy',
        text: german('Tom, mein Junge! Da bist du ja. Der Flug war herrlich, nur das Essen war eine Katastrophe.'),
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'curious',
        text: german('Schön, dass du wieder da bist! Hast du dein ganzes Gepäck?'),
      },
      {
        kind: 'line',
        speaker: 'oma',
        mood: 'sad',
        noisy: true,
        sfx: 'airplane',
        text: german(
          'Leider nicht. Mein grüner Koffer ist nicht angekommen. Am Schalter hieß es, er sei vermutlich noch in Lissabon.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'curious',
        text: german('Wie bitte? Bei dem Lärm verstehe ich kein Wort! Was ist mit deinem Koffer?'),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: german('Mein grüner Koffer ist noch in Lissabon! Ich habe schon eine Verlustmeldung ausgefüllt.'),
      },
      {
        kind: 'question',
        prompt: german('Was ist mit Omas Koffer passiert?'),
        options: [
          german('Er ist vermutlich noch in Lissabon.'),
          german('Er wurde gestohlen.'),
          german('Er ist ins Meer gefallen.'),
        ],
      },
      {
        kind: 'narration',
        enters: ['sabine'],
        text: german(
          'Eine Bundespolizistin kommt auf die beiden zu. Es ist Sabine, die heute am Flughafen Dienst hat.',
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        noisy: true,
        sfx: 'airplane',
        text: german(
          'Entschuldigung, gehört Ihnen der Rollkoffer dort drüben neben der Säule? Unbeaufsichtigtes Gepäck müssen wir aus Sicherheitsgründen sofort entfernen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'curious',
        text: german('Verzeihung, könnten Sie das bitte wiederholen? Das Flugzeug war so laut.'),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: german(
          'Natürlich. Gehört Ihnen der Koffer neben der Säule? Unbeaufsichtigtes Gepäck dürfen wir nicht stehen lassen.',
        ),
      },
      {
        kind: 'reply',
        to: 'sabine',
        options: [
          german('Nein, der gehört uns nicht – Omas Koffer ist ja noch in Lissabon.'),
          german('Ja, aber er darf gern allein spazieren gehen.'),
          german('Wir sind leider auch Gepäck.'),
        ],
      },
      {
        kind: 'line',
        speaker: 'sabine',
        mood: 'happy',
        text: german(
          'Alles klar, dann kümmern wir uns darum. Ihr Koffer kommt bestimmt mit dem nächsten Flug. Gute Heimfahrt!',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        mood: 'happy',
        text: german('Na, dann trinken wir jetzt erst einmal einen Kaffee. Den habe ich mir verdient.'),
      },
      {
        kind: 'question',
        prompt: german('Warum versteht Tom seine Oma zuerst nicht?'),
        options: [
          german('Weil gerade ein Flugzeug startet und es sehr laut ist'),
          german('Weil Oma Portugiesisch spricht'),
          german('Weil Tom Kopfhörer trägt'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was hat Oma wegen des Koffers schon gemacht?'),
        options: [
          german('Eine Verlustmeldung ausgefüllt'),
          german('Einen neuen Koffer gekauft'),
          german('Die Polizei angerufen'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Warum spricht Sabine die beiden an?'),
        options: [
          german('Wegen eines unbeaufsichtigten Koffers'),
          german('Weil Tom falsch geparkt hat'),
          german('Weil Oma ihren Pass verloren hat'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wie fand Oma das Essen im Flugzeug?'),
        options: [german('Katastrophal'), german('Herrlich'), german('Zu scharf')],
      },
    ],
  },
  {
    id: 'c1-workshop',
    level: 'c1',
    scene: 'workshop',
    cast: ['albert', 'jana', 'kim'],
    languages: ['de'],
    title: german('Der Prototyp'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'In einem Ingenieurbüro in Stuttgart soll morgen ein neuer Lieferroboter vorgeführt werden. Doch beim letzten Test bleibt der Prototyp nach drei Metern einfach stehen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'albert',
        mood: 'angry',
        text: german(
          'Das ist inakzeptabel. Die Mechanik habe ich dreimal überprüft – jede Schraube sitzt exakt nach Zeichnung.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german(
          'Die Mechanik ist auch nicht das Problem. Laut Protokoll verliert die Steuerung die Verbindung zum Sensor, sobald der Motor mehr Strom zieht.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        mood: 'curious',
        text: german(
          'Sie meinen also, es handelt sich um eine Störung in der Stromversorgung und nicht um einen Softwarefehler?',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german(
          'Vermutlich um beides: Die Spannung bricht kurz ein, und die Software ist nicht darauf ausgelegt, die Verbindung danach wiederherzustellen.',
        ),
      },
      {
        kind: 'question',
        prompt: german('Was passiert beim letzten Test?'),
        options: [
          german('Der Roboter bleibt nach drei Metern stehen.'),
          german('Der Roboter fährt gegen eine Wand.'),
          german('Der Roboter fängt Feuer.'),
        ],
      },
      {
        kind: 'line',
        speaker: 'albert',
        mood: 'curious',
        text: german('{name}, Sie haben die Messdaten gesehen. Wie würden Sie bis morgen vorgehen?'),
      },
      {
        kind: 'reply',
        to: 'albert',
        options: [
          german(
            'Kurzfristig würde ich die Software so anpassen, dass sie die Verbindung automatisch wiederherstellt, und langfristig die Stromversorgung stabilisieren.',
          ),
          german('Ich würde die Vorführung absagen und den Roboter verkaufen.'),
          german('Ich würde alle Schrauben noch ein viertes Mal überprüfen.'),
        ],
      },
      {
        kind: 'line',
        speaker: 'kim',
        mood: 'happy',
        text: german(
          'Ein pragmatischer Ansatz. Für die Präsentation reicht die Softwarelösung, und für die Serienfertigung planen wir ein neues Netzteil ein.',
        ),
      },
      {
        kind: 'line',
        speaker: 'albert',
        text: german(
          'Na schön. Aber ich bestehe darauf, dass jede Änderung lückenlos dokumentiert wird. Ordnung muss sein.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Um Mitternacht fährt der Roboter zum ersten Mal fehlerfrei durch die ganze Halle. Albert notiert die Uhrzeit – auf die Sekunde genau.',
        ),
      },
      {
        kind: 'question',
        prompt: german('Wo liegt laut Jana die Ursache des Problems?'),
        options: [
          german('In einem Spannungseinbruch, den die Software nicht abfängt'),
          german('In einer locker sitzenden Schraube'),
          german('In einem falsch berechneten Getriebe'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Welche Lösung wird für die Präsentation gewählt?'),
        options: [
          german('Eine Anpassung der Software'),
          german('Ein komplett neuer Roboter'),
          german('Ein stärkerer Motor'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was plant Kim für die Serienfertigung?'),
        options: [german('Ein neues Netzteil'), german('Einen neuen Sensor'), german('Eine andere Fabrik')],
      },
      {
        kind: 'question',
        prompt: german('Worauf besteht Albert?'),
        options: [
          german('Dass jede Änderung dokumentiert wird'),
          german('Dass die Präsentation verschoben wird'),
          german('Dass Jana die Mechanik prüft'),
        ],
      },
    ],
  },
  {
    id: 'a1-lilith-birthday',
    level: 'a1',
    scene: 'home',
    cast: ['mia', 'tom', 'lilith'],
    languages: ['de'],
    title: german('Liliths Geburtstag'),
    // The blanket stays blue, so "Blau" is always there to catch a careless reader.
    details: [
      [
        choice({ ball: 'einen roten Ball', colour: 'Rot' }),
        choice({ ball: 'einen gelben Ball', colour: 'Gelb' }),
        choice({ ball: 'einen grünen Ball', colour: 'Grün' }),
        choice({ ball: 'einen orangen Ball', colour: 'Orange' }),
      ],
    ],
    beats: [
      {
        kind: 'narration',
        text: german('Heute ist der 12. Mai. Lilith hat Geburtstag. Sie ist jetzt drei Jahre alt.'),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'happy',
        text: german('Alles Gute zum Geburtstag, Lilith! Du bist jetzt drei!'),
      },
      { kind: 'line', speaker: 'lilith', sfx: 'meow', mood: 'happy', text: german('Miau!') },
      {
        kind: 'line',
        speaker: 'tom',
        holds: { tom: 'cake' },
        text: german('Ich habe einen Kuchen für Lilith. Er ist aus Fisch! Und er hat drei Kerzen.'),
      },
      { kind: 'line', speaker: 'mia', mood: 'laughing', text: german('Ein Fischkuchen? Haha! Toll, Tom!') },
      { kind: 'line', speaker: 'tom', text: german('Hallo {name}! Wie viele Kerzen hat der Kuchen?') },
      { kind: 'reply', to: 'tom', options: [german('Drei Kerzen.'), german('Zehn Katzen.'), german('Es ist Montag.')] },
      {
        kind: 'narration',
        holds: { tom: null, lilith: 'cake' },
        sfx: 'purr',
        text: german('Tom stellt den Kuchen auf den Boden. Lilith frisst und schnurrt.'),
      },
      { kind: 'line', speaker: 'mia', text: german('Wir haben auch ein Geschenk: {ball} und eine blaue Decke.') },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'laughing',
        text: german('Aber Lilith spielt mit dem Papier. Haha, typisch Katze!'),
      },
      {
        kind: 'narration',
        holds: { lilith: null },
        text: german('Um acht Uhr am Abend schläft Lilith auf der blauen Decke. Sie ist müde und glücklich.'),
      },
      {
        kind: 'question',
        prompt: german('Wie alt ist Lilith jetzt?'),
        options: [german('Drei Jahre'), german('Zwei Jahre'), german('Zehn Jahre')],
      },
      {
        kind: 'question',
        prompt: german('Wann hat Lilith Geburtstag?'),
        options: [german('Am 12. Mai'), german('Am 3. Juni'), german('Am 24. Dezember')],
      },
      {
        kind: 'question',
        prompt: german('Woraus ist der Kuchen?'),
        options: [german('Aus Fisch'), german('Aus Schokolade'), german('Aus Äpfeln')],
      },
      {
        kind: 'question',
        prompt: german('Welche Farbe hat der Ball auf der Geburtstagsfeier?'),
        options: [german('{colour}'), german('Blau'), german('{colour#1}')],
      },
      {
        kind: 'question',
        prompt: german('Womit spielt Lilith?'),
        options: [german('Mit dem Papier'), german('Mit dem Ball'), german('Mit der Decke')],
      },
      {
        kind: 'question',
        prompt: german('Wann schläft Lilith?'),
        options: [german('Um acht Uhr am Abend'), german('Um acht Uhr am Morgen'), german('Um drei Uhr am Mittag')],
      },
    ],
  },
  {
    id: 'a2-christmas',
    level: 'a2',
    scene: 'home',
    cast: ['oma', 'mia', 'tom', 'leo', 'lilith'],
    languages: ['de'],
    weathers: ['snowy'],
    title: german('Heiligabend bei Oma'),
    details: [
      [
        choice({ baubles: 'roten', colour: 'Rot' }),
        choice({ baubles: 'blauen', colour: 'Blau' }),
        choice({ baubles: 'silbernen', colour: 'Silber' }),
      ],
    ],
    beats: [
      {
        kind: 'narration',
        text: german(
          'Es ist der 24. Dezember, Heiligabend. Um vier Uhr nachmittags kommen Mia und Tom zu Oma. Im Wohnzimmer steht ein großer grüner Tannenbaum.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        mood: 'happy',
        text: german('Frohe Weihnachten, ihr zwei! Kommt rein, draußen ist es so kalt. Es sind minus fünf Grad!'),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'happy',
        text: german(
          'Frohe Weihnachten, Oma! Der Baum ist wunderschön. Die {baubles} Kugeln, die goldenen Sterne und oben der weiße Engel!',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: german('Den Baum habe ich gestern geschmückt. Drei Stunden hat das gedauert! Aber wo ist denn Leo?'),
      },
      {
        kind: 'line',
        speaker: 'tom',
        text: german('Er hat geschrieben: Sein Zug hat zwanzig Minuten Verspätung. Er kommt um halb fünf.'),
      },
      {
        kind: 'narration',
        sfx: 'doorbell',
        enters: ['leo'],
        text: german(
          'Um fünf nach halb fünf klingelt es an der Tür. Leo steht draußen, mit Schnee auf der Mütze und vier Geschenken im Arm.',
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        mood: 'happy',
        text: german('Frohe Weihnachten! Entschuldigung, die Bahn … Aber ich habe Geschenke für alle!'),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: german(
          'Zuerst essen wir. Es gibt Kartoffelsalat mit Würstchen, wie jedes Jahr. Und danach singen wir zwei Lieder. {name}, du isst doch mit uns, oder?',
        ),
      },
      {
        kind: 'reply',
        to: 'oma',
        options: [
          german('Ja, sehr gern! Kartoffelsalat mag ich sehr.'),
          german('Nein, ich esse nur im Sommer.'),
          german('Ja, ich bin ein Tannenbaum.'),
        ],
      },
      {
        kind: 'narration',
        text: german(
          'Nach dem Essen packen alle die Geschenke aus. Oma bekommt einen lila Schal, Mia ein Buch und Tom eine gelbe Tasse.',
        ),
      },
      { kind: 'line', speaker: 'lilith', sfx: 'meow', mood: 'happy', text: german('Miau!') },
      {
        kind: 'line',
        speaker: 'leo',
        mood: 'laughing',
        text: german(
          'Und das vierte Geschenk ist für Lilith: eine Maus aus Stoff. Haha, sie liebt das Geschenkpapier mehr!',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        mood: 'happy',
        text: german('Das ist der schönste Abend im Jahr. Danke, dass ihr alle da seid.'),
      },
      {
        kind: 'question',
        prompt: german('An welchem Tag ist Heiligabend?'),
        options: [german('Am 24. Dezember'), german('Am 31. Dezember'), german('Am 1. Januar')],
      },
      {
        kind: 'question',
        prompt: german('Welche Farbe haben die Kugeln am Baum?'),
        options: [german('{colour}'), german('{colour#1}'), german('{colour#2}')],
      },
      {
        kind: 'question',
        prompt: german('Wie lange hat Oma den Baum geschmückt?'),
        options: [german('Drei Stunden'), german('Eine Stunde'), german('Zwei Tage')],
      },
      {
        kind: 'question',
        prompt: german('Wie kalt ist es draußen?'),
        options: [german('Minus fünf Grad'), german('Null Grad'), german('Plus fünf Grad')],
      },
      {
        kind: 'question',
        prompt: german('Um wie viel Uhr kommt Leo wirklich an?'),
        options: [german('Um fünf nach halb fünf'), german('Um vier Uhr'), german('Um sechs Uhr')],
      },
      {
        kind: 'question',
        prompt: german('Was essen sie an Heiligabend?'),
        options: [german('Kartoffelsalat mit Würstchen'), german('Pizza mit Salami'), german('Fisch mit Reis')],
      },
      {
        kind: 'question',
        prompt: german('Was bekommt Oma?'),
        options: [german('Einen lila Schal'), german('Eine gelbe Tasse'), german('Ein Buch')],
      },
    ],
  },
  {
    id: 'a2-new-year',
    level: 'a2',
    scene: 'flat',
    cast: ['mia', 'tom', 'kumar'],
    languages: ['de'],
    weathers: ['snowy', 'cloudy'],
    title: german('Gute Vorsätze an Silvester'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Es ist der 31. Dezember, Silvester. Es ist schon Viertel vor zwölf. Mia, Tom und ihr Mitbewohner Kumar sitzen in der Küche und trinken Tee.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: german('Noch fünfzehn Minuten bis zum neuen Jahr! Was sind eure guten Vorsätze?'),
      },
      {
        kind: 'line',
        speaker: 'kumar',
        mood: 'happy',
        text: german(
          'Ich habe drei Vorsätze! Erstens: Ich lerne jeden Tag zwanzig Minuten Deutsch. Zweitens: Ich spüle jeden Abend mein Geschirr.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'laughing',
        text: german('Jeden Abend? Haha! Im Moment stehen sieben Teller und vier Töpfe in der Spüle.'),
      },
      {
        kind: 'line',
        speaker: 'kumar',
        mood: 'sad',
        text: german('Ja, leider … Und drittens: Ich suche meine grünen Socken. Seit Oktober habe ich nur noch eine!'),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: german(
          'Mein Vorsatz: Im Juni will ich zehn Kilometer laufen. Ich trainiere dreimal pro Woche, immer um sieben Uhr morgens.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        text: german(
          'Ich will weniger am Handy sein. Höchstens eine Stunde am Tag. Und ich will im Sommer nach Portugal reisen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'curious',
        text: german('Und du? Was ist dein Vorsatz für das neue Jahr?'),
      },
      {
        kind: 'reply',
        to: 'mia',
        options: [
          german('Ich möchte jeden Tag ein bisschen Deutsch lernen.'),
          german('Ich möchte gestern schwimmen.'),
          german('Mein Vorsatz ist grün und hat vier Beine.'),
        ],
      },
      { kind: 'narration', text: german('Es ist eine Minute vor zwölf. Alle stehen am Fenster und zählen laut.') },
      {
        kind: 'line',
        speaker: 'kumar',
        mood: 'happy',
        text: german('Zehn, neun, acht, sieben, sechs, fünf, vier, drei, zwei, eins … Frohes neues Jahr!'),
      },
      {
        kind: 'narration',
        text: german(
          'Draußen ist der Himmel plötzlich bunt: rotes, gelbes, grünes und blaues Feuerwerk. Kumar zeigt auf etwas Grünes auf dem Schrank.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kumar',
        mood: 'surprised',
        text: german('Wow! Meine grüne Socke! Ein Vorsatz ist schon fertig!'),
      },
      {
        kind: 'question',
        prompt: german('Wie spät ist es am Anfang der Geschichte?'),
        options: [german('Viertel vor zwölf'), german('Halb zwölf'), german('Zwölf Uhr')],
      },
      {
        kind: 'question',
        prompt: german('Wie lange will Kumar jeden Tag Deutsch lernen?'),
        options: [german('Zwanzig Minuten'), german('Zwei Stunden'), german('Fünf Minuten')],
      },
      {
        kind: 'question',
        prompt: german('Wie viele Teller stehen in der Spüle?'),
        options: [german('Sieben'), german('Vier'), german('Drei')],
      },
      {
        kind: 'question',
        prompt: german('Wie oft will Mia trainieren?'),
        options: [german('Dreimal pro Woche'), german('Jeden Tag'), german('Einmal im Monat')],
      },
      {
        kind: 'question',
        prompt: german('Wohin will Tom im Sommer reisen?'),
        options: [german('Nach Portugal'), german('Nach Indien'), german('Nach Italien')],
      },
      {
        kind: 'question',
        prompt: german('Welche Farbe hat Kumars Socke?'),
        options: [german('Grün'), german('Rot'), german('Gelb')],
      },
    ],
  },
  {
    id: 'b1-fitness',
    level: 'b1',
    scene: 'park',
    cast: ['leo', 'tobias', 'mia'],
    languages: ['de'],
    weathers: ['sunny', 'cloudy'],
    title: german('Ziele und Fitness'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Anfang Januar, Samstagmorgen, halb neun. Leo hat sich vorgenommen, in diesem Jahr endlich fit zu werden. Mia hat ihm ihren Bekannten Tobias empfohlen – Rettungsschwimmer und Fitnessfan.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tobias',
        mood: 'happy',
        text: german('Moin, Leo! Bereit für die erste Einheit? Zuerst will ich wissen: Was genau ist dein Ziel?'),
      },
      { kind: 'line', speaker: 'leo', text: german('Na ja … fitter werden. Und vielleicht ein bisschen abnehmen.') },
      {
        kind: 'line',
        speaker: 'tobias',
        text: german(
          '„Fitter werden“ ist kein Ziel, sondern ein Wunsch. Ein gutes Ziel ist konkret, messbar und hat einen Termin. Zum Beispiel: Bis Ende Mai läufst du fünf Kilometer ohne Pause.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'curious',
        text: german('Und warum ist das so wichtig? Hauptsache, man bewegt sich, oder?'),
      },
      {
        kind: 'line',
        speaker: 'tobias',
        text: german(
          'Weil man sonst nach drei Wochen aufgibt. Wenn du siehst, dass du von einem auf zwei und dann auf drei Kilometer kommst, bleibst du motiviert. Fortschritt, den man messen kann, macht süchtig!',
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        mood: 'worried',
        text: german('Und wie oft muss ich trainieren? Ich arbeite ja auch noch vierzig Stunden pro Woche.'),
      },
      {
        kind: 'line',
        speaker: 'tobias',
        text: german(
          'Die Weltgesundheitsorganisation empfiehlt mindestens 150 Minuten Bewegung pro Woche. Das sind fünfmal dreißig Minuten. Dazu zweimal Krafttraining, genug Eiweiß und sieben bis acht Stunden Schlaf. Muskeln wachsen nämlich beim Ausruhen!',
        ),
      },
      {
        kind: 'line',
        speaker: 'tobias',
        mood: 'curious',
        text: german('{name}, du machst doch auch mit. Was ist dein Ziel?'),
      },
      {
        kind: 'reply',
        to: 'tobias',
        options: [
          german('Ich möchte bis zum Sommer dreimal pro Woche joggen gehen und zehn Liegestütze am Stück schaffen.'),
          german('Ich möchte irgendwann vielleicht mal etwas machen.'),
          german('Mein Ziel ist es, möglichst viel auf dem Sofa zu liegen.'),
        ],
      },
      {
        kind: 'line',
        speaker: 'tobias',
        mood: 'happy',
        text: german(
          'Stark! Konkret, messbar, mit Termin. So geht das! Und jetzt: zehn Minuten locker aufwärmen, dann zwei Runden um den Teich.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Nach zwanzig Minuten ist Leos Gesicht knallrot. Er setzt sich schwer atmend auf eine grüne Parkbank.',
        ),
      },
      { kind: 'line', speaker: 'leo', mood: 'sad', text: german('Zwei Runden … ich glaube, ich sterbe.') },
      {
        kind: 'line',
        speaker: 'tobias',
        mood: 'laughing',
        text: german('Haha, das sagen alle am ersten Tag! Schreib dir die Zeit auf. In vier Wochen lachst du darüber.'),
      },
      {
        kind: 'question',
        prompt: german('Warum ist „fitter werden“ laut Tobias kein gutes Ziel?'),
        options: [
          german('Weil es nicht konkret und nicht messbar ist'),
          german('Weil es zu schwer ist'),
          german('Weil Leo schon fit ist'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was soll Leo bis Ende Mai schaffen?'),
        options: [
          german('Fünf Kilometer ohne Pause laufen'),
          german('Zehn Kilo abnehmen'),
          german('Einen Marathon laufen'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wie viele Minuten Bewegung pro Woche empfiehlt die Weltgesundheitsorganisation mindestens?'),
        options: [german('150 Minuten'), german('30 Minuten'), german('500 Minuten')],
      },
      {
        kind: 'question',
        prompt: german('Wann wachsen Muskeln laut Tobias?'),
        options: [german('Beim Ausruhen'), german('Beim Essen'), german('Beim Laufen')],
      },
      {
        kind: 'question',
        prompt: german('Warum geben viele Leute laut Tobias nach drei Wochen auf?'),
        options: [
          german('Weil sie ihren Fortschritt nicht sehen können'),
          german('Weil das Wetter schlecht ist'),
          german('Weil Training zu teuer ist'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Welche Farbe hat Leos Gesicht nach zwanzig Minuten?'),
        options: [german('Knallrot'), german('Ganz blass'), german('Grün')],
      },
    ],
  },
  {
    id: 'b1-grandpa',
    level: 'b1',
    scene: 'home',
    cast: ['oma', 'mia', 'selma'],
    languages: ['de'],
    weathers: ['rainy', 'cloudy'],
    title: german('Abschied von Opa'),
    details: [
      [
        choice({ bike: 'blauen', colour: 'Blau' }),
        choice({ bike: 'roten', colour: 'Rot' }),
        choice({ bike: 'schwarzen', colour: 'Schwarz' }),
        choice({ bike: 'grünen', colour: 'Grün' }),
      ],
      [
        choice({ funeral: 'am Freitag um elf Uhr' }),
        choice({ funeral: 'am Montag um zehn Uhr' }),
        choice({ funeral: 'am Donnerstag um vierzehn Uhr' }),
      ],
    ],
    beats: [
      {
        kind: 'narration',
        text: german(
          'Opa ist seit Wochen schwer krank. Er wollte nicht im Krankenhaus bleiben, sondern zu Hause sein, in seinem eigenen Bett. Jeden Tag kommt die Pflegerin Selma vorbei.',
        ),
      },
      {
        kind: 'line',
        speaker: 'selma',
        mood: 'sad',
        text: german(
          'Frau Wagner, ich muss ehrlich mit Ihnen sein. Sein Atem ist heute viel schwächer. Ich glaube, er hat nicht mehr viel Zeit.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        mood: 'sad',
        text: german(
          'Ich habe es geahnt. Heute Morgen hat er nur noch geflüstert. Mia, ruf bitte deine Mutter an. Sie soll kommen.',
        ),
      },
      { kind: 'line', speaker: 'mia', mood: 'worried', text: german('Hat er Schmerzen, Selma?') },
      {
        kind: 'line',
        speaker: 'selma',
        text: german(
          'Nein, die Medikamente wirken gut. Er ist ruhig. Das Wichtigste ist jetzt, dass ihr bei ihm seid. Haltet seine Hand und redet mit ihm – das Gehör bleibt oft bis zum Schluss.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Am Abend sitzt die ganze Familie an Opas Bett. Oma erzählt, wie sie sich vor zweiundfünfzig Jahren bei einem Tanzabend kennengelernt haben. Kurz nach Mitternacht schläft Opa friedlich ein.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Drei Tage später. Draußen regnet es. Oma und Mia sitzen am Küchentisch und schauen alte Fotos an.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        mood: 'sad',
        text: german(
          'Schau, hier ist er mit dreißig, mit seinem {bike} Motorrad. Er war so stolz darauf. Ich vermisse ihn so sehr.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'sad',
        text: german('Ich auch, Oma. Er hat mir das Fahrradfahren beigebracht und mir immer Geschichten erzählt.'),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: german('{name}, du kanntest ihn ja auch. Was ist deine schönste Erinnerung an ihn?'),
      },
      {
        kind: 'reply',
        to: 'oma',
        options: [
          german('Ich erinnere mich gern daran, wie er immer gelacht hat, wenn er Geschichten erzählt hat.'),
          german('Ich erinnere mich an morgen.'),
          german('Er war ein sehr schnelles Fahrrad.'),
        ],
      },
      {
        kind: 'line',
        speaker: 'oma',
        mood: 'happy',
        text: german('Ja, sein Lachen. Das war das Schönste an ihm. Danke, dass du da bist.'),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: german(
          'Die Beerdigung ist {funeral}. Wir wollen sein Lieblingslied spielen und statt Blumen um Spenden für den Pflegedienst bitten.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: german('Das hätte ihm gefallen. Er hat immer gesagt: Trauert nicht zu lange, feiert lieber das Leben.'),
      },
      {
        kind: 'question',
        prompt: german('Warum ist Opa nicht im Krankenhaus?'),
        options: [
          german('Weil er zu Hause in seinem eigenen Bett sein wollte'),
          german('Weil das Krankenhaus voll war'),
          german('Weil er wieder gesund war'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was ist laut Selma jetzt das Wichtigste?'),
        options: [german('Dass die Familie bei ihm ist'), german('Dass er mehr isst'), german('Dass ein Arzt kommt')],
      },
      {
        kind: 'question',
        prompt: german('Wie lange kannten sich Oma und Opa?'),
        options: [german('Zweiundfünfzig Jahre'), german('Dreißig Jahre'), german('Zwölf Jahre')],
      },
      {
        kind: 'question',
        prompt: german('Welche Farbe hatte Opas Motorrad?'),
        options: [german('{colour}'), german('{colour#1}'), german('{colour#2}')],
      },
      {
        kind: 'question',
        prompt: german('Wann ist die Beerdigung?'),
        options: [german('{funeral}'), german('{funeral#1}'), german('{funeral#2}')],
      },
      {
        kind: 'question',
        prompt: german('Worum bittet die Familie statt Blumen?'),
        options: [german('Um Spenden für den Pflegedienst'), german('Um Briefe'), german('Um Kerzen')],
      },
    ],
  },
  {
    id: 'b1-beer',
    level: 'b1',
    scene: 'beergarden',
    cast: ['hans', 'albert', 'leo'],
    languages: ['de'],
    weathers: ['sunny', 'cloudy'],
    title: german('Welches Bier ist das beste?'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Ein Sommerabend im Biergarten. Leo sitzt mit Hans aus Bayern und Albert aus Berlin am Tisch. Schon nach fünf Minuten streiten die beiden über Bier.',
        ),
      },
      {
        kind: 'line',
        speaker: 'hans',
        mood: 'happy',
        text: german(
          'A Helles, des is des einzig Wahre! Mild, a bissl malzig, goldgelb. Do kannst a ganze Maß trinken, ohne dass dir fad wird.',
        ),
      },
      {
        kind: 'line',
        speaker: 'albert',
        text: german(
          'Ein ganzer Liter? Unzivilisiert. Ein ordentliches Pils ist herber, weil mehr Hopfen drin ist. Das erfrischt und regt den Appetit an.',
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        mood: 'curious',
        text: german('Und was ist mit Weißbier? Das trinkt man doch auch in Bayern, oder?'),
      },
      {
        kind: 'line',
        speaker: 'hans',
        text: german(
          'Freilich! Weißbier wird mit Weizenmalz gebraut. Durch die besondere Hefe schmeckt’s a bissl nach Banane und Nelke. Am besten zur Weißwurst, und zwar vor zwölf Uhr mittags.',
        ),
      },
      {
        kind: 'line',
        speaker: 'albert',
        text: german(
          'In Berlin haben wir die Berliner Weiße: leicht, sauer und wenig Alkohol. Man trinkt sie mit Schuss – rot mit Himbeersirup oder grün mit Waldmeister.',
        ),
      },
      {
        kind: 'line',
        speaker: 'hans',
        mood: 'laughing',
        text: german('A grünes Bier mit Strohhalm! Haha, des is ka Bier, des is a Limo!'),
      },
      {
        kind: 'line',
        speaker: 'leo',
        text: german(
          'In Köln trinkt man Kölsch aus kleinen Gläsern mit nur 0,2 Litern, und in Düsseldorf dunkles Altbier. Die beiden Städte streiten darüber genauso wie ihr.',
        ),
      },
      {
        kind: 'line',
        speaker: 'albert',
        text: german(
          'Immerhin halten sich alle an das Reinheitsgebot von 1516: nur Wasser, Malz und Hopfen – die Hefe kam erst später dazu. Deutschland hat übrigens rund 1 500 Brauereien.',
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        mood: 'curious',
        text: german(
          '{name}, du bist unser Schiedsrichter. Welches Bier würdest du an einem heißen Tag wählen und warum?',
        ),
      },
      {
        kind: 'reply',
        to: 'leo',
        options: [
          german('Ich würde ein Pils nehmen, weil es herb und erfrischend ist – oder ein alkoholfreies Weißbier.'),
          german('Ich würde ein Bier aus Wasser, Zucker und Ketchup brauen.'),
          german('Ich trinke Bier nur aus Schuhen.'),
        ],
      },
      { kind: 'line', speaker: 'hans', mood: 'happy', text: german('Passt scho. Hauptsach, mir trinken zamm. Prost!') },
      {
        kind: 'question',
        prompt: german('Warum schmeckt Pils laut Albert herber?'),
        options: [
          german('Weil mehr Hopfen drin ist'),
          german('Weil es länger gelagert wird'),
          german('Weil es aus Weizen gebraut wird'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wonach schmeckt Weißbier ein bisschen?'),
        options: [
          german('Nach Banane und Nelke'),
          german('Nach Himbeere und Waldmeister'),
          german('Nach Kaffee und Schokolade'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Welche Farbe hat die Berliner Weiße mit Waldmeister?'),
        options: [german('Grün'), german('Rot'), german('Goldgelb')],
      },
      {
        kind: 'question',
        prompt: german('Wie viel passt in ein Kölschglas?'),
        options: [german('0,2 Liter'), german('Ein Liter'), german('0,5 Liter')],
      },
      {
        kind: 'question',
        prompt: german('Aus welchem Jahr ist das Reinheitsgebot?'),
        options: [german('1516'), german('1871'), german('1989')],
      },
      {
        kind: 'question',
        prompt: german('Wie viele Brauereien gibt es ungefähr in Deutschland?'),
        options: [german('Rund 1 500'), german('Rund 150'), german('Rund 15 000')],
      },
    ],
  },
  {
    id: 'b1-pets',
    level: 'b1',
    scene: 'park',
    cast: ['kumar', 'fritz', 'bello'],
    languages: ['de'],
    weathers: ['sunny', 'cloudy'],
    title: german('Welches Haustier passt zu mir?'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Kumar möchte ein eigenes Haustier, denn Lilith gehört ja Mia und Tom. Im Park trifft er Bauer Fritz, der mit dem Hund Bello spazieren geht.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kumar',
        mood: 'happy',
        text: german('Herr Fritz, Sie kennen sich doch mit Tieren aus! Ich will einen Hund. So einen wie Bello!'),
      },
      { kind: 'line', speaker: 'bello', sfx: 'bark', mood: 'happy', text: german('Wuff!') },
      {
        kind: 'line',
        speaker: 'fritz',
        text: german(
          'Langsam, junger Mann. Ein Hund ist wunderbar, aber er braucht viel Zeit. Zwei- bis dreimal am Tag Gassi gehen, bei jedem Wetter, auch um sechs Uhr morgens im Januar.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kumar',
        mood: 'worried',
        text: german('Um sechs Uhr? Oh nein, da schlafe ich noch. Und ich arbeite oft zehn Stunden am Tag.'),
      },
      {
        kind: 'line',
        speaker: 'fritz',
        text: german(
          'Siehst du. Dann wäre eine Katze vielleicht besser. Katzen sind unabhängiger und können ein paar Stunden allein bleiben. Nicht ohne Grund sind sie das beliebteste Haustier in Deutschland: Es gibt rund fünfzehn Millionen Katzen und etwa zehn Millionen Hunde.',
        ),
      },
      { kind: 'line', speaker: 'kumar', mood: 'curious', text: german('Und Kaninchen? Die sind klein und süß.') },
      {
        kind: 'line',
        speaker: 'fritz',
        text: german(
          'Viele denken, Kaninchen sind einfach. Aber sie brauchen viel Platz und mindestens einen Partner, denn allein werden sie krank vor Einsamkeit. Ein Kaninchen allein im kleinen Käfig ist Tierquälerei.',
        ),
      },
      { kind: 'line', speaker: 'kumar', text: german('Und Fische? Die machen keinen Lärm und keinen Dreck.') },
      {
        kind: 'line',
        speaker: 'fritz',
        mood: 'laughing',
        text: german(
          'Haha, keinen Dreck! Ein Aquarium muss jede Woche geputzt werden. Und bei dir zu Hause stapelt sich ja schon das Geschirr, hab ich gehört.',
        ),
      },
      {
        kind: 'line',
        speaker: 'fritz',
        mood: 'curious',
        text: german(
          'Was meinst du: Welches Tier passt zu jemandem, der viel arbeitet und in einer kleinen Wohnung lebt?',
        ),
      },
      {
        kind: 'reply',
        to: 'fritz',
        options: [
          german(
            'Vielleicht zwei Katzen, weil sie gut allein bleiben können und sich gegenseitig Gesellschaft leisten.',
          ),
          german('Ein Pferd, weil es gut in die Badewanne passt.'),
          german('Gar keins, weil Tiere im Winter nicht schlafen.'),
        ],
      },
      {
        kind: 'line',
        speaker: 'fritz',
        text: german(
          'Genau. Und frag vorher deinen Vermieter und denk an die Kosten: Futter, Tierarzt, Versicherung. Ein Tier ist kein Spielzeug, sondern ein Familienmitglied – oft für fünfzehn Jahre.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kumar',
        mood: 'happy',
        text: german('Zwei Katzen! Aber zuerst spüle ich mein Geschirr. Versprochen.'),
      },
      {
        kind: 'question',
        prompt: german('Warum passt ein Hund nicht gut zu Kumar?'),
        options: [
          german('Weil er viel arbeitet und morgens lange schläft'),
          german('Weil er Angst vor Hunden hat'),
          german('Weil Hunde in seiner Stadt verboten sind'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Welches Haustier ist in Deutschland am beliebtesten?'),
        options: [german('Die Katze'), german('Der Hund'), german('Das Kaninchen')],
      },
      {
        kind: 'question',
        prompt: german('Wie viele Hunde gibt es ungefähr in Deutschland?'),
        options: [german('Etwa zehn Millionen'), german('Etwa eine Million'), german('Etwa fünfzig Millionen')],
      },
      {
        kind: 'question',
        prompt: german('Was brauchen Kaninchen unbedingt?'),
        options: [
          german('Viel Platz und mindestens einen Partner'),
          german('Einen warmen Käfig für sich allein'),
          german('Jeden Tag einen langen Spaziergang'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was muss man bei einem Aquarium jede Woche machen?'),
        options: [german('Es putzen'), german('Die Fische baden'), german('Das Wasser wärmen')],
      },
      {
        kind: 'question',
        prompt: german('Wen soll Kumar vorher fragen?'),
        options: [german('Seinen Vermieter'), german('Seine Eltern'), german('Seinen Chef')],
      },
    ],
  },
  {
    id: 'b1-music',
    level: 'b1',
    scene: 'home',
    cast: ['jana', 'leo', 'oma'],
    languages: ['de'],
    title: german('Dubstep, Metal oder Schlager?'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Sonntagnachmittag bei Oma. Leo und Jana sind zum Kaffee da. Oma will Musik auflegen, und schon beginnt eine Diskussion.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        mood: 'happy',
        text: german(
          'Ich mache uns ein bisschen Schlager an. Da kann man mitsingen, und die Texte versteht man sofort. Liebe, Sonne, Sommer – das macht gute Laune!',
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        mood: 'laughing',
        text: german(
          'Haha, Oma, Schlager ist doch immer dasselbe: vier Akkorde und ein Herz aus Gold. Ich höre lieber Metal. Schnelle Gitarren, Doublebass am Schlagzeug, ehrliche Wut.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        mood: 'surprised',
        text: german('Ach, Junge, das ist doch nur Lärm! Da schreit einer, als hätte er Zahnschmerzen.'),
      },
      {
        kind: 'line',
        speaker: 'leo',
        text: german(
          'Das klingt nur aggressiv. Eine Studie aus Australien hat gezeigt, dass Metal-Fans nach dem Hören ruhiger und entspannter sind. Die Musik hilft, Stress und Ärger zu verarbeiten. Und Metal-Fans sind sehr friedlich – in Wacken feiern jedes Jahr ungefähr 85 000 Leute zusammen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german(
          'Ihr seid beide altmodisch. Dubstep ist die Zukunft! 140 Schläge pro Minute, und dann kommt der Drop – dieser tiefe, wackelnde Bass. Den spürt man im ganzen Körper.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        mood: 'curious',
        text: german('Ein Bass, der wackelt? Kind, und wo ist da die Melodie?'),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german(
          'Die Melodie ist nicht das Wichtigste. Beim Dubstep geht es um den Klang selbst. Ich programmiere die Sounds übrigens am Computer – das ist ein bisschen wie Code schreiben.',
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        mood: 'curious',
        text: german('{name}, sag du mal: Welche Musik ist die beste?'),
      },
      {
        kind: 'reply',
        to: 'leo',
        options: [
          german('Ich finde, jede Musik hat ihre Berechtigung. Es kommt auf die Stimmung und den Moment an.'),
          german('Die beste Musik ist eine Waschmaschine im Schleudergang.'),
          german('Ich höre Musik nur mit den Füßen.'),
        ],
      },
      {
        kind: 'line',
        speaker: 'oma',
        mood: 'happy',
        text: german(
          'Sehr diplomatisch! Also gut: jeder ein Lied. Erst mein Schlager, dann Leos Metal und zum Schluss Janas Wackelbass.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Eine Stunde später tanzt Oma zu Janas Dubstep, Leo summt den Schlager mit, und Jana gibt zu, dass das Gitarrensolo gar nicht so schlecht war.',
        ),
      },
      {
        kind: 'question',
        prompt: german('Warum mag Oma Schlager?'),
        options: [
          german('Weil man mitsingen kann und die Texte sofort versteht'),
          german('Weil die Musik besonders laut ist'),
          german('Weil Schlager sehr kompliziert ist'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was hat eine Studie über Metal-Fans gezeigt?'),
        options: [
          german('Dass sie nach dem Hören ruhiger sind'),
          german('Dass sie öfter streiten'),
          german('Dass sie schlechter schlafen'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wie viele Leute feiern ungefähr jedes Jahr in Wacken?'),
        options: [german('Etwa 85 000'), german('Etwa 8 500'), german('Etwa 850 000')],
      },
      {
        kind: 'question',
        prompt: german('Wie schnell ist Dubstep laut Jana?'),
        options: [german('140 Schläge pro Minute'), german('40 Schläge pro Minute'), german('400 Schläge pro Minute')],
      },
      {
        kind: 'question',
        prompt: german('Womit vergleicht Jana das Produzieren von Dubstep?'),
        options: [german('Mit Code schreiben'), german('Mit Kochen'), german('Mit Autofahren')],
      },
      {
        kind: 'question',
        prompt: german('Wie endet der Nachmittag?'),
        options: [
          german('Oma tanzt zu Dubstep, und alle sind zufrieden.'),
          german('Alle gehen wütend nach Hause.'),
          german('Oma verbietet jede Musik.'),
        ],
      },
    ],
  },
  {
    id: 'b2-favourite-food',
    level: 'b2',
    scene: 'square',
    cast: ['ali', 'fritz', 'mia'],
    languages: ['de'],
    weathers: ['sunny', 'cloudy'],
    title: german('Das Lieblingsessen der Deutschen'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Mittagspause auf dem Marktplatz. Mia schreibt für ihre Lokalzeitung einen Artikel über das Lieblingsessen der Deutschen und befragt zwei Experten: Ali vom Dönerladen an der Ecke und Bauer Fritz, der am Marktstand Kartoffeln verkauft.',
        ),
      },
      {
        kind: 'line',
        speaker: 'ali',
        mood: 'happy',
        text: german(
          'Ganz klar: der Döner! Mein Freund, schau dir die Schlange vor meinem Laden an. Schätzungen zufolge gibt es in Deutschland über 16 000 Dönerläden – mehr als Filialen aller großen Burgerketten zusammen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'fritz',
        text: german(
          'Ach was. Das Lieblingsessen der Deutschen ist und bleibt der Schweinebraten mit Knödeln. Oder ein ordentliches Schnitzel. Das hat schon mein Großvater gegessen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: german(
          'Interessanterweise sagen die Umfragen etwas anderes. Bei der Frage nach dem Lieblingsgericht landen seit Jahren Spaghetti Bolognese auf Platz eins, knapp vor Schnitzel und Rouladen. Und in Kantinen ist die Currywurst seit Jahrzehnten ganz vorne dabei.',
        ),
      },
      {
        kind: 'line',
        speaker: 'fritz',
        mood: 'surprised',
        text: german('Spaghetti? Ein italienisches Gericht? Meine Güte, wo soll das noch hinführen.'),
      },
      {
        kind: 'line',
        speaker: 'ali',
        mood: 'laughing',
        text: german(
          'Haha, Fritz, das ist doch das Schöne! Der Döner im Brot, wie man ihn hier kennt, wurde in den Siebzigerjahren in Berlin erfunden. Er ist so deutsch wie dein Braten.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'curious',
        text: german('Woran liegt es eurer Meinung nach, dass gerade solche Gerichte so beliebt sind?'),
      },
      {
        kind: 'line',
        speaker: 'ali',
        text: german(
          'Schnell, satt, bezahlbar. Die Leute haben eine halbe Stunde Pause und wollen etwas Warmes. Allerdings ist der Preis in den letzten Jahren von dreieinhalb auf fast acht Euro gestiegen: Fleisch, Energie, Miete – alles teurer.',
        ),
      },
      {
        kind: 'line',
        speaker: 'fritz',
        text: german(
          'Und bei Nudeln mit Soße weiß jedes Kind, was es bekommt. Vertrautheit, verstehst du? Was man als Kind gegessen hat, isst man ein Leben lang am liebsten.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'curious',
        text: german(
          '{name}, für meinen Artikel brauche ich noch eine dritte Stimme. Was ist deiner Meinung nach das typischste Gericht in Deutschland – und warum?',
        ),
      },
      {
        kind: 'reply',
        to: 'mia',
        options: [
          german(
            'Ich glaube, es gibt kein einzelnes typisches Gericht mehr. Die deutsche Küche ist durch Migration vielfältig geworden – der Döner gehört genauso dazu wie das Schnitzel.',
          ),
          german('Das typischste Gericht ist ein Fahrrad mit Senf, weil es so schnell ist.'),
          german('In Deutschland isst man grundsätzlich nur dienstags.'),
        ],
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'happy',
        text: german(
          'Perfekt, das wird mein Schlusssatz. Und jetzt habe ich Hunger. Ali, einmal mit allem – und Fritz, ein Kilo Kartoffeln für heute Abend.',
        ),
      },
      {
        kind: 'question',
        prompt: german('Wie viele Dönerläden gibt es Schätzungen zufolge in Deutschland?'),
        options: [german('Über 16 000'), german('Rund 1 600'), german('Über 160 000')],
      },
      {
        kind: 'question',
        prompt: german('Welches Gericht landet laut Umfragen auf Platz eins?'),
        options: [german('Spaghetti Bolognese'), german('Schweinebraten mit Knödeln'), german('Currywurst')],
      },
      {
        kind: 'question',
        prompt: german('Wo und wann wurde der Döner im Brot erfunden?'),
        options: [
          german('In den Siebzigerjahren in Berlin'),
          german('In den Fünfzigerjahren in Istanbul'),
          german('In den Neunzigerjahren in München'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Warum ist der Dönerpreis laut Ali gestiegen?'),
        options: [
          german('Weil Fleisch, Energie und Miete teurer geworden sind'),
          german('Weil die Portionen doppelt so groß sind'),
          german('Weil weniger Leute Döner essen'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wie erklärt Fritz die Beliebtheit einfacher Gerichte?'),
        options: [
          german('Mit Vertrautheit aus der Kindheit'),
          german('Mit Werbung im Fernsehen'),
          german('Mit niedrigen Preisen im Supermarkt'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Welches Gericht ist in Kantinen seit Jahrzehnten ganz vorne dabei?'),
        options: [german('Die Currywurst'), german('Die Rouladen'), german('Der Döner')],
      },
    ],
  },
  {
    id: 'b2-wine',
    level: 'b2',
    scene: 'cafe',
    cast: ['enzo', 'oma', 'albert'],
    languages: ['de'],
    title: german('Welcher Wein passt dazu?'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Oma feiert nächste Woche ihren achtzigsten Geburtstag mit einem Abendessen für zwölf Gäste. Enzo, der Pizzabäcker, hat in seiner Familie in der Toskana viel über Wein gelernt und berät sie gemeinsam mit Albert.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: german(
          'Es gibt drei Gänge: zuerst Spargel mit Sauce hollandaise, dann Entenbrust mit Rotkohl und zum Nachtisch Käse und Apfelstrudel. Und welchen Wein soll ich dazu servieren?',
        ),
      },
      {
        kind: 'line',
        speaker: 'enzo',
        mood: 'happy',
        text: german(
          'Che bello! Die wichtigste Regel: Wein und Essen sollen sich nicht gegenseitig erschlagen. Leichte Gerichte, leichte Weine. Kräftige Gerichte, kräftige Weine.',
        ),
      },
      {
        kind: 'line',
        speaker: 'albert',
        text: german(
          'Zum Spargel empfehle ich einen trockenen Silvaner oder Weißburgunder. Spargel ist heikel: Er lässt viele Weine metallisch schmecken, vor allem solche mit viel Gerbstoff.',
        ),
      },
      { kind: 'line', speaker: 'oma', mood: 'curious', text: german('Gerbstoff? Was ist das denn genau?') },
      {
        kind: 'line',
        speaker: 'enzo',
        text: german(
          'Die Tannine, Signora! Sie kommen aus den Schalen der roten Trauben und machen den Mund trocken, ein bisschen wie schwarzer Tee. Bei fettem Fleisch ist das perfekt, denn Fett macht die Tannine weich. Deshalb passt zur Ente ein Spätburgunder: fruchtig, nicht zu schwer.',
        ),
      },
      {
        kind: 'line',
        speaker: 'albert',
        text: german(
          'Und beim Nachtisch gilt eine Regel, die viele nicht kennen: Der Wein muss süßer sein als das Dessert. Sonst schmeckt er plötzlich sauer und dünn.',
        ),
      },
      {
        kind: 'line',
        speaker: 'enzo',
        text: german(
          'Zum Blauschimmelkäse ein edelsüßer Wein, eine Riesling-Auslese zum Beispiel. Salz und Süße – das ist wie ein Tanz.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        mood: 'curious',
        text: german(
          '{name}, du hast doch auch gut zugehört. Was würdest du servieren, wenn einer der Gäste ein scharfes Thai-Curry möchte?',
        ),
      },
      {
        kind: 'reply',
        to: 'oma',
        options: [
          german(
            'Am besten einen halbtrockenen Riesling: Die leichte Süße und die Säure mildern die Schärfe, und er hat wenig Alkohol.',
          ),
          german('Einen sehr schweren Rotwein mit 15 Prozent Alkohol, damit es richtig brennt.'),
          german('Zum Curry serviert man grundsätzlich nur Spülwasser.'),
        ],
      },
      {
        kind: 'line',
        speaker: 'albert',
        text: german('Korrekt. Alkohol verstärkt die Schärfe, Süße dämpft sie. Das ist schlicht Chemie.'),
      },
      {
        kind: 'line',
        speaker: 'oma',
        mood: 'happy',
        text: german(
          'Gut. Dann brauche ich für zwölf Leute sechs Flaschen Weißwein, sechs Flaschen Rotwein und zwei Flaschen Süßwein. Und eine Kiste Wasser für den Albert.',
        ),
      },
      {
        kind: 'question',
        prompt: german('Was ist laut Enzo die wichtigste Regel?'),
        options: [
          german('Wein und Essen sollen sich nicht gegenseitig überdecken.'),
          german('Zu Fleisch immer Weißwein.'),
          german('Je teurer der Wein, desto besser.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Warum ist Spargel beim Wein heikel?'),
        options: [
          german('Er lässt viele Weine metallisch schmecken.'),
          german('Er macht jeden Wein süßer.'),
          german('Er verträgt nur Rotwein.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Warum passt ein Rotwein mit Tanninen gut zu fettem Fleisch?'),
        options: [
          german('Weil das Fett die Tannine weich macht'),
          german('Weil die Tannine das Fleisch zarter machen'),
          german('Weil Fett den Alkohol verstärkt'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was gilt beim Dessertwein?'),
        options: [
          german('Der Wein muss süßer sein als das Dessert.'),
          german('Der Wein muss trockener sein als das Dessert.'),
          german('Zum Dessert trinkt man keinen Wein.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wie alt wird Oma?'),
        options: [german('Achtzig'), german('Siebzig'), german('Neunzig')],
      },
      {
        kind: 'question',
        prompt: german('Wie viele Flaschen Wein braucht Oma insgesamt?'),
        options: [german('Vierzehn'), german('Zwölf'), german('Sechs')],
      },
    ],
  },
  {
    id: 'b2-immigration-office',
    level: 'b2',
    scene: 'office',
    cast: ['kumar', 'mia', 'kim'],
    languages: ['de'],
    title: german('Auf der Ausländerbehörde'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Kumars Visum läuft in drei Wochen ab. Nach vier Monaten Wartezeit hat er endlich einen Termin bei der Ausländerbehörde bekommen: Dienstag, 8:15 Uhr, Zimmer 214. Mia begleitet ihn zur Unterstützung.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kumar',
        mood: 'worried',
        text: german(
          'Ich bin so nervös, Mia. Was ist, wenn ein Dokument fehlt? Dann muss ich wieder vier Monate warten!',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: german(
          'Wir haben gestern Abend alles zweimal kontrolliert. Reisepass, biometrisches Foto, Arbeitsvertrag, Mietvertrag, Meldebescheinigung, Nachweis der Krankenversicherung. Das passt.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Um 8:40 Uhr wird Kumars Wartenummer aufgerufen: 147. Frau Kim, die Sachbearbeiterin, blättert in seiner Akte.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        text: german(
          'Guten Morgen. Sie beantragen eine Blaue Karte EU. Ihr Bruttojahresgehalt liegt laut Arbeitsvertrag bei 52 000 Euro – damit erfüllen Sie die Gehaltsgrenze für IT-Fachkräfte. Haben Sie einen Nachweis über Ihren Hochschulabschluss?',
        ),
      },
      {
        kind: 'line',
        speaker: 'kumar',
        mood: 'surprised',
        text: german('Oh nein. Mein Bachelorzeugnis aus Bangalore … das liegt zu Hause im blauen Ordner.'),
      },
      {
        kind: 'line',
        speaker: 'kim',
        text: german(
          'Das ist kein Problem, solange Ihr Abschluss bereits als gleichwertig anerkannt ist. Sie können das Zeugnis innerhalb von zwei Wochen per E-Mail nachreichen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'curious',
        text: german(
          'Und was passiert, wenn das Visum abläuft, bevor die Karte fertig ist? Die Produktion dauert ja oft mehrere Wochen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        text: german(
          'Dann stelle ich ihm eine Fiktionsbescheinigung aus. Damit gilt sein bisheriger Aufenthalt als fortbestehend, und er darf weiterarbeiten und auch reisen – mit gewissen Einschränkungen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        mood: 'curious',
        text: german('Gut, dass Sie da sind. Haben Sie noch eine Frage zum Verfahren?'),
      },
      {
        kind: 'reply',
        to: 'kim',
        options: [
          german('Ja: Wie erfährt Herr Kumar, wann er die fertige Karte abholen kann?'),
          german('Ja: Darf ich die Blaue Karte auch in Grün bekommen?'),
          german('Nein, ich warte nur auf den Bus nach Bangalore.'),
        ],
      },
      {
        kind: 'line',
        speaker: 'kim',
        mood: 'happy',
        text: german(
          'Er bekommt einen Brief von der Bundesdruckerei mit einem PIN-Brief und einem Abholtermin. Die Gebühr beträgt 100 Euro, Sie können vorne am Automaten mit Karte zahlen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kumar',
        mood: 'happy',
        text: german('Danke! Mia, heute Abend koche ich für dich. Mein bestes Curry. Und danach spüle ich sogar.'),
      },
      {
        kind: 'question',
        prompt: german('Wann und wo ist Kumars Termin?'),
        options: [
          german('Am Dienstag um 8:15 Uhr in Zimmer 214'),
          german('Am Montag um 8:40 Uhr in Zimmer 147'),
          german('Am Freitag um 14 Uhr in Zimmer 241'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wie lange hat Kumar auf den Termin gewartet?'),
        options: [german('Vier Monate'), german('Drei Wochen'), german('Zwei Wochen')],
      },
      {
        kind: 'question',
        prompt: german('Welches Dokument hat Kumar vergessen?'),
        options: [german('Sein Bachelorzeugnis'), german('Seinen Reisepass'), german('Seinen Mietvertrag')],
      },
      {
        kind: 'question',
        prompt: german('Bis wann kann er das fehlende Dokument nachreichen?'),
        options: [german('Innerhalb von zwei Wochen'), german('Bis morgen früh'), german('Innerhalb von vier Monaten')],
      },
      {
        kind: 'question',
        prompt: german('Wozu dient die Fiktionsbescheinigung?'),
        options: [
          german('Sein Aufenthalt gilt als fortbestehend, bis die Karte fertig ist.'),
          german('Sie ersetzt seinen Reisepass dauerhaft.'),
          german('Sie erlaubt ihm, den Arbeitgeber zu wechseln.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wie hoch ist die Gebühr?'),
        options: [german('100 Euro'), german('52 Euro'), german('214 Euro')],
      },
    ],
  },
  {
    id: 'c1-social-media',
    level: 'c1',
    scene: 'flat',
    cast: ['becker', 'jana', 'selma'],
    languages: ['de'],
    title: german('Fluch oder Segen? Soziale Medien'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Herr Becker hat für seine Schule eine Podiumsdiskussion zum Thema „Soziale Medien – Fluch oder Segen?“ organisiert. Zur Vorbereitung trifft er sich mit Jana, die als Entwicklerin selbst an Apps arbeitet, und Selma, die als Krankenschwester in der Kinder- und Jugendpsychiatrie gearbeitet hat.',
        ),
      },
      {
        kind: 'line',
        speaker: 'becker',
        text: german(
          'In meiner zehnten Klasse schauen die Schüler im Schnitt über drei Stunden täglich aufs Handy. Wer morgens müde ist, war meist bis zwei Uhr nachts auf TikTok. Ich halte das für eine Entwicklung mit gravierenden Folgen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'selma',
        text: german(
          'Die Zahlen geben Ihnen recht. Einer Studie einer großen Krankenkasse zufolge nutzt etwa ein Viertel der Zehn- bis Siebzehnjährigen soziale Medien auf riskante Weise, ein kleiner Teil sogar krankhaft. In der Klinik habe ich Jugendliche erlebt, deren Selbstwertgefühl am Ende nur noch von Likes abhing.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german(
          'Wobei man vorsichtig sein muss: Dass Jugendliche, die viel online sind, häufiger depressiv sind, beweist noch keine Ursache. Es könnte ebenso gut sein, dass einsame oder bedrückte Jugendliche sich ins Netz zurückziehen. Korrelation ist nicht Kausalität.',
        ),
      },
      {
        kind: 'line',
        speaker: 'becker',
        mood: 'curious',
        text: german(
          'Aber Sie bestreiten doch nicht, dass die Plattformen bewusst so gebaut sind, dass man nicht aufhören kann?',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german(
          'Nein, das bestreite ich nicht. Endloses Scrollen, Push-Nachrichten, variable Belohnungen wie beim Spielautomaten – das Geschäftsmodell basiert auf Aufmerksamkeit, weil sich Werbung nach Verweildauer verkauft. Und Algorithmen, die auf Interaktion optimiert sind, bevorzugen nun einmal Inhalte, die empören. Das polarisiert die ganze Gesellschaft.',
        ),
      },
      {
        kind: 'line',
        speaker: 'selma',
        text: german(
          'Gleichzeitig darf man die Vorteile nicht unterschlagen. Jugendliche mit seltenen Krankheiten finden online Menschen, denen es genauso geht. Queere Jugendliche auf dem Land finden dort oft zum ersten Mal Anerkennung. Und bei Hochwasser oder anderen Katastrophen verbreiten sich Warnungen in Minuten.',
        ),
      },
      {
        kind: 'line',
        speaker: 'becker',
        text: german(
          'Australien hat soziale Medien für unter Sechzehnjährige inzwischen verboten. Wäre das auch für Deutschland ein gangbarer Weg?',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        mood: 'curious',
        text: german(
          'Ein Verbot klingt entschlossen, ist aber kaum durchsetzbar, ohne alle Nutzer zur Altersverifikation zu zwingen – mit erheblichen Folgen für den Datenschutz. {name}, wie würden Sie das Problem angehen?',
        ),
      },
      {
        kind: 'reply',
        to: 'jana',
        options: [
          german(
            'Ich würde eher bei den Plattformen ansetzen, etwa mit Auflagen für suchtfördernde Funktionen, und gleichzeitig Medienkompetenz in der Schule fest verankern, statt pauschal zu verbieten.',
          ),
          german('Ich würde das Internet einfach jeden Abend um acht Uhr für alle abschalten.'),
          german('Das Problem löst sich von selbst, sobald alle Handys gleichzeitig herunterfallen.'),
        ],
      },
      {
        kind: 'line',
        speaker: 'selma',
        text: german(
          'Das sehe ich ähnlich. Wer Jugendlichen nur das Handy wegnimmt, nimmt ihnen nicht das Bedürfnis nach Zugehörigkeit. Sie müssen lernen, warum ihnen der Feed so zusetzt.',
        ),
      },
      {
        kind: 'line',
        speaker: 'becker',
        mood: 'happy',
        text: german(
          'Dann haben wir unsere These für die Diskussion: Nicht die Technik an sich ist das Problem, sondern ein Geschäftsmodell, das von unserer Aufmerksamkeit lebt. Vielen Dank – und jetzt lege ich mein Handy demonstrativ in die Schublade.',
        ),
      },
      {
        kind: 'question',
        prompt: german('Wie viel Zeit verbringen Herrn Beckers Schüler im Schnitt täglich am Handy?'),
        options: [german('Über drei Stunden'), german('Etwa eine halbe Stunde'), german('Rund zehn Stunden')],
      },
      {
        kind: 'question',
        prompt: german('Welchen Anteil der Zehn- bis Siebzehnjährigen nennt Selma als riskante Nutzer?'),
        options: [german('Etwa ein Viertel'), german('Etwa die Hälfte'), german('Fast alle')],
      },
      {
        kind: 'question',
        prompt: german('Was meint Jana mit „Korrelation ist nicht Kausalität“?'),
        options: [
          german('Ein Zusammenhang beweist nicht, was Ursache und was Wirkung ist.'),
          german('Statistiken über soziale Medien sind grundsätzlich gefälscht.'),
          german('Depressionen haben nichts mit Jugendlichen zu tun.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Warum bevorzugen Algorithmen laut Jana empörende Inhalte?'),
        options: [
          german('Weil sie auf Interaktion optimiert sind und Empörung viel Interaktion erzeugt'),
          german('Weil die Entwickler selbst gern empört sind'),
          german('Weil empörende Inhalte weniger Speicher brauchen'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Welchen Nachteil eines Verbots nennt Jana?'),
        options: [
          german('Es wäre nur mit einer Altersverifikation für alle durchsetzbar, was den Datenschutz gefährdet.'),
          german('Es würde die Schulen zu viel Geld kosten.'),
          german('Es würde nur für Erwachsene gelten.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Welche These formuliert Herr Becker am Ende?'),
        options: [
          german('Das Problem ist ein Geschäftsmodell, das von Aufmerksamkeit lebt.'),
          german('Soziale Medien sollten sofort verboten werden.'),
          german('Die Technik selbst ist das eigentliche Übel.'),
        ],
      },
    ],
  },
  {
    id: 'c1-project',
    level: 'c1',
    scene: 'office',
    cast: ['kim', 'simon', 'jana'],
    languages: ['de'],
    title: german('Das Projekt gerät ins Wanken'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Montag, 9:00 Uhr, Krisensitzung. Das Team soll für einen Kunden ein Buchungssystem entwickeln, das am 1. März live gehen muss. Es ist Mitte Januar, das Projekt hängt sechs Wochen hinterher, und von den 240 000 Euro Budget sind bereits 180 000 verbraucht.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        text: german(
          'Ich will ehrlich sein: So kann ich das dem Kunden nicht präsentieren. Wie konnte es passieren, dass wir drei Viertel des Budgets ausgegeben, aber erst die Hälfte der Funktionen fertig haben?',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: german(
          'Ganz einfach: Der Kunde hat seit dem Projektstart vierzehn zusätzliche Anforderungen nachgeschoben. Jede für sich war klein, aber zusammen haben sie den Umfang um ein Drittel vergrößert. Ein klassischer Fall von schleichender Ausweitung des Projektumfangs.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german(
          'Und wir haben zu allem Ja gesagt, ohne den Zeitplan anzupassen. Das Problem ist nicht der Kunde, sondern dass wir kein sauberes Änderungsmanagement hatten.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        mood: 'curious',
        text: german('Was ist mit zusätzlichen Entwicklern? Ich könnte zwei Leute aus einem anderen Team abziehen.'),
      },
      {
        kind: 'line',
        speaker: 'simon',
        mood: 'worried',
        text: german(
          'Davor muss ich warnen. Schon in den Siebzigern hat Fred Brooks beschrieben, dass zusätzliches Personal ein verspätetes Projekt meist noch weiter verzögert: Die Neuen müssen eingearbeitet werden, und mit jeder Person wächst der Abstimmungsaufwand überproportional.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german(
          'Damit stehen wir ja nicht allein da. Einer viel zitierten Studie zufolge wird nur etwa ein Drittel aller IT-Projekte in Zeit, Budget und vollem Umfang abgeschlossen. Rund die Hälfte überzieht, und knapp ein Fünftel scheitert ganz.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        text: german(
          'Statistik tröstet den Kunden wenig. Also: Wir können Zeit, Budget oder Umfang verändern. Den Termin hat der Kunde vertraglich festgelegt, und mehr Geld gibt es nicht. {name}, Sie haben die Unterlagen gelesen – wie würden Sie vorgehen?',
        ),
      },
      {
        kind: 'reply',
        to: 'kim',
        options: [
          german(
            'Ich würde mit dem Kunden priorisieren, welche Funktionen zum 1. März unverzichtbar sind, diese als erste Version ausliefern und den Rest in einer zweiten Phase nachreichen.',
          ),
          german('Ich würde sechs neue Entwickler einstellen und hoffen, dass es schneller geht.'),
          german('Ich würde den Kalender verstecken, damit niemand merkt, dass schon März ist.'),
        ],
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: german(
          'Einverstanden. Ich erstelle bis Mittwoch eine Liste aller Funktionen mit Aufwandsschätzung, sortiert nach „muss“, „sollte“ und „kann“. Und ab sofort geht jede Änderung über eine schriftliche Freigabe mit Folgenabschätzung.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german(
          'Und wir arbeiten in Sprints von zwei Wochen, mit einer Vorführung beim Kunden am Ende jedes Sprints. Dann sieht er früh, was wir liefern, und Überraschungen gibt es nicht erst im Februar.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        mood: 'happy',
        text: german(
          'Gut. Dann telefoniere ich heute um 14 Uhr mit dem Kunden. Wer das Gespräch vorbereitet, bekommt meinen Respekt – und einen Kaffee.',
        ),
      },
      {
        kind: 'question',
        prompt: german('Wie viel vom Budget ist bereits verbraucht?'),
        options: [
          german('180 000 von 240 000 Euro'),
          german('120 000 von 240 000 Euro'),
          german('240 000 von 180 000 Euro'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was ist laut Simon die Hauptursache der Verzögerung?'),
        options: [
          german('Vierzehn nachträgliche Anforderungen des Kunden'),
          german('Krankheitsfälle im Team'),
          german('Ein Serverausfall im Dezember'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Warum rät Simon von zusätzlichen Entwicklern ab?'),
        options: [
          german('Weil Einarbeitung und Abstimmungsaufwand das Projekt weiter verzögern'),
          german('Weil die anderen Teams keine Zeit haben'),
          german('Weil der Kunde keine neuen Gesichter möchte'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Welcher Anteil der IT-Projekte wird laut der Studie vollständig erfolgreich abgeschlossen?'),
        options: [german('Etwa ein Drittel'), german('Etwa die Hälfte'), german('Knapp ein Fünftel')],
      },
      {
        kind: 'question',
        prompt: german('Welche der drei Größen will das Team verändern?'),
        options: [german('Den Umfang'), german('Den Termin'), german('Das Budget')],
      },
      {
        kind: 'question',
        prompt: german('Wie lange dauert ein Sprint nach Janas Vorschlag?'),
        options: [german('Zwei Wochen'), german('Zwei Monate'), german('Zwei Tage')],
      },
    ],
  },
  {
    id: 'c2-court',
    level: 'c2',
    scene: 'office',
    cast: ['paul', 'robert', 'albert'],
    languages: ['de'],
    title: german('Die Verhandlung'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Amtsgericht, Sitzungssaal 3, Donnerstag, 10:30 Uhr. Richter Paul verhandelt eine Zivilsache: Der Handwerker Robert verklagt Albert auf Zahlung des restlichen Werklohns von 3 800 Euro für ein neu gefliestes Badezimmer. Albert verweigert die Zahlung wegen angeblicher Mängel.',
        ),
      },
      {
        kind: 'line',
        speaker: 'paul',
        text: german(
          'Ich eröffne die Sitzung. Herr Robert, Sie sind der Kläger. Fassen Sie Ihren Standpunkt bitte kurz zusammen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'robert',
        text: german(
          'Bad ist seit August fertig. Fliesen, Dusche, Armaturen – alles nach Auftrag. Herr Albert hat zwei Drittel bezahlt, den Rest nicht. Seit drei Monaten keine Reaktion auf meine Rechnungen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'albert',
        mood: 'angry',
        text: german(
          'Weil die Arbeit mangelhaft ist! In der Dusche bleibt das Wasser stehen, weil das Gefälle zum Abfluss falsch berechnet wurde. Ich habe das Herrn Robert schriftlich mitgeteilt und ihm eine Frist zur Nachbesserung gesetzt. Er hat sie verstreichen lassen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'robert',
        text: german(
          'Frist? Ich hab einen Brief bekommen, in dem stand, dass die Fugen „farblich unbefriedigend“ seien. Von der Dusche stand da nichts.',
        ),
      },
      {
        kind: 'line',
        speaker: 'paul',
        text: german(
          'Damit wären wir bei der entscheidenden Frage. Herr Albert, Sie nutzen das Badezimmer seit August täglich, ohne die Leistung je ausdrücklich zurückgewiesen zu haben. Das kann als Abnahme gewertet werden. Nach der Abnahme liegt die Beweislast für behauptete Mängel bei Ihnen, nicht beim Handwerker.',
        ),
      },
      {
        kind: 'line',
        speaker: 'albert',
        mood: 'surprised',
        text: german('Bei mir? Das Wasser steht doch für jedermann sichtbar in der Duschwanne!'),
      },
      {
        kind: 'line',
        speaker: 'paul',
        text: german(
          'Wir haben heute jemanden als Zeugen geladen, der Herrn Albert in der fraglichen Zeit besucht hat. {name}, Sie sind zur Wahrheit verpflichtet. Was haben Sie im Bad beobachtet?',
        ),
      },
      {
        kind: 'reply',
        to: 'paul',
        options: [
          german(
            'Nach dem Duschen stand tatsächlich ein, zwei Zentimeter Wasser in der Ecke gegenüber dem Abfluss. Ob das an der Neigung oder an einem verstopften Abfluss lag, kann ich allerdings nicht beurteilen.',
          ),
          german(
            'Ich habe nichts gesehen, aber ich bin mir sicher, dass Herr Robert schuld ist, weil er so grimmig schaut.',
          ),
          german('Im Bad stand ein Pferd, das hat das ganze Wasser getrunken.'),
        ],
      },
      {
        kind: 'line',
        speaker: 'paul',
        text: german(
          'Danke, das war eine sachliche Aussage, die zwischen Beobachtung und Bewertung unterscheidet. Für die Ursache bräuchten wir ein Sachverständigengutachten. Das würde etwa 2 000 Euro kosten und mehrere Monate dauern – bei einem Streitwert von 3 800 Euro ein ziemliches Missverhältnis.',
        ),
      },
      {
        kind: 'line',
        speaker: 'paul',
        text: german(
          'Ich schlage den Parteien deshalb einen Vergleich vor: Herr Robert prüft und behebt den Abfluss binnen vierzehn Tagen auf eigene Kosten. Herr Albert zahlt sofort 3 000 Euro und die restlichen 800 Euro nach erfolgreicher Nachbesserung. Die Kosten des Rechtsstreits werden gegeneinander aufgehoben.',
        ),
      },
      {
        kind: 'line',
        speaker: 'robert',
        text: german('Hm. Wenn’s nur der Abfluss ist – einverstanden. Mach ich nächsten Dienstag.'),
      },
      {
        kind: 'line',
        speaker: 'albert',
        text: german(
          'Na schön. Ich bestehe allerdings auf einer Widerrufsfrist, um das mit meinem Anwalt zu besprechen. Und auf einer Abnahme in schriftlicher Form. Ordnung muss sein.',
        ),
      },
      {
        kind: 'question',
        prompt: german('Worum geht es in dem Verfahren?'),
        options: [
          german('Um den restlichen Werklohn für ein gefliestes Bad'),
          german('Um einen Wasserschaden in der Nachbarwohnung'),
          german('Um eine fristlose Kündigung'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Warum liegt die Beweislast laut Richter Paul bei Albert?'),
        options: [
          german('Weil er das Bad seit August nutzt, was als Abnahme gewertet werden kann'),
          german('Weil er der Kläger ist'),
          german('Weil er die Rechnung schon vollständig bezahlt hat'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was stand laut Robert in Alberts Brief?'),
        options: [
          german('Dass die Fugen farblich unbefriedigend seien'),
          german('Dass das Wasser in der Dusche stehe'),
          german('Dass die Armaturen fehlten'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Warum hält der Richter ein Gutachten für unverhältnismäßig?'),
        options: [
          german('Weil es teuer und langwierig wäre im Verhältnis zum Streitwert'),
          german('Weil die Ursache schon eindeutig feststeht'),
          german('Weil Gutachten im Zivilprozess unzulässig sind'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was sieht der Vergleich vor?'),
        options: [
          german('3 000 Euro sofort und 800 Euro nach der Nachbesserung'),
          german('Den vollen Betrag sofort ohne Nachbesserung'),
          german('Eine Halbierung des Werklohns'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was bedeutet es, dass die Kosten des Rechtsstreits gegeneinander aufgehoben werden?'),
        options: [
          german('Jede Partei trägt ihre eigenen Kosten, die Gerichtskosten werden geteilt.'),
          german('Der Verlierer zahlt alles.'),
          german('Das Gericht übernimmt sämtliche Kosten.'),
        ],
      },
    ],
  },
  {
    id: 'c2-language-app',
    level: 'c2',
    scene: 'cafe',
    cast: ['jana', 'simon', 'kumar'],
    languages: ['de'],
    title: german('Eine App zum Sprachenlernen'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Jana und Simon wollen mit einer eigenen App Menschen beim Sprachenlernen helfen. Im Café besprechen sie das Konzept mit Kumar, der seit einem Jahr Deutsch lernt und schon ein halbes Dutzend Apps ausprobiert – und wieder gelöscht – hat.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kumar',
        text: german(
          'Ehrlich gesagt: Alle Apps funktionieren die ersten zwei Wochen. Dann vergisst man einen Tag, die Serie ist weg, und man hat keine Lust mehr. Nach einem Monat habe ich jede wieder gelöscht.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german(
          'Damit bist du branchentypisch. Bei Lern-Apps nutzen nach dreißig Tagen oft nur noch wenige Prozent der Leute die App regelmäßig. Das Problem ist nicht der Einstieg, sondern das Durchhalten.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: german(
          'Und genau da setzt die Lernpsychologie an. Ebbinghaus hat schon im 19. Jahrhundert die Vergessenskurve beschrieben: Ohne Wiederholung ist nach einem Tag deutlich mehr als die Hälfte neuer Wörter wieder weg. Wiederholt man in wachsenden Abständen – nach einem Tag, drei Tagen, einer Woche –, festigt sich das Wissen mit einem Bruchteil des Aufwands.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kumar',
        mood: 'curious',
        text: german('Und die Serien und Punkte? Die sollen doch motivieren.'),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german(
          'Spielelemente sind ein zweischneidiges Schwert. Sie erzeugen äußere Motivation, und die kann die innere geradezu verdrängen: Irgendwann lernst du nicht mehr, um Deutsch zu können, sondern um die Serie nicht zu verlieren. Wer dann einmal reißt, hat keinen Grund mehr weiterzumachen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: german(
          'Deshalb schlage ich vor, Fortschritt an dem zu messen, was man tatsächlich kann: Wie viele Wörter sitzen dauerhaft, welche Gespräche bewältigt man schon? Und eine verpasste Woche darf nicht bestraft werden, sondern sollte einen sanften Wiedereinstieg auslösen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kumar',
        text: german(
          'Was mir am meisten fehlt, sind Geschichten. Einzelne Wörter vergesse ich, aber wenn ich ein Wort in einer witzigen Situation gelernt habe, mit Figuren, die ich mag, bleibt es hängen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german(
          'Technisch ist das machbar: Geschichten, in die gezielt die Wörter eingebaut werden, die jemand zuletzt falsch hatte. Allerdings speichern wir dann sehr detaillierte Lerndaten. Nach der Datenschutz-Grundverordnung brauchen wir dafür eine klare Rechtsgrundlage, Datensparsamkeit und am besten eine Verarbeitung direkt auf dem Gerät.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        mood: 'curious',
        text: german(
          'Sie sind unser zweiter Testnutzer. Wenn Sie eine einzige Funktion priorisieren müssten – welche wäre das und warum?',
        ),
      },
      {
        kind: 'reply',
        to: 'simon',
        options: [
          german(
            'Ich würde mit kurzen Geschichten beginnen, die gezielt meine Fehler wiederholen, weil Kontext und Wiederholung zusammen am meisten bewirken – und erst danach Spielelemente ergänzen.',
          ),
          german('Ich hätte am liebsten eine Funktion, die mir die Sprache über Nacht ins Gehirn lädt.'),
          german('Das Wichtigste ist, dass die App möglichst viele Benachrichtigungen pro Stunde schickt.'),
        ],
      },
      {
        kind: 'line',
        speaker: 'jana',
        mood: 'happy',
        text: german(
          'Dann ist das unser minimal funktionsfähiges Produkt: Geschichten plus Wiederholung in Abständen. In acht Wochen testen wir eine erste Version mit fünfzig Nutzern und vergleichen, wer nach dreißig Tagen noch dabei ist.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kumar',
        mood: 'happy',
        text: german(
          'Und ich will eine Katze in der App. Eine, die Fisch mag und schnurrt, wenn man etwas richtig macht.',
        ),
      },
      {
        kind: 'question',
        prompt: german('Warum hat Kumar bisher jede App gelöscht?'),
        options: [
          german('Weil er nach einer verlorenen Serie die Motivation verloren hat'),
          german('Weil die Apps zu teuer waren'),
          german('Weil sein Handy keinen Speicherplatz mehr hatte'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was beschreibt die Vergessenskurve von Ebbinghaus?'),
        options: [
          german('Dass man ohne Wiederholung schon nach einem Tag mehr als die Hälfte vergisst'),
          german('Dass man im Alter schneller lernt'),
          german('Dass man morgens besser lernt als abends'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Welche Gefahr sieht Jana bei Spielelementen?'),
        options: [
          german('Äußere Motivation kann die innere verdrängen.'),
          german('Sie machen die App zu langsam.'),
          german('Sie sind datenschutzrechtlich verboten.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wie soll die App laut Simon mit einer verpassten Woche umgehen?'),
        options: [
          german('Mit einem sanften Wiedereinstieg statt einer Strafe'),
          german('Mit dem Löschen des Fortschritts'),
          german('Mit einer Erinnerung jede Stunde'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was fordert die Datenschutz-Grundverordnung laut Jana unter anderem?'),
        options: [
          german('Eine Rechtsgrundlage und Datensparsamkeit'),
          german('Dass alle Daten öffentlich sind'),
          german('Dass Apps nur offline funktionieren dürfen'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wie soll die erste Version getestet werden?'),
        options: [
          german('In acht Wochen mit fünfzig Nutzern'),
          german('In fünfzig Wochen mit acht Nutzern'),
          german('Sofort mit allen Kunden'),
        ],
      },
    ],
  },
  {
    id: 'b2-police',
    level: 'b2',
    scene: 'office',
    cast: ['sabine', 'tom'],
    languages: ['de'],
    title: german('Auf dem Polizeirevier'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Heute Morgen um 7:40 Uhr ist an der Kreuzung Goethestraße und Bahnhofstraße etwas passiert, das man kaum beschreiben kann: {name} fuhr mit dem Fahrrad zur Arbeit, als ein weißer Lieferwagen ohne zu blinken rechts abbog. {name} machte eine Vollbremsung. Ein E-Roller-Fahrer, der dicht dahinter fuhr, wich aus, streifte ein parkendes rotes Auto und riss dabei den Außenspiegel ab. Berührt hat {name} niemanden.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Zwei Stunden später sitzt {name} auf dem Polizeirevier. Polizeiobermeisterin Sabine nimmt die Aussage auf.',
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: german(
          'Guten Tag. Sie sind hier, weil Sie an einem Unfall beteiligt waren. Noch wirft Ihnen niemand etwas vor. Erzählen Sie mir bitte in Ruhe, was an der Kreuzung passiert ist.',
        ),
      },
      {
        kind: 'reply',
        to: 'sabine',
        options: [
          german(
            'Also … ein Lieferwagen ist abgebogen, ohne zu blinken, und ich musste sehr stark bremsen. Hinter mir ist dann ein Roller gegen ein Auto gefahren.',
          ),
          german('Ich bin mit dem Auto gegen einen Lieferwagen gefahren.'),
          german('Ich war heute Morgen gar nicht an der Kreuzung.'),
        ],
      },
      {
        kind: 'line',
        speaker: 'sabine',
        mood: 'curious',
        text: german('Hm. Und welche Farbe hatte Ihre Ampel, als Sie in die Kreuzung gefahren sind?'),
      },
      {
        kind: 'reply',
        to: 'sabine',
        options: [
          german('Sie war grün.'),
          german('Sie war rot, aber nur ein bisschen.'),
          german('Daran erinnere ich mich nicht, ich habe auf mein Handy geschaut.'),
        ],
      },
      {
        kind: 'line',
        speaker: 'sabine',
        mood: 'neutral',
        text: german(
          'Seltsam. Der Fahrer des E-Rollers sagt etwas ganz anderes. Er behauptet, Sie seien bei Rot gefahren und hätten dann ohne Grund mitten auf der Kreuzung gebremst.',
        ),
      },
      {
        kind: 'narration',
        lights: 'lamp',
        sfx: 'hum',
        faces: { sabine: 'angry' },
        text: german(
          'Sabine steht auf und lässt die Jalousien herunter. Das Deckenlicht geht aus, nur die Lampe über dem Tisch brennt noch. Sie setzt sich wieder, legt einen dicken Ordner auf den Tisch und schaut {name} lange schweigend an.',
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        mood: 'angry',
        text: german(
          'Ich frage Sie jetzt noch einmal, und ich rate Ihnen, genau zu überlegen. Eine falsche Aussage ist kein Kavaliersdelikt. Um wie viel Uhr waren Sie an der Kreuzung?',
        ),
      },
      {
        kind: 'reply',
        to: 'sabine',
        options: [
          german('Um 7:40 Uhr, wie ich gesagt habe. Ich war auf dem Weg zur Arbeit.'),
          german('Ungefähr um zehn Uhr abends, glaube ich.'),
          german('Das sage ich nur, wenn Sie das Licht wieder anmachen.'),
        ],
      },
      {
        kind: 'line',
        speaker: 'sabine',
        mood: 'angry',
        text: german(
          'Der Mann auf dem Roller hat ein gebrochenes Handgelenk. Der Spiegel an dem roten Auto kostet 600 Euro. Wenn Sie bei Rot gefahren sind, ist das Ihr Problem. Also: Warum haben Sie gebremst?',
        ),
      },
      {
        kind: 'reply',
        to: 'sabine',
        options: [
          german('Weil der Lieferwagen plötzlich vor mir abgebogen ist. Sonst wäre ich direkt in ihn hineingefahren.'),
          german('Einfach so. Ich bremse gern auf Kreuzungen.'),
          german('Weil meine Ampel rot war, wie der Rollerfahrer sagt.'),
        ],
      },
      {
        kind: 'line',
        speaker: 'sabine',
        mood: 'angry',
        text: german('Das sagen Sie. Aber einen Zeugen haben Sie nicht, oder? Wer soll Ihnen das glauben?'),
      },
      {
        kind: 'narration',
        sfx: 'knock',
        enters: ['tom'],
        text: german(
          'In diesem Moment klopft es. Ein Kollege öffnet die Tür, und Tom kommt herein, noch in seiner Bäckerschürze, mit einem Handy in der Hand.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        text: german(
          'Entschuldigung, ich bin Tom. Ich arbeite in der Bäckerei direkt an der Kreuzung und habe alles gesehen. Darf ich meine Aussage machen?',
        ),
      },
      { kind: 'line', speaker: 'sabine', mood: 'surprised', text: german('Sie waren Zeuge? Bitte, setzen Sie sich.') },
      {
        kind: 'line',
        speaker: 'tom',
        text: german(
          'Ich stand um 7:40 Uhr hinter der Theke am Fenster. Die Ampel für die Bahnhofstraße war grün, für Fahrräder und für den Lieferwagen. Der Lieferwagen ist rechts abgebogen, ohne zu blinken und ohne in den Spiegel zu schauen, und hat dem Fahrrad die Vorfahrt genommen. Wer geradeaus fährt, hat dort Vorrang.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        text: german(
          'Der E-Roller ist viel zu dicht hinter dem Fahrrad gefahren, mit höchstens einem Meter Abstand. Als vorne gebremst wurde, konnte er nicht mehr anhalten, ist nach links ausgewichen und hat das rote Auto gestreift. Den Lieferwagen hat er gar nicht gesehen, weil er auf sein Handy geschaut hat.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'happy',
        text: german(
          'Und unsere Bäckerei hat eine Kamera über dem Eingang. Mein Chef hat Ihnen das Video schon per E-Mail geschickt.',
        ),
      },
      {
        kind: 'narration',
        lights: 'on',
        faces: { sabine: 'neutral' },
        text: german(
          'Sabine schaut auf ihren Bildschirm, dann zieht sie die Jalousien wieder hoch. Das Licht geht an, und plötzlich wirkt der Raum gar nicht mehr so bedrohlich.',
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: german(
          'Das Video bestätigt Ihre Aussage. Entschuldigen Sie bitte meinen Ton vorhin. Wenn zwei Aussagen sich widersprechen, muss ich prüfen, ob jemand lügt – und manchmal geht das nur mit etwas Druck. Sie können gehen. Gegen den Fahrer des Lieferwagens wird ermittelt.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'happy',
        text: german(
          'Komm, {name}. Nach so einem Morgen brauchst du erst einmal einen Kaffee und eine Brezel. Geht aufs Haus.',
        ),
      },
      {
        kind: 'question',
        prompt: german('Warum musste {name} an der Kreuzung so stark bremsen?'),
        options: [
          german('Weil ein Lieferwagen ohne zu blinken rechts abgebogen ist'),
          german('Weil die Ampel plötzlich rot wurde'),
          german('Weil ein Hund auf die Straße gelaufen ist'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was behauptet der Fahrer des E-Rollers?'),
        options: [
          german('Dass {name} bei Rot gefahren ist und ohne Grund gebremst hat'),
          german('Dass der Lieferwagen zu schnell war'),
          german('Dass er selbst bei Rot gefahren ist'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was verändert sich, als Sabine ernster wird?'),
        options: [
          german('Sie lässt die Jalousien herunter, und nur noch die Lampe über dem Tisch brennt.'),
          german('Sie ruft ihren Chef an.'),
          german('Sie öffnet das Fenster.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Warum konnte der E-Roller nicht rechtzeitig anhalten?'),
        options: [
          german('Weil er zu dicht hinter dem Fahrrad fuhr und auf sein Handy schaute'),
          german('Weil seine Bremsen kaputt waren'),
          german('Weil die Straße nass war'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wie viel kostet der Außenspiegel des roten Autos?'),
        options: [german('600 Euro'), german('60 Euro'), german('6 000 Euro')],
      },
      {
        kind: 'question',
        prompt: german('Was beweist schließlich, dass {name} die Wahrheit sagt?'),
        options: [
          german('Das Video der Kamera über dem Eingang der Bäckerei'),
          german('Ein Foto des Rollerfahrers'),
          german('Die Aussage des Lieferwagenfahrers'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wie erklärt Sabine ihr strenges Verhalten?'),
        options: [
          german('Bei widersprüchlichen Aussagen muss sie prüfen, ob jemand lügt.'),
          german('Sie hatte einen schlechten Tag.'),
          german('Sie kennt {name} schon von früher.'),
        ],
      },
    ],
  },
  {
    id: 'b1-fuse',
    level: 'b1',
    scene: 'flat',
    cast: ['mia', 'kumar', 'robert'],
    languages: ['de'],
    title: german('Die Sicherung ist raus'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Dienstagabend, 19:45 Uhr. Kumar kocht in der WG-Küche ein Curry. Der Wasserkocher läuft, die Mikrowelle taut Reis auf, und im Bad wäscht die Waschmaschine gerade bei 60 Grad. Mia föhnt sich im Flur die Haare.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kumar',
        mood: 'happy',
        text: german('In zehn Minuten ist das Essen fertig! Heute nicht so scharf, versprochen.'),
      },
      {
        kind: 'narration',
        sfx: 'fuse',
        lights: 'off',
        text: german(
          'Plötzlich knallt es leise im Flur. Mit einem Schlag ist alles still: kein Licht, kein Föhn, keine Waschmaschine. Die ganze Wohnung ist dunkel.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'surprised',
        text: german('Hey! Was ist denn jetzt passiert? Ich sehe gar nichts mehr!'),
      },
      {
        kind: 'line',
        speaker: 'kumar',
        mood: 'worried',
        text: german(
          'Ich war das nicht! Ich habe nur den Wasserkocher angemacht … und die Mikrowelle … Ist das ein Stromausfall in der ganzen Stadt?',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: german(
          'Nein, bei den Nachbarn gegenüber brennt Licht. Ich glaube, die Sicherung ist rausgeflogen. Mach mal die Taschenlampe an deinem Handy an. Der Sicherungskasten ist im Flur neben der Tür.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Im grauen Sicherungskasten sind zwölf kleine schwarze Schalter. Einer zeigt nach unten, alle anderen nach oben. Darauf steht in kleiner Schrift: Küche.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'curious',
        text: german('Du kennst dich doch ein bisschen aus. Was sollen wir zuerst machen?'),
      },
      {
        kind: 'reply',
        to: 'mia',
        options: [
          german('Zuerst ein paar Geräte ausschalten und dann den Schalter wieder nach oben drücken.'),
          german('Wir sollten den Sicherungskasten mit Wasser putzen.'),
          german('Am besten machen wir alle Geräte gleichzeitig noch einmal an.'),
        ],
      },
      {
        kind: 'narration',
        lights: 'on',
        text: german('Kumar schaltet nur den Föhn aus und drückt den Schalter nach oben. Das Licht geht wieder an.'),
      },
      {
        kind: 'line',
        speaker: 'kumar',
        mood: 'happy',
        text: german('Ja! Ich bin ein Elektriker! Dann mache ich schnell den Wasserkocher wieder an …'),
      },
      {
        kind: 'narration',
        sfx: 'fuse',
        lights: 'off',
        text: german('Klick. Nach drei Sekunden ist es wieder dunkel.'),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'angry',
        text: german(
          'Kumar! Okay, jetzt reicht es. Ich rufe den Handwerker an. Robert hat letztes Jahr auch unsere Heizung repariert.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: german(
          'Hallo Robert, hier ist Mia. Entschuldige die späte Störung. Bei uns fliegt in der Küche immer wieder die Sicherung raus. Kannst du heute noch vorbeikommen?',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Robert sagt, er kann um halb neun da sein. Der Notdienst am Abend kostet 60 Euro Anfahrt und 45 Euro pro Stunde. Mia seufzt und sagt ja.',
        ),
      },
      {
        kind: 'narration',
        sfx: 'knock',
        enters: ['robert'],
        text: german(
          'Um 20:35 Uhr klopft es. Robert steht mit seiner Werkzeugtasche und einer großen Stirnlampe vor der Tür.',
        ),
      },
      {
        kind: 'line',
        speaker: 'robert',
        text: german('’n Abend. Wo ist der Kasten? … Aha. Was lief alles, als es geknallt hat?'),
      },
      {
        kind: 'line',
        speaker: 'kumar',
        mood: 'sad',
        text: german('Der Wasserkocher, die Mikrowelle, die Waschmaschine und der Föhn. Leider alles gleichzeitig.'),
      },
      {
        kind: 'line',
        speaker: 'robert',
        text: german(
          'Na also. Alles auf einem Stromkreis. Eine Sicherung hat 16 Ampere, das sind höchstens 3 600 Watt. Wasserkocher 2 000, Waschmaschine beim Heizen auch 2 000, Mikrowelle 900. Zu viel. Die Sicherung macht genau, was sie soll: Sie schützt die Kabel, damit nichts brennt.',
        ),
      },
      {
        kind: 'narration',
        lights: 'on',
        text: german(
          'Robert zieht den Stecker der Waschmaschine, drückt den Schalter nach oben, und das Licht bleibt an. Er schreibt eine Rechnung über 82,50 Euro.',
        ),
      },
      {
        kind: 'line',
        speaker: 'robert',
        text: german(
          'Waschmaschine nur, wenn in der Küche nichts Großes läuft. Oder ich lege euch einen eigenen Stromkreis fürs Bad. Kostet aber. Überlegt’s euch.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kumar',
        mood: 'happy',
        text: german(
          'Danke, Robert! Möchtest du ein bisschen Curry? Es ist jetzt kalt, aber die Mikrowelle … ach nein, lieber nicht.',
        ),
      },
      {
        kind: 'question',
        prompt: german('Welche Geräte liefen, als die Sicherung rausflog?'),
        options: [
          german('Wasserkocher, Mikrowelle, Waschmaschine und Föhn'),
          german('Nur der Fernseher und der Computer'),
          german('Der Kühlschrank und der Herd'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Woran erkennt Mia, dass es kein Stromausfall in der ganzen Stadt ist?'),
        options: [
          german('Bei den Nachbarn gegenüber brennt Licht.'),
          german('Das Radio meldet es nicht.'),
          german('Ihr Handy funktioniert noch.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Welche Farbe haben die Schalter im Sicherungskasten?'),
        options: [german('Schwarz'), german('Rot'), german('Grau')],
      },
      {
        kind: 'question',
        prompt: german('Warum fliegt die Sicherung beim zweiten Mal wieder raus?'),
        options: [
          german('Weil Kumar den Wasserkocher wieder anmacht'),
          german('Weil Mia den Föhn anmacht'),
          german('Weil Robert am Kasten arbeitet'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wie viel Watt hält eine Sicherung mit 16 Ampere laut Robert höchstens aus?'),
        options: [german('3 600 Watt'), german('900 Watt'), german('16 000 Watt')],
      },
      {
        kind: 'question',
        prompt: german('Wozu ist die Sicherung laut Robert da?'),
        options: [
          german('Sie schützt die Kabel, damit nichts brennt.'),
          german('Sie spart Strom in der Nacht.'),
          german('Sie macht das Licht heller.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wann kommt Robert an?'),
        options: [german('Um 20:35 Uhr'), german('Um 19:45 Uhr'), german('Um 22:00 Uhr')],
      },
    ],
  },
  {
    id: 'a2-forest',
    level: 'a2',
    scene: 'forest',
    cast: ['leo', 'bello', 'bird', 'deer', 'fox'],
    languages: ['de'],
    weathers: ['sunny', 'cloudy'],
    title: german('Psst! Ein Morgen im Wald'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Es ist halb sechs am Morgen. Leo geht mit Bello und dir in den Wald. Es ist noch kühl, und über dem Weg liegt weißer Nebel.',
        ),
      },
      {
        kind: 'narration',
        enters: ['bird'],
        sfx: 'tweet',
        text: german('In den Bäumen singen schon die ersten Vögel.'),
      },
      { kind: 'line', speaker: 'bird', mood: 'happy', text: german('Piep, piep, piep!') },
      {
        kind: 'line',
        speaker: 'leo',
        text: german(
          'Hörst du das, {name}? Die Vögel singen jeden Morgen um diese Zeit. So sagen sie: Das ist mein Baum!',
        ),
      },
      { kind: 'line', speaker: 'bello', mood: 'happy', text: german('Wuff! Wuff!') },
      {
        kind: 'line',
        speaker: 'leo',
        mood: 'worried',
        text: german('Psst, Bello! Leise! Wenn wir laut sind, sehen wir heute kein einziges Tier.'),
      },
      {
        kind: 'narration',
        enters: ['deer'],
        faces: { deer: 'curious' },
        text: german('Plötzlich steht zwischen den Bäumen ein Reh. Es ist braun und hat große, dunkle Augen.'),
      },
      {
        kind: 'line',
        speaker: 'leo',
        mood: 'curious',
        text: german('Psst … Ganz leise, {name}. Was machen wir jetzt?'),
      },
      {
        kind: 'reply',
        to: 'leo',
        options: [
          german('Wir bleiben ganz still stehen und schauen nur.'),
          german('Wir rufen laut Hallo!'),
          german('Wir werfen Bello einen Ball zu.'),
        ],
      },
      {
        kind: 'narration',
        exits: ['deer'],
        text: german(
          'Ihr bleibt still stehen. Das Reh frisst ein paar grüne Blätter, dann springt es mit drei großen Sprüngen davon.',
        ),
      },
      { kind: 'line', speaker: 'bello', mood: 'sad', text: german('Wuff …') },
      {
        kind: 'narration',
        enters: ['fox'],
        faces: { fox: 'curious' },
        text: german(
          'Fünf Minuten später kommt ein Fuchs aus dem Gebüsch. Sein Fell ist orange, und sein Schwanz hat eine weiße Spitze.',
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        mood: 'surprised',
        text: german('Ein Fuchs! Den sieht man fast nur ganz früh am Morgen oder am Abend.'),
      },
      { kind: 'line', speaker: 'bello', mood: 'surprised', text: german('Wuff! Wuff! Wuff!') },
      {
        kind: 'narration',
        exits: ['fox'],
        text: german('Der Fuchs schaut euch eine Sekunde lang an – und weg ist er.'),
      },
      {
        kind: 'line',
        speaker: 'leo',
        mood: 'laughing',
        text: german(
          'Ach, Bello! Psst heißt leise, nicht dreimal bellen. Aber egal: zwei wilde Tiere vor sieben Uhr – was für ein Morgen!',
        ),
      },
      {
        kind: 'question',
        prompt: german('Um wie viel Uhr geht ihr in den Wald?'),
        options: [german('Um halb sechs'), german('Um halb zehn'), german('Um sechs Uhr abends')],
      },
      {
        kind: 'question',
        prompt: german('Welche Farbe hat der Nebel?'),
        options: [german('Weiß'), german('Grün'), german('Schwarz')],
      },
      {
        kind: 'question',
        prompt: german('Warum soll Bello leise sein?'),
        options: [
          german('Sonst sehen sie keine Tiere.'),
          german('Sonst wachen die Nachbarn auf.'),
          german('Sonst wird Leo müde.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wie viele Sprünge braucht das Reh?'),
        options: [german('Drei'), german('Zehn'), german('Einen')],
      },
      {
        kind: 'question',
        prompt: german('Woran erkennt man den Fuchs?'),
        options: [
          german('Am orangen Fell und an der weißen Schwanzspitze'),
          german('An den langen grauen Ohren'),
          german('An den schwarzen Streifen'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wann sieht man Füchse am ehesten?'),
        options: [german('Ganz früh am Morgen oder am Abend'), german('Mittags um zwölf'), german('Nur im Winter')],
      },
      {
        kind: 'question',
        prompt: german('Warum ist der Fuchs so schnell weg?'),
        options: [german('Weil Bello bellt'), german('Weil es regnet'), german('Weil Leo singt')],
      },
    ],
  },
  {
    id: 'a2-alps',
    level: 'b1',
    scene: 'alps',
    cast: ['mia', 'fritz', 'cow'],
    languages: ['de'],
    weathers: ['sunny', 'cloudy'],
    title: german('Auf der Alm'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Es ist ein Tag im Juni. Mia wandert mit dir in den Alpen. Um sieben Uhr morgens seid ihr losgegangen, jetzt seid ihr schon auf tausendachthundert Metern Höhe.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'happy',
        text: german('Schau mal, {name}! Da oben ist die Alm von Bauer Fritz – die braune Hütte mit den roten Blumen.'),
      },
      {
        kind: 'narration',
        enters: ['fritz'],
        text: german('Vor der Hütte sitzt Bauer Fritz auf einer Bank und schneidet Käse.'),
      },
      {
        kind: 'line',
        speaker: 'fritz',
        mood: 'happy',
        text: german(
          'Grüß Gott, ihr zwei! Ihr kommt genau richtig zur Brotzeit. Im Sommer wohne ich hier oben mit meinen zwölf Kühen.',
        ),
      },
      {
        kind: 'narration',
        enters: ['cow'],
        sfx: 'moo',
        text: german('Eine schwarz-weiße Kuh mit einer großen goldenen Glocke kommt langsam näher.'),
      },
      {
        kind: 'line',
        speaker: 'fritz',
        text: german('Das ist Berta, meine Lieblingskuh. Sie gibt jeden Tag zwanzig Liter Milch.'),
      },
      { kind: 'line', speaker: 'cow', mood: 'happy', text: german('Muh!') },
      {
        kind: 'line',
        speaker: 'fritz',
        mood: 'curious',
        text: german('{name}, magst du ein Stück Bergkäse? Der ist aus Bertas Milch.'),
      },
      {
        kind: 'reply',
        to: 'fritz',
        options: [
          german('Ja, gern! Er riecht sehr gut.'),
          german('Nein danke, ich trinke lieber Käse.'),
          german('Ich bin eine Kuh.'),
        ],
      },
      {
        kind: 'narration',
        prop: 'eagle',
        text: german('Plötzlich zeigt Mia nach oben. Hoch über dem Gipfel kreist ein großer brauner Vogel.'),
      },
      { kind: 'line', speaker: 'mia', mood: 'surprised', text: german('Schau mal! Ist das ein Adler?') },
      {
        kind: 'line',
        speaker: 'fritz',
        text: german(
          'Ja, das ist ein Steinadler. Er wohnt hier schon seit Jahren. Seine Flügel sind über zwei Meter breit – von einer Spitze bis zur anderen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'fritz',
        mood: 'curious',
        text: german('Und was glaubst du, {name}: Wo baut der Adler sein Nest?'),
      },
      {
        kind: 'reply',
        to: 'fritz',
        options: [
          german('Hoch oben in einer Felswand.'),
          german('Unten im Kuhstall bei Berta.'),
          german('Im Kühlschrank von Fritz.'),
        ],
      },
      {
        kind: 'line',
        speaker: 'fritz',
        mood: 'happy',
        text: german('Genau! Das Nest heißt Horst. Es kann bis zu zwei Meter breit werden – so groß wie ein Bett.'),
      },
      { kind: 'line', speaker: 'cow', mood: 'worried', text: german('Muh …') },
      {
        kind: 'line',
        speaker: 'fritz',
        mood: 'laughing',
        text: german('Haha, keine Angst, Berta. Für den Adler bist du viel zu schwer.'),
      },
      { kind: 'line', speaker: 'mia', mood: 'curious', text: german('Wie lange bleiben die Kühe hier oben?') },
      {
        kind: 'line',
        speaker: 'fritz',
        text: german(
          'Von Juni bis September, ungefähr hundert Tage. Im Herbst gehen wir alle zusammen ins Tal, und die Kühe tragen bunte Blumen auf dem Kopf. Das ist der Almabtrieb.',
        ),
      },
      { kind: 'narration', text: german('Am Nachmittag ziehen über dem Gipfel dunkle Wolken auf.') },
      {
        kind: 'line',
        speaker: 'fritz',
        mood: 'worried',
        text: german(
          'Oha. Um drei Uhr kommt ein Gewitter, das spüre ich in meinem Knie. Ihr solltet um zwei wieder unten im Tal sein.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: german('Dann gehen wir gleich los. Danke für den Käse, Fritz – und tschüss, Berta!'),
      },
      { kind: 'line', speaker: 'cow', mood: 'happy', text: german('Muh!') },
      {
        kind: 'question',
        prompt: german('Um wie viel Uhr seid ihr losgegangen?'),
        options: [german('Um sieben Uhr morgens'), german('Um zwölf Uhr mittags'), german('Um drei Uhr nachmittags')],
      },
      {
        kind: 'question',
        prompt: german('Wie viele Kühe hat Bauer Fritz?'),
        options: [german('Zwölf'), german('Zwei'), german('Zwanzig')],
      },
      {
        kind: 'question',
        prompt: german('Welche Farbe haben die Blumen an der Hütte?'),
        options: [german('Rot'), german('Blau'), german('Gelb')],
      },
      {
        kind: 'question',
        prompt: german('Wie viel Milch gibt Berta jeden Tag?'),
        options: [german('Zwanzig Liter'), german('Zwei Liter'), german('Hundert Liter')],
      },
      {
        kind: 'question',
        prompt: german('Wie breit sind die Flügel des Steinadlers?'),
        options: [german('Über zwei Meter'), german('Zwanzig Zentimeter'), german('Zehn Meter')],
      },
      {
        kind: 'question',
        prompt: german('Wo baut der Adler sein Nest?'),
        options: [german('Hoch oben in einer Felswand'), german('Im Kuhstall'), german('Auf dem Dach der Hütte')],
      },
      {
        kind: 'question',
        prompt: german('Wie lange bleiben die Kühe auf der Alm?'),
        options: [german('Von Juni bis September'), german('Das ganze Jahr'), german('Nur im Winter')],
      },
      {
        kind: 'question',
        prompt: german('Um wie viel Uhr kommt laut Fritz das Gewitter?'),
        options: [german('Um drei Uhr'), german('Um sieben Uhr'), german('Um Mitternacht')],
      },
    ],
  },
  {
    id: 'b1-neuschwanstein',
    level: 'b1',
    scene: 'castle',
    cast: ['oma', 'leo', 'ludwig'],
    languages: ['de'],
    title: german('Beim Märchenkönig'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Oma wollte schon immer einmal nach Neuschwanstein. Heute fährt Leo mit ihr und mit dir ins Allgäu. Schon vom Parkplatz aus sieht man das weiße Schloss mit seinen blauen Türmen über dem Wald.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        mood: 'happy',
        text: german(
          'Wie im Märchen! Wusstet ihr, dass Walt Disney sein Dornröschenschloss nach diesem Vorbild gebaut hat?',
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        text: german(
          'Unsere Führung beginnt um halb drei. Wir haben also noch eine halbe Stunde für den Weg nach oben.',
        ),
      },
      {
        kind: 'narration',
        enters: ['ludwig'],
        text: german(
          'Am Eingang wartet ein großer Mann mit Krone, dunkelblauem Mantel und Schnurrbart. Er verbeugt sich tief.',
        ),
      },
      {
        kind: 'line',
        speaker: 'ludwig',
        text: german(
          'Willkommen in meinem Schloss! Ich bin Ludwig der Zweite, König von Bayern. Na ja – eigentlich bin ich Schlossführer, aber auf meinen Führungen spiele ich den König.',
        ),
      },
      { kind: 'line', speaker: 'oma', mood: 'laughing', text: german('Hihi, Majestät, Sie sehen sehr echt aus!') },
      {
        kind: 'line',
        speaker: 'ludwig',
        mood: 'happy',
        text: german(
          'Danke, gnädige Frau. Mit dem Bau habe ich 1869 begonnen. Fertig wurde das Schloss nie, und gewohnt habe ich hier nur 172 Tage.',
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        mood: 'curious',
        text: german('Warum hat er – also, warum haben Sie das Schloss überhaupt gebaut?'),
      },
      {
        kind: 'line',
        speaker: 'ludwig',
        text: german(
          'Ich liebte die Opern von Richard Wagner. Ich wollte mir eine Welt aus Sagen und Rittern bauen, weit weg von der Politik in München. Meine Minister fanden das allerdings viel zu teuer.',
        ),
      },
      {
        kind: 'line',
        speaker: 'ludwig',
        mood: 'curious',
        text: german('Und Sie, {name}? Was hätten Sie an meiner Stelle mit so viel Geld gemacht?'),
      },
      {
        kind: 'reply',
        to: 'ludwig',
        options: [
          german('Ich hätte vielleicht ein kleineres Schloss gebaut und den Rest gespart.'),
          german('Ich hätte die Alpen gekauft und sie nach Berlin gebracht.'),
          german('Ich hätte ein Schloss aus Käse gebaut, damit man es essen kann.'),
        ],
      },
      {
        kind: 'line',
        speaker: 'ludwig',
        mood: 'laughing',
        text: german('Weise gesprochen! Meine Minister hätten Sie geliebt.'),
      },
      {
        kind: 'narration',
        text: german(
          'Im Sängersaal bleibt Oma lange stehen. An den Wänden hängen Bilder aus der Sage von Parzival, und durch die Fenster sieht man tief unten den blauen Alpsee.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        mood: 'curious',
        text: german('Und wie ist Ihre Geschichte ausgegangen, Majestät?'),
      },
      {
        kind: 'line',
        speaker: 'ludwig',
        mood: 'sad',
        text: german(
          'Leider traurig. 1886 hat man mich für verrückt erklärt, und wenige Tage später fand man mich tot im Starnberger See. Was genau passiert ist, weiß bis heute niemand.',
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        text: german('Ein echtes Rätsel. Kein Wunder, dass ihn die Leute bis heute den Märchenkönig nennen.'),
      },
      {
        kind: 'question',
        prompt: german('Welches berühmte Schloss hatte Neuschwanstein als Vorbild?'),
        options: [
          german('Das Dornröschenschloss von Walt Disney'),
          german('Das Schloss Versailles'),
          german('Der Buckingham-Palast'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wann beginnt die Führung?'),
        options: [german('Um halb drei'), german('Um zwölf Uhr'), german('Um halb neun')],
      },
      {
        kind: 'question',
        prompt: german('Wer ist der Mann mit der Krone wirklich?'),
        options: [german('Ein Schlossführer im Kostüm'), german('Ein echter König'), german('Ein Opernsänger')],
      },
      {
        kind: 'question',
        prompt: german('Wie viele Tage hat Ludwig im Schloss gewohnt?'),
        options: [german('172'), german('1869'), german('17')],
      },
      {
        kind: 'question',
        prompt: german('Warum hat Ludwig das Schloss gebaut?'),
        options: [
          german('Er liebte Wagners Opern und alte Sagen.'),
          german('Er brauchte mehr Platz für seine Familie.'),
          german('Er wollte dort ein Hotel eröffnen.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was sieht man durch die Fenster des Sängersaals?'),
        options: [german('Den blauen Alpsee'), german('Das Meer'), german('Die Stadt München')],
      },
      {
        kind: 'question',
        prompt: german('Warum nennt man Ludwig den Märchenkönig?'),
        options: [
          german('Wegen seiner Schlösser und seines rätselhaften Todes'),
          german('Weil er Märchenbücher geschrieben hat'),
          german('Weil er nie gelebt hat'),
        ],
      },
    ],
  },
  {
    id: 'a2-lindau',
    level: 'a2',
    scene: 'lindau',
    cast: ['kim', 'mia'],
    languages: ['de'],
    weathers: ['sunny', 'cloudy'],
    title: german('Am Hafen von Lindau'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Samstagmorgen, halb zehn, in Lindau am Bodensee. Kim und Mia stehen mit dir am Hafen. Das Wasser ist hellblau, und am anderen Ufer sieht man die Berge der Schweiz und Österreichs.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        mood: 'happy',
        text: german(
          'Schau mal, {name}: Links an der Hafeneinfahrt sitzt der bayerische Löwe. Er ist sechs Meter groß und aus Stein.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: german('Und rechts steht der Leuchtturm. Er ist dreiunddreißig Meter hoch und hat sogar eine Uhr.'),
      },
      {
        kind: 'line',
        speaker: 'kim',
        mood: 'curious',
        text: german(
          'Wusstest du, dass der Bodensee an drei Länder grenzt? An Deutschland, Österreich und die Schweiz.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: german('Um zehn Uhr fährt unser Schiff zur Insel Mainau. Die Fahrt dauert fast drei Stunden.'),
      },
      {
        kind: 'narration',
        text: german('Das weiße Schiff liegt schon am Steg. Es hat einen roten Schornstein und einen blauen Streifen.'),
      },
      {
        kind: 'line',
        speaker: 'kim',
        mood: 'curious',
        text: german('{name}, möchtest du lieber drinnen sitzen oder oben an Deck?'),
      },
      {
        kind: 'reply',
        to: 'kim',
        options: [
          german('Oben an Deck, da ist die Aussicht schöner.'),
          german('Im Wasser neben dem Schiff.'),
          german('Oben im Leuchtturm, bitte.'),
        ],
      },
      {
        kind: 'narration',
        text: german(
          'Auf dem Deck weht ein kühler Wind. Mia kauft drei Becher heiße Schokolade für je drei Euro fünfzig.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'laughing',
        text: german('Das macht zehn Euro fünfzig. Dafür ist die Aussicht gratis!'),
      },
      {
        kind: 'narration',
        text: german(
          'Pünktlich um zehn Uhr legt das Schiff ab. Der Löwe und der Leuchtturm werden langsam immer kleiner.',
        ),
      },
      { kind: 'line', speaker: 'kim', mood: 'happy', text: german('Tschüss, Lindau! Hallo, Mainau!') },
      {
        kind: 'question',
        prompt: german('Um wie viel Uhr seid ihr am Hafen?'),
        options: [german('Um halb zehn'), german('Um halb drei'), german('Um Mitternacht')],
      },
      {
        kind: 'question',
        prompt: german('Wie groß ist der Löwe?'),
        options: [german('Sechs Meter'), german('Sechzig Zentimeter'), german('Sechzig Meter')],
      },
      {
        kind: 'question',
        prompt: german('Wie hoch ist der Leuchtturm?'),
        options: [german('Dreiunddreißig Meter'), german('Dreizehn Meter'), german('Dreihundert Meter')],
      },
      {
        kind: 'question',
        prompt: german('An wie viele Länder grenzt der Bodensee?'),
        options: [german('An drei'), german('An zwei'), german('An fünf')],
      },
      {
        kind: 'question',
        prompt: german('Welche Farbe hat der Schornstein des Schiffs?'),
        options: [german('Rot'), german('Blau'), german('Gelb')],
      },
      {
        kind: 'question',
        prompt: german('Wie viel kosten die drei heißen Schokoladen zusammen?'),
        options: [german('Zehn Euro fünfzig'), german('Drei Euro fünfzig'), german('Zwanzig Euro')],
      },
      {
        kind: 'question',
        prompt: german('Wohin fährt das Schiff?'),
        options: [german('Zur Insel Mainau'), german('Nach München'), german('In die Schweizer Berge')],
      },
    ],
  },
  {
    id: 'a2-mainau',
    level: 'a2',
    scene: 'mainau',
    cast: ['kim', 'mia'],
    languages: ['de'],
    weathers: ['sunny', 'cloudy'],
    title: german('Die Blumeninsel Mainau'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Kurz vor ein Uhr legt euer Schiff an der Insel Mainau an. Schon vom Steg aus riecht es nach Blumen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        mood: 'surprised',
        text: german('Wow! So viele Farben habe ich noch nie auf einmal gesehen!'),
      },
      {
        kind: 'narration',
        text: german(
          'Überall blühen rote Rosen, orange Dahlien und lila Lavendel. Zwischen den Beeten stehen hohe Palmen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: german(
          'Auf der Mainau wachsen über tausend verschiedene Rosensorten. Und im Frühling blühen hier über eine Million Tulpen.',
        ),
      },
      { kind: 'line', speaker: 'kim', mood: 'curious', text: german('Und wem gehört die Insel?') },
      {
        kind: 'line',
        speaker: 'mia',
        text: german(
          'Seit 1932 kümmert sich die Familie Bernadotte um die Insel. Das gelbe Barockschloss mit dem dunklen Dach ist fast dreihundert Jahre alt.',
        ),
      },
      { kind: 'line', speaker: 'kim', mood: 'curious', text: german('{name}, welche Blumen gefallen dir am besten?') },
      {
        kind: 'reply',
        to: 'kim',
        options: [
          german('Die orangen Dahlien – manche sind so groß wie ein Teller!'),
          german('Die Plastikblumen aus dem Supermarkt.'),
          german('Ich mag gar keine Farben.'),
        ],
      },
      {
        kind: 'line',
        speaker: 'kim',
        mood: 'happy',
        text: german('Mir gefallen die Rosen am besten. Ich mache gleich hundert Fotos.'),
      },
      {
        kind: 'narration',
        text: german('Später setzt ihr euch auf eine Bank und esst ein Eis. Mia schaut auf die Uhr.'),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: german(
          'Um halb fünf fährt unser Schiff zurück nach Lindau. Wir haben also noch dreieinhalb Stunden Zeit.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        mood: 'laughing',
        text: german('Haha, dreieinhalb Stunden für eine Million Blumen? Das wird knapp!'),
      },
      {
        kind: 'question',
        prompt: german('Wann legt das Schiff an der Mainau an?'),
        options: [german('Kurz vor ein Uhr'), german('Um zehn Uhr'), german('Um halb fünf')],
      },
      {
        kind: 'question',
        prompt: german('Welche Farbe haben die Dahlien?'),
        options: [german('Orange'), german('Blau'), german('Weiß')],
      },
      {
        kind: 'question',
        prompt: german('Wie viele Rosensorten wachsen auf der Mainau?'),
        options: [german('Über tausend'), german('Zehn'), german('Genau hundert')],
      },
      {
        kind: 'question',
        prompt: german('Wie viele Tulpen blühen dort im Frühling?'),
        options: [german('Über eine Million'), german('Hundert'), german('Tausend')],
      },
      {
        kind: 'question',
        prompt: german('Welche Farbe hat das Schloss?'),
        options: [german('Gelb'), german('Weiß'), german('Grün')],
      },
      {
        kind: 'question',
        prompt: german('Wie alt ist das Schloss ungefähr?'),
        options: [german('Fast dreihundert Jahre'), german('Dreißig Jahre'), german('Tausend Jahre')],
      },
      {
        kind: 'question',
        prompt: german('Wann fährt das Schiff zurück nach Lindau?'),
        options: [german('Um halb fünf'), german('Um ein Uhr'), german('Um Mitternacht')],
      },
    ],
  },
  {
    id: 'b1-ruegen',
    level: 'b1',
    scene: 'cliffs',
    cast: ['mia', 'tobias', 'seagull'],
    languages: ['de'],
    weathers: ['sunny', 'cloudy'],
    title: german('Kreidefelsen und Fischbrötchen'),
    beats: [
      {
        kind: 'narration',
        sfx: 'waves',
        text: german(
          'Mia macht mit dir Urlaub auf Rügen, der größten Insel Deutschlands. Vom Königsstuhl aus schaut ihr auf die weißen Kreidefelsen und das türkisblaue Meer.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'happy',
        text: german(
          'Der Königsstuhl ist hundertachtzehn Meter hoch. Caspar David Friedrich hat diese Felsen schon vor über zweihundert Jahren gemalt.',
        ),
      },
      {
        kind: 'narration',
        enters: ['tobias'],
        text: german(
          'Unten am Strand winkt euch ein Rettungsschwimmer zu. Es ist Tobias, der hier den ganzen Sommer über arbeitet.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tobias',
        mood: 'happy',
        text: german(
          'Moin, ihr zwei! Seid ihr die ganzen Stufen runtergekommen? Über vierhundert Stück – starkes Beintraining! Und wer Treppen läuft, braucht Protein. Das beste Protein gibt es da vorne am Kiosk.',
        ),
      },
      { kind: 'line', speaker: 'mia', mood: 'laughing', text: german('Haha, du meinst Fischbrötchen?') },
      {
        kind: 'line',
        speaker: 'tobias',
        text: german(
          'Genau! Mit Bismarckhering, Zwiebeln und Gurke. Ein gutes Fischbrötchen hat mehr Protein als mancher Shake, und schmecken tut es auch noch.',
        ),
      },
      { kind: 'line', speaker: 'tobias', mood: 'curious', text: german('{name}, welches nimmst du?') },
      {
        kind: 'reply',
        to: 'tobias',
        options: [
          german('Eins mit Matjes, bitte – aber ohne Zwiebeln.'),
          german('Eins mit Schokolade und Sahne, bitte.'),
          german('Ich nehme lieber ein Stück vom Kreidefelsen.'),
        ],
      },
      {
        kind: 'narration',
        enters: ['seagull'],
        faces: { seagull: 'curious' },
        text: german(
          'Ihr setzt euch auf einen großen Stein. Gerade als Mia abbeißen will, landet eine große Möwe direkt neben ihr.',
        ),
      },
      { kind: 'line', speaker: 'seagull', mood: 'curious', text: german('Kiau! Kiau!') },
      {
        kind: 'line',
        speaker: 'tobias',
        mood: 'worried',
        text: german('Vorsicht, Mia! Die Möwen hier sind echte Profis. Halt dein Brötchen gut fest!'),
      },
      {
        kind: 'narration',
        exits: ['seagull'],
        text: german(
          'Zu spät: Mit einem schnellen Sprung schnappt sich die Möwe die Hälfte von Mias Fischbrötchen und fliegt damit über die Klippen davon.',
        ),
      },
      { kind: 'line', speaker: 'mia', mood: 'surprised', text: german('Hey! Das war mein Hering!') },
      {
        kind: 'line',
        speaker: 'tobias',
        mood: 'laughing',
        text: german(
          'Haha, die hat bessere Reflexe als ich. Komm, ich lade dich auf ein neues ein. Aber diesmal essen wir hinter dem Kiosk, wo die Möwen uns nicht sehen.',
        ),
      },
      {
        kind: 'question',
        prompt: german('Was ist Rügen?'),
        options: [
          german('Die größte Insel Deutschlands'),
          german('Ein Berg in den Alpen'),
          german('Ein See in Bayern'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wie hoch ist der Königsstuhl?'),
        options: [german('Hundertachtzehn Meter'), german('Achtzehn Meter'), german('Elfhundert Meter')],
      },
      {
        kind: 'question',
        prompt: german('Welche Farbe haben die Felsen?'),
        options: [german('Weiß'), german('Rot'), german('Schwarz')],
      },
      {
        kind: 'question',
        prompt: german('Wer hat die Felsen vor über zweihundert Jahren gemalt?'),
        options: [german('Caspar David Friedrich'), german('Tobias'), german('Albrecht Dürer')],
      },
      {
        kind: 'question',
        prompt: german('Warum empfiehlt Tobias Fischbrötchen?'),
        options: [
          german('Wegen des vielen Proteins'),
          german('Weil sie sehr billig sind'),
          german('Weil er im Kiosk arbeitet'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was macht die Möwe?'),
        options: [
          german('Sie klaut ein halbes Fischbrötchen.'),
          german('Sie singt ein Lied.'),
          german('Sie setzt sich auf Tobias’ Kopf.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wo wollen sie das nächste Fischbrötchen essen?'),
        options: [german('Hinter dem Kiosk'), german('Oben auf dem Felsen'), german('Im Wasser')],
      },
    ],
  },
  {
    id: 'b1-berlin',
    level: 'b1',
    scene: 'berlin',
    cast: ['albert', 'kumar'],
    languages: ['de'],
    title: german('Berlin mit Albert'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Kumar ist zum ersten Mal in Berlin. Albert, der hier geboren ist, hat ihm und dir eine Stadtführung versprochen – Treffpunkt um neun Uhr am Brandenburger Tor.',
        ),
      },
      {
        kind: 'line',
        speaker: 'albert',
        text: german('Guten Morgen. Es ist neun Uhr und zwölf Sekunden. Und von Kumar fehlt jede Spur.'),
      },
      {
        kind: 'narration',
        enters: ['kumar'],
        text: german('Um zwölf nach neun kommt Kumar angerannt, mit einem Kaffee in der Hand und ganz außer Atem.'),
      },
      {
        kind: 'line',
        speaker: 'kumar',
        mood: 'worried',
        text: german('Entschuldigung! Ich bin mit der U-Bahn in die falsche Richtung gefahren. Zweimal.'),
      },
      {
        kind: 'line',
        speaker: 'albert',
        text: german(
          'Nun gut. Willkommen in Berlin. Das Brandenburger Tor wurde 1791 fertiggestellt. Oben steht die Quadriga: eine Göttin auf einem Wagen mit vier Pferden. Fast dreißig Jahre lang stand das Tor direkt an der Mauer.',
        ),
      },
      { kind: 'line', speaker: 'kumar', mood: 'curious', text: german('Die Mauer? Und wo ist sie jetzt?') },
      {
        kind: 'line',
        speaker: 'albert',
        text: german(
          'Größtenteils abgerissen, seit 1989. Das längste Stück steht noch an der Spree: die East Side Gallery, über einen Kilometer lang und ganz bunt bemalt.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Mittags stehen die drei vor einer Currywurstbude am Alexanderplatz. Über ihnen ragt der Fernsehturm in den Himmel: dreihundertachtundsechzig Meter hoch, das höchste Bauwerk Deutschlands.',
        ),
      },
      {
        kind: 'line',
        speaker: 'albert',
        mood: 'happy',
        text: german('Hier gibt es Currywurst! Willst du deine mit oder ohne Darm?'),
      },
      {
        kind: 'reply',
        to: 'albert',
        options: [
          german('Ohne Darm, bitte, und dazu Pommes.'),
          german('Mit Darm, aber bitte ohne Wurst.'),
          german('Ich nehme lieber den Fernsehturm, bitte.'),
        ],
      },
      {
        kind: 'line',
        speaker: 'kumar',
        mood: 'laughing',
        text: german('Hm … lecker! Aber in Indien wäre das eine sehr milde Soße. Ist das wirklich Curry?'),
      },
      { kind: 'line', speaker: 'albert', text: german('Det is Berliner Curry. Darüber wird nicht diskutiert.') },
      {
        kind: 'narration',
        text: german(
          'Am Abend fahrt ihr auf die gläserne Kuppel des Reichstags. Von oben seht ihr die ganze Stadt im goldenen Licht, und Kumar macht ungefähr zweihundert Fotos.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kumar',
        mood: 'happy',
        text: german('Danke, Albert! Und morgen bin ich pünktlich. Versprochen!'),
      },
      {
        kind: 'line',
        speaker: 'albert',
        text: german('Das glaube ich, wenn ich es sehe. Treffpunkt neun Uhr. Neun Uhr null null.'),
      },
      {
        kind: 'question',
        prompt: german('Um wie viel Uhr ist der Treffpunkt?'),
        options: [german('Um neun Uhr'), german('Um zwölf Uhr'), german('Um halb zehn')],
      },
      {
        kind: 'question',
        prompt: german('Warum kommt Kumar zu spät?'),
        options: [
          german('Er ist zweimal in die falsche Richtung gefahren.'),
          german('Er hat verschlafen.'),
          german('Er hat seinen Kaffee verloren.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was steht oben auf dem Brandenburger Tor?'),
        options: [german('Eine Göttin auf einem Wagen mit vier Pferden'), german('Ein großer Bär'), german('Eine Uhr')],
      },
      {
        kind: 'question',
        prompt: german('Was ist die East Side Gallery?'),
        options: [
          german('Das längste erhaltene Stück der Mauer'),
          german('Ein Museum für Currywurst'),
          german('Ein großes Kaufhaus'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wie hoch ist der Fernsehturm?'),
        options: [german('Dreihundertachtundsechzig Meter'), german('Achtunddreißig Meter'), german('Tausend Meter')],
      },
      {
        kind: 'question',
        prompt: german('Wie findet Kumar die Currysoße?'),
        options: [german('Lecker, aber sehr mild'), german('Viel zu scharf'), german('Zu süß')],
      },
      {
        kind: 'question',
        prompt: german('Wo sind sie am Abend?'),
        options: [
          german('Auf der Kuppel des Reichstags'),
          german('Auf dem Fernsehturm'),
          german('An der Spree beim Baden'),
        ],
      },
    ],
  },
  {
    id: 'a2-hamburg',
    level: 'a2',
    scene: 'hamburg',
    cast: ['tom', 'simon'],
    languages: ['de'],
    title: german('Ein Tag in Hamburg'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Sonntag, fünf Uhr morgens in Hamburg. Tom und Simon sind mit dir auf dem Fischmarkt. Es ist noch dunkel, aber überall rufen die Händler laut.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        mood: 'happy',
        text: german(
          'Moin, {name}! Um fünf is dat hier schon proppenvoll. Wir schnacken gleich, erst mal brauch ich Kaffee.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'laughing',
        text: german(
          'Simon sagt immer Moin – morgens, mittags und abends. Das ist typisch für Hamburg und Norddeutschland.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'happy',
        text: german(
          'Hier ist jeden Sonntag Markt, von fünf bis halb zehn. Hör mal, der Obsthändler ruft: „Ein ganzer Korb Bananen für zehn Euro!“',
        ),
      },
      { kind: 'line', speaker: 'tom', mood: 'curious', text: german('{name}, was kaufen wir zum Frühstück?') },
      {
        kind: 'reply',
        to: 'tom',
        options: [
          german('Drei Fischbrötchen und drei heiße Kaffee.'),
          german('Einen Kran und zwei Schiffe.'),
          german('Ich kaufe den ganzen Hafen.'),
        ],
      },
      {
        kind: 'narration',
        text: german(
          'Um neun Uhr geht ihr zur Elbphilharmonie. Unten steht ein altes Haus aus roten Ziegeln, oben ein Dach aus Glas, das aussieht wie Wellen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        mood: 'happy',
        text: german(
          'Moin, Elphi! Na, is dat nich schön? Das Gebäude ist hundertzehn Meter hoch, und die Glasfassade hat über tausend einzelne Fenster. Jedes ist ’n büschen anders gebogen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'laughing',
        text: german('Haha, Simon, du redest über Fenster wie andere Leute über Fußball.'),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: german(
          'Nö, Fenster sind spannender als Fußball. Und kiek mal da drüben: die großen roten Kräne. Hamburg hat den größten Hafen Deutschlands.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Mittags macht ihr eine Hafenrundfahrt. Das Boot fährt an roten, blauen und gelben Containern vorbei und durch die Speicherstadt mit ihren alten Backsteinhäusern. Die Fahrt dauert eine Stunde und kostet zwanzig Euro.',
        ),
      },
      { kind: 'line', speaker: 'tom', mood: 'curious', text: german('Und, {name}? Wie gefällt dir Hamburg?') },
      {
        kind: 'reply',
        to: 'tom',
        options: [
          german('Sehr gut! Besonders der Hafen und die Elbphilharmonie.'),
          german('Gar nicht, hier gibt es zu viel Wasser zum Trinken.'),
          german('Ich bin ein Container.'),
        ],
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: german(
          'Dat freut mich. Und wenn’s regnet, sagen wir hier Schietwetter. Aber eigentlich gibt es kein schlechtes Wetter, nur falsche Kleidung.',
        ),
      },
      {
        kind: 'question',
        prompt: german('Wann sagt man in Hamburg „Moin“?'),
        options: [german('Morgens, mittags und abends'), german('Nur am frühen Morgen'), german('Nur am Sonntag')],
      },
      {
        kind: 'question',
        prompt: german('Was sagt man in Hamburg zu Regenwetter?'),
        options: [german('Schietwetter'), german('Sonnenwetter'), german('Fischwetter')],
      },
      {
        kind: 'question',
        prompt: german('Wann ist der Fischmarkt?'),
        options: [
          german('Jeden Sonntag von fünf bis halb zehn'),
          german('Jeden Montagabend'),
          german('Nur im Dezember'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wie viel kostet der Korb Bananen?'),
        options: [german('Zehn Euro'), german('Ein Euro'), german('Hundert Euro')],
      },
      {
        kind: 'question',
        prompt: german('Wie hoch ist die Elbphilharmonie?'),
        options: [german('Hundertzehn Meter'), german('Elf Meter'), german('Tausend Meter')],
      },
      {
        kind: 'question',
        prompt: german('Woraus ist der untere Teil der Elbphilharmonie?'),
        options: [german('Aus roten Ziegeln'), german('Aus Holz'), german('Aus Glas')],
      },
      {
        kind: 'question',
        prompt: german('Welche Farben haben die Container?'),
        options: [german('Rot, blau und gelb'), german('Nur weiß'), german('Schwarz und grün')],
      },
      {
        kind: 'question',
        prompt: german('Wie lange dauert die Hafenrundfahrt?'),
        options: [german('Eine Stunde'), german('Zehn Minuten'), german('Einen ganzen Tag')],
      },
      {
        kind: 'question',
        prompt: german('Worüber redet Simon so gern?'),
        options: [german('Über Fenster und Gebäude'), german('Über Fußball'), german('Über Fisch')],
      },
    ],
  },
  {
    id: 'a2-munich',
    level: 'b1',
    scene: 'munich',
    cast: ['hans', 'kim'],
    languages: ['de'],
    title: german('München mit Hans'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Kim ist für ein Wochenende in München. Hans zeigt ihr und dir seine Stadt. Um Viertel vor elf steht ihr zu dritt auf dem Marienplatz.',
        ),
      },
      {
        kind: 'line',
        speaker: 'hans',
        mood: 'happy',
        text: german(
          'Servus, {name}! Gleich is elf, dann fangt des Glockenspiel o. Schaut’s nach oben, zum Rathausturm!',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Pünktlich um elf Uhr beginnt die Musik. Im Turm tanzen bunte Figuren – rote, blaue und goldene. Das Spiel dauert ungefähr fünfzehn Minuten.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        mood: 'happy',
        text: german('Wie schön! Und was sind die zwei Türme mit den grünen Kuppeln dort hinten?'),
      },
      {
        kind: 'line',
        speaker: 'hans',
        text: german(
          'Des is die Frauenkirche. Die Türm san neunundneunzig Meter hoch. In der Innenstadt soll koa Haus höher sein als die Frauenkirch.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Dann geht ihr zum Viktualienmarkt. Dort gibt es Obst, Käse, Blumen und an jeder Ecke Weißwürste.',
        ),
      },
      {
        kind: 'line',
        speaker: 'hans',
        mood: 'curious',
        text: german(
          'Weißwürst gibt’s nur bis zwölf Uhr mittags, des is a Regel! {name}, magst a Weißwurst mit süßem Senf und a Brezn?',
        ),
      },
      {
        kind: 'reply',
        to: 'hans',
        options: [
          german('Ja, gern! Aber schnell, es ist schon Viertel vor zwölf.'),
          german('Nein, ich esse Weißwürste nur um Mitternacht.'),
          german('Ich hätte gern eine Weißwurst mit Schokolade.'),
        ],
      },
      {
        kind: 'narration',
        text: german(
          'Am Nachmittag geht ihr in den Englischen Garten. Am Eisbach stehen Surfer in schwarzen Anzügen und reiten auf einer Welle, mitten in der Stadt.',
        ),
      },
      { kind: 'line', speaker: 'kim', mood: 'surprised', text: german('Surfen in München? Das ist ja verrückt!') },
      {
        kind: 'line',
        speaker: 'hans',
        mood: 'laughing',
        text: german('Haha, freilich! Und danach gemma in an Biergarten. Mit oana Maß – des is a ganzer Liter Bier.'),
      },
      {
        kind: 'line',
        speaker: 'kim',
        mood: 'laughing',
        text: german('Ein ganzer Liter? Für mich bitte eine kleine Apfelschorle, Hans.'),
      },
      {
        kind: 'question',
        prompt: german('Um wie viel Uhr beginnt das Glockenspiel?'),
        options: [german('Um elf Uhr'), german('Um neun Uhr'), german('Um drei Uhr')],
      },
      {
        kind: 'question',
        prompt: german('Wie lange dauert das Glockenspiel?'),
        options: [german('Ungefähr fünfzehn Minuten'), german('Eine Stunde'), german('Zwei Minuten')],
      },
      {
        kind: 'question',
        prompt: german('Welche Farbe haben die Kuppeln der Frauenkirche?'),
        options: [german('Grün'), german('Rot'), german('Gelb')],
      },
      {
        kind: 'question',
        prompt: german('Wie hoch sind die Türme der Frauenkirche?'),
        options: [german('Neunundneunzig Meter'), german('Neunzehn Meter'), german('Neunhundert Meter')],
      },
      {
        kind: 'question',
        prompt: german('Bis wann isst man Weißwürste?'),
        options: [german('Bis zwölf Uhr mittags'), german('Bis Mitternacht'), german('Nur am Abend')],
      },
      {
        kind: 'question',
        prompt: german('Was machen die Leute am Eisbach?'),
        options: [german('Sie surfen.'), german('Sie fahren Ski.'), german('Sie spielen Fußball.')],
      },
      {
        kind: 'question',
        prompt: german('Wie viel Bier ist eine Maß?'),
        options: [german('Ein Liter'), german('Ein halber Liter'), german('Zwei Liter')],
      },
    ],
  },
  {
    id: 'b1-cologne',
    level: 'b1',
    scene: 'cologne',
    cast: ['leo', 'mia', 'crow'],
    languages: ['de'],
    title: german('Ein Tag in Köln'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Leo und Mia zeigen dir Köln. Schon wenn ihr aus dem Hauptbahnhof kommt, steht ihr direkt vor dem Dom – zwei riesige dunkle Türme, die bis in die Wolken zu reichen scheinen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        mood: 'happy',
        text: german(
          'Der Kölner Dom ist hundertsiebenundfünfzig Meter hoch. Gebaut hat man über sechshundert Jahre lang, von 1248 bis 1880.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: german(
          'Wer will, kann auf den Südturm steigen. Es sind genau fünfhundertdreiunddreißig Stufen – und es gibt keinen Aufzug.',
        ),
      },
      { kind: 'line', speaker: 'leo', mood: 'curious', text: german('{name}, schaffst du das?') },
      {
        kind: 'reply',
        to: 'leo',
        options: [
          german('Klar, aber oben brauche ich erst mal eine Pause.'),
          german('Nein, ich fahre lieber mit dem Fahrrad die Treppe hoch.'),
          german('Ich schwimme lieber durch den Rhein nach oben.'),
        ],
      },
      {
        kind: 'narration',
        enters: ['crow'],
        faces: { crow: 'curious' },
        text: german(
          'Oben auf der Plattform weht ein kräftiger Wind. Auf dem Geländer sitzt eine große schwarze Krähe und schaut euch neugierig an.',
        ),
      },
      { kind: 'line', speaker: 'crow', mood: 'curious', text: german('Krah!') },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'laughing',
        text: german('Haha, sie sieht aus, als würde sie hier arbeiten. Bestimmt ist sie die Domführerin.'),
      },
      {
        kind: 'line',
        speaker: 'leo',
        text: german(
          'Krähen sind übrigens unglaublich klug. Sie erkennen Gesichter und merken sich, wer ihnen etwas zu essen gibt.',
        ),
      },
      { kind: 'line', speaker: 'crow', mood: 'happy', text: german('Krah! Krah!') },
      {
        kind: 'narration',
        exits: ['crow'],
        text: german('Dann breitet die Krähe ihre Flügel aus und segelt hinunter Richtung Rhein.'),
      },
      {
        kind: 'narration',
        text: german(
          'Am Nachmittag geht ihr über die Hohenzollernbrücke. Am Geländer hängen Hunderttausende bunte Liebesschlösser.',
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        text: german(
          'Paare schreiben ihre Namen auf ein Schloss, hängen es hier auf und werfen den Schlüssel in den Rhein. Inzwischen wiegen die Schlösser viele Tonnen.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Am Abend sitzt ihr in einem alten Brauhaus. Der Kellner – in Köln heißt er „Köbes“ – stellt euch ungefragt kleine Gläser Kölsch hin. In jedes passen nur 0,2 Liter.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: german(
          'Wichtig: Wenn du kein Kölsch mehr willst, legst du deinen Bierdeckel auf das Glas. Sonst bringt der Köbes einfach immer weiter neue.',
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        mood: 'laughing',
        text: german('Das wusste ich bei meinem ersten Besuch nicht. Nach acht Gläsern habe ich es dann verstanden.'),
      },
      {
        kind: 'question',
        prompt: german('Wie hoch ist der Kölner Dom?'),
        options: [
          german('Hundertsiebenundfünfzig Meter'),
          german('Siebenundfünfzig Meter'),
          german('Fünfhundertdreiunddreißig Meter'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wie lange hat man am Dom gebaut?'),
        options: [german('Über sechshundert Jahre'), german('Zehn Jahre'), german('Fünfzig Jahre')],
      },
      {
        kind: 'question',
        prompt: german('Wie viele Stufen hat der Südturm?'),
        options: [german('Fünfhundertdreiunddreißig'), german('Hundertsiebenundfünfzig'), german('Achtundvierzig')],
      },
      {
        kind: 'question',
        prompt: german('Wen trefft ihr oben auf dem Turm?'),
        options: [german('Eine Krähe'), german('Einen Domführer'), german('Eine Möwe')],
      },
      {
        kind: 'question',
        prompt: german('Was erzählt Leo über Krähen?'),
        options: [
          german('Sie erkennen Gesichter und merken sich, wer sie füttert.'),
          german('Sie können sprechen wie Menschen.'),
          german('Sie schlafen den ganzen Winter.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was hängt an der Hohenzollernbrücke?'),
        options: [german('Bunte Liebesschlösser'), german('Fahrräder'), german('Weihnachtssterne')],
      },
      {
        kind: 'question',
        prompt: german('Wie zeigt man dem Köbes, dass man kein Kölsch mehr möchte?'),
        options: [
          german('Man legt den Bierdeckel auf das Glas.'),
          german('Man ruft laut „Stopp!“'),
          german('Man dreht das Glas um.'),
        ],
      },
    ],
  },
  {
    id: 'b2-frankfurt',
    level: 'b2',
    scene: 'frankfurt',
    cast: ['kim', 'jana', 'wirt'],
    languages: ['de'],
    title: german('Mainhattan'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Freitagabend, kurz nach sechs. Kim kommt aus dem Bankturm, in dem sie seit drei Jahren arbeitet – im zweiundvierzigsten Stock, mit Blick über die ganze Stadt. Jana ist übers Wochenende zu Besuch, und du bist mitgekommen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        mood: 'surprised',
        text: german('Kim! Du siehst ja richtig seriös aus in deinem Blazer. Arbeitest du wirklich jeden Tag da oben?'),
      },
      {
        kind: 'line',
        speaker: 'kim',
        mood: 'laughing',
        text: german(
          'Haha, jeden Tag – und der Aufzug braucht nur fünfundvierzig Sekunden. Wegen der vielen Hochhäuser nennt man Frankfurt übrigens auch „Mainhattan“.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        text: german(
          'Der Commerzbank-Tower dort drüben ist mit Antenne fast dreihundert Meter hoch und war lange das höchste Bürogebäude Europas. Und ein paar Straßen weiter sitzt die Europäische Zentralbank, die über den Euro wacht.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        mood: 'curious',
        text: german(
          'Und was genau machst du in deiner Bank? Ich stelle mir immer Leute vor, die den ganzen Tag Geld zählen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        text: german(
          'Ich prüfe Kredite für mittelständische Unternehmen. Das klingt trocken, aber man lernt unglaublich viele Firmen kennen – vom Autozulieferer bis zur Bäckereikette.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        mood: 'curious',
        text: german('{name}, könntest du dir vorstellen, in so einem Turm zu arbeiten?'),
      },
      {
        kind: 'reply',
        to: 'kim',
        options: [
          german(
            'Für eine Weile bestimmt, schon wegen der Aussicht – auf Dauer wäre mir ein kleineres Büro aber lieber.',
          ),
          german('Nur wenn ich abends mit dem Fallschirm nach Hause fliegen darf.'),
          german('Ja, aber nur, wenn das Hochhaus aus Lebkuchen gebaut ist.'),
        ],
      },
      {
        kind: 'narration',
        text: german(
          'Zu Fuß geht ihr zum Römerberg. Zwischen den gläsernen Türmen stehen plötzlich bunte Fachwerkhäuser mit spitzen Giebeln.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        text: german(
          'Der Römer ist seit über sechshundert Jahren das Rathaus der Stadt. Früher feierte man hier nach der Kaiserkrönung die großen Festbankette.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        mood: 'curious',
        text: german('Die Häuser gegenüber sehen aber ziemlich neu aus. Sind die wirklich so alt?'),
      },
      {
        kind: 'line',
        speaker: 'kim',
        text: german(
          'Gut beobachtet. Im Zweiten Weltkrieg wurde die Altstadt fast vollständig zerstört. Viele Häuser wurden erst in den letzten Jahren originalgetreu rekonstruiert – die neue Altstadt wurde 2018 eröffnet.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Am Abend fahrt ihr über den Main nach Sachsenhausen. In einer Apfelweinwirtschaft empfängt euch der Wirt an einem langen Holztisch.',
        ),
      },
      {
        kind: 'line',
        speaker: 'wirt',
        mood: 'happy',
        enters: ['wirt'],
        text: german(
          'Ei gude! Setzt eich runner, ihr drei. Ich bring eich gleich ä Bembel Äppelwoi un die Grüne Soß – die is heut frisch gemacht, wie bei de Omma.',
        ),
      },
      {
        kind: 'narration',
        text: german('Kurz darauf steht auf dem Tisch ein grauer Steinkrug mit blauem Muster: der Bembel.'),
      },
      {
        kind: 'line',
        speaker: 'kim',
        mood: 'happy',
        text: german(
          'Dazu gibt es Grüne Soße: sieben Kräuter, gekochte Eier und Kartoffeln. Goethe, der in Frankfurt geboren wurde, soll sie geliebt haben.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        mood: 'laughing',
        text: german('Hihi, der Apfelwein ist ganz schön sauer. Aber nach dem zweiten Glas gewöhnt man sich dran.'),
      },
      {
        kind: 'line',
        speaker: 'kim',
        mood: 'happy',
        text: german(
          'So geht es allen. Am Montag sitze ich wieder im zweiundvierzigsten Stock – aber heute Abend bin ich einfach nur Frankfurterin.',
        ),
      },
      {
        kind: 'question',
        prompt: german('Seit wann arbeitet Kim in der Bank?'),
        options: [german('Seit drei Jahren'), german('Seit drei Monaten'), german('Seit dreißig Jahren')],
      },
      {
        kind: 'question',
        prompt: german('In welchem Stock arbeitet Kim?'),
        options: [german('Im zweiundvierzigsten'), german('Im vierten'), german('Im Erdgeschoss')],
      },
      {
        kind: 'question',
        prompt: german('Warum nennt man Frankfurt „Mainhattan“?'),
        options: [
          german('Wegen der vielen Hochhäuser'),
          german('Weil dort viele Amerikaner wohnen'),
          german('Wegen des großen Hafens'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was macht Kim in der Bank?'),
        options: [
          german('Sie prüft Kredite für mittelständische Unternehmen.'),
          german('Sie zählt den ganzen Tag Bargeld.'),
          german('Sie wartet die Aufzüge.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wie lange ist der Römer schon das Rathaus?'),
        options: [german('Seit über sechshundert Jahren'), german('Seit 2018'), german('Seit fünfzig Jahren')],
      },
      {
        kind: 'question',
        prompt: german('Warum sehen viele Häuser in der Altstadt so neu aus?'),
        options: [
          german('Sie wurden nach der Zerstörung im Krieg rekonstruiert.'),
          german('Sie werden jedes Jahr neu gestrichen.'),
          german('Sie sind nur Kulissen aus Holz.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was ist ein Bembel?'),
        options: [
          german('Ein grauer Steinkrug mit blauem Muster'),
          german('Eine Frankfurter Wurst'),
          german('Ein Hochhaus am Main'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wie viele Kräuter gehören in die Grüne Soße?'),
        options: [german('Sieben'), german('Drei'), german('Zwölf')],
      },
    ],
  },
  {
    id: 'a1-tea',
    level: 'a1',
    scene: 'home',
    cast: ['mia', 'tom', 'lilith'],
    languages: ['de'],
    title: german('Mia kocht Tee'),
    beats: [
      { kind: 'narration', text: german('Mia ist zu Hause. Sie kocht Tee in der Küche.') },
      { kind: 'narration', text: german('Tom kommt in die Küche. Er hat Hunger.') },
      { kind: 'line', speaker: 'tom', text: german('Mia, gibt es auch Kuchen?') },
      { kind: 'line', speaker: 'mia', mood: 'happy', text: german('Ja, der Kuchen ist auf dem Tisch.') },
      { kind: 'narration', text: german('Tom isst ein Stück Kuchen. Der Kuchen ist süß.') },
      { kind: 'narration', text: german('Lilith sitzt auf dem Sofa. Sie möchte Fisch.') },
      { kind: 'line', speaker: 'lilith', sfx: 'meow', text: german('Miau!') },
      { kind: 'narration', text: german('Mia gibt Lilith ein kleines Stück Fisch.') },
      { kind: 'line', speaker: 'lilith', mood: 'happy', text: german('Miau! Danke!') },
      { kind: 'narration', text: german('Der Tee ist fertig. Mia und Tom trinken Tee.') },
      { kind: 'line', speaker: 'tom', text: german('Der Tee ist heiß. Aber er schmeckt gut.') },
      { kind: 'narration', text: german('Lilith ist müde. Sie schläft auf dem Sofa ein.') },
      { kind: 'line', speaker: 'mia', text: german('Gute Nacht, Lilith.') },
      { kind: 'narration', text: german('Mia und Tom sitzen still am Tisch. Es ist ein schöner Abend.') },
      {
        kind: 'question',
        prompt: german('Wo ist Mia am Nachmittag?'),
        options: [german('In der Küche'), german('Im Garten'), german('Im Bad')],
      },
      {
        kind: 'question',
        prompt: german('Was kocht Mia?'),
        options: [german('Tee'), german('Suppe'), german('Kaffee')],
      },
      {
        kind: 'question',
        prompt: german('Was isst Tom zum Tee?'),
        options: [german('Kuchen'), german('Brot'), german('Fisch')],
      },
      {
        kind: 'question',
        prompt: german('Was möchte Lilith?'),
        options: [german('Fisch'), german('Milch'), german('Kuchen')],
      },
      {
        kind: 'question',
        prompt: german('Wo schläft Lilith am Nachmittag?'),
        options: [german('Auf dem Sofa'), german('In der Küche'), german('Im Bett')],
      },
    ],
  },
  {
    id: 'a1-bus',
    level: 'a1',
    scene: 'station',
    cast: ['mia'],
    languages: ['de'],
    title: german('Mit dem Bus zum Bahnhof'),
    beats: [
      { kind: 'narration', text: german('Mia steht an der Haltestelle. Sie wartet auf den Bus.') },
      { kind: 'narration', text: german('Der Bus kommt. Mia steigt ein.') },
      { kind: 'line', speaker: 'mia', text: german('Guten Tag! Fährt dieser Bus zum Bahnhof?') },
      { kind: 'narration', text: german('Der Busfahrer nickt. Er sagt: Ja, in zehn Minuten.') },
      { kind: 'narration', text: german('Mia setzt sich ans Fenster. Sie liest ein Buch.') },
      { kind: 'narration', text: german('Der Bus fährt durch die Stadt. Es regnet.') },
      { kind: 'narration', text: german('Nach zehn Minuten hält der Bus. Mia steigt aus.') },
      { kind: 'narration', text: german('Mia ist am Bahnhof. Ihr Zug kommt in fünf Minuten.') },
      { kind: 'line', speaker: 'mia', mood: 'happy', text: german('Ich habe es geschafft!') },
      { kind: 'narration', text: german('Mia kauft eine Flasche Wasser. Dann geht sie zum Zug.') },
      { kind: 'narration', text: german('Der Zug kommt. Mia steigt ein und setzt sich.') },
      { kind: 'narration', text: german('Der Zug fährt los. Mia schaut aus dem Fenster und lächelt.') },
      {
        kind: 'question',
        prompt: german('Worauf wartet Mia?'),
        options: [german('Auf den Bus'), german('Auf den Zug'), german('Auf ein Taxi')],
      },
      {
        kind: 'question',
        prompt: german('Wohin fährt der Bus?'),
        options: [german('Zum Bahnhof'), german('Zum Flughafen'), german('Zum Strand')],
      },
      {
        kind: 'question',
        prompt: german('Was macht Mia im Bus?'),
        options: [german('Sie liest ein Buch'), german('Sie schläft'), german('Sie telefoniert')],
      },
      {
        kind: 'question',
        prompt: german('Wie ist das Wetter an der Bushaltestelle?'),
        options: [german('Es regnet'), german('Es schneit'), german('Die Sonne scheint')],
      },
      {
        kind: 'question',
        prompt: german('Wann kommt der Zug?'),
        options: [german('In fünf Minuten'), german('In einer Stunde'), german('Morgen')],
      },
    ],
  },
  {
    id: 'a2-package',
    level: 'a2',
    scene: 'flat',
    cast: ['mia', 'kumar'],
    languages: ['de'],
    title: german('Das Paket'),
    beats: [
      { kind: 'narration', text: german('Kumar wartet auf ein Paket. Er sitzt im Wohnzimmer und schaut auf die Uhr.') },
      { kind: 'narration', sfx: 'doorbell', text: german('Es klingelt an der Tür.') },
      { kind: 'narration', text: german('Kumar steht auf und öffnet die Tür. Der Bote gibt ihm ein großes Paket.') },
      { kind: 'line', speaker: 'kumar', mood: 'happy', text: german('Danke! Endlich ist es da.') },
      { kind: 'narration', text: german('Kumar stellt das Paket auf den Tisch. Mia kommt ins Zimmer.') },
      { kind: 'line', speaker: 'mia', mood: 'curious', text: german('Was ist in dem Paket?') },
      { kind: 'line', speaker: 'kumar', text: german('Ein neues Handy. Mein altes Handy ist kaputt.') },
      { kind: 'narration', text: german('Kumar öffnet das Paket. Das Handy ist weiß und liegt in einer kleinen Box.') },
      { kind: 'line', speaker: 'mia', text: german('Es sieht schön aus. Probier es gleich aus.') },
      { kind: 'narration', text: german('Kumar macht das Handy an. Es funktioniert.') },
      {
        kind: 'line',
        speaker: 'kumar',
        mood: 'happy',
        text: german('Super! Jetzt kann ich meine Mutter in Indien anrufen.'),
      },
      { kind: 'narration', text: german('Kumar spricht eine Stunde mit seiner Mutter. Danach ist der Akku leer.') },
      { kind: 'line', speaker: 'mia', mood: 'laughing', text: german('Ein neues Handy und schon kein Akku mehr!') },
      { kind: 'line', speaker: 'kumar', mood: 'laughing', text: german('Ich muss wohl öfter aufladen.') },
      {
        kind: 'question',
        prompt: german('Worauf wartet Kumar?'),
        options: [german('Auf ein Paket'), german('Auf Mia'), german('Auf einen Bus')],
      },
      {
        kind: 'question',
        prompt: german('Was ist in dem braunen Paket?'),
        options: [german('Ein Handy'), german('Ein Buch'), german('Ein Pullover')],
      },
      {
        kind: 'question',
        prompt: german('Warum braucht Kumar ein neues Handy?'),
        options: [
          german('Sein altes Handy ist kaputt'),
          german('Er hat es verloren'),
          german('Er möchte ein größeres'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Mit wem spricht Kumar?'),
        options: [german('Mit seiner Mutter'), german('Mit seinem Chef'), german('Mit Mia')],
      },
      {
        kind: 'question',
        prompt: german('Warum ist der Akku leer?'),
        options: [
          german('Kumar hat eine Stunde telefoniert'),
          german('Das Handy ist alt'),
          german('Mia hat damit gespielt'),
        ],
      },
    ],
  },
  {
    id: 'a2-flea-market',
    level: 'a2',
    scene: 'square',
    cast: ['mia', 'oma', 'ali'],
    languages: ['de'],
    title: german('Auf dem Flohmarkt'),
    beats: [
      {
        kind: 'narration',
        text: german('Am Samstagmorgen gehen Mia und Oma zum Flohmarkt. Der Platz ist voller Menschen.'),
      },
      { kind: 'narration', text: german('Oma verkauft alte Bücher. Mia sucht eine Lampe für ihr Zimmer.') },
      { kind: 'line', speaker: 'oma', text: german('Schau mal, Mia. Dort drüben steht eine blaue Lampe.') },
      { kind: 'line', speaker: 'mia', mood: 'curious', text: german('Die ist schön! Was kostet sie?') },
      { kind: 'line', speaker: 'ali', text: german('Die Lampe kostet zehn Euro.') },
      { kind: 'line', speaker: 'mia', text: german('Acht Euro?') },
      {
        kind: 'line',
        speaker: 'ali',
        mood: 'laughing',
        text: german('Neun Euro. Und weil du es bist, bekommst du noch ein Buch dazu.'),
      },
      { kind: 'narration', text: german('Mia kauft die Lampe und das Buch. Sie ist zufrieden.') },
      { kind: 'narration', text: german('Oma verkauft drei Bücher. Danach trinken sie zusammen Kaffee.') },
      { kind: 'line', speaker: 'oma', mood: 'happy', text: german('Der Flohmarkt macht immer Spaß.') },
      {
        kind: 'line',
        speaker: 'mia',
        text: german('Nächstes Jahr kommen wir wieder. Dann verkaufe ich meine alten Sachen.'),
      },
      { kind: 'line', speaker: 'ali', text: german('Und ich reserviere euch den besten Platz!') },
      {
        kind: 'narration',
        text: german('Am Nachmittag gehen Mia und Oma nach Hause. Die blaue Lampe leuchtet schon bald in Mias Zimmer.'),
      },
      {
        kind: 'question',
        prompt: german('Wohin gehen Mia und Oma?'),
        options: [german('Zum Flohmarkt'), german('Zum Bahnhof'), german('In den Zoo')],
      },
      {
        kind: 'question',
        prompt: german('Was verkauft Oma?'),
        options: [german('Alte Bücher'), german('Blumen'), german('Kleidung')],
      },
      {
        kind: 'question',
        prompt: german('Was sucht Mia auf dem Flohmarkt?'),
        options: [german('Eine Lampe'), german('Einen Tisch'), german('Ein Fahrrad')],
      },
      {
        kind: 'question',
        prompt: german('Wie viel kostet die Lampe am Ende?'),
        options: [german('Neun Euro'), german('Zehn Euro'), german('Acht Euro')],
      },
      {
        kind: 'question',
        prompt: german('Was bekommt Mia dazu?'),
        options: [german('Ein Buch'), german('Eine Tasse'), german('Einen Kuchen')],
      },
      {
        kind: 'question',
        prompt: german('Was trinken Mia und Oma?'),
        options: [german('Kaffee'), german('Tee'), german('Wasser')],
      },
    ],
  },
  {
    id: 'b1-banker',
    level: 'b1',
    scene: 'office',
    cast: ['mia', 'banker'],
    languages: ['de'],
    title: german('Der schwäbische Banker'),
    beats: [
      {
        kind: 'narration',
        text: german('Mia hat einen Termin bei der Bank in Stuttgart. Sie möchte ein eigenes Konto eröffnen.'),
      },
      {
        kind: 'line',
        speaker: 'banker',
        mood: 'happy',
        text: german('Grüß Gott! Bäuerle, mein Name. Was kann ich für Sie tun?'),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: german('Ich möchte ein Konto eröffnen. Ich brauche es für die Miete und für meine Deutschkurse.'),
      },
      {
        kind: 'line',
        speaker: 'banker',
        text: german('Des isch kein Problem. Dafür brauchen wir Ihren Ausweis und eine Meldebescheinigung.'),
      },
      {
        kind: 'narration',
        text: german('Herr Bäuerle tippt die Daten in den Computer. Dabei erzählt er von seinem Vater.'),
      },
      {
        kind: 'line',
        speaker: 'banker',
        text: german(
          'Mein Vater ist in den Siebzigerjahren nach Stuttgart gekommen. Am Anfang hat er Hilfe vom Sozialamt bekommen.',
        ),
      },
      { kind: 'line', speaker: 'mia', mood: 'surprised', text: german('Wirklich? Das wusste ich nicht.') },
      {
        kind: 'line',
        speaker: 'banker',
        text: german('Ja, gell. Das war keine Schande. Wenn das Geld nicht reicht, kann man einen Antrag stellen.'),
      },
      {
        kind: 'line',
        speaker: 'banker',
        text: german(
          'Das Sozialamt prüft zum Beispiel, ob jemand Unterstützung für die Miete braucht. Bürgergeld beantragt man beim Jobcenter.',
        ),
      },
      { kind: 'line', speaker: 'mia', mood: 'curious', text: german('Und wie lange dauert so ein Antrag?') },
      {
        kind: 'line',
        speaker: 'banker',
        text: german(
          'Manchmal ein paar Wochen. Wichtig ist, dass alle Papiere vollständig sind. Sonst dauert es länger.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: german('Mein Nachbar sagt, das Deutschlandticket wird auch jedes Jahr teurer.'),
      },
      {
        kind: 'line',
        speaker: 'banker',
        text: german('Leider ja. Erst waren es neun Euro, dann neunundvierzig, jetzt achtundfünfzig Euro im Monat.'),
      },
      {
        kind: 'narration',
        text: german('Herr Bäuerle schiebt Mia eine Broschüre über den Tresen und tippt weiter.'),
      },
      {
        kind: 'line',
        speaker: 'banker',
        text: german('Mit dem Ticket kann man in ganz Deutschland Bus und Bahn fahren. Aber nicht mit dem ICE.'),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: german('Ich fahre jeden Tag mit dem Bus zur Arbeit. Dann lohnt es sich für mich.'),
      },
      {
        kind: 'line',
        speaker: 'banker',
        text: german(
          'Auf jeden Fall. Und wenn Sie sparen möchten, können Sie jeden Monat einen kleinen Betrag auf ein Sparkonto legen.',
        ),
      },
      {
        kind: 'reply',
        to: 'banker',
        options: [
          german('Das mache ich. Zwanzig Euro im Monat sind ein Anfang.'),
          german('Ich lege lieber alles unter mein Kopfkissen.'),
          german('Ein Sparkonto aus Schokolade wäre mir am liebsten.'),
        ],
      },
      {
        kind: 'line',
        speaker: 'banker',
        mood: 'laughing',
        text: german('Haha, zwanzig Euro sind ein guter Anfang. Kleine Schritte sind besser als keine.'),
      },
      { kind: 'narration', text: german('Herr Bäuerle legt Mia die letzten Papiere hin. Mia unterschreibt.') },
      {
        kind: 'line',
        speaker: 'banker',
        text: german('So, das Konto ist fertig. Sie bekommen eine Karte und können sofort Geld abheben.'),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'happy',
        text: german('Danke, Herr Bäuerle. Jetzt fühle ich mich in Stuttgart ein Stück mehr zu Hause.'),
      },
      {
        kind: 'line',
        speaker: 'banker',
        text: german(
          'Des freut mich. Und wenn Sie Fragen haben, rufen Sie einfach an. Auch bei wenig Geld muss man sich nicht schämen.',
        ),
      },
      { kind: 'narration', text: german('Mia steckt die Karte in ihre Tasche. Auf dem Weg nach draußen lächelt sie.') },
      {
        kind: 'question',
        prompt: german('Warum ist Mia bei der Bank?'),
        options: [
          german('Sie möchte ein Konto eröffnen'),
          german('Sie braucht einen Kredit'),
          german('Sie möchte Geld wechseln'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Welche Papiere braucht Mia?'),
        options: [
          german('Ihren Ausweis und eine Meldebescheinigung'),
          german('Ihren Führerschein und ein Foto'),
          german('Nur ihre Bankkarte'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Woher bekam der Vater von Herrn Bäuerle am Anfang Hilfe?'),
        options: [german('Vom Sozialamt'), german('Vom Finanzamt'), german('Von der Feuerwehr')],
      },
      {
        kind: 'question',
        prompt: german('Wo beantragt man Bürgergeld?'),
        options: [german('Beim Jobcenter'), german('Beim Sozialamt'), german('Bei der Bank')],
      },
      {
        kind: 'question',
        prompt: german('Wie viel kostet das Deutschlandticket in der Geschichte?'),
        options: [german('Achtundfünfzig Euro'), german('Neun Euro'), german('Neunundvierzig Euro')],
      },
      {
        kind: 'question',
        prompt: german('Womit darf man mit dem Deutschlandticket nicht fahren?'),
        options: [german('Mit dem ICE'), german('Mit dem Bus'), german('Mit der Regionalbahn')],
      },
      {
        kind: 'question',
        prompt: german('Was bekommt Mia am Ende?'),
        options: [german('Eine Bankkarte'), german('Ein Fahrrad'), german('Ein neues Handy')],
      },
    ],
  },
  {
    id: 'b1-tagesschau',
    level: 'b1',
    scene: 'home',
    cast: ['mia', 'tom'],
    languages: ['de'],
    title: german('Die Tagesschau'),
    beats: [
      { kind: 'narration', text: german('Es ist zwanzig Uhr. Mia und Tom sitzen auf dem Sofa. Der Fernseher läuft.') },
      {
        kind: 'narration',
        announcement: true,
        text: german('Guten Abend, meine Damen und Herren. Hier ist die Tagesschau.'),
      },
      {
        kind: 'narration',
        announcement: true,
        text: german(
          'Im Süden Deutschlands hat es stark geregnet. Viele Straßen sind überflutet. Die Feuerwehr ist im Einsatz.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'worried',
        text: german('Oh nein. Meine Tante wohnt bei Ulm. Hoffentlich geht es ihr gut.'),
      },
      {
        kind: 'line',
        speaker: 'tom',
        text: german('Ruf sie später an. Bei solchen Unwettern sind die Leitungen oft überlastet.'),
      },
      {
        kind: 'narration',
        announcement: true,
        text: german('Bei der Bahn kommt es morgen zu Verspätungen. Einige Züge fallen aus.'),
      },
      { kind: 'line', speaker: 'tom', text: german('Ich muss morgen nach Hamburg. Dann nehme ich den früheren Zug.') },
      { kind: 'line', speaker: 'mia', text: german('Gute Idee. Informier dich vorher im Internet.') },
      {
        kind: 'narration',
        announcement: true,
        text: german('Die Energiepreise sind im letzten Jahr gestiegen. Besonders das Heizen ist teurer geworden.'),
      },
      { kind: 'line', speaker: 'mia', text: german('Das merken wir auch. Wir heizen nur noch abends.') },
      { kind: 'line', speaker: 'tom', text: german('Dann ziehen wir am Abend einen Pullover an. Das spart Geld.') },
      { kind: 'narration', text: german('Nach den Nachrichten kommt das Wetter. Für morgen soll es sonnig werden.') },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'happy',
        text: german('Endlich! Dann gehen wir am Wochenende in den Park.'),
      },
      { kind: 'line', speaker: 'tom', text: german('Von mir aus gern. Aber erst mache ich uns einen Tee.') },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'laughing',
        text: german('Gute Idee. Die Nachrichten sind immer so ernst.'),
      },
      { kind: 'narration', text: german('Tom geht in die Küche. Mia schaltet den Fernseher aus.') },
      {
        kind: 'question',
        prompt: german('Wann beginnt die Tagesschau?'),
        options: [german('Um zwanzig Uhr'), german('Um achtzehn Uhr'), german('Um zweiundzwanzig Uhr')],
      },
      {
        kind: 'question',
        prompt: german('Wo hat es stark geregnet?'),
        options: [german('Im Süden Deutschlands'), german('Im Norden Deutschlands'), german('In Hamburg')],
      },
      {
        kind: 'question',
        prompt: german('Was macht die Feuerwehr?'),
        options: [german('Sie ist im Einsatz'), german('Sie streikt'), german('Sie macht Urlaub')],
      },
      {
        kind: 'question',
        prompt: german('Warum will Mia ihre Tante später anrufen?'),
        options: [
          german('Weil die Leitungen überlastet sind'),
          german('Weil ihre Tante keine Zeit hat'),
          german('Weil Mia keinen Empfang hat'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wie fährt Tom nach Hamburg?'),
        options: [german('Mit dem früheren Zug'), german('Mit dem Auto'), german('Mit dem Flugzeug')],
      },
      {
        kind: 'question',
        prompt: german('Was ist teurer geworden?'),
        options: [german('Das Heizen'), german('Das Fernsehen'), german('Der Park')],
      },
      {
        kind: 'question',
        prompt: german('Wie wird das Wetter morgen?'),
        options: [german('Sonnig'), german('Regnerisch'), german('Schneit es')],
      },
    ],
  },
  {
    id: 'a1-restaurant',
    level: 'a1',
    scene: 'cafe',
    cast: ['mia', 'tom'],
    languages: ['de'],
    title: german('Im Restaurant'),
    beats: [
      { kind: 'narration', text: german('Mia und Tom sind im Restaurant. Es ist zwölf Uhr mittags.') },
      { kind: 'line', speaker: 'mia', text: german('Ich hätte gern ein Glas Wasser, bitte.') },
      { kind: 'line', speaker: 'tom', text: german('Gern. Und ich nehme ein Bier.') },
      { kind: 'line', speaker: 'mia', text: german('Was essen wir? Die Speisekarte ist groß.') },
      { kind: 'line', speaker: 'tom', text: german('Ich nehme die Suppe und dann das Fleisch mit Kartoffeln.') },
      { kind: 'line', speaker: 'mia', text: german('Ich nehme den Salat. Und einen Kaffee danach.') },
      { kind: 'line', speaker: 'tom', text: german('Hallo {name}! Was möchtest du essen?') },
      {
        kind: 'reply',
        to: 'tom',
        options: [german('Ich nehme die Pizza.'), german('Ich esse ein Auto.'), german('Ich trinke den Teller.')],
      },
      { kind: 'line', speaker: 'mia', text: german('Der Kellner kommt. Wir können bestellen.') },
      { kind: 'narration', text: german('Der Kellner nimmt die Bestellung auf und bringt die Getränke.') },
      { kind: 'line', speaker: 'tom', text: german('Das Essen schmeckt sehr gut. Danke!') },
      { kind: 'line', speaker: 'mia', text: german('Die Rechnung, bitte. Wie viel kostet alles?') },
      { kind: 'line', speaker: 'tom', text: german('Zwölf Euro achtzig. Wir bezahlen zusammen.') },
      {
        kind: 'question',
        prompt: german('Wo sind Mia und Tom?'),
        options: [german('Im Restaurant'), german('Im Kino'), german('Im Park')],
      },
      {
        kind: 'question',
        prompt: german('Was isst Tom im Restaurant?'),
        options: [german('Suppe und Fleisch mit Kartoffeln'), german('Salat und Kaffee'), german('Pizza und Bier')],
      },
      {
        kind: 'question',
        prompt: german('Was trinkt Mia im Restaurant?'),
        options: [german('Ein Glas Wasser'), german('Ein Bier'), german('Ein Tee')],
      },
      {
        kind: 'question',
        prompt: german('Was kostet alles zusammen?'),
        options: [german('Zwölf Euro achtzig'), german('Zwanzig Euro'), german('Fünf Euro')],
      },
    ],
  },
  {
    id: 'a1-supermarket',
    level: 'a1',
    scene: 'home',
    cast: ['mia', 'tom'],
    languages: ['de'],
    title: german('Im Supermarkt'),
    beats: [
      { kind: 'narration', text: german('Mia und Tom sind im Supermarkt. Sie kaufen Lebensmittel.') },
      { kind: 'line', speaker: 'mia', text: german('Wir brauchen Brot, Milch und Eier.') },
      { kind: 'line', speaker: 'tom', text: german('Und Käse, Butter und ein Apfel.') },
      { kind: 'line', speaker: 'mia', text: german('Noch etwas Obst? Ich nehme Bananen und Tomaten.') },
      { kind: 'line', speaker: 'tom', text: german('Gut. Und Salz, Zucker und Mehl für den Kuchen.') },
      { kind: 'line', speaker: 'mia', text: german('Hallo {name}! Hilfst du uns beim Einkaufen?') },
      {
        kind: 'reply',
        to: 'mia',
        options: [
          german('Ja, gern! Was brauchen wir noch?'),
          german('Ich kaufe ein Auto.'),
          german('Ich esse den ganzen Käse.'),
        ],
      },
      { kind: 'line', speaker: 'tom', text: german('Jetzt gehen wir zur Kasse.') },
      { kind: 'narration', text: german('An der Kasse bezahlt Mia. Das Geld reicht.') },
      { kind: 'line', speaker: 'mia', text: german('Das macht fünfzehn Euro vierzig.') },
      { kind: 'line', speaker: 'tom', text: german('Hier, bitte. Einen schönen Tag noch!') },
      {
        kind: 'question',
        prompt: german('Wo kaufen Mia und Tom ein?'),
        options: [german('Im Supermarkt'), german('Im Schwimmbad'), german('In der Schule')],
      },
      {
        kind: 'question',
        prompt: german('Was kaufen sie nicht?'),
        options: [german('Ein Auto'), german('Brot'), german('Milch')],
      },
      {
        kind: 'question',
        prompt: german('Was bezahlt Mia an der Kasse?'),
        options: [german('Lebensmittel'), german('Kleidung'), german('Ein Buch')],
      },
      {
        kind: 'question',
        prompt: german('Was kosten die Sachen zusammen?'),
        options: [german('Fünfzehn Euro vierzig'), german('Zwanzig Euro'), german('Fünf Euro')],
      },
    ],
  },
  {
    id: 'a1-doctor',
    level: 'a1',
    scene: 'home',
    cast: ['mia', 'tom'],
    languages: ['de'],
    title: german('Tom ist krank'),
    beats: [
      { kind: 'narration', text: german('Tom ist krank. Er hat Fieber und Kopfschmerzen.') },
      { kind: 'line', speaker: 'tom', text: german('Mia, ich fühle mich nicht gut. Mein Bauch tut weh.') },
      { kind: 'line', speaker: 'mia', text: german('Dann gehen wir zum Arzt. Ich rufe an und mache einen Termin.') },
      { kind: 'narration', text: german('In der Praxis wartet Tom im Wartezimmer.') },
      { kind: 'line', speaker: 'mia', text: german('Hallo {name}! Tom wartet auf den Arzt.') },
      {
        kind: 'reply',
        to: 'mia',
        options: [german('Gute Besserung, Tom!'), german('Ich bin der Arzt.'), german('Ich gehe jetzt schwimmen.')],
      },
      { kind: 'narration', text: german('Der Arzt untersucht Tom. Er sagt: Alles wird gut.') },
      { kind: 'line', speaker: 'tom', text: german('Ich muss Medikamente nehmen und viel schlafen.') },
      { kind: 'line', speaker: 'mia', text: german('Die Apotheke ist direkt neben der Praxis.') },
      { kind: 'narration', text: german('Tom kauft die Medikamente und geht nach Hause.') },
      { kind: 'line', speaker: 'tom', text: german('Morgen gehe ich wieder zur Arbeit.') },
      {
        kind: 'question',
        prompt: german('Warum geht Tom zum Arzt?'),
        options: [
          german('Er ist krank und hat Fieber'),
          german('Er möchte einen Termin machen'),
          german('Er will Medikamente kaufen'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was tut weh?'),
        options: [german('Sein Bauch'), german('Sein Arm'), german('Sein Bein')],
      },
      {
        kind: 'question',
        prompt: german('Wo wartet Tom?'),
        options: [german('Im Wartezimmer'), german('In der Küche'), german('Im Bett')],
      },
      {
        kind: 'question',
        prompt: german('Wo liegt die Apotheke?'),
        options: [german('Neben der Praxis'), german('Im Supermarkt'), german('Im Park')],
      },
    ],
  },
  {
    id: 'a1-hotel',
    level: 'a1',
    scene: 'home',
    cast: ['mia', 'tom'],
    languages: ['de'],
    title: german('Im Hotel'),
    beats: [
      { kind: 'narration', text: german('Mia und Tom kommen im Hotel an. Sie haben ein Zimmer reserviert.') },
      { kind: 'line', speaker: 'mia', text: german('Guten Tag! Wir haben ein Zimmer für zwei Nächte.') },
      { kind: 'line', speaker: 'tom', text: german('Mein Name ist Tom. Und das ist Mia.') },
      { kind: 'line', speaker: 'mia', text: german('Hallo {name}! Hast du auch einen Ausweis dabei?') },
      {
        kind: 'reply',
        to: 'mia',
        options: [
          german('Ja, meinen Personalausweis.'),
          german('Nein, ich habe meinen Hund dabei.'),
          german('Ich wohne schon hier.'),
        ],
      },
      { kind: 'narration', text: german('Der Rezeptionist gibt Mia den Schlüssel für Zimmer zehn.') },
      { kind: 'line', speaker: 'tom', text: german('Das Frühstück ist von sieben bis zehn Uhr.') },
      { kind: 'line', speaker: 'mia', text: german('Der Aufzug ist rechts. Wir können unser Gepäck hochbringen.') },
      { kind: 'line', speaker: 'tom', text: german('Morgen schauen wir uns die Stadt an.') },
      {
        kind: 'question',
        prompt: german('Wo übernachten Mia und Tom?'),
        options: [german('Im Hotel'), german('Im Bahnhof'), german('Im Supermarkt')],
      },
      {
        kind: 'question',
        prompt: german('Welche Nummer hat ihr Zimmer?'),
        options: [german('Zimmer zehn'), german('Zimmer eins'), german('Zimmer hundert')],
      },
      {
        kind: 'question',
        prompt: german('Wann gibt es Frühstück?'),
        options: [german('Von sieben bis zehn Uhr'), german('Nur am Abend'), german('Um Mitternacht')],
      },
      {
        kind: 'question',
        prompt: german('Wo ist der Aufzug?'),
        options: [german('Rechts'), german('Links'), german('Im Garten')],
      },
    ],
  },
  {
    id: 'a2-haircut',
    level: 'a2',
    scene: 'home',
    cast: ['mia', 'kim'],
    languages: ['de'],
    title: german('Beim Friseur'),
    beats: [
      {
        kind: 'narration',
        text: german('Mia hat einen Termin beim Friseur. Sie möchte ihre langen Haare schneiden lassen.'),
      },
      { kind: 'line', speaker: 'kim', text: german('Guten Tag, Mia! Setzen Sie sich bitte. Was darf es heute sein?') },
      { kind: 'line', speaker: 'mia', text: german('Ich möchte meine Haare kürzer haben. Vielleicht schulterlang.') },
      { kind: 'line', speaker: 'kim', text: german('Gerne. Ich wasche sie zuerst, dann schneide und föhne ich sie.') },
      { kind: 'line', speaker: 'mia', text: german('Hallo {name}! Findest du, dass mir kurze Haare stehen?') },
      {
        kind: 'reply',
        to: 'mia',
        options: [
          german('Ja, sehr gut! Kurz steht dir ausgezeichnet.'),
          german('Nein, du siehst aus wie ein Topf.'),
          german('Ich kaufe mir eine Perücke.'),
        ],
      },
      { kind: 'narration', text: german('Kim schneidet Mias Haare. Es dauert etwa eine halbe Stunde.') },
      { kind: 'line', speaker: 'mia', text: german('Das sieht toll aus! Vielen Dank, Kim.') },
      { kind: 'line', speaker: 'kim', text: german('Gerne. Das macht achtundvierzig Euro.') },
      { kind: 'line', speaker: 'mia', text: german('Hier, bitte. Bis zum nächsten Mal!') },
      {
        kind: 'question',
        prompt: german('Wo ist Mia beim Friseur?'),
        options: [german('Beim Friseur'), german('Im Supermarkt'), german('Im Fitnessstudio')],
      },
      {
        kind: 'question',
        prompt: german('Was möchte Mia machen lassen?'),
        options: [
          german('Ihre Haare schneiden lassen'),
          german('Sich die Nägel machen lassen'),
          german('Eine Massage bekommen'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wie viel kostet der Friseurbesuch?'),
        options: [german('Achtundvierzig Euro'), german('Acht Euro'), german('Vierzig Euro')],
      },
      {
        kind: 'question',
        prompt: german('Wie lange dauert der Haarschnitt?'),
        options: [german('Eine halbe Stunde'), german('Eine Stunde'), german('Zwei Stunden')],
      },
    ],
  },
  {
    id: 'a2-filmabend',
    level: 'a2',
    scene: 'home',
    cast: ['mia', 'leo'],
    languages: ['de'],
    title: german('Der Filmabend'),
    beats: [
      {
        kind: 'narration',
        text: german('Es ist Freitagabend und es regnet. Mia und Leo bleiben zu Hause und wollen einen Film sehen.'),
      },
      {
        kind: 'line',
        speaker: 'leo',
        text: german('Ich habe Popcorn gemacht und Limonade gekauft. Welchen Film sehen wir?'),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: german('Ich möchte eine Komödie sehen. Gestern habe ich einen traurigen Film gesehen, das war genug.'),
      },
      { kind: 'line', speaker: 'leo', mood: 'curious', text: german('{name}, du darfst wählen: Was sehen wir heute?') },
      {
        kind: 'reply',
        to: 'leo',
        options: [
          german('Eine lustige Komödie, dann können wir zusammen lachen.'),
          german('Wir sehen das Popcorn an, bis es kalt ist.'),
          german('Ich höre lieber den Kühlschrank.'),
        ],
      },
      {
        kind: 'narration',
        text: german('Der Film dauert zwei Stunden. Lilith schläft auf dem Sofa zwischen Mia und Leo.'),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'happy',
        text: german('Der Film war super! Ich habe schon lange nicht mehr so viel gelacht.'),
      },
      {
        kind: 'line',
        speaker: 'leo',
        mood: 'happy',
        text: german('Nächsten Freitag machen wir das wieder. Dann bringe ich Pizza mit!'),
      },
      {
        kind: 'question',
        prompt: german('Warum bleiben Mia und Leo zu Hause?'),
        options: [german('Weil es regnet'), german('Weil sie krank sind'), german('Weil das Kino geschlossen ist')],
      },
      {
        kind: 'question',
        prompt: german('Was hat Leo gemacht?'),
        options: [german('Popcorn'), german('Pizza'), german('Einen Kuchen')],
      },
      {
        kind: 'question',
        prompt: german('Welchen Film möchte Mia sehen?'),
        options: [german('Eine Komödie'), german('Einen traurigen Film'), german('Einen Krimi')],
      },
      {
        kind: 'question',
        prompt: german('Wie lange dauert der Film?'),
        options: [german('Zwei Stunden'), german('Eine halbe Stunde'), german('Vier Stunden')],
      },
      {
        kind: 'question',
        prompt: german('Was bringt Leo nächsten Freitag mit?'),
        options: [german('Pizza'), german('Popcorn'), german('Limonade')],
      },
    ],
  },
  {
    id: 'a2-post-office',
    level: 'a2',
    scene: 'home',
    cast: ['mia', 'oma'],
    languages: ['de'],
    title: german('Auf der Post'),
    beats: [
      { kind: 'narration', text: german('Oma und Mia gehen zur Post. Oma möchte ein Paket verschicken.') },
      { kind: 'line', speaker: 'oma', text: german('Guten Tag! Ich möchte dieses Paket nach Berlin schicken.') },
      { kind: 'line', speaker: 'mia', text: german('Und ich brauche Briefmarken für drei Briefe.') },
      { kind: 'line', speaker: 'oma', text: german('Hallo {name}! Weißt du, wie viel das Porto kostet?') },
      {
        kind: 'reply',
        to: 'oma',
        options: [
          german('Ja, für das Paket sind es zwölf Euro.'),
          german('Die Briefmarke kostet ein Auto.'),
          german('Ich schicke das Paket zum Mond.'),
        ],
      },
      { kind: 'narration', text: german('Die Mitarbeiterin wiegt das Paket und klebt ein Etikett darauf.') },
      { kind: 'line', speaker: 'mia', text: german('Das Paket kommt morgen in Berlin an.') },
      { kind: 'line', speaker: 'oma', text: german('Gut. Und ich kaufe noch eine Postkarte für meine Freundin.') },
      {
        kind: 'question',
        prompt: german('Wo sind Oma und Mia?'),
        options: [german('Auf der Post'), german('Im Supermarkt'), german('Im Kino')],
      },
      {
        kind: 'question',
        prompt: german('Was möchte Oma schicken?'),
        options: [german('Ein Paket nach Berlin'), german('Ein Brief an den Chef'), german('Ein Paket zum Mond')],
      },
      {
        kind: 'question',
        prompt: german('Wie viel kostet das Porto für das Paket?'),
        options: [german('Zwölf Euro'), german('Zwanzig Euro'), german('Zwei Euro')],
      },
      {
        kind: 'question',
        prompt: german('Wann kommt das Paket in Berlin an?'),
        options: [german('Morgen'), german('In einer Woche'), german('Nächsten Monat')],
      },
    ],
  },
  {
    id: 'b1-job-interview',
    level: 'b1',
    scene: 'office',
    cast: ['mia', 'kim'],
    languages: ['de'],
    title: german('Das Vorstellungsgespräch'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Mia hat ein Vorstellungsgespräch in einem Architekturbüro. Sie ist nervös, aber gut vorbereitet.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        text: german('Guten Morgen, Mia. Nehmen Sie bitte Platz. Erzählen Sie uns etwas über sich.'),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: german('Gerne. Ich habe Architektur studiert und drei Jahre in einem Büro gearbeitet.'),
      },
      { kind: 'line', speaker: 'kim', text: german('Was sind Ihre Stärken und Schwächen?') },
      { kind: 'line', speaker: 'mia', text: german('Hallo {name}! Was würdest du antworten?') },
      {
        kind: 'reply',
        to: 'mia',
        options: [
          german('Ich bin zuverlässig und arbeite gern im Team. Manchmal bin ich etwas ungeduldig.'),
          german('Ich kann nicht früh aufstehen und mag keine Arbeit.'),
          german('Ich bin ein Robot und schlafe nie.'),
        ],
      },
      { kind: 'narration', text: german('Kim zeigt Mia das Büro und stellt sie dem Team vor.') },
      {
        kind: 'line',
        speaker: 'mia',
        text: german('Die Büros sind hell und modern. Ich gefällt mir die Atmosphäre hier.'),
      },
      { kind: 'line', speaker: 'kim', text: german('Wir rufen Sie nächste Woche an und sagen Ihnen Bescheid.') },
      { kind: 'line', speaker: 'mia', text: german('Vielen Dank für das Gespräch. Auf Wiedersehen!') },
      {
        kind: 'question',
        prompt: german('Wo findet das Gespräch statt?'),
        options: [german('In einem Architekturbüro'), german('Im Krankenhaus'), german('In der Schule')],
      },
      {
        kind: 'question',
        prompt: german('Was hat Mia studiert?'),
        options: [german('Architektur'), german('Medizin'), german('Lehramt')],
      },
      {
        kind: 'question',
        prompt: german('Wann bekommt Mia eine Antwort?'),
        options: [german('Nächste Woche'), german('Morgen'), german('In einem Monat')],
      },
      {
        kind: 'question',
        prompt: german('Wie gefällt Mia das Büro?'),
        options: [german('Hell und modern'), german('Dunkel und alt'), german('Klein und laut')],
      },
    ],
  },
  {
    id: 'b1-car-repair',
    level: 'b1',
    scene: 'office',
    cast: ['mia', 'robert'],
    languages: ['de'],
    title: german('Die Autowerkstatt'),
    beats: [
      {
        kind: 'narration',
        text: german('Mias Auto macht ein komisches Geräusch. Sie bringt es zu Robert in die Werkstatt.'),
      },
      { kind: 'line', speaker: 'robert', text: german('Guten Tag, Mia. Was ist mit dem Auto los?') },
      { kind: 'line', speaker: 'mia', text: german('Beim Bremsen quietscht es, und die Warnleuchte leuchtet.') },
      { kind: 'line', speaker: 'robert', text: german('Ich schaue mir das an. Das dauert etwa eine Stunde.') },
      { kind: 'line', speaker: 'mia', text: german('Hallo {name}! Was denkst du, was kaputt ist?') },
      {
        kind: 'reply',
        to: 'mia',
        options: [
          german('Wahrscheinlich die Bremsen. Das muss er reparieren.'),
          german('Das Auto fliegt davon.'),
          german('Ich kaufe ein neues Auto aus Schokolade.'),
        ],
      },
      { kind: 'narration', text: german('Robert prüft die Bremsen und wechselt die Bremsbeläge.') },
      {
        kind: 'line',
        speaker: 'robert',
        text: german('Die Bremsen waren abgenutzt. Jetzt ist alles wieder in Ordnung.'),
      },
      { kind: 'line', speaker: 'mia', text: german('Wie viel kostet die Reparatur?') },
      { kind: 'line', speaker: 'robert', text: german('Etwa einhundertfünfzig Euro, inklusive der neuen Teile.') },
      {
        kind: 'question',
        prompt: german('Wo bringt Mia ihr Auto hin?'),
        options: [german('In die Autowerkstatt'), german('In die Waschstraße'), german('Zum TÜV')],
      },
      {
        kind: 'question',
        prompt: german('Was ist das Problem mit dem Auto?'),
        options: [
          german('Die Bremsen quietschen und eine Warnleuchte leuchtet'),
          german('Der Motor springt nicht an'),
          german('Ein Reifen ist platt'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was macht Robert?'),
        options: [german('Er wechselt die Bremsbeläge'), german('Er wäscht das Auto'), german('Er tankt das Auto')],
      },
      {
        kind: 'question',
        prompt: german('Wie viel kostet die Reparatur?'),
        options: [german('Einhundertfünfzig Euro'), german('Fünfzig Euro'), german('Fünfhundert Euro')],
      },
    ],
  },
  {
    id: 'b2-conference',
    level: 'b2',
    scene: 'office',
    cast: ['kim', 'jana'],
    languages: ['de'],
    title: german('Die Fachkonferenz'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Kim und Jana nehmen an einer Fachkonferenz für nachhaltige Architektur teil. Es geht um energieeffizientes Bauen und die Zukunft der Städte.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german(
          'Der erste Vortrag war faszinierend. Der Architekt hat erklärt, wie man mit recycelten Materialien bauen kann, ohne die Qualität zu gefährden.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        text: german(
          'Ich fand besonders interessant, dass die Stadtverwaltung nun strengere Anforderungen an Neubauten stellt. Die Genehmigungsverfahren werden dadurch allerdings komplexer.',
        ),
      },
      { kind: 'line', speaker: 'jana', text: german('Hallo {name}! Was ist deine Meinung zu nachhaltigem Bauen?') },
      {
        kind: 'reply',
        to: 'jana',
        options: [
          german('Es ist notwendig, aber die Kosten dürfen nicht zu hoch werden für normale Familien.'),
          german('Wir sollten alle Häuser aus Glas bauen, damit mehr Licht reinkommt.'),
          german('Ich finde, wir sollten unter der Erde wohnen wie Maulwürfe.'),
        ],
      },
      {
        kind: 'narration',
        text: german('In der Pause diskutieren die Teilnehmer über die Herausforderungen der Umsetzung.'),
      },
      {
        kind: 'line',
        speaker: 'kim',
        text: german(
          'Viele Konzepte klingen gut auf dem Papier, doch in der Praxis scheitert es oft an der Finanzierung.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german(
          'Genau. Deshalb brauchen wir mehr staatliche Förderprogramme und eine klare rechtliche Grundlage.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        text: german('Die Konferenz endet morgen mit einer Podiumsdiskussion. Ich bin gespannt auf die Ergebnisse.'),
      },
      {
        kind: 'question',
        prompt: german('Worum geht es auf der Konferenz?'),
        options: [
          german('Nachhaltige Architektur und energieeffizientes Bauen'),
          german('Über die neuesten Smartphone-Modelle'),
          german('Über internationale Reiseziele'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was findet Kim besonders interessant?'),
        options: [
          german('Die strengeren Anforderungen der Stadtverwaltung an Neubauten'),
          german('Die Kaffeepausen zwischen den Vorträgen'),
          german('Die Parkplätze vor dem Konferenzzentrum'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Woran scheitert die Umsetzung laut Kim oft?'),
        options: [
          german('An der Finanzierung'),
          german('An den schlechten Vorträgen'),
          german('An der zu geringen Teilnehmerzahl'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Womit endet die Konferenz morgen?'),
        options: [german('Mit einer Podiumsdiskussion'), german('Mit einem Konzert'), german('Mit einem Feuerwerk')],
      },
    ],
  },
  {
    id: 'b2-job-application',
    level: 'b2',
    scene: 'office',
    cast: ['kumar', 'kim'],
    languages: ['de'],
    title: german('Die Bewerbung'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Kumar hat eine Stelle als Softwareentwickler ausgeschrieben gesehen und schreibt seine Bewerbung. Er überlegt, welche Erfahrungen und Fähigkeiten er hervorheben soll.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        text: german(
          'Dein Lebenslauf sieht gut aus, Kumar. Aber das Anschreiben könnte noch präziser sein. Warum genau willst du für diese Firma arbeiten?',
        ),
      },
      {
        kind: 'line',
        speaker: 'kumar',
        text: german(
          'Wegen der spannenden Projekte und der guten Reputation. Die Firma arbeitet an innovativer KI-Technologie, und das interessiert mich sehr.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        mood: 'curious',
        text: german('Du hast doch schon viele Bewerbungen gelesen: Was würdest du im Anschreiben betonen?'),
      },
      {
        kind: 'reply',
        to: 'kim',
        options: [
          german('Die Erfahrung mit Python und die erfolgreichen Projekte an der Universität.'),
          german('Dass man dringend Geld braucht und sonst keine Arbeit hat.'),
          german('Dass der Name der Firma so schön nach Käse klingt.'),
        ],
      },
      {
        kind: 'narration',
        text: german('Kumar überarbeitet sein Anschreiben und fügt Zeugnisse sowie Arbeitsproben bei.'),
      },
      {
        kind: 'line',
        speaker: 'kumar',
        text: german(
          'Ich habe bei meinem letzten Projekt ein Team von fünf Entwicklern geleitet und die Termine eingehalten.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        text: german(
          'Das ist genau das, was sie hören wollen. Führungserfahrung und Zuverlässigkeit sind wichtige Kriterien.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kumar',
        text: german(
          'Ich habe mich auch über die Unternehmenskultur informiert. Flexible Arbeitszeiten und Homeofficeoptionen sind mir wichtig.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        text: german('Schick die Bewerbung bis Freitag ab. Viel Erfolg beim Vorstellungsgespräch!'),
      },
      {
        kind: 'question',
        prompt: german('Worum geht es in der Geschichte?'),
        options: [
          german('Kumars Bewerbung als Softwareentwickler'),
          german('Ein Umzug in eine neue Stadt'),
          german('Ein Studium an der Universität'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Warum will Kumar für diese Firma arbeiten?'),
        options: [
          german('Wegen der spannenden Projekte und der guten Reputation'),
          german('Weil die Firma in seiner Nähe liegt'),
          german('Weil er die Büros mag'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was sollte Kumar im Anschreiben betonen?'),
        options: [
          german('Seine Erfahrung mit Python und erfolgreiche Universitätsprojekte'),
          german('Dass er dringend Geld braucht'),
          german('Den Namen der Firma'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Welche Erfahrung hebt Kumar hervor?'),
        options: [
          german('Er hat ein Team von fünf Entwicklern geleitet'),
          german('Er hat allein an einem Projekt gearbeitet'),
          german('Er hat keine Berufserfahrung'),
        ],
      },
    ],
  },
  {
    id: 'a1-einkaufen',
    level: 'a1',
    scene: 'square',
    cast: ['mia', 'tom'],
    languages: ['de'],
    title: german('Auf dem Markt'),
    beats: [
      { kind: 'narration', text: german('Samstagmorgen. Mia und Tom sind auf dem Markt. Es gibt Obst und Gemüse.') },
      { kind: 'line', speaker: 'mia', text: german('Ich möchte Äpfel und Bananen kaufen.') },
      { kind: 'line', speaker: 'tom', text: german('Und ich nehme Brot und Käse.') },
      { kind: 'line', speaker: 'mia', mood: 'curious', text: german('Hallo {name}! Was kaufst du gern?') },
      {
        kind: 'reply',
        to: 'mia',
        options: [
          german('Ich kaufe Tomaten und Milch.'),
          german('Ich kaufe ein Auto.'),
          german('Ich trinke den Korb.'),
        ],
      },
      { kind: 'line', speaker: 'tom', text: german('Das macht zwölf Euro vierzig. Wir bezahlen zusammen.') },
      { kind: 'line', speaker: 'mia', text: german('Hier, bitte. Einen schönen Tag noch!') },
      {
        kind: 'question',
        prompt: german('Wo gehen Mia und Tom einkaufen?'),
        options: [german('Auf dem Markt'), german('Im Kino'), german('Im Schwimmbad')],
      },
      {
        kind: 'question',
        prompt: german('Was kauft Mia?'),
        options: [german('Äpfel und Bananen'), german('Ein Auto'), german('Einen Korb')],
      },
      {
        kind: 'question',
        prompt: german('Was kauft Tom?'),
        options: [german('Brot und Käse'), german('Obst und Gemüse'), german('Milch und Eier')],
      },
      {
        kind: 'question',
        prompt: german('Was kosten die Sachen auf dem Markt zusammen?'),
        options: [german('Zwölf Euro vierzig'), german('Zwanzig Euro'), german('Fünf Euro')],
      },
    ],
  },
  {
    id: 'a2-bibliothek',
    level: 'a2',
    scene: 'library',
    cast: ['mia', 'leo'],
    languages: ['de'],
    title: german('In der Bibliothek'),
    beats: [
      { kind: 'narration', text: german('Leo und Mia sind in der Bibliothek. Sie suchen Bücher für die Schule.') },
      {
        kind: 'line',
        speaker: 'leo',
        text: german('Guten Tag! Wir suchen ein Buch über Geschichte. Können Sie uns helfen?'),
      },
      { kind: 'line', speaker: 'mia', text: german('Und ich brauche ein Wörterbuch für Deutsch.') },
      { kind: 'line', speaker: 'leo', text: german('Hallo {name}! Weißt du, wo die Geschichtsbücher stehen?') },
      {
        kind: 'reply',
        to: 'leo',
        options: [
          german('Ja, in der dritten Regalreihe links.'),
          german('Die Bücher fliegen im Kreis.'),
          german('Ich lese nur Comics im Bett.'),
        ],
      },
      { kind: 'narration', text: german('Mia leiht sich ein Buch aus und zeigt ihren Ausweis vor.') },
      {
        kind: 'line',
        speaker: 'mia',
        text: german('Ich kann das Buch vier Wochen behalten. Dann muss ich es zurückgeben.'),
      },
      { kind: 'line', speaker: 'leo', text: german('Und ich nehme noch einen Roman mit. Lesen macht Spaß!') },
      {
        kind: 'question',
        prompt: german('Wo sind Leo und Mia?'),
        options: [german('In der Bibliothek'), german('Im Kino'), german('Im Schwimmbad')],
      },
      {
        kind: 'question',
        prompt: german('Was sucht Mia in der Bibliothek?'),
        options: [german('Ein Wörterbuch für Deutsch'), german('Ein Kochbuch'), german('Ein Bilderbuch')],
      },
      {
        kind: 'question',
        prompt: german('Wie lange kann Mia das Buch behalten?'),
        options: [german('Vier Wochen'), german('Ein Tag'), german('Ein Jahr')],
      },
      {
        kind: 'question',
        prompt: german('Wo stehen die Geschichtsbücher?'),
        options: [german('In der dritten Regalreihe links'), german('Im Keller'), german('Auf dem Dach')],
      },
    ],
  },
  {
    id: 'b1-umzug',
    level: 'b1',
    scene: 'flat',
    cast: ['mia', 'selma'],
    languages: ['de'],
    title: german('Eine neue Wohnung'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Mia sucht eine neue Wohnung in Stuttgart. Sie hat eine Besichtigung mit Selma, die schon lange in der Stadt wohnt.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'curious',
        text: german('Selma, worauf sollte ich bei einer Mietwohnung achten?'),
      },
      {
        kind: 'line',
        speaker: 'selma',
        text: german(
          'Wichtig sind die Kaltmiete, die Nebenkosten und die Kaution. Achte auch darauf, ob die Wohnung möbliert oder unmöbliert ist.',
        ),
      },
      { kind: 'line', speaker: 'mia', text: german('Und was ist mit dem Mietvertrag?') },
      {
        kind: 'line',
        speaker: 'selma',
        text: german(
          'Prüfe die Kündigungsfrist und ob die Miete ortsüblich ist. Manche Vermieter verlangen auch eine Provision.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'worried',
        text: german('Hallo {name}! Was denkst du: Soll ich die Wohnung nehmen?'),
      },
      {
        kind: 'reply',
        to: 'mia',
        options: [
          german('Ja, wenn die Miete und die Nebenkosten zu deinem Budget passen.'),
          german('Nein, ich kaufe lieber ein Schloss.'),
          german('Ich wohne im Kühlschrank.'),
        ],
      },
      {
        kind: 'line',
        speaker: 'selma',
        text: german('Und vergiss nicht: Eine Mietwohnung braucht oft eine Kaution von zwei oder drei Monatsmieten.'),
      },
      { kind: 'line', speaker: 'mia', text: german('Das ist viel Geld, aber ich habe etwas gespart.') },
      {
        kind: 'question',
        prompt: german('Worauf sollte Mia laut Selma achten?'),
        options: [
          german('Kaltmiete, Nebenkosten und Kaution'),
          german('Nur die Farbe der Wände'),
          german('Nur den Aufzug'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was ist wichtig im Mietvertrag?'),
        options: [
          german('Die Kündigungsfrist'),
          german('Die Lieblingsfarbe des Vermieters'),
          german('Die Anzahl der Fenster'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was ist eine Kaution?'),
        options: [
          german('Eine Sicherheit, oft zwei bis drei Monatsmieten'),
          german('Ein Geschenk für den Vermieter'),
          german('Eine Strafe'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was bedeutet ortsüblich?'),
        options: [
          german('Der Mietpreis ist typisch für die Gegend'),
          german('Die Wohnung ist sehr teuer'),
          german('Die Wohnung ist sehr billig'),
        ],
      },
    ],
  },
  {
    id: 'b2-umwelt',
    level: 'b2',
    scene: 'park',
    cast: ['mia', 'jana'],
    languages: ['de'],
    title: german('Umweltschutz im Alltag'),
    beats: [
      {
        kind: 'narration',
        text: german('Mia und Jana spazieren durch den Park und reden über Umweltschutz und nachhaltiges Leben.'),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german('Ich versuche, weniger Plastik zu kaufen und mehr regionale Produkte zu essen.'),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: german('Das ist gut. Ich fahre seit kurzem mit dem Rad zur Arbeit statt mit dem Auto.'),
      },
      { kind: 'line', speaker: 'jana', mood: 'curious', text: german('{name}, was tust du für die Umwelt?') },
      {
        kind: 'reply',
        to: 'jana',
        options: [
          german('Ich trenne Müll und kaufe unverpackte Lebensmittel ein.'),
          german('Ich werfe alles in den gleichen Container.'),
          german('Ich kaufe jeden Tag neue Plastikflaschen.'),
        ],
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: german('Erneuerbare Energien wie Solar- und Windkraft sind wichtig, um den Klimawandel zu bremsen.'),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german(
          'Ja, und wir sollten den CO2-Fußabdruck verringern, indem wir weniger Fleisch essen und mehr recyceln.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: german(
          'Nachhaltigkeit bedeutet für mich, dass wir so leben, dass auch kommende Generationen eine gute Welt vorfinden.',
        ),
      },
      {
        kind: 'question',
        prompt: german('Was versucht Jana zu tun?'),
        options: [
          german('Weniger Plastik kaufen und regionale Produkte essen'),
          german('Jeden Tag neue Plastikflaschen kaufen'),
          german('Alles in denselben Container werfen'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was macht Mia seit kurzem?'),
        options: [
          german('Sie fährt mit dem Rad zur Arbeit'),
          german('Sie fährt jeden Tag Auto'),
          german('Sie fliegt in den Urlaub'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was hilft laut Jana, den CO2-Fußabdruck zu verringern?'),
        options: [
          german('Weniger Fleisch essen und mehr recyceln'),
          german('Viel Auto fahren'),
          german('Viel Plastik kaufen'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was bedeutet Nachhaltigkeit für Mia?'),
        options: [
          german('So leben, dass auch zukünftige Generationen eine gute Welt haben'),
          german('Viel konsumieren und wegwerfen'),
          german('Nur neue Dinge kaufen'),
        ],
      },
    ],
  },
  {
    id: 'c1-wissenschaft',
    level: 'c1',
    scene: 'workshop',
    cast: ['simon', 'jana'],
    languages: ['de'],
    title: german('Die Forschungsmethode'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Simon und Jana besprechen das Design einer neuen Studie. Sie wollen prüfen, ob eine neue Lernmethode das Gedächtnis verbessert.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: german(
          'Wir brauchen eine Kontrollgruppe und eine Versuchsgruppe, damit wir die Wirkung der Methode isolieren können.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german(
          'Und die Studie sollte doppelblind verlaufen, damit weder die Teilnehmer noch die Forscher wissen, wer die echte Methode bekommt.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        mood: 'curious',
        text: german('{name}, wie groß sollte die Stichprobe sein, damit das Ergebnis signifikant ist?'),
      },
      {
        kind: 'reply',
        to: 'simon',
        options: [
          german('Groß genug, um Zufallsergebnisse auszuschließen, und vorher durch eine Power-Analyse bestimmt.'),
          german('Nur zwei Personen, das reicht völlig.'),
          german('Ich wähle meine Freunde aus.'),
        ],
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german(
          'Außerdem müssen wir Validität und Reliabilität sicherstellen, damit die Ergebnisse wirklich aussagekräftig sind.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: german('Nach der Datenerhebung analysieren wir die Varianz und prüfen den p-Wert.'),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german('Wenn alles stimmt, veröffentlichen wir die Ergebnisse in einem Fachjournal mit Peer-Review.'),
      },
      {
        kind: 'question',
        prompt: german('Warum brauchen sie eine Kontrollgruppe?'),
        options: [
          german('Um die Wirkung der Methode zu isolieren'),
          german('Um mehr Teilnehmer zu haben'),
          german('Um Geld zu sparen'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was bedeutet doppelblind?'),
        options: [
          german('Weder Teilnehmer noch Forscher wissen, wer die echte Methode bekommt'),
          german('Beide wissen es genau'),
          german('Nur der Forscher weiß es'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wie sollte die Stichprobe bestimmt werden?'),
        options: [
          german('Durch eine Power-Analyse, um Zufall auszuschließen'),
          german('Nach Sympathie'),
          german('Nach dem Geburtsmonat'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was prüfen sie nach der Datenerhebung?'),
        options: [
          german('Die Varianz und den p-Wert'),
          german('Die Lieblingsfarbe der Teilnehmer'),
          german('Die Schuhgröße'),
        ],
      },
    ],
  },
  {
    id: 'c2-ethik',
    level: 'c2',
    scene: 'flat',
    cast: ['becker', 'selma'],
    languages: ['de'],
    title: german('Ethik und künstliche Intelligenz'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Herr Becker und Selma diskutieren die ethischen Fragen rund um künstliche Intelligenz und automatisierte Entscheidungen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'becker',
        text: german(
          'KI-Systeme treffen heute schon Entscheidungen über Kredite, Bewerbungen und sogar medizinische Diagnosen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'selma',
        text: german(
          'Das Problem ist: Algorithmen können Vorurteile in den Daten übernehmen und diese verstärken. Wir brauchen Transparenz und Verantwortlichkeit.',
        ),
      },
      {
        kind: 'line',
        speaker: 'becker',
        mood: 'curious',
        text: german('{name}, welche Prinzipien sollten laut Ihnen bei der Entwicklung von KI gelten?'),
      },
      {
        kind: 'reply',
        to: 'becker',
        options: [
          german('Menschenwürde, Autonomie, Gerechtigkeit und Nachvollziehbarkeit der Entscheidungen.'),
          german('Die KI soll alles entscheiden, damit der Mensch sich ausruhen kann.'),
          german('Ich vertraue der KI mehr als jedem Menschen.'),
        ],
      },
      {
        kind: 'line',
        speaker: 'selma',
        text: german(
          'Ein ethischer Rahmen muss den Schutz der Privatsphäre und die Vermeidung von Diskriminierung garantieren.',
        ),
      },
      {
        kind: 'line',
        speaker: 'becker',
        text: german(
          'Und wir brauchen eine klare Rechtsgrundlage, damit keine Entscheidungen ohne menschliche Kontrolle getroffen werden.',
        ),
      },
      {
        kind: 'line',
        speaker: 'selma',
        text: german('Letztlich geht es darum, dass Technik dem Menschen dient – und nicht umgekehrt.'),
      },
      {
        kind: 'question',
        prompt: german('Was ist laut Selma ein Problem bei Algorithmen?'),
        options: [
          german('Sie können Vorurteile in den Daten übernehmen und verstärken'),
          german('Sie sind zu langsam'),
          german('Sie kosten zu viel'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Welche Prinzipien schlägt die richtige Antwort vor?'),
        options: [
          german('Menschenwürde, Autonomie, Gerechtigkeit und Nachvollziehbarkeit'),
          german('Die KI soll alles entscheiden'),
          german('Keine Regeln'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was muss ein ethischer Rahmen laut Selma garantieren?'),
        options: [
          german('Den Schutz der Privatsphäre und die Vermeidung von Diskriminierung'),
          german('Nur den Profit der Firmen'),
          german('Die vollständige Automatisierung'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was braucht es laut Herrn Becker zusätzlich?'),
        options: [
          german('Eine klare Rechtsgrundlage und menschliche Kontrolle'),
          german('Mehr KI ohne Regeln'),
          german('Weniger Datenschutz'),
        ],
      },
    ],
  },
  {
    id: 'a1-markt-fruehstueck',
    level: 'a1',
    scene: 'square',
    cast: ['mia', 'tom', 'ali'],
    languages: ['de'],
    title: german('Frühstück auf dem Markt'),
    beats: [
      {
        kind: 'narration',
        text: german('Es ist Samstagmorgen. Mia und Tom gehen auf den Markt. Der Markt ist groß, bunt und laut.'),
      },
      { kind: 'line', speaker: 'mia', text: german('Ich habe Hunger. Ich möchte frische Brötchen und Käse kaufen.') },
      { kind: 'line', speaker: 'tom', text: german('Und ich möchte Obst. Die Äpfel sehen sehr gut aus.') },
      {
        kind: 'narration',
        text: german(
          'Am Stand von Ali gibt es Brot, Käse, Oliven und Tomaten. Der Stand riecht nach frischen Kräutern.',
        ),
      },
      {
        kind: 'line',
        speaker: 'ali',
        mood: 'happy',
        text: german('Guten Morgen! Heute sind die Tomaten besonders lecker. Probieren Sie doch mal!'),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: german('Danke! Wir nehmen sechs Brötchen, ein Stück Käse und ein Kilo Tomaten.'),
      },
      { kind: 'line', speaker: 'ali', text: german('Sehr gern. Das macht zusammen zwölf Euro fünfzig.') },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'worried',
        text: german('Oh, ich habe nur einen großen Schein. Können Sie wechseln?'),
      },
      {
        kind: 'line',
        speaker: 'ali',
        mood: 'laughing',
        text: german(
          'Natürlich. Hier ist Ihr Wechselgeld. Und die Brötchen sind noch warm. Und Sie, {name}? Möchten Sie auch etwas?',
        ),
      },
      {
        kind: 'reply',
        to: 'ali',
        options: [
          german('Ja, bitte geben Sie mir noch zwei Tomaten.'),
          german('Nein, ich möchte ein Fahrrad kaufen.'),
          german('Gute Nacht, bis morgen!'),
        ],
      },
      { kind: 'line', speaker: 'mia', mood: 'happy', text: german('Perfekt! Jetzt fehlt nur noch das Obst.') },
      {
        kind: 'narration',
        text: german('Tom kauft zwei Äpfel und eine Banane. Die Verkäuferin legt alles in eine Papiertüte.'),
      },
      {
        kind: 'line',
        speaker: 'tom',
        text: german('Das Frühstück heute war wirklich lecker. Kommen wir nächste Woche wieder?'),
      },
      { kind: 'line', speaker: 'mia', text: german('Ja, gern. Dann kaufen wir auch Blumen für den Balkon.') },
      {
        kind: 'question',
        prompt: german('Wo frühstücken Mia und Tom?'),
        options: [german('Auf dem Markt'), german('Im Kino'), german('In der Schule')],
      },
      {
        kind: 'question',
        prompt: german('Was möchte Mia kaufen?'),
        options: [german('Brötchen und Käse'), german('Schuhe und eine Jacke'), german('Blumen und Karten')],
      },
      {
        kind: 'question',
        prompt: german('Was kostet das Frühstück auf dem Markt zusammen?'),
        options: [german('Zwölf Euro fünfzig'), german('Zwei Euro'), german('Zwanzig Euro')],
      },
      {
        kind: 'question',
        prompt: german('Warum muss Ali wechseln?'),
        options: [german('Tom hat nur einen großen Schein'), german('Tom hat kein Geld'), german('Tom möchte Kaffee')],
      },
      {
        kind: 'question',
        prompt: german('Was kauft Tom für das Frühstück?'),
        options: [german('Obst'), german('Brot'), german('Käse')],
      },
      {
        kind: 'question',
        prompt: german('Wie sind die Brötchen?'),
        options: [german('Noch warm'), german('Kalt'), german('Süß')],
      },
    ],
  },
  {
    id: 'a1-park-nachmittag',
    level: 'a1',
    scene: 'park',
    cast: ['mia', 'tom', 'bello', 'lilith'],
    languages: ['de'],
    title: german('Ein Nachmittag im Park'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Am Sonntag ist das Wetter schön. Mia, Tom und Bello gehen in den Park. Die Sonne scheint, und der Himmel ist blau.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'happy',
        text: german('Schau, die Enten schwimmen auf dem See. Und die Bäume sind schon grün.'),
      },
      {
        kind: 'line',
        speaker: 'tom',
        text: german('Ich habe eine Decke und ein Picknick mitgebracht. Hast du Hunger?'),
      },
      { kind: 'line', speaker: 'mia', text: german('Ja! Ich habe Brot, Käse, Trauben und Wasser dabei.') },
      {
        kind: 'narration',
        text: german('Sie setzen sich unter einen großen Baum. Bello läuft über die Wiese und bellt laut.'),
      },
      { kind: 'line', speaker: 'bello', mood: 'happy', text: german('Wuff, wuff!') },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'laughing',
        text: german('Bello, komm zurück! Du darfst die Enten nicht jagen.'),
      },
      {
        kind: 'narration',
        text: german('Ein kleiner Junge spielt mit einem roten Ball. Der Ball rollt über die Wiese zu Bello.'),
      },
      { kind: 'line', speaker: 'mia', text: german('Bello! Bring den Ball zurück. Er ist ein braver Hund.') },
      {
        kind: 'narration',
        text: german('Bello nimmt den Ball ins Maul und bringt ihn zurück. Der Junge lacht und sagt Danke.'),
      },
      {
        kind: 'line',
        speaker: 'tom',
        text: german(
          'Jetzt machen wir ein Foto. Die Sonne scheint so schön, und alle sehen glücklich aus. {name}, machst du ein Foto von uns?',
        ),
      },
      {
        kind: 'reply',
        to: 'tom',
        options: [
          german('Ja, gern! Ich mache ein Foto von euch allen.'),
          german('Nein, ich bin ein Foto.'),
          german('Ja, ich esse die Decke.'),
        ],
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'sleepy',
        text: german('Danach schlafe ich ein bisschen. Der Park ist so ruhig.'),
      },
      {
        kind: 'line',
        speaker: 'lilith',
        mood: 'happy',
        text: german('Miau! Ich schlafe auch. Aber zuerst esse ich noch ein Stück Käse.'),
      },
      {
        kind: 'question',
        prompt: german('Wann gehen Mia und Tom in den Park?'),
        options: [german('Am Sonntag'), german('Am Montag'), german('In der Nacht')],
      },
      {
        kind: 'question',
        prompt: german('Was schwimmt auf dem See?'),
        options: [german('Enten'), german('Hunde'), german('Katzen')],
      },
      {
        kind: 'question',
        prompt: german('Was hat Tom mitgebracht?'),
        options: [
          german('Eine Decke und ein Picknick'),
          german('Ein Fahrrad und einen Kuchen'),
          german('Einen Ball und ein Buch'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was macht Bello mit dem Ball?'),
        options: [german('Er bringt ihn zurück'), german('Er wirft ihn ins Wasser'), german('Er isst ihn')],
      },
      {
        kind: 'question',
        prompt: german('Wie ist das Wetter im Park?'),
        options: [german('Sonnig und schön'), german('Es regnet'), german('Es schneit')],
      },
      {
        kind: 'question',
        prompt: german('Was möchte Mia danach machen?'),
        options: [german('Ein bisschen schlafen'), german('Fußball spielen'), german('Einkaufen gehen')],
      },
    ],
  },
  {
    id: 'a2-arzt-termin',
    level: 'a2',
    scene: 'home',
    cast: ['mia', 'selma'],
    languages: ['de'],
    title: german('Fieber und Husten'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Mia fühlt sich seit zwei Tagen schlecht. Sie hat Fieber, Husten und Kopfschmerzen. Am Montagmorgen ruft sie in der Praxis von Dr. Selma an.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'worried',
        text: german(
          'Guten Morgen. Ich brauche einen Termin. Ich habe seit zwei Tagen Fieber und kann nachts nicht schlafen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'selma',
        text: german('Können Sie heute um elf Uhr kommen? Bringen Sie bitte Ihre Versichertenkarte mit.'),
      },
      {
        kind: 'narration',
        text: german('Um elf Uhr sitzt Mia im Wartezimmer. Sie ist müde und hat Durst. Vor ihr liegt ein Formular.'),
      },
      {
        kind: 'line',
        speaker: 'selma',
        text: german('Guten Tag, Mia. Setzen Sie sich bitte. Seit wann haben Sie Fieber? Haben Sie auch Husten?'),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: german('Seit zwei Tagen. Nachts ist der Husten schlimm, und ich schwitze viel.'),
      },
      {
        kind: 'line',
        speaker: 'selma',
        text: german('Ich höre Ihre Lunge ab und messe die Temperatur. Bitte atmen Sie tief ein und wieder aus.'),
      },
      {
        kind: 'narration',
        text: german(
          'Die Untersuchung dauert nur wenige Minuten. Danach schreibt Selma ein Rezept und erklärt die Behandlung.',
        ),
      },
      {
        kind: 'line',
        speaker: 'selma',
        text: german(
          'Sie haben eine Erkältung, keine Lungenentzündung. Nehmen Sie die Tabletten dreimal täglich. Trinken Sie viel Wasser und bleiben Sie zwei Tage im Bett.',
        ),
      },
      { kind: 'line', speaker: 'mia', text: german('Muss ich noch in die Apotheke? Und darf ich zur Arbeit gehen?') },
      {
        kind: 'line',
        speaker: 'selma',
        mood: 'laughing',
        text: german(
          'Die Apotheke ist gleich um die Ecke. Zur Arbeit gehen Sie erst nächste Woche wieder. Ihr Körper braucht Ruhe.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Eine Woche später ist Mia wieder gesund. Sie ruft Selma an und bedankt sich für die gute Behandlung.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'happy',
        text: german('Mir geht es viel besser. Ich trinke immer noch viel Wasser, aber der Husten ist weg.'),
      },
      {
        kind: 'line',
        speaker: 'selma',
        mood: 'happy',
        text: german('Das freut mich. Wenn das Fieber wieder kommt, kommen Sie sofort vorbei.'),
      },
      {
        kind: 'reply',
        to: 'selma',
        options: [
          german('Viel besser, danke! Der Husten ist fast weg.'),
          german('Ich bin eine Apotheke.'),
          german('Ich habe keine Zeit für Fragen.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was hat Mia?'),
        options: [german('Fieber, Husten und Kopfschmerzen'), german('Ein gebrochenes Bein'), german('Zahnschmerzen')],
      },
      {
        kind: 'question',
        prompt: german('Wann hat Mia den Termin?'),
        options: [german('Um elf Uhr'), german('Um sieben Uhr'), german('Um drei Uhr nachts')],
      },
      {
        kind: 'question',
        prompt: german('Was macht Selma bei der Untersuchung?'),
        options: [
          german('Sie hört die Lunge ab und misst die Temperatur'),
          german('Sie macht ein Röntgenbild vom Arm'),
          german('Sie gibt Mia ein neues Handy'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was soll Mia tun?'),
        options: [
          german('Tabletten nehmen, viel trinken und im Bett bleiben'),
          german('Sofort wieder arbeiten gehen'),
          german('Jeden Tag Sport machen'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wie oft nimmt Mia die Tabletten?'),
        options: [german('Dreimal täglich'), german('Einmal pro Woche'), german('Gar nicht')],
      },
      {
        kind: 'question',
        prompt: german('Wie geht es Mia eine Woche später?'),
        options: [german('Viel besser'), german('Noch schlechter'), german('Sie hat ein Bein gebrochen')],
      },
    ],
  },
  {
    id: 'a2-bahn-fahrkarte',
    level: 'a2',
    scene: 'station',
    cast: ['mia', 'tom'],
    languages: ['de'],
    title: german('Am Fahrkartenautomaten'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Tom muss um acht Uhr in Hamburg sein. Am Bahnhof steht er vor dem Fahrkartenautomaten, aber der Bildschirm ist kompliziert.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'worried',
        text: german('Entschuldigung, können Sie mir helfen? Ich möchte eine Fahrkarte nach Hamburg kaufen.'),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: german('Natürlich. Fahren Sie heute oder morgen? Und möchten Sie hin und zurück?'),
      },
      {
        kind: 'line',
        speaker: 'tom',
        text: german('Heute. Ich brauche nur eine einfache Fahrt. Der Zug fährt um 7:42 Uhr von Gleis 5.'),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: german('Dann wählen Sie hier Ihr Ziel. Achtung: Der schnelle ICE kostet mehr als der Regionalzug.'),
      },
      {
        kind: 'line',
        speaker: 'tom',
        text: german('Der ICE ist mir zu teuer. Ich nehme den Regionalzug. Muss ich umsteigen?'),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: german('Ja, in Hannover. Sie haben dort zwölf Minuten Zeit. Der Anschluss fährt von Gleis 3.'),
      },
      { kind: 'narration', text: german('Tom bezahlt mit Karte. Der Automat druckt die Fahrkarte und eine Quittung.') },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'happy',
        text: german('Danke! Ich habe noch eine Frage: Wo ist der Bahnsteig?'),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: german(
          'Gehen Sie die Treppe hinunter und dann links. Gleis 5 ist gleich dort. Und Sie, {name}? Haben Sie schon eine Fahrkarte?',
        ),
      },
      {
        kind: 'reply',
        to: 'mia',
        options: [
          german('Ja, danke. Ich habe sie schon online gekauft.'),
          german('Nein, ich fahre mit dem Automaten nach Hause.'),
          german('Ja, ich bin Gleis 5.'),
        ],
      },
      {
        kind: 'narration',
        text: german(
          'Um 7:38 Uhr steht Tom am Gleis. Der Zug hat fünf Minuten Verspätung. Trotzdem ist Tom pünktlich in Hamburg.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'happy',
        text: german('Die Fahrt war angenehm. Ich habe sogar einen Sitzplatz gefunden.'),
      },
      {
        kind: 'question',
        prompt: german('Wohin möchte Tom fahren?'),
        options: [german('Nach Hamburg'), german('Nach München'), german('Nach Hannover')],
      },
      {
        kind: 'question',
        prompt: german('Was braucht Tom?'),
        options: [german('Eine einfache Fahrt'), german('Eine Fahrkarte für eine Woche'), german('Ein Flugticket')],
      },
      {
        kind: 'question',
        prompt: german('Warum nimmt Tom nicht den ICE?'),
        options: [german('Der ICE ist ihm zu teuer'), german('Der ICE fährt nicht'), german('Der ICE ist zu langsam')],
      },
      {
        kind: 'question',
        prompt: german('Wo muss Tom umsteigen?'),
        options: [german('In Hannover'), german('In Hamburg'), german('In Berlin')],
      },
      {
        kind: 'question',
        prompt: german('Wie bezahlt Tom?'),
        options: [german('Mit Karte'), german('Mit Bargeld'), german('Mit einem Gutschein')],
      },
      {
        kind: 'question',
        prompt: german('Hat der Zug Verspätung?'),
        options: [german('Ja, fünf Minuten'), german('Nein, gar nicht'), german('Ja, eine Stunde')],
      },
    ],
  },
  {
    id: 'b1-hausflur-streit',
    level: 'b1',
    scene: 'flat',
    cast: ['mia', 'tom', 'robert', 'kumar'],
    languages: ['de'],
    title: german('Streit im Hausflur'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Seit einer Woche steht im Hausflur ein alter Sessel. Er blockiert den Weg, und jeden Morgen ärgern sich die Nachbarn.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'angry',
        text: german(
          'Der Sessel muss weg. Ich kann mit dem Kinderwagen kaum durch die Tür. Und gestern bin ich fast darüber gestolpert.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kumar',
        text: german(
          'Ich habe ihn nicht hingestellt. Aber ich gebe zu: Meine Schuhe und ein paar Kartons stehen auch im Flur.',
        ),
      },
      {
        kind: 'line',
        speaker: 'robert',
        text: german(
          'Ich rede mit dem Nachbarn aus dem dritten Stock. So geht das nicht. Der Flur ist kein Lager und kein Möbelhaus.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Am Abend treffen sich alle im Innenhof. Die Stimmung ist gereizt, und niemand will zuerst nachgeben.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        text: german(
          'Wir brauchen klare Regeln. Müll wird getrennt, und niemand stellt Möbel in den Flur. Wer sich nicht daran hält, zahlt die Reinigung.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kumar',
        mood: 'worried',
        text: german(
          'Ich verstehe die Regeln, aber ich habe wenig Platz in meiner Wohnung. Wo soll ich meine Sachen lassen?',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: german(
          'Vielleicht können wir einen gemeinsamen Abstellraum im Keller nutzen. Dort ist noch Platz, und jeder bekommt ein Regal.',
        ),
      },
      {
        kind: 'line',
        speaker: 'robert',
        text: german(
          'Gute Idee. Ich frage die Hausverwaltung. Aber der Sessel muss bis Freitag verschwinden. Sonst räume ich ihn selbst weg. Du wohnst auch hier. Was schlägst du für den Keller vor?',
        ),
      },
      {
        kind: 'reply',
        to: 'robert',
        options: [
          german('Wir sollten den Keller gemeinsam aufräumen und Regale aufstellen.'),
          german('Wir stellen noch mehr Möbel in den Flur.'),
          german('Ich ziehe sofort aus.'),
        ],
      },
      {
        kind: 'narration',
        text: german(
          'Zwei Tage später kommt der Nachbar und entschuldigt sich. Der Sessel gehört seiner Mutter, und er wollte ihn nur kurz abholen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        text: german(
          'Kein Problem. Aber bitte sag uns vorher Bescheid. Wir helfen dir tragen, dann steht er nicht wieder tagelang im Weg.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kumar',
        mood: 'happy',
        text: german(
          'Und ich räume meine Kartons weg. Ich habe heute schon angefangen und zwei Kisten in den Keller gebracht.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Eine Woche später ist der Flur frei. Die Nachbarn grüßen sich wieder, und Mia kann mit dem Kinderwagen problemlos hinaus.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'happy',
        text: german('Es war laut, aber am Ende haben wir eine Lösung gefunden, die allen hilft.'),
      },
      {
        kind: 'question',
        prompt: german('Was blockiert den Hausflur?'),
        options: [german('Ein alter Sessel'), german('Ein Fahrrad'), german('Ein Kinderwagen')],
      },
      {
        kind: 'question',
        prompt: german('Warum ärgert sich Mia?'),
        options: [
          german('Sie kommt mit dem Kinderwagen kaum durch'),
          german('Sie möchte den Sessel kaufen'),
          german('Sie hat keinen Schlüssel'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was schlägt Mia vor?'),
        options: [
          german('Einen gemeinsamen Abstellraum im Keller'),
          german('Ein neues Sofa für den Flur'),
          german('Eine Party im Innenhof'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Bis wann muss der Sessel weg sein?'),
        options: [german('Bis Freitag'), german('Bis morgen'), german('Bis nächsten Monat')],
      },
      {
        kind: 'question',
        prompt: german('Wem gehört der Sessel?'),
        options: [german('Der Mutter des Nachbarn'), german('Kumar'), german('Robert')],
      },
      {
        kind: 'question',
        prompt: german('Wie endet der Streit?'),
        options: [
          german('Mit einer Lösung, die allen hilft'),
          german('Mit einem Umzug'),
          german('Mit einem Gerichtsprozess'),
        ],
      },
    ],
  },
  {
    id: 'b1-bibliothek-digital',
    level: 'b1',
    scene: 'library',
    cast: ['mia', 'jana', 'becker'],
    languages: ['de'],
    title: german('Digitale Hilfe in der Bibliothek'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Mia möchte für ihre Prüfung recherchieren, findet aber die richtigen Bücher nicht. In der Stadtbibliothek hilft ihr Jana.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german(
          'Du brauchst zuerst einen Bibliotheksausweis. Der kostet für Erwachsene zwanzig Euro pro Jahr. Mit dem Ausweis kannst du auch die Online-Datenbank nutzen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: german('Ich habe schon einen Ausweis, aber ich habe das Passwort vergessen. Kannst du mir helfen?'),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german(
          'Natürlich. Du kannst dein Passwort hier am Computer zurücksetzen. Danach kannst du Bücher online verlängern und E-Books herunterladen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: german('Super. Ich suche Material über erneuerbare Energien. Gibt es aktuelle Fachzeitschriften?'),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german(
          'Ja, in der Datenbank findest du hunderte Artikel. Achte auf das Datum und auf die Quelle. Nicht jede Website ist wissenschaftlich.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Jana zeigt Mia, wie sie mit Suchbegriffen und Filtern arbeitet. Nach einer Stunde hat Mia zehn gute Artikel gefunden.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'happy',
        text: german('Das ist viel besser als stundenlang Regale zu durchsuchen. Danke für die Beratung!'),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german(
          'Gern. Am Donnerstag gibt es einen kostenlosen Kurs: Recherchieren lernen. Möchtest du dich anmelden?',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: german('Ja, sehr gern. Ich bringe meine Freundin mit. Sie schreibt gerade ihre Abschlussarbeit.'),
      },
      {
        kind: 'narration',
        text: german(
          'Am Donnerstag sitzen zwölf Menschen im Kursraum. Jana erklärt, wie man Quellen prüft und Zitate richtig angibt.',
        ),
      },
      {
        kind: 'line',
        speaker: 'becker',
        text: german(
          'Eine gute Recherche beginnt nicht mit der ersten Antwort, sondern mit einer präzisen Frage. Wer zu allgemein sucht, verliert Zeit.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: german(
          'Ich habe gelernt, dass ich nicht nur nach dem Titel suchen soll, sondern auch nach Autor und Erscheinungsjahr.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        mood: 'happy',
        text: german(
          'Genau. Und wenn du unsicher bist, fragst du uns. Die Bibliothek ist nicht nur ein Ort für Bücher, sondern auch für Beratung.',
        ),
      },
      {
        kind: 'reply',
        to: 'jana',
        options: [
          german('Dass sie aktuell und glaubwürdig ist.'),
          german('Dass sie möglichst bunt ist.'),
          german('Dass sie von meiner Freundin geschrieben wurde.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was kostet der Bibliotheksausweis für Erwachsene?'),
        options: [
          german('Zwanzig Euro pro Jahr'),
          german('Zwei Euro pro Tag'),
          german('Nichts, er ist immer kostenlos'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was kann Mia mit dem Ausweis online machen?'),
        options: [
          german('Bücher verlängern und E-Books herunterladen'),
          german('Filme im Kino anschauen'),
          german('Zugtickets kaufen'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Worauf soll Mia bei Quellen achten?'),
        options: [
          german('Auf Datum und Glaubwürdigkeit'),
          german('Auf die Farbe des Covers'),
          german('Auf die Länge des Titels'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wann findet der Kurs statt?'),
        options: [german('Am Donnerstag'), german('Am Sonntag'), german('Heute in einer Woche')],
      },
      {
        kind: 'question',
        prompt: german('Was sagt Herr Becker über eine gute Recherche?'),
        options: [
          german('Sie beginnt mit einer präzisen Frage'),
          german('Sie beginnt mit dem ersten Suchergebnis'),
          german('Sie braucht keine Quellen'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was ist die Bibliothek laut Jana außerdem?'),
        options: [german('Ein Ort für Beratung'), german('Ein Fitnessstudio'), german('Ein Restaurant')],
      },
    ],
  },
  {
    id: 'b2-aufenthaltserlaubnis',
    level: 'b2',
    scene: 'office',
    cast: ['kumar', 'kim'],
    languages: ['de'],
    title: german('Die Aufenthaltserlaubnis verlängern'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Kumars Aufenthaltserlaubnis läuft in sechs Wochen ab. Seit Tagen sucht er nach einem Termin bei der Ausländerbehörde. Endlich bekommt er eine E-Mail: Mittwoch, 9:20 Uhr, Zimmer 114.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kumar',
        mood: 'worried',
        text: german(
          'Ich habe alle Dokumente in einen Ordner gelegt, aber ich bin trotzdem nervös. Was ist, wenn die Sachbearbeiterin einen Nachweis ablehnt?',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        text: german(
          'Guten Morgen, Herr Kumar. Sie möchten Ihre Aufenthaltserlaubnis verlängern. Haben Sie den Antrag ausgefüllt und unterschrieben?',
        ),
      },
      {
        kind: 'line',
        speaker: 'kumar',
        text: german(
          'Ja, hier ist er. Außerdem habe ich meinen Reisepass, den Arbeitsvertrag, die letzten drei Gehaltsabrechnungen und den Mietvertrag dabei.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        text: german(
          'Sehr gut. Ich brauche noch einen aktuellen Nachweis der Krankenversicherung und eine Meldebescheinigung. Beides darf nicht älter als drei Monate sein.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kumar',
        mood: 'surprised',
        text: german(
          'Die Meldebescheinigung habe ich beim Einwohnermeldeamt beantragt, aber sie ist noch nicht per Post angekommen. Reicht eine Kopie der Bestätigung?',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        text: german(
          'Eine Kopie allein genügt nicht. Sie können die Bescheinigung aber bis Freitag nachreichen. Bis dahin gilt Ihr Aufenthalt als fortbestehend, sofern die Verlängerung rechtzeitig beantragt wurde.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kumar',
        mood: 'curious',
        text: german(
          'Und wenn die Behörde länger als sechs Wochen braucht? Meine bisherige Erlaubnis läuft in dieser Zeit ab.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        text: german(
          'Dann erhalten Sie eine Fiktionsbescheinigung. Damit dürfen Sie weiterhin arbeiten und sich im Bundesgebiet aufhalten. Reisen ins Ausland sind damit allerdings nur eingeschränkt möglich.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Frau Kim prüft die Unterlagen und macht Kopien. Sie erklärt, dass die Gebühr 93 Euro beträgt und die neue Karte in etwa vier Wochen per Post kommt.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kumar',
        mood: 'happy',
        text: german('Das ist eine Erleichterung. Ich dachte schon, ich müsste meinen Job aufgeben.'),
      },
      {
        kind: 'line',
        speaker: 'kim',
        text: german(
          'Nein. Achten Sie nur darauf, dass Sie jede Frist einhalten und Änderungen – zum Beispiel einen Jobwechsel – rechtzeitig melden.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        text: german(
          'Ein wichtiger Punkt ist die Erwerbstätigkeit. Ihre Aufenthaltserlaubnis ist an den Arbeitgeber gebunden. Wenn Sie den Job wechseln, brauchen Sie die Zustimmung der Behörde.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kumar',
        mood: 'curious',
        text: german(
          'Das wusste ich nicht. Mein Vertrag läuft noch zwei Jahre, aber ich habe schon ein Angebot von einer anderen Firma.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        text: german(
          'Dann beantragen Sie die Erlaubnis frühzeitig, bevor Sie den neuen Vertrag unterschreiben. Sonst riskieren Sie, dass die Beschäftigung nicht genehmigt wird.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kumar',
        text: german(
          'Gut, dass wir darüber sprechen. Ich warte mit der Unterschrift, bis die Behörde entschieden hat.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kumar',
        text: german('Vielen Dank für die klare Auskunft. Ich schicke die Meldebescheinigung morgen per Einschreiben.'),
      },
      {
        kind: 'narration',
        text: german(
          'Am Freitag liegt der Nachweis im Briefkasten der Behörde. Drei Wochen später hält Kumar seine neue Aufenthaltserlaubnis in der Hand – gültig für drei Jahre.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kumar',
        mood: 'happy',
        text: german(
          'Jetzt kann ich endlich durchatmen. Beim nächsten Termin bringe ich alle Kopien doppelt mit. Danke, dass du mich begleitet hast. Was nimmst du von diesem Termin mit?',
        ),
      },
      {
        kind: 'reply',
        to: 'kumar',
        options: [
          german('Dass man jede Frist einhalten und einen Jobwechsel rechtzeitig melden muss.'),
          german('Dass eine Kopie der Bestätigung immer genügt.'),
          german('Dass man mit einer Fiktionsbescheinigung unbegrenzt ins Ausland reisen darf.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wie lange ist Kumars Aufenthaltserlaubnis noch gültig?'),
        options: [german('Sechs Wochen'), german('Sechs Monate'), german('Drei Jahre')],
      },
      {
        kind: 'question',
        prompt: german('Welche Unterlagen hat Kumar dabei?'),
        options: [
          german('Reisepass, Arbeitsvertrag, Gehaltsabrechnungen und Mietvertrag'),
          german('Nur seinen Reisepass'),
          german('Ein Foto und einen Koffer'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Welcher Nachweis fehlt Kumar?'),
        options: [german('Die Meldebescheinigung'), german('Der Arbeitsvertrag'), german('Der Reisepass')],
      },
      {
        kind: 'question',
        prompt: german('Bis wann kann Kumar den Nachweis nachreichen?'),
        options: [german('Bis Freitag'), german('Bis morgen'), german('Bis in einem Jahr')],
      },
      {
        kind: 'question',
        prompt: german('Wozu dient die Fiktionsbescheinigung laut Frau Kim?'),
        options: [
          german('Sie erlaubt weiterhin Arbeit und Aufenthalt, bis die Karte fertig ist'),
          german('Sie ersetzt den Reisepass dauerhaft'),
          german('Sie erlaubt uneingeschränkte Reisen in alle Länder'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wie hoch ist die Gebühr für die neue Karte?'),
        options: [german('93 Euro'), german('20 Euro'), german('114 Euro')],
      },
    ],
  },
  {
    id: 'b2-wahlkampf-debatte',
    level: 'b2',
    scene: 'square',
    cast: ['jana', 'tom', 'becker', 'sabine'],
    languages: ['de'],
    title: german('Streit ums Wahlprogramm'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Drei Wochen vor der Wahl diskutieren Jana, Tom, Herr Becker und Sabine auf dem Marktplatz. Es geht um Steuern, Wohnungen und Klimaschutz.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german(
          'Unser Programm sieht vor, dass große Vermögen stärker besteuert werden. Damit wollen wir bezahlbare Wohnungen und bessere Schulen finanzieren.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'angry',
        text: german(
          'Höhere Steuern treffen am Ende auch den Mittelstand. Wer mehr arbeitet, darf nicht bestraft werden. Wir brauchen weniger Bürokratie und mehr Investitionen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'becker',
        text: german(
          'Beide Seiten tun so, als gäbe es eine einfache Lösung. Tatsächlich müssen wir Prioritäten setzen: Wie viel Schulden können wir kommenden Generationen zumuten?',
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: german(
          'Die Schuldenbremse verhindert wichtige Investitionen in Bahn und Bildung. Ich finde, wir sollten sie reformieren, statt jedes Jahr neue Ausnahmen zu beschließen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        mood: 'curious',
        text: german('{name}, was ist Ihnen im Wahlkampf am wichtigsten?'),
      },
      {
        kind: 'reply',
        to: 'jana',
        options: [
          german('Bezahlbare Wohnungen und eine verlässliche Klimapolitik.'),
          german('Dass die Wahl möglichst schnell vorbei ist.'),
          german('Dass niemand mehr Steuern zahlt.'),
        ],
      },
      {
        kind: 'line',
        speaker: 'tom',
        text: german(
          'Wichtig ist, dass die Menschen den Parteien wieder vertrauen. Populistische Versprechen helfen niemandem, wenn sie nicht finanziert sind.',
        ),
      },
      {
        kind: 'line',
        speaker: 'becker',
        text: german(
          'Vertrauen entsteht durch nachvollziehbare Entscheidungen. Deshalb sollten wir mehr Bürgerräte auslosen und ihre Empfehlungen öffentlich diskutieren.',
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: german(
          'Ein Bürgerrat ist kein Ersatz für das Parlament. Gewählt wird trotzdem. Aber er kann den Diskurs versachlichen und neue Perspektiven einbringen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german(
          'Und beim Klima? Wir können nicht wieder vier Jahre warten. Die Emissionen müssen schneller sinken, sonst werden die Kosten später noch höher.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        text: german(
          'Zustimmung. Aber der Umbau muss sozial abgefedert werden. Wer wenig verdient, darf nicht die Rechnung für alles zahlen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: german(
          'Was mich stört, ist die Art, wie über Migranten gesprochen wird. Sie werden als Kostenfaktor dargestellt, obwohl viele von ihnen Steuern zahlen und Arbeitsplätze schaffen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german(
          'Da hast du recht. Wir brauchen eine sachliche Debatte über Integration, nicht über Herkunft. Sprache, Bildung und die Anerkennung von Abschlüssen sind die eigentlichen Themen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        text: german(
          'Einverstanden. Aber auch hier gilt: Wer Forderungen stellt, muss sagen, wie sie finanziert werden. Sonst bleibt es bei Symbolpolitik.',
        ),
      },
      {
        kind: 'line',
        speaker: 'becker',
        text: german(
          'Und wir sollten aufhören, den Wahlkampf als Spiel zu inszenieren. Es geht um Entscheidungen, die Menschen jahrelang betreffen.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Am Ende sind sie sich nicht einig. Aber sie gehen zusammen Kaffee trinken und vereinbaren, nächste Woche weiterzudiskutieren.',
        ),
      },
      {
        kind: 'line',
        speaker: 'becker',
        mood: 'happy',
        text: german(
          'Genau so funktioniert Demokratie: nicht ohne Streit, aber mit der Bereitschaft, dem anderen zuzuhören.',
        ),
      },
      {
        kind: 'question',
        prompt: german('Worüber diskutieren die vier?'),
        options: [
          german('Über Steuern, Wohnungen und Klimaschutz'),
          german('Über ein Fußballspiel'),
          german('Über den Urlaub'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was will Jana mit höheren Steuern finanzieren?'),
        options: [
          german('Bezahlbare Wohnungen und bessere Schulen'),
          german('Neue Autos für alle'),
          german('Ein Freibad'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was kritisiert Tom an höheren Steuern?'),
        options: [
          german('Sie treffen auch den Mittelstand'),
          german('Sie sind zu niedrig'),
          german('Sie helfen der Wirtschaft zu sehr'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was fordert Sabine zur Schuldenbremse?'),
        options: [
          german('Sie zu reformieren'),
          german('Sie abzuschaffen und nie zu ersetzen'),
          german('Sie unverändert zu lassen'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was schlägt Herr Becker vor?'),
        options: [
          german('Mehr Bürgerräte und öffentliche Diskussionen'),
          german('Weniger Wahlen'),
          german('Ein Verbot der Opposition'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was fordert Tom beim Klimaschutz?'),
        options: [
          german('Den Umbau sozial abzufedern'),
          german('Gar nichts zu tun'),
          german('Nur Unternehmen zu belasten'),
        ],
      },
    ],
  },
  {
    id: 'c1-demokratie-streit',
    level: 'c1',
    scene: 'cafe',
    cast: ['becker', 'jana', 'albert', 'sabine'],
    languages: ['de'],
    title: german('Wie viel Streit braucht die Demokratie?'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Im Café sitzen Herr Becker, Jana, Albert und Sabine. Sie diskutieren, warum politische Debatten immer lauter werden und was das für die Demokratie bedeutet.',
        ),
      },
      {
        kind: 'line',
        speaker: 'becker',
        text: german(
          'Eine Demokratie lebt vom Streit. Wer Konflikte verschweigt, überlässt die Entscheidungen denen, die keine Kritik dulden.',
        ),
      },
      {
        kind: 'line',
        speaker: 'albert',
        text: german(
          'Streit allein genügt aber nicht. Entscheidend ist, ob er institutionell kanalisiert wird: Parlament, Gerichte, freie Presse. Sonst wird aus Konflikt schnell Verachtung.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german(
          'Und genau diese Verachtung sehe ich in den sozialen Medien. Es wird nicht mehr über Argumente gestritten, sondern über Personen. Wer am lautesten beleidigt, bekommt die meiste Aufmerksamkeit.',
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: german(
          'Das ist keine neue Entwicklung, sondern eine Verschiebung. Früher gab es Stammtische, heute gibt es Algorithmen, die Empörung belohnen und Differenzierung bestrafen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'becker',
        text: german(
          'Die entscheidende Frage ist: Wie viel Polarisierung hält eine Gesellschaft aus, ohne dass das Vertrauen in die Institutionen zerbricht?',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        mood: 'curious',
        text: german('{name}, wie würden Sie dieses Vertrauen wieder aufbauen?'),
      },
      {
        kind: 'reply',
        to: 'jana',
        options: [
          german(
            'Durch Bildung, transparente Entscheidungen und echte Begegnungen zwischen unterschiedlichen Gruppen.',
          ),
          german('Durch ein Verbot von politischen Diskussionen.'),
          german('Indem man nur noch mit Gleichgesinnten spricht.'),
        ],
      },
      {
        kind: 'line',
        speaker: 'albert',
        text: german(
          'Ich würde bei der Bildung anfangen. Wer gelernt hat, Quellen zu prüfen und Argumente zu unterscheiden, ist weniger anfällig für einfache Parolen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: german(
          'Dazu braucht es reale Begegnungen. Wer nur mit Gleichgesinnten spricht, verliert die Fähigkeit, Widerspruch auszuhalten.',
        ),
      },
      {
        kind: 'line',
        speaker: 'becker',
        text: german(
          'Ein weiterer Punkt: Wir müssen zwischen Kompromiss und Prinzip unterscheiden. Nicht jede Position ist verhandelbar – Menschenwürde zum Beispiel nicht.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german(
          'Gleichzeitig darf der Kompromiss nicht zum Selbstzweck werden. Eine große Koalition, die alles ausklammert, löst keine Konflikte, sie verschiebt sie.',
        ),
      },
      {
        kind: 'line',
        speaker: 'albert',
        text: german(
          'Deshalb brauchen wir klare Verfahren und transparente Begründungen. Menschen akzeptieren Entscheidungen eher, wenn sie nachvollziehen können, wie sie zustande gekommen sind.',
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: german(
          'Und wir brauchen Medien, die nicht nur Konflikte zeigen, sondern auch erklären, worum es geht. Sonst bleibt von Politik nur noch das Geräusch übrig.',
        ),
      },
      {
        kind: 'line',
        speaker: 'becker',
        text: german(
          'Ein weiteres Problem ist die Ungleichheit der Stimmen. Wer Zeit und Geld hat, kann seine Interessen besser organisieren. Demokratie braucht deshalb auch eine faire Finanzierung von Parteien und zivilgesellschaftlichen Gruppen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: german(
          'Und sie braucht Orte, an denen man miteinander spricht. Bibliotheken, Vereine, Schulen. Wenn diese Orte verschwinden, bleibt nur noch die Blase im Netz.',
        ),
      },
      {
        kind: 'line',
        speaker: 'albert',
        text: german(
          'Ich würde noch die Rolle der Verwaltung nennen. Selbst eine gute Entscheidung scheitert, wenn sie vor Ort nicht umgesetzt werden kann. Vertrauen entsteht auch durch funktionierende Ämter.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german('Dann sind wir uns einig: Demokratie ist nicht nur ein Wahlakt, sondern eine tägliche Praxis.'),
      },
      {
        kind: 'narration',
        text: german(
          'Am Ende sind sie sich einig, dass Demokratie unbequem bleibt. Genau darin liegt ihre Stärke – und ihre Verletzlichkeit.',
        ),
      },
      {
        kind: 'question',
        prompt: german('Was sagt Herr Becker über Konflikte in der Demokratie?'),
        options: [
          german('Wer sie verschweigt, überlässt Entscheidungen denen, die keine Kritik dulden'),
          german('Sie sollten komplett vermieden werden'),
          german('Nur das Parlament darf streiten'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was kritisiert Jana an sozialen Medien?'),
        options: [
          german('Es wird über Personen statt über Argumente gestritten'),
          german('Sie sind zu langsam'),
          german('Sie kosten zu viel Geld'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was meint Sabine mit einer Verschiebung?'),
        options: [
          german('Stammtische wurden durch Algorithmen ersetzt, die Empörung belohnen'),
          german('Die Parteien sind umgezogen'),
          german('Die Wahlen wurden verschoben'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was schlägt die richtige Antwort vor, um Vertrauen aufzubauen?'),
        options: [
          german('Bildung, transparente Entscheidungen und echte Begegnungen'),
          german('Ein Verbot politischer Diskussionen'),
          german('Nur Gleichgesinnte treffen'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Worin unterscheidet Herr Becker Kompromiss und Prinzip?'),
        options: [
          german('Nicht jede Position ist verhandelbar, etwa die Menschenwürde'),
          german('Alles ist immer verhandelbar'),
          german('Prinzipien sind unwichtig'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was ist laut Albert nötig, damit Menschen Entscheidungen akzeptieren?'),
        options: [
          german('Klare Verfahren und transparente Begründungen'),
          german('Mehr Geheimhaltung'),
          german('Schnellere Entscheidungen ohne Erklärung'),
        ],
      },
    ],
  },
  {
    id: 'c1-klima-modelle',
    level: 'c1',
    scene: 'office',
    cast: ['simon', 'jana', 'selma'],
    languages: ['de'],
    title: german('Das Klima im Computer'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Simon, Jana und Selma arbeiten an einer Studie über Klimamodelle. Sie diskutieren, wie aus Daten Prognosen werden und wie viel Unsicherheit Wissenschaft aushalten muss.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: german(
          'Ein Klimamodell ist keine Kristallkugel. Es ist ein Gleichungssystem, das Atmosphäre, Ozeane und Eisbewegungen möglichst genau abbildet.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german(
          'Und weil das System so komplex ist, rechnen wir nicht mit einer einzigen Zahl, sondern mit Szenarien und Wahrscheinlichkeiten.',
        ),
      },
      {
        kind: 'line',
        speaker: 'selma',
        text: german(
          'Das verunsichert viele. Sie fragen: Warum sagt die Wissenschaft nicht einfach, wie warm es wird?',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: german(
          'Weil die Zukunft von Entscheidungen abhängt. Wie viele Emissionen entstehen? Wie schnell werden Technologien skaliert? Das sind keine Naturgesetze.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german(
          'Wir können aber zeigen, welche Folgen wahrscheinlich sind. Bei einer Erwärmung von zwei Grad steigt zum Beispiel das Risiko für Hitzewellen und Starkregen deutlich.',
        ),
      },
      {
        kind: 'line',
        speaker: 'selma',
        mood: 'curious',
        text: german('{name}, wie erklären Sie den Unterschied zwischen Korrelation und Kausalität?'),
      },
      {
        kind: 'reply',
        to: 'selma',
        options: [
          german(
            'Korrelation beschreibt einen Zusammenhang; Kausalität bedeutet, dass eine Ursache den Effekt tatsächlich bewirkt.',
          ),
          german('Beide Begriffe bedeuten genau dasselbe.'),
          german('Kausalität ist nur ein anderer Name für eine Grafik.'),
        ],
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: german(
          'Wichtig ist auch die Unsicherheit. Wir geben Konfidenzintervalle an und prüfen, ob ein Ergebnis robust ist, wenn wir Annahmen verändern.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german(
          'Modelle sind außerdem keine Beweise. Sie sind Werkzeuge. Aber wenn viele unabhängige Modelle zum selben Ergebnis kommen, ist das ein starkes Argument.',
        ),
      },
      {
        kind: 'line',
        speaker: 'selma',
        text: german('Und was ist mit den Datenreihen? Alte Messungen sind oft lückenhaft.'),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: german(
          'Deshalb kombinieren wir Messstationen, Satelliten und Eisbohrkerne. Jede Quelle hat Fehler, aber zusammen ergibt sich ein konsistentes Bild.',
        ),
      },
      {
        kind: 'line',
        speaker: 'selma',
        text: german(
          'Und wie kommunizieren wir das? Viele Menschen fühlen sich bevormundet, wenn Wissenschaft und Politik gemeinsam auftreten.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german(
          'Wir müssen zwischen Analyse und Empfehlung unterscheiden. Die Analyse sagt, was passiert. Die Empfehlung sagt, was wir tun sollten. Das ist eine politische Entscheidung, keine naturwissenschaftliche.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: german(
          'Außerdem sollten wir die Unsicherheit nicht verstecken. Wer sie verschweigt, verliert Glaubwürdigkeit, sobald eine Prognose nicht eintrifft.',
        ),
      },
      {
        kind: 'line',
        speaker: 'selma',
        text: german(
          'Und wir brauchen anschauliche Beispiele. Ein globaler Mittelwert von zwei Grad klingt abstrakt. Hitzewellen in der Stadt, Ernteausfälle und Hochwasser sind konkret.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german('Genau. Wissenschaftliche Kommunikation muss erklären, nicht nur Zahlen liefern.'),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german(
          'Die größte Gefahr ist nicht die Unsicherheit der Modelle, sondern die Sicherheit derer, die sie ignorieren.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Nach der Diskussion formulieren sie gemeinsam den Abschnitt über Grenzen und Aussagekraft ihrer Prognosen.',
        ),
      },
      {
        kind: 'question',
        prompt: german('Was ist ein Klimamodell laut Simon?'),
        options: [
          german('Ein Gleichungssystem, das Atmosphäre, Ozeane und Eis abbildet'),
          german('Eine Kristallkugel'),
          german('Ein einzelnes Thermometer'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Warum rechnen die Forscher mit Szenarien?'),
        options: [
          german('Weil die Zukunft von Entscheidungen und Emissionen abhängt'),
          german('Weil sie keine Daten haben'),
          german('Weil sie die Zukunft exakt vorhersagen können'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was bedeutet Kausalität?'),
        options: [
          german('Eine Ursache bewirkt den Effekt'),
          german('Zwei Dinge passieren zufällig gleichzeitig'),
          german('Ein Diagramm ist besonders bunt'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wie gehen sie mit Unsicherheit um?'),
        options: [
          german('Mit Konfidenzintervallen und Robustheitsprüfungen'),
          german('Sie ignorieren sie'),
          german('Sie runden alle Zahlen auf null'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Warum kombinieren sie verschiedene Datenquellen?'),
        options: [
          german('Weil jede Quelle Fehler hat, zusammen aber ein konsistentes Bild entsteht'),
          german('Weil Satelliten billiger sind'),
          german('Weil Messstationen immer falsch liegen'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was ist laut Jana die größte Gefahr?'),
        options: [
          german('Die Sicherheit derer, die die Modelle ignorieren'),
          german('Zu viele Daten'),
          german('Zu viel Regen'),
        ],
      },
    ],
  },
  {
    id: 'c2-gehirn-freiheit',
    level: 'c2',
    scene: 'library',
    cast: ['becker', 'selma', 'simon', 'jana'],
    languages: ['de'],
    title: german('Das Gehirn und die Freiheit'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'In einem Seminarraum diskutieren Herr Becker, Selma, Simon und Jana über eine Studie zur Willensfreiheit. Die Ergebnisse sorgen für Schlagzeilen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'selma',
        text: german(
          'Die Forscher haben gemessen, dass bestimmte Hirnregionen schon mehrere hundert Millisekunden aktiv sind, bevor die Versuchspersonen angeben, eine Entscheidung getroffen zu haben.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: german(
          'Daraus wird oft geschlossen, dass unsere Entscheidungen unbewusst determiniert sind. Aber das ist eine Interpretation, kein direkter Beweis.',
        ),
      },
      {
        kind: 'line',
        speaker: 'becker',
        text: german(
          'Richtig. Ein Bereitschaftspotenzial zeigt eine Vorbereitung an, nicht den Inhalt der Entscheidung. Zwischen Vorbereitung und Handlung bleibt ein Fenster für Kontrolle.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german(
          'Außerdem ist die Messung schwierig. Was genau bedeutet es, eine Entscheidung bewusst zu treffen? Die Befragung ist selbst eine Rekonstruktion.',
        ),
      },
      {
        kind: 'line',
        speaker: 'selma',
        text: german(
          'Und die Versuchssituation ist künstlich. Im Alltag treffen wir Entscheidungen nicht, indem wir auf einen Knopf drücken, sondern indem wir Argumente abwägen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'becker',
        text: german(
          'Der philosophische Streit ist alt: Determiniertheit und Verantwortung scheinen sich auszuschließen. Aber vielleicht ist Verantwortung nicht an eine metaphysische Freiheit gebunden.',
        ),
      },
      { kind: 'line', speaker: 'jana', mood: 'curious', text: german('{name}, wie würden Sie Freiheit definieren?') },
      {
        kind: 'reply',
        to: 'jana',
        options: [
          german(
            'Als Fähigkeit, auf Gründe zu reagieren und zwischen Alternativen abzuwägen, ohne unter Zwang zu stehen.',
          ),
          german('Als Zufall ohne jede Ursache.'),
          german('Als Recht, alles zu tun, ohne Folgen zu tragen.'),
        ],
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: german(
          'Man könnte Freiheit als Fähigkeit verstehen, auf Gründe zu reagieren. Wer nicht unter Zwang steht und Alternativen abwägen kann, handelt in einem relevanten Sinne frei.',
        ),
      },
      {
        kind: 'line',
        speaker: 'selma',
        text: german(
          'Das hat auch ethische Konsequenzen. Wenn wir niemandem Freiheit zuschreiben, verlieren Schuld und Strafe ihren Sinn – oder sie werden zu reinen Sicherheitsmaßnahmen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'becker',
        text: german(
          'Ich würde nicht so weit gehen. Aber wir müssen unsere Praktiken an neue Erkenntnisse anpassen, ohne vorschnell ein Menschenbild zu ersetzen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german(
          'Und die Medien? Sie machen aus einer Korrelation eine Sensation: Das Gehirn entscheidet, bevor wir es wissen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: german(
          'Genau. Wissenschaftliche Kommunikation muss Unsicherheit aushalten. Sonst entsteht ein Determinismus, der selbst nicht empirisch belegt ist.',
        ),
      },
      {
        kind: 'line',
        speaker: 'selma',
        text: german(
          'Ich frage mich, ob die Debatte nicht an einer falschen Frage hängt. Wir suchen einen Ort im Gehirn, an dem die Entscheidung entsteht. Vielleicht entsteht sie aber im Zusammenspiel vieler Prozesse.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: german(
          'Das ist ein wichtiger Punkt. Emergenz bedeutet nicht, dass es keinen Ort gibt, sondern dass die Funktion nicht auf eine einzelne Region reduziert werden kann.',
        ),
      },
      {
        kind: 'line',
        speaker: 'becker',
        text: german(
          'Und dann ist da noch die Sprache. Wir sagen „ich habe entschieden“, als gäbe es ein einheitliches Ich. Die Psychologie zeigt, dass wir oft nachträglich eine Geschichte erzählen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german(
          'Wenn das stimmt, dann ist die Frage nach der Freiheit auch eine Frage nach der Verantwortung für diese Geschichte. Wer erzählt sie, und mit welchen Folgen?',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: german(
          'Vielleicht sollten wir Freiheit nicht als Ausnahme von Kausalität denken, sondern als Fähigkeit, unser Verhalten an Gründen zu orientieren.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Am Ende einigen sie sich nicht auf eine Definition von Freiheit. Aber sie sind sich einig, dass die Studie mehr Fragen aufwirft, als sie beantwortet.',
        ),
      },
      {
        kind: 'question',
        prompt: german('Was haben die Forscher gemessen?'),
        options: [
          german('Hirnaktivität, die vor der bewussten Entscheidung einsetzt'),
          german('Die Schuhgröße der Versuchspersonen'),
          german('Die Temperatur im Raum'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was kritisiert Simon an der häufigen Interpretation?'),
        options: [
          german('Sie ist eine Interpretation, kein direkter Beweis'),
          german('Sie ist zu vorsichtig'),
          german('Sie ignoriert die Medien'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was zeigt ein Bereitschaftspotenzial laut Becker?'),
        options: [
          german('Eine Vorbereitung, nicht den Inhalt der Entscheidung'),
          german('Den endgültigen Entschluss'),
          german('Die Unmöglichkeit von Verantwortung'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Warum ist die Versuchssituation laut Selma künstlich?'),
        options: [
          german('Im Alltag wägen wir Argumente ab, statt auf einen Knopf zu drücken'),
          german('Weil die Teilnehmer müde sind'),
          german('Weil es keine Messgeräte gibt'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wie definiert die richtige Antwort Freiheit?'),
        options: [
          german('Als Fähigkeit, auf Gründe zu reagieren und Alternativen abzuwägen'),
          german('Als Zufall ohne Ursache'),
          german('Als Recht ohne Folgen'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was fordert Simon von wissenschaftlicher Kommunikation?'),
        options: [
          german('Sie muss Unsicherheit aushalten'),
          german('Sie soll jede Studie als Sensation darstellen'),
          german('Sie soll auf Ergebnisse verzichten'),
        ],
      },
    ],
  },
  {
    id: 'c2-verfassungsgericht',
    level: 'c2',
    scene: 'office',
    cast: ['becker', 'albert', 'sabine', 'jana'],
    languages: ['de'],
    title: german('Das Verfassungsgericht entscheidet'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Herr Becker, Albert, Sabine und Jana diskutieren ein Urteil des Bundesverfassungsgerichts. Es geht um Klimaschutz und die Rechte künftiger Generationen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'albert',
        text: german(
          'Das Gericht hat entschieden, dass der Staat nicht alle wichtigen Entscheidungen auf später verschieben darf. Die Freiheit der Jüngeren wäre sonst unverhältnismäßig eingeschränkt.',
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: german(
          'Das ist ein bemerkenswerter Satz. Er verschiebt die Grenze zwischen politischer Gestaltung und verfassungsrechtlicher Kontrolle.',
        ),
      },
      {
        kind: 'line',
        speaker: 'becker',
        text: german(
          'Und er wirft die Frage auf, wer eigentlich über die Interessen derer entscheiden darf, die noch nicht wählen können.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german(
          'Das Gericht hat nicht selbst entschieden, wie viel CO2 reduziert werden muss. Es hat den Gesetzgeber verpflichtet, rechtzeitig nachzubessern.',
        ),
      },
      {
        kind: 'line',
        speaker: 'albert',
        text: german(
          'Das ist der Kern der Gewaltenteilung: Das Parlament bleibt zuständig, aber es ist an Grundrechte gebunden.',
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        mood: 'curious',
        text: german('{name}, finden Sie, dass Gerichte zu viel Macht haben?'),
      },
      {
        kind: 'reply',
        to: 'sabine',
        options: [
          german(
            'Nein, aber ihre Begründungen müssen transparent sein und die politische Gestaltungsfreiheit respektieren.',
          ),
          german('Ja, Gerichte sollten das Parlament vollständig ersetzen.'),
          german('Gerichte sollten gar keine Grundrechte prüfen.'),
        ],
      },
      {
        kind: 'line',
        speaker: 'becker',
        text: german(
          'Ein Verfassungsgericht ist kein Ersatzparlament. Es prüft Begründungen und Verfahren, nicht die politische Zweckmäßigkeit.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german(
          'In der Praxis ist die Grenze schwierig. Wenn das Gericht Fristen setzt, beeinflusst es den politischen Zeitplan erheblich.',
        ),
      },
      {
        kind: 'line',
        speaker: 'albert',
        text: german(
          'Dafür gibt es gute Gründe. Grundrechte sollen nicht von Wahlzyklen abhängen. Sonst hätte die Opposition recht, die sagt: Auf morgen vertagt.',
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: german(
          'Aber es entsteht ein demokratisches Defizit, wenn neun Richterinnen und Richter weitreichende Entscheidungen treffen. Wir brauchen mehr Transparenz und bessere Begründungen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'becker',
        text: german(
          'Vielleicht ist das die eigentliche Lehre: Verfassungsrecht ersetzt keine Debatte. Es zwingt uns nur, sie ernsthaft zu führen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: german(
          'Ein weiteres Problem ist die Vollstreckung. Ein Urteil bleibt Papier, wenn der Staat nicht in der Lage ist, die nötigen Maßnahmen umzusetzen. Wir brauchen Verwaltung, Personal und Geld.',
        ),
      },
      {
        kind: 'line',
        speaker: 'albert',
        text: german(
          'Und wir brauchen eine Debatte über die Grenzen der Justiziabilität. Nicht jede politische Frage lässt sich in ein Grundrecht übersetzen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german(
          'Das Gericht hat das erkannt und dem Gesetzgeber einen Gestaltungsspielraum gelassen. Es hat Fristen gesetzt, aber nicht die Details vorgegeben.',
        ),
      },
      {
        kind: 'line',
        speaker: 'becker',
        text: german(
          'Genau darin liegt die Kunst: eine klare Verpflichtung zu formulieren, ohne die demokratische Entscheidung zu ersetzen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: german(
          'Dann bleibt die Frage, wer die Umsetzung kontrolliert. Und ob die Wähler bereit sind, die Kosten zu tragen.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Am Ende bleiben sie uneinig über das Urteil. Aber alle vier sind sich einig, dass die Begründung sorgfältig gelesen werden muss.',
        ),
      },
      {
        kind: 'question',
        prompt: german('Worum geht es in dem Urteil?'),
        options: [
          german('Um Klimaschutz und die Rechte künftiger Generationen'),
          german('Um ein Fußballstadion'),
          german('Um Steuern auf Kaffee'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was hat das Gericht laut Albert entschieden?'),
        options: [
          german('Der Staat darf wichtige Entscheidungen nicht auf später verschieben'),
          german('Das Parlament wird aufgelöst'),
          german('Klimaschutz ist freiwillig'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was hat das Gericht nicht selbst festgelegt?'),
        options: [
          german('Wie viel CO2 reduziert werden muss'),
          german('Dass Grundrechte gelten'),
          german('Dass der Gesetzgeber zuständig bleibt'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was ist laut Albert der Kern der Gewaltenteilung?'),
        options: [
          german('Das Parlament bleibt zuständig, ist aber an Grundrechte gebunden'),
          german('Das Gericht ersetzt das Parlament'),
          german('Grundrechte gelten nur für Wähler'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was befürchtet Sabine?'),
        options: [
          german('Ein demokratisches Defizit durch weitreichende Richterentscheidungen'),
          german('Zu viele Wahlen'),
          german('Zu wenig Klimaschutz'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was ist laut Becker die eigentliche Lehre?'),
        options: [
          german('Verfassungsrecht ersetzt keine Debatte, es zwingt zu ihr'),
          german('Gerichte sollten alle Gesetze schreiben'),
          german('Debatten sind überflüssig'),
        ],
      },
    ],
  },
  {
    id: 'a1-wohnung',
    level: 'a1',
    scene: 'flat',
    cast: ['mia', 'tom'],
    languages: ['de'],
    title: german('Die neue Wohnung'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Heute ist Samstag. Mia und Tom ziehen um. Die neue Wohnung ist in der Gartenstraße 12, im zweiten Stock.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'sleepy',
        text: german('Puh! Das ist schon die zwanzigste Kiste. Wie viele Kisten haben wir noch?'),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'laughing',
        text: german('Nur noch fünf. Aber die Kiste mit den Büchern ist sehr schwer.'),
      },
      {
        kind: 'narration',
        text: german(
          'Die Wohnung hat zwei Zimmer, eine kleine Küche und einen Balkon. Die Sonne scheint in das Wohnzimmer.',
        ),
      },
      { kind: 'line', speaker: 'mia', mood: 'happy', text: german('Schau mal, Tom! Vom Balkon sehen wir den Park.') },
      {
        kind: 'line',
        speaker: 'tom',
        text: german('Schön! Aber wo ist die Kiste mit der Kaffeemaschine? Ich brauche jetzt einen Kaffee.'),
      },
      { kind: 'line', speaker: 'mia', text: german('Ich weiß es nicht. Vielleicht ist sie noch im Auto.') },
      {
        kind: 'narration',
        text: german(
          'Es klingelt. Die Vermieterin steht vor der Tür. Sie bringt die Schlüssel für den Keller und ein Paket für Mia.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'surprised',
        text: german('Ein Paket? Wir wohnen doch erst seit einer Stunde hier! Ah, es ist von meiner Mutter.'),
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'curious',
        text: german('Und was ist drin? Mach es auf! {name}, was glaubst du: Was schickt Mias Mutter?'),
      },
      {
        kind: 'reply',
        to: 'tom',
        options: [
          german('Vielleicht eine Pflanze für die neue Wohnung.'),
          german('Vielleicht eine neue Wohnung für die Pflanze.'),
          german('Ich bin das Paket.'),
        ],
      },
      {
        kind: 'narration',
        text: german('Im Paket sind zwei Tassen und eine Karte: „Viel Glück in der neuen Wohnung!“'),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'happy',
        text: german(
          'Wie schön! Jetzt brauchen wir nur noch die Kaffeemaschine. Und am Montag gehen wir zum Amt. Wir müssen unsere neue Adresse anmelden.',
        ),
      },
      {
        kind: 'question',
        prompt: german('Wo ist die neue Wohnung?'),
        options: [german('In der Gartenstraße 12'), german('In der Bahnhofstraße 2'), german('Im Park')],
      },
      {
        kind: 'question',
        prompt: german('Was sehen Mia und Tom vom Balkon?'),
        options: [german('Den Park'), german('Den Bahnhof'), german('Das Meer')],
      },
      {
        kind: 'question',
        prompt: german('Was bringt die Vermieterin?'),
        options: [
          german('Die Schlüssel für den Keller und ein Paket'),
          german('Eine Kaffeemaschine'),
          german('Zwanzig Kisten'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was ist im Paket?'),
        options: [german('Zwei Tassen und eine Karte'), german('Eine Kaffeemaschine'), german('Bücher')],
      },
      {
        kind: 'question',
        prompt: german('Was müssen Mia und Tom am Montag machen?'),
        options: [german('Die neue Adresse anmelden'), german('Wieder umziehen'), german('Eine Kaffeemaschine kaufen')],
      },
    ],
  },
  {
    id: 'a1-busreise',
    level: 'a1',
    scene: 'station',
    cast: ['leo', 'kim'],
    languages: ['de'],
    title: german('Mit dem Bus zu Oma'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Sonntagmorgen, Viertel vor neun. Leo und Kim stehen am Busbahnhof. Sie fahren mit dem Bus nach Heidelberg. Dort wohnt ihre Oma.',
        ),
      },
      { kind: 'line', speaker: 'leo', mood: 'worried', text: german('Wo ist unser Bus? Die Abfahrt ist um neun Uhr.') },
      { kind: 'line', speaker: 'kim', text: german('Keine Panik! Da steht er, an Bussteig vier. Der grüne Bus.') },
      {
        kind: 'narration',
        text: german(
          'Der Busfahrer kontrolliert die Fahrkarten. Kim zeigt ihr Handy. Leo sucht seine Fahrkarte in der Tasche.',
        ),
      },
      { kind: 'line', speaker: 'leo', mood: 'worried', text: german('Oh nein! Meine Fahrkarte ist weg!') },
      { kind: 'line', speaker: 'kim', mood: 'laughing', text: german('Leo, sie ist in deiner Hand.') },
      {
        kind: 'line',
        speaker: 'leo',
        mood: 'laughing',
        text: german('Ach so! Ja, stimmt. Ich bin heute noch sehr müde.'),
      },
      {
        kind: 'narration',
        text: german(
          'Sie sitzen hinten am Fenster. Der Bus fährt pünktlich ab. Draußen sieht man Felder, Wälder und kleine Dörfer.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        text: german('Die Ankunft ist um elf Uhr. Oma kocht heute Mittag Kartoffelsuppe.'),
      },
      {
        kind: 'line',
        speaker: 'leo',
        mood: 'happy',
        text: german(
          'Lecker! Ich habe schon Hunger. Hallo {name}! Du sitzt neben uns. Fährst du auch nach Heidelberg?',
        ),
      },
      {
        kind: 'reply',
        to: 'leo',
        options: [
          german('Ja, ich besuche dort eine Freundin.'),
          german('Ja, ich bin eine Kartoffelsuppe.'),
          german('Nein, ich bin der Bus.'),
        ],
      },
      {
        kind: 'narration',
        text: german('Um elf Uhr hält der Bus in Heidelberg. Oma wartet schon an der Haltestelle und winkt.'),
      },
      { kind: 'line', speaker: 'kim', mood: 'happy', text: german('Da ist Oma! Komm, Leo, schnell!') },
      {
        kind: 'question',
        prompt: german('Wohin fahren Leo und Kim?'),
        options: [german('Nach Heidelberg'), german('Nach Hamburg'), german('Nach Berlin')],
      },
      {
        kind: 'question',
        prompt: german('Wann fährt der Bus am Morgen ab?'),
        options: [german('Um neun Uhr'), german('Um elf Uhr'), german('Um Viertel vor neun')],
      },
      {
        kind: 'question',
        prompt: german('Wo ist Leos Fahrkarte?'),
        options: [german('In seiner Hand'), german('Zu Hause'), german('Im Bus')],
      },
      {
        kind: 'question',
        prompt: german('Was kocht Oma heute Mittag?'),
        options: [german('Kartoffelsuppe'), german('Spaghetti'), german('Fisch')],
      },
      {
        kind: 'question',
        prompt: german('Wo wartet Oma?'),
        options: [german('An der Haltestelle'), german('Zu Hause in der Küche'), german('Am Flughafen')],
      },
    ],
  },
  {
    id: 'a1-buerostart',
    level: 'a1',
    scene: 'office',
    cast: ['tom', 'mia'],
    languages: ['de'],
    title: german('Toms erster Tag im Büro'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Montag, acht Uhr. Heute ist Toms erster Tag im neuen Büro. Er trägt ein weißes Hemd und ist ein bisschen nervös.',
        ),
      },
      {
        kind: 'narration',
        enters: ['mia'],
        text: german('Mia arbeitet schon drei Jahre hier. Sie zeigt Tom das Büro.'),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'happy',
        text: german('Herzlich willkommen, Tom! Hier ist dein Schreibtisch, am Fenster.'),
      },
      { kind: 'line', speaker: 'tom', text: german('Danke! Der Platz ist schön. Und wo ist die Küche?') },
      {
        kind: 'line',
        speaker: 'mia',
        text: german('Die Küche ist rechts, neben dem Drucker. Kaffee und Tee sind kostenlos.'),
      },
      {
        kind: 'narration',
        text: german('Tom macht den Computer an. Er hat schon eine E-Mail vom Chef: seine erste Aufgabe.'),
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'worried',
        text: german('Ich muss eine Liste mit allen Kunden machen. Bis morgen! Das ist viel Arbeit.'),
      },
      { kind: 'line', speaker: 'mia', text: german('Keine Angst. Ich helfe dir. Die Liste ist nicht so schwer.') },
      {
        kind: 'narration',
        text: german(
          'Um zwölf Uhr gehen Mia und Tom in die Kantine. Heute gibt es Gemüsesuppe oder Schnitzel mit Pommes.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'happy',
        text: german('Ich habe großen Appetit. Ich nehme das Schnitzel. Und du, {name}? Was isst du?'),
      },
      {
        kind: 'reply',
        to: 'tom',
        options: [
          german('Ich nehme die Gemüsesuppe.'),
          german('Ich nehme den Drucker.'),
          german('Ich esse den Schreibtisch.'),
        ],
      },
      { kind: 'narration', text: german('Am Nachmittag ist die Liste fertig. Tom schickt sie an den Chef.') },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'happy',
        text: german('Danke, Mia! Der erste Tag war super. Morgen bringe ich Kuchen für alle mit.'),
      },
      {
        kind: 'question',
        prompt: german('Wo ist Toms Schreibtisch?'),
        options: [german('Am Fenster'), german('In der Küche'), german('Neben der Tür')],
      },
      {
        kind: 'question',
        prompt: german('Wie lange arbeitet Mia schon im Büro?'),
        options: [german('Drei Jahre'), german('Einen Tag'), german('Zehn Jahre')],
      },
      {
        kind: 'question',
        prompt: german('Was ist Toms erste Aufgabe?'),
        options: [
          german('Eine Liste mit allen Kunden'),
          german('Kaffee für alle kochen'),
          german('Den Drucker reparieren'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was isst Tom in der Kantine?'),
        options: [german('Schnitzel mit Pommes'), german('Gemüsesuppe'), german('Kuchen')],
      },
      {
        kind: 'question',
        prompt: german('Was bringt Tom morgen mit?'),
        options: [german('Kuchen für alle'), german('Einen neuen Computer'), german('Eine Liste')],
      },
    ],
  },
  {
    id: 'a1-freund',
    level: 'a1',
    scene: 'park',
    cast: ['mia', 'leo'],
    languages: ['de'],
    title: german('Ein alter Freund'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Es ist Sonntagnachmittag. Mia geht im Park spazieren. Auf einer Bank sitzt ein Mann mit einem alten, grünen Hut.',
        ),
      },
      { kind: 'line', speaker: 'mia', mood: 'surprised', text: german('Moment mal … Leo? Bist du das?') },
      {
        kind: 'line',
        speaker: 'leo',
        mood: 'surprised',
        text: german('Mia! Das gibt es doch nicht! Wie lange ist das her? Zehn Jahre?'),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'laughing',
        text: german('Zwölf Jahre! Aber den Hut kenne ich. Den hast du schon in der Schule getragen.'),
      },
      {
        kind: 'line',
        speaker: 'leo',
        mood: 'laughing',
        text: german('Ja, das ist mein Glückshut. Er ist alt, aber ich mag ihn.'),
      },
      { kind: 'narration', text: german('Mia setzt sich neben Leo auf die Bank. Sie erzählen von früher.') },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'curious',
        text: german('Und was machst du jetzt? Wohnst du hier in der Stadt?'),
      },
      {
        kind: 'line',
        speaker: 'leo',
        text: german('Ja, seit einem Monat. Ich bin Lehrer. Ich unterrichte Sport und Musik. Und du?'),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: german('Ich arbeite in einem Büro, gleich hier um die Ecke. Oh, und das ist {name}, ein Freund von mir.'),
      },
      { kind: 'line', speaker: 'leo', mood: 'happy', text: german('Hallo {name}! Freut mich. Wohnst du auch hier?') },
      {
        kind: 'reply',
        to: 'leo',
        options: [
          german('Ja, ich wohne in der Nähe vom Park.'),
          german('Ja, ich wohne in deinem Hut.'),
          german('Nein, ich bin zwölf Jahre.'),
        ],
      },
      {
        kind: 'line',
        speaker: 'leo',
        text: german('Super! Dann können wir zusammen einen Kaffee trinken. Vielleicht am Samstag?'),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'happy',
        text: german('Sehr gern! Gib mir deine Telefonnummer, dann rufe ich dich an.'),
      },
      {
        kind: 'question',
        prompt: german('Wo trifft Mia Leo?'),
        options: [german('Im Park'), german('In der Schule'), german('Im Büro')],
      },
      {
        kind: 'question',
        prompt: german('Wie lange haben sich Mia und Leo nicht gesehen?'),
        options: [german('Zwölf Jahre'), german('Zehn Jahre'), german('Einen Monat')],
      },
      {
        kind: 'question',
        prompt: german('Was trägt Leo auf dem Kopf?'),
        options: [german('Einen alten, grünen Hut'), german('Eine rote Mütze'), german('Nichts')],
      },
      {
        kind: 'question',
        prompt: german('Was ist Leo von Beruf?'),
        options: [german('Lehrer'), german('Arzt'), german('Koch')],
      },
      {
        kind: 'question',
        prompt: german('Was wollen Mia und Leo am Samstag machen?'),
        options: [
          german('Zusammen einen Kaffee trinken'),
          german('Zusammen Sport machen'),
          german('Einen neuen Hut kaufen'),
        ],
      },
    ],
  },
  {
    id: 'a1-reise',
    level: 'a1',
    scene: 'airport',
    cast: ['kim', 'tom'],
    languages: ['de'],
    title: german('Der Flug nach Spanien'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Freitag, sechs Uhr morgens am Flughafen. Kim und Tom fliegen heute nach Spanien. Sie machen eine Woche Urlaub in Barcelona.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        mood: 'happy',
        text: german('Endlich Urlaub! Eine Woche Sonne, Meer und Paella!'),
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'sleepy',
        text: german('Ja, aber zuerst brauche ich einen Kaffee. Es ist so früh!'),
      },
      {
        kind: 'narration',
        text: german('Auf der großen Anzeige stehen alle Flüge. Kim sucht ihren Flug nach Barcelona.'),
      },
      { kind: 'line', speaker: 'kim', text: german('Da ist er: Abflug um 7:30 Uhr, Gate B12. Wir haben noch Zeit.') },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'worried',
        text: german('Moment … Wo ist mein Pass? Er ist nicht in meiner Jacke!'),
      },
      { kind: 'line', speaker: 'kim', mood: 'worried', text: german('Was? Schau mal in deinem Rucksack!') },
      { kind: 'narration', text: german('Tom öffnet den Rucksack. Unter einem Buch und einer Banane liegt der Pass.') },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'laughing',
        text: german('Puh! Da ist er. Jetzt brauche ich wirklich einen Kaffee.'),
      },
      { kind: 'narration', text: german('Am Gate warten viele Leute. Neben Kim und Tom sitzt {name}.') },
      { kind: 'line', speaker: 'kim', mood: 'curious', text: german('Hallo {name}! Fliegst du auch nach Barcelona?') },
      {
        kind: 'reply',
        to: 'kim',
        options: [
          german('Ja, ich mache dort auch Urlaub.'),
          german('Ja, ich bin die Anzeige.'),
          german('Nein, ich bin ein Pass.'),
        ],
      },
      {
        kind: 'narration',
        text: german('Um 7:30 Uhr startet das Flugzeug. Die Ankunft in Barcelona ist um zehn Uhr.'),
      },
      {
        kind: 'question',
        prompt: german('Wohin fliegen Kim und Tom?'),
        options: [german('Nach Spanien'), german('Nach Italien'), german('Nach Frankreich')],
      },
      {
        kind: 'question',
        prompt: german('Wie lange machen sie Urlaub?'),
        options: [german('Eine Woche'), german('Zwei Tage'), german('Einen Monat')],
      },
      {
        kind: 'question',
        prompt: german('Wo stehen alle Flüge?'),
        options: [german('Auf der großen Anzeige'), german('Im Pass'), german('Im Rucksack')],
      },
      {
        kind: 'question',
        prompt: german('Wo ist Toms Pass?'),
        options: [german('Im Rucksack'), german('In der Jacke'), german('Zu Hause')],
      },
      {
        kind: 'question',
        prompt: german('Wann kommt das Flugzeug in Barcelona an?'),
        options: [german('Um zehn Uhr'), german('Um 7:30 Uhr'), german('Um sechs Uhr')],
      },
    ],
  },

  {
    id: 'a2-ampel-rot',
    level: 'a2',
    scene: 'park',
    cast: ['mia', 'leo'],
    languages: ['de'],
    weathers: ['sunny', 'cloudy'],
    title: german('Bei Rot bleibt man stehen'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Dienstagmorgen, Viertel vor zehn. Mia hat um zehn Uhr ein Vorstellungsgespräch: Familie Berg sucht eine Babysitterin. Leo begleitet sie durch den Park.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'worried',
        text: german(
          'Ich bin so nervös! Hoffentlich bekomme ich den Job. Ich habe schon fünf Bewerbungen geschrieben, aber noch keinen Bescheid bekommen.',
        ),
      },
      { kind: 'line', speaker: 'leo', text: german('Du schaffst das. Du kannst toll mit Kindern umgehen.') },
      {
        kind: 'narration',
        text: german(
          'Am Ende des Parks kommen sie an eine große Straße. Die Ampel ist rot. Neben ihnen wartet ein kleiner Junge mit seiner Mutter.',
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        mood: 'worried',
        text: german('Es kommt kein Auto. Komm, wir gehen schnell rüber, sonst kommst du zu spät!'),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: german(
          'Nein, Leo. Wir warten. Der Kleine beobachtet uns. Kinder machen alles nach, was Erwachsene machen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        mood: 'laughing',
        text: german('Du klingst schon wie eine richtige Babysitterin.'),
      },
      {
        kind: 'narration',
        text: german(
          'Nach einer Minute wird die Ampel grün. Der Junge winkt Mia zu. Dann geht er mit seiner Mutter in eine andere Richtung.',
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        mood: 'curious',
        text: german('{name}, was meinst du: Darf man bei Rot über die Straße gehen, wenn kein Auto kommt?'),
      },
      {
        kind: 'reply',
        to: 'leo',
        options: [
          german('Nein, bei Rot muss man warten – auch wenn kein Auto kommt.'),
          german('Ja, bei Rot müssen alle Autos über die Straße gehen.'),
          german('Nein, die Ampel ist ein Babysitter.'),
        ],
      },
      {
        kind: 'narration',
        text: german(
          'Um fünf vor zehn klingelt Mia bei Familie Berg. Frau Berg öffnet die Tür – und hinter ihr steht der kleine Junge von der Ampel!',
        ),
      },
      { kind: 'line', speaker: 'mia', mood: 'surprised', text: german('Oh! Hallo, wir kennen uns ja schon!') },
      {
        kind: 'narration',
        text: german(
          'Frau Berg lacht. Sie hat alles gesehen: Mia hat bei Rot gewartet. Nach dem Gespräch bekommt Mia sofort eine Zusage.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'happy',
        text: german('Leo, ich habe den Job! Und das nur, weil ich an der Ampel gewartet habe.'),
      },
      {
        kind: 'question',
        prompt: german('Welchen Job möchte Mia haben?'),
        options: [
          german('Babysitterin bei Familie Berg'),
          german('Verkäuferin im Park'),
          german('Lehrerin an einer Schule'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Warum will Leo bei Rot über die Straße gehen?'),
        options: [
          german('Er hat Angst, dass Mia zu spät kommt.'),
          german('Er will den Jungen ärgern.'),
          german('Die Ampel ist kaputt.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Warum wartet Mia an der Ampel?'),
        options: [
          german('Ein kleiner Junge beobachtet sie.'),
          german('Es kommen viele Autos.'),
          german('Sie hat noch viel Zeit.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wer öffnet die Tür bei Familie Berg?'),
        options: [german('Frau Berg'), german('Der kleine Junge'), german('Leo')],
      },
      {
        kind: 'question',
        prompt: german('Warum bekommt Mia den Job sofort?'),
        options: [
          german('Frau Berg hat gesehen, dass sie bei Rot gewartet hat.'),
          german('Mia ist zu früh gekommen.'),
          german('Leo hat Frau Berg angerufen.'),
        ],
      },
    ],
  },
  {
    id: 'a2-bakery-shop',
    level: 'a2',
    scene: 'bakery',
    cast: ['kim', 'tom'],
    languages: ['de'],
    title: german('Eine Band in der Backstube'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Freitagnachmittag im kleinen Café der Bäckerei. Kim und Tom trinken Kakao. Sie haben einen Plan: Sie wollen eine Band gründen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        mood: 'happy',
        text: german(
          'Ich spiele Gitarre, du singst. Und ich habe schon fünf Lieder geschrieben. Hier, auf meinem Laptop ist die Datei.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'curious',
        text: german('Fünf Lieder? Super! Aber wir brauchen noch jemanden am Schlagzeug.'),
      },
      {
        kind: 'line',
        speaker: 'kim',
        text: german('Stimmt. Wir schreiben eine Anzeige und hängen sie ans Schwarze Brett im Jugendclub.'),
      },
      {
        kind: 'narration',
        text: german(
          'Hinter der Theke steht der Bäcker, Herr Schulz. Er hört zu und lächelt. Dann bringt er zwei Stück Kuchen und erzählt: Früher hat er selbst in einer Band gespielt – am Schlagzeug!',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        mood: 'surprised',
        text: german('Wirklich? Ein Bäcker am Schlagzeug! Und das, obwohl Sie jeden Morgen um vier Uhr aufstehen.'),
      },
      {
        kind: 'narration',
        text: german(
          'Herr Schulz macht ein Angebot: Am Sonntag ist die Bäckerei geschlossen. Dann dürfen Kim und Tom in der Backstube üben.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'happy',
        text: german('Das ist toll, danke! Und wenn Sie Lust haben, spielen Sie einfach mit.'),
      },
      {
        kind: 'narration',
        text: german(
          'Kim und Tom schreiben trotzdem die Anzeige: „Junge Band sucht Schlagzeug. Probe sonntags. Kuchen gratis!“',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'curious',
        text: german('Hallo {name}! Du liest unsere Anzeige. Spielst du vielleicht ein Instrument?'),
      },
      {
        kind: 'reply',
        to: 'tom',
        options: [
          german('Ja, ich spiele ein bisschen Klavier.'),
          german('Ja, ich spiele ein bisschen Kuchen.'),
          german('Nein, ich bin ein Schlagzeug.'),
        ],
      },
      {
        kind: 'line',
        speaker: 'kim',
        mood: 'happy',
        text: german('Klavier ist perfekt! Komm am Sonntag um elf Uhr in die Backstube. Dann sind wir schon zu dritt.'),
      },
      {
        kind: 'narration',
        text: german(
          'Am Sonntag klingt es aus der Bäckerei laut und ein bisschen chaotisch. Herr Schulz spielt mit – und bringt frische Brötchen.',
        ),
      },
      {
        kind: 'question',
        prompt: german('Was wollen Kim und Tom gründen?'),
        options: [german('Eine Band'), german('Eine Bäckerei'), german('Einen Sportclub')],
      },
      {
        kind: 'question',
        prompt: german('Wo sind Kims Lieder?'),
        options: [
          german('In einer Datei auf ihrem Laptop'),
          german('In einem alten Buch'),
          german('Am Schwarzen Brett'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wo wollen sie die Anzeige aufhängen?'),
        options: [german('Im Jugendclub'), german('In der Bäckerei'), german('In der Schule')],
      },
      {
        kind: 'question',
        prompt: german('Was hat Herr Schulz früher gemacht?'),
        options: [
          german('Er hat in einer Band Schlagzeug gespielt.'),
          german('Er hat Gitarre unterrichtet.'),
          german('Er hat in einem Café gearbeitet.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wo üben sie am Sonntag?'),
        options: [german('In der Backstube'), german('Im Jugendclub'), german('Bei Kim zu Hause')],
      },
    ],
  },
  {
    id: 'a2-berg',
    level: 'a2',
    scene: 'alps',
    cast: ['leo', 'mia'],
    languages: ['de'],
    weathers: ['sunny', 'cloudy'],
    title: german('Die Brücke über die Schlucht'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Ein Samstag im Oktober. Leo und Mia wandern in den Alpen. Die Blätter sind gelb und rot, und die Luft ist frisch.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'happy',
        text: german('In zwei Stunden sind wir oben auf der Hütte. Dort gibt es den besten Kaiserschmarrn der Welt.'),
      },
      { kind: 'line', speaker: 'leo', text: german('Zwei Stunden? Dann brauche ich vorher noch eine Pause.') },
      {
        kind: 'narration',
        text: german(
          'Nach einer Stunde kommen sie an eine Schlucht. Eine schmale Hängebrücke führt auf die andere Seite. Tief unten rauscht ein Bach.',
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        mood: 'worried',
        text: german('Da gehe ich nicht drüber. Die Brücke wackelt ja!'),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: german(
          'Die Brücke ist sicher. Jeden Tag gehen hier hunderte Leute rüber. Schau nicht nach unten, schau immer nach vorne.',
        ),
      },
      { kind: 'line', speaker: 'leo', mood: 'worried', text: german('Und wenn ich in der Mitte Angst bekomme?') },
      {
        kind: 'line',
        speaker: 'mia',
        text: german(
          'Dann bleibst du kurz stehen und atmest tief. Ich gehe direkt hinter dir. {name}, du bist die Brücke schon oft gegangen. Was sagst du Leo?',
        ),
      },
      {
        kind: 'reply',
        to: 'mia',
        options: [
          german('Keine Angst, Leo! Halt dich gut fest und geh langsam.'),
          german('Keine Angst, Leo! Spring einfach in den Bach.'),
          german('Ich bin die Brücke.'),
        ],
      },
      {
        kind: 'narration',
        text: german(
          'Leo hält sich fest und geht langsam los. In der Mitte bleibt er stehen und atmet tief. Dann geht er weiter – bis zum Ende.',
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        mood: 'happy',
        text: german('Ich habe es geschafft! Und weißt du was? Die Aussicht war eigentlich wunderschön.'),
      },
      {
        kind: 'narration',
        text: german(
          'Eine Stunde später sitzen sie auf der Hütte in der Sonne. Mia bestellt zwei Portionen Kaiserschmarrn.',
        ),
      },
      { kind: 'line', speaker: 'mia', mood: 'laughing', text: german('Den hast du dir heute wirklich verdient, Leo.') },
      {
        kind: 'question',
        prompt: german('In welchem Monat wandern Leo und Mia?'),
        options: [german('Im Oktober'), german('Im Januar'), german('Im Juli')],
      },
      {
        kind: 'question',
        prompt: german('Was gibt es auf der Hütte?'),
        options: [german('Kaiserschmarrn'), german('Pizza'), german('Fischbrötchen')],
      },
      {
        kind: 'question',
        prompt: german('Warum will Leo nicht über die Brücke gehen?'),
        options: [
          german('Die Brücke wackelt, und er hat Angst.'),
          german('Die Brücke ist kaputt.'),
          german('Er möchte lieber schwimmen.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was soll Leo machen, wenn er Angst bekommt?'),
        options: [german('Kurz stehen bleiben und tief atmen'), german('Zurücklaufen'), german('Nach unten schauen')],
      },
      {
        kind: 'question',
        prompt: german('Was sagt Leo nach der Brücke?'),
        options: [
          german('Die Aussicht war eigentlich wunderschön.'),
          german('Ich gehe nie wieder wandern.'),
          german('Die Brücke war zu kurz.'),
        ],
      },
    ],
  },
  {
    id: 'a2-buch',
    level: 'a2',
    scene: 'library',
    cast: ['tom', 'kim'],
    languages: ['de'],
    title: german('Das fehlende Blatt'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Donnerstagabend in der Stadtbibliothek. Tom muss bis Montag einen Bericht über einen Autor schreiben. Er hat Erich Kästner gewählt. Kim arbeitet hier an der Information.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        text: german('Hallo Kim! Ich suche „Emil und die Detektive“ von Erich Kästner. Habt ihr das Buch?'),
      },
      {
        kind: 'line',
        speaker: 'kim',
        text: german(
          'Moment, ich schaue im Computer nach … Ja, es steht im ersten Stock, im Regal mit Kinderbüchern. Ich komme mit.',
        ),
      },
      {
        kind: 'narration',
        text: german('Im Regal stehen drei Bücher von Kästner. Tom nimmt „Emil und die Detektive“ und blättert darin.'),
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'surprised',
        text: german('Oh nein! Hier fehlt ein Blatt. Die Seiten 41 und 42 sind weg!'),
      },
      {
        kind: 'line',
        speaker: 'kim',
        mood: 'angry',
        text: german(
          'Das ärgert mich. Manche Leute reißen einfach Seiten aus den Büchern. Aber warte, wir haben noch eine Lösung.',
        ),
      },
      { kind: 'line', speaker: 'tom', mood: 'curious', text: german('Welche denn? Gibt es noch ein zweites Buch?') },
      {
        kind: 'line',
        speaker: 'kim',
        text: german(
          'Das zweite Buch ist leider ausgeliehen. Aber du kannst das Buch auch als E-Book ausleihen. Du bekommst eine Datei für dein Tablet – vierzehn Tage lang.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'happy',
        text: german('Perfekt! Dann lese ich die fehlenden Seiten auf dem Tablet und den Rest im Buch.'),
      },
      {
        kind: 'narration',
        text: german('Kim schreibt eine Notiz für die Kollegen: „Buch beschädigt – Seiten 41 und 42 fehlen.“'),
      },
      {
        kind: 'line',
        speaker: 'kim',
        mood: 'curious',
        text: german('Hallo {name}! Du suchst auch etwas, oder? Kann ich dir helfen?'),
      },
      {
        kind: 'reply',
        to: 'kim',
        options: [
          german('Ja, gern. Ich suche einen Roman für den Urlaub.'),
          german('Ja, gern. Ich suche die Seiten 41 und 42 in meiner Tasche.'),
          german('Nein, ich bin ein E-Book.'),
        ],
      },
      {
        kind: 'line',
        speaker: 'kim',
        mood: 'happy',
        text: german('Romane findest du im Erdgeschoss, gleich neben dem Eingang. Viel Spaß beim Lesen!'),
      },
      {
        kind: 'question',
        prompt: german('Worüber muss Tom einen Bericht schreiben?'),
        options: [german('Über einen Autor'), german('Über die Bibliothek'), german('Über sein Tablet')],
      },
      {
        kind: 'question',
        prompt: german('Welches Buch sucht Tom?'),
        options: [german('„Emil und die Detektive“'), german('Einen Roman für den Urlaub'), german('Ein Wörterbuch')],
      },
      {
        kind: 'question',
        prompt: german('Was ist das Problem mit dem Buch?'),
        options: [german('Es fehlt ein Blatt.'), german('Es ist zu dick.'), german('Es ist auf Englisch.')],
      },
      {
        kind: 'question',
        prompt: german('Wie lange kann Tom das E-Book ausleihen?'),
        options: [german('Vierzehn Tage'), german('Einen Tag'), german('Ein Jahr')],
      },
      {
        kind: 'question',
        prompt: german('Wo findet man die Romane?'),
        options: [
          german('Im Erdgeschoss neben dem Eingang'),
          german('Im ersten Stock bei den Kinderbüchern'),
          german('Im Keller'),
        ],
      },
    ],
  },
  {
    id: 'a2-fleamarket',
    level: 'a2',
    scene: 'square',
    cast: ['mia', 'leo'],
    languages: ['de'],
    weathers: ['sunny', 'cloudy'],
    title: german('Der alte Fotoapparat'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Samstag, acht Uhr morgens. Mia und Leo haben einen Stand auf dem Flohmarkt. Auf dem Tisch liegen alte Bücher, Teller, Schallplatten und ein alter Fotoapparat.',
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        text: german(
          'Der Fotoapparat war von meinem Opa. Er funktioniert noch, aber ich fotografiere nur mit dem Handy.',
        ),
      },
      { kind: 'line', speaker: 'mia', mood: 'curious', text: german('Und wie viel möchtest du dafür haben?') },
      {
        kind: 'line',
        speaker: 'leo',
        text: german('Zwanzig Euro. Aber ich verkaufe ihn nur an jemanden, der wirklich damit fotografiert.'),
      },
      {
        kind: 'narration',
        text: german(
          'Am Vormittag kommen viele Leute. Mia verkauft fünf Bücher und eine Lampe. Aber den Fotoapparat will niemand haben.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'surprised',
        text: german(
          'Leo, schau mal! Am Stand gegenüber gibt es Schallplatten von meiner Lieblingsband. Die suche ich schon seit Jahren!',
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        mood: 'laughing',
        text: german('Wir wollten heute Sachen verkaufen, nicht kaufen!'),
      },
      {
        kind: 'narration',
        text: german(
          'Gegen Mittag bleibt {name} lange am Stand stehen und nimmt den Fotoapparat vorsichtig in die Hand.',
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        mood: 'curious',
        text: german('Hallo {name}! Du schaust dir schon lange den Fotoapparat an. Fotografierst du gern?'),
      },
      {
        kind: 'reply',
        to: 'leo',
        options: [
          german('Ja, sehr gern! Am liebsten Landschaften und alte Häuser.'),
          german('Ja, ich fotografiere am liebsten mit dem Teller.'),
          german('Nein, ich bin ein Flohmarkt.'),
        ],
      },
      {
        kind: 'line',
        speaker: 'leo',
        mood: 'happy',
        text: german('Dann bekommst du ihn für fünfzehn Euro. Mein Opa hätte sich gefreut.'),
      },
      {
        kind: 'narration',
        text: german(
          'Um zwei Uhr packen Mia und Leo ein. Sie haben siebzig Euro verdient – und Mia hat drei Schallplatten gekauft.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'laughing',
        text: german('Also gut, dreißig Euro habe ich gleich wieder ausgegeben. Aber es hat sich gelohnt!'),
      },
      {
        kind: 'question',
        prompt: german('Von wem war der alte Fotoapparat?'),
        options: [german('Von Leos Opa'), german('Von Mias Mutter'), german('Von einem Nachbarn')],
      },
      {
        kind: 'question',
        prompt: german('An wen möchte Leo den Fotoapparat verkaufen?'),
        options: [
          german('An jemanden, der wirklich damit fotografiert'),
          german('An den ersten Kunden'),
          german('An Mia'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was verkauft Mia am Vormittag?'),
        options: [german('Fünf Bücher und eine Lampe'), german('Den Fotoapparat'), german('Drei Schallplatten')],
      },
      {
        kind: 'question',
        prompt: german('Für wie viel Euro verkauft Leo den Fotoapparat am Ende?'),
        options: [german('Fünfzehn Euro'), german('Zwanzig Euro'), german('Siebzig Euro')],
      },
      {
        kind: 'question',
        prompt: german('Wie viel Geld haben Mia und Leo verdient?'),
        options: [german('Siebzig Euro'), german('Dreißig Euro'), german('Hundert Euro')],
      },
    ],
  },

  {
    id: 'b1-job-interview-extra',
    level: 'b1',
    scene: 'office',
    cast: ['albert', 'jana'],
    languages: ['de'],
    title: german('Eine ehrliche Antwort'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Mittwoch, 14 Uhr, in einem Labor der Stadtwerke. Hier wird jeden Tag das Trinkwasser der Stadt geprüft. Jana leitet das Labor und sucht einen neuen Mitarbeiter. Heute stellt sich Albert vor.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german(
          'Guten Tag, schön, dass Sie da sind. Ich habe Ihre Bewerbung und Ihre Zeugnisse gelesen. Erzählen Sie doch kurz etwas über sich.',
        ),
      },
      {
        kind: 'line',
        speaker: 'albert',
        text: german(
          'Gern. Ich habe zuerst eine Ausbildung als Chemielaborant gemacht und danach Biologie studiert. Meinen Abschluss habe ich letztes Jahr in Berlin gemacht.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        mood: 'curious',
        text: german('Und warum möchten Sie ausgerechnet bei uns arbeiten?'),
      },
      {
        kind: 'line',
        speaker: 'albert',
        text: german(
          'Weil Ihre Arbeit wichtig ist. Jeder Mensch in der Stadt trinkt das Wasser, das Sie hier untersuchen. Das finde ich sinnvoller als Forschung, die nur in Fachzeitschriften landet.',
        ),
      },
      { kind: 'line', speaker: 'jana', text: german('Eine klassische Frage: Was ist Ihre größte Schwäche?') },
      {
        kind: 'line',
        speaker: 'albert',
        mood: 'laughing',
        text: german(
          'Ehrlich gesagt bin ich manchmal ungeduldig. Wenn ein Versuch nicht klappt, will ich ihn sofort wiederholen. Ich habe gelernt, vorher eine Pause zu machen und die Fehler aufzuschreiben.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Jana lächelt und macht sich eine Notiz. Viele Bewerber sagen bei dieser Frage nur: „Ich bin zu perfektionistisch.“',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german(
          'Danke für die ehrliche Antwort. {name} arbeitet schon zwei Jahre in unserem Labor und sitzt heute beim Gespräch dabei. {name}, haben Sie noch eine Frage an unseren Bewerber?',
        ),
      },
      {
        kind: 'reply',
        to: 'jana',
        options: [
          german('Ja: Ab wann könnten Sie bei uns anfangen?'),
          german('Ja: Wie viel Trinkwasser haben Sie heute schon getrunken?'),
          german('Nein, ich bin die größte Schwäche.'),
        ],
      },
      {
        kind: 'line',
        speaker: 'albert',
        text: german('Ab dem ersten Oktober. Meine jetzige Stelle ist befristet und endet im September.'),
      },
      {
        kind: 'line',
        speaker: 'jana',
        mood: 'happy',
        text: german(
          'Das passt gut. Sie bekommen nächste Woche Bescheid. Aber ich kann Ihnen schon sagen: Sie haben einen sehr guten Eindruck gemacht.',
        ),
      },
      {
        kind: 'question',
        prompt: german('Was wird in dem Labor geprüft?'),
        options: [
          german('Das Trinkwasser der Stadt'),
          german('Medikamente für Krankenhäuser'),
          german('Lebensmittel aus dem Supermarkt'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was hat Albert gemacht, bevor er Biologie studiert hat?'),
        options: [
          german('Eine Ausbildung als Chemielaborant'),
          german('Ein Praktikum bei den Stadtwerken'),
          german('Eine Ausbildung als Koch'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Warum möchte Albert bei den Stadtwerken arbeiten?'),
        options: [
          german('Weil die Arbeit für alle Menschen in der Stadt wichtig ist'),
          german('Weil er dort mehr Geld verdient'),
          german('Weil das Labor in der Nähe seiner Wohnung ist'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was ist Alberts größte Schwäche?'),
        options: [
          german('Er ist manchmal ungeduldig.'),
          german('Er ist zu perfektionistisch.'),
          german('Er kommt oft zu spät.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wann könnte Albert anfangen?'),
        options: [german('Ab dem ersten Oktober'), german('Sofort'), german('Nächste Woche')],
      },
    ],
  },
  {
    id: 'b1-car-repair-extra',
    level: 'b1',
    scene: 'workshop',
    cast: ['kim', 'tom'],
    languages: ['de'],
    title: german('Bremsen vor dem Urlaub'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Freitag, 8 Uhr. Kim bringt ihr altes Auto in die Werkstatt von Tom. Morgen will sie mit ihren Kindern an den Gardasee fahren – achthundert Kilometer.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        text: german(
          'Guten Morgen, Tom! Kannst du bitte schnell das Öl wechseln? Ich habe nicht viel Zeit, wir fahren morgen früh los.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        text: german(
          'Klar, ich schreibe den Auftrag. Ölwechsel und eine kurze Kontrolle vor der langen Fahrt. In einer Stunde bist du fertig.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Tom fährt das Auto auf die Hebebühne. Beim Ölwechsel schaut er sich auch die Reifen und die Bremsen an. Plötzlich runzelt er die Stirn.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'worried',
        text: german('Kim, komm mal bitte her. Siehst du das? Die Bremsbeläge vorne sind fast komplett abgefahren.'),
      },
      {
        kind: 'line',
        speaker: 'kim',
        mood: 'worried',
        text: german(
          'Oh nein. Ich habe schon gemerkt, dass es beim Bremsen manchmal quietscht. Aber ich dachte, das ist normal bei einem alten Auto.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        text: german(
          'Normal ist das nicht. Mit diesen Bremsen würde ich nicht mal zum Supermarkt fahren – und schon gar nicht über die Alpen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        mood: 'worried',
        text: german('Und was kostet das? Der Urlaub war schon teuer genug.'),
      },
      {
        kind: 'line',
        speaker: 'tom',
        text: german(
          'Neue Beläge und Bremsscheiben vorne, mit Arbeit ungefähr dreihundertfünfzig Euro. {name}, du machst bei uns die Ausbildung. Was meinst du: Kann Kim so noch fahren?',
        ),
      },
      {
        kind: 'reply',
        to: 'tom',
        options: [
          german('Nein, das ist zu gefährlich. Die Bremsen müssen vor der Fahrt neu.'),
          german('Ja, bergab braucht man doch gar keine Bremsen.'),
          german('Nein, aber mit neuem Öl bremst das Auto wieder gut.'),
        ],
      },
      {
        kind: 'line',
        speaker: 'kim',
        mood: 'sad',
        text: german(
          'Ihr habt recht. Die Sicherheit meiner Kinder ist wichtiger als das Geld. Schaffst du das bis heute Abend?',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'happy',
        text: german(
          'Ich bestelle die Teile sofort. Um fünf Uhr kannst du das Auto abholen. Das alte Öl und die Beläge entsorgen wir hier – das darf nicht in den normalen Abfall.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Um fünf Uhr steht Kims Auto fertig vor der Werkstatt. Am nächsten Morgen fährt sie mit gutem Gefühl los.',
        ),
      },
      {
        kind: 'question',
        prompt: german('Warum bringt Kim ihr Auto in die Werkstatt?'),
        options: [
          german('Sie möchte vor dem Urlaub das Öl wechseln lassen.'),
          german('Sie hatte einen Unfall.'),
          german('Sie möchte das Auto verkaufen.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was findet Tom bei der Kontrolle?'),
        options: [
          german('Die Bremsbeläge vorne sind fast abgefahren.'),
          german('Ein Reifen hat ein Loch.'),
          german('Der Motor verliert Öl.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was hat Kim beim Bremsen bemerkt?'),
        options: [german('Es quietscht manchmal.'), german('Das Auto fährt nach links.'), german('Es riecht nach Öl.')],
      },
      {
        kind: 'question',
        prompt: german('Wie viel kostet die Reparatur ungefähr?'),
        options: [german('Dreihundertfünfzig Euro'), german('Achthundert Euro'), german('Fünfzig Euro')],
      },
      {
        kind: 'question',
        prompt: german('Was passiert mit dem alten Öl?'),
        options: [
          german('Die Werkstatt entsorgt es.'),
          german('Kim nimmt es mit nach Hause.'),
          german('Es kommt in den normalen Abfall.'),
        ],
      },
    ],
  },
  {
    id: 'b1-music-extra',
    level: 'b1',
    scene: 'park',
    cast: ['mia', 'leo'],
    languages: ['de'],
    weathers: ['sunny', 'cloudy'],
    title: german('Die alte Band'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Ein warmer Samstagabend im Juni. Im Stadtpark gibt es ein kostenloses Konzert. Mia hat Leo überredet mitzukommen, obwohl er keine Lust hatte.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'curious',
        text: german('Warum bist du so schlecht gelaunt? Die Musik ist doch super.'),
      },
      {
        kind: 'line',
        speaker: 'leo',
        mood: 'sad',
        text: german(
          'Die Band auf der Bühne … das war mal meine Band. Ich habe fünf Jahre lang bei ihnen Bass gespielt.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'surprised',
        text: german('Wie bitte? Das hast du mir nie erzählt! Warum hast du aufgehört?'),
      },
      {
        kind: 'line',
        speaker: 'leo',
        text: german(
          'Wir hatten Streit wegen eines Auftritts. Ich wollte in kleinen Clubs spielen, Jonas, der Sänger, wollte nur noch auf große Festivals. Am Ende habe ich die Band verlassen und seitdem nicht mehr mit ihm gesprochen.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Auf der Bühne kündigt der Sänger das nächste Lied an: „Dieses Lied hat unser alter Bassist geschrieben. Leo, falls du heute hier bist – das ist für dich.“',
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        mood: 'surprised',
        text: german('Das ist ja „Sommerregen“! Das habe ich mit neunzehn geschrieben.'),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'happy',
        text: german(
          'Siehst du? Er denkt immer noch an dich. {name}, was meinst du: Soll Leo nach dem Konzert mit der Band sprechen?',
        ),
      },
      {
        kind: 'reply',
        to: 'mia',
        options: [
          german('Ja, unbedingt. Fünf Jahre sind lang genug für einen Streit.'),
          german('Ja, aber nur, wenn die Band vorher ihre Instrumente verkauft.'),
          german('Nein, Leo sollte lieber auf die Bühne klettern und den Strom abstellen.'),
        ],
      },
      {
        kind: 'narration',
        text: german('Nach dem Konzert geht Leo langsam zur Bühne. Jonas sieht ihn, lacht und umarmt ihn.'),
      },
      {
        kind: 'line',
        speaker: 'leo',
        mood: 'happy',
        text: german(
          'Mia! Sie haben mich gefragt, ob ich beim nächsten Konzert im Park wieder mitspiele. Und weißt du was? Ich habe Ja gesagt.',
        ),
      },
      { kind: 'line', speaker: 'mia', mood: 'laughing', text: german('Und du wolltest heute Abend zu Hause bleiben!') },
      {
        kind: 'question',
        prompt: german('Warum ist Leo am Anfang schlecht gelaunt?'),
        options: [
          german('Auf der Bühne spielt seine alte Band.'),
          german('Das Konzert kostet zu viel Eintritt.'),
          german('Es regnet im Park.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Welches Instrument hat Leo in der Band gespielt?'),
        options: [german('Bass'), german('Schlagzeug'), german('Gitarre')],
      },
      {
        kind: 'question',
        prompt: german('Warum hatten Leo und Jonas Streit?'),
        options: [
          german('Leo wollte in kleinen Clubs spielen, Jonas auf großen Festivals.'),
          german('Jonas hat Leos Bass kaputt gemacht.'),
          german('Leo wollte nicht mehr üben.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wer hat das Lied „Sommerregen“ geschrieben?'),
        options: [german('Leo'), german('Jonas'), german('Mia')],
      },
      {
        kind: 'question',
        prompt: german('Was hat Leo am Ende zugesagt?'),
        options: [
          german('Beim nächsten Konzert im Park wieder mitzuspielen'),
          german('Ein neues Lied für Mia zu schreiben'),
          german('Seinen Bass zu verkaufen'),
        ],
      },
    ],
  },
  {
    id: 'b1-pets-extra',
    level: 'b1',
    scene: 'home',
    cast: ['mia', 'tom'],
    languages: ['de'],
    title: german('Ein Hund aus dem Tierheim?'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Sonntagabend in der WG. Mia sitzt mit ihrem Laptop auf dem Sofa und zeigt Tom ein Foto: ein brauner Hund mit großen Ohren. Lilith schläft auf der Heizung.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'happy',
        text: german(
          'Schau mal, das ist Bruno. Er ist drei Jahre alt und wartet im Tierheim auf ein neues Zuhause. Ist er nicht süß?',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'worried',
        text: german(
          'Süß ist er schon. Aber ein Hund ist viel Arbeit. Wer geht mit ihm raus, wenn wir beide arbeiten?',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: german('Ich arbeite dreimal pro Woche im Homeoffice. Und mittags könnte ich mit ihm in den Park gehen.'),
      },
      {
        kind: 'line',
        speaker: 'tom',
        text: german(
          'Und an den anderen zwei Tagen? Ein Hund kann nicht acht Stunden allein bleiben. Außerdem kostet er Geld: Futter, Tierarzt, Versicherung, Hundesteuer.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'sad',
        text: german(
          'Hm. Daran habe ich noch gar nicht gedacht. Und was ist mit Lilith? Sie ist es gewohnt, dass sie die Chefin in der Wohnung ist.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'laughing',
        text: german('Genau. Und im Mietvertrag steht, dass wir für einen Hund die Erlaubnis vom Vermieter brauchen.'),
      },
      {
        kind: 'narration',
        text: german(
          'Mia ruft die Webseite des Tierheims noch einmal auf. Unten steht: „Gassigeher gesucht! Gehen Sie am Wochenende mit unseren Hunden spazieren.“',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'surprised',
        text: german(
          'Schau mal hier! Wir könnten erst mal am Wochenende mit Bruno spazieren gehen. Dann sehen wir, ob ein Hund zu uns passt. {name}, was hältst du von der Idee?',
        ),
      },
      {
        kind: 'reply',
        to: 'mia',
        options: [
          german('Gute Idee. So lernt ihr Bruno kennen, ohne gleich alles zu entscheiden.'),
          german('Gute Idee. Dann kann Bruno am Wochenende im Mietvertrag wohnen.'),
          german('Nein, Hunde gehen nur mit Katzen spazieren.'),
        ],
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'happy',
        text: german(
          'Einverstanden. Am Samstag fahren wir zum Tierheim. Und in der Zwischenzeit frage ich den Vermieter.',
        ),
      },
      {
        kind: 'narration',
        text: german('Lilith öffnet ein Auge, schaut auf den Bildschirm mit dem Hund und schläft dann einfach weiter.'),
      },
      {
        kind: 'question',
        prompt: german('Wo wartet Bruno auf ein neues Zuhause?'),
        options: [german('Im Tierheim'), german('Bei einem Nachbarn'), german('Beim Tierarzt')],
      },
      {
        kind: 'question',
        prompt: german('Warum ist Tom skeptisch?'),
        options: [
          german('Ein Hund ist viel Arbeit und kostet Geld.'),
          german('Er hat Angst vor Hunden.'),
          german('Bruno ist zu alt.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was steht im Mietvertrag?'),
        options: [
          german('Für einen Hund braucht man die Erlaubnis vom Vermieter.'),
          german('Hunde sind in der Wohnung verboten.'),
          german('Man darf nur Katzen haben.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was sucht das Tierheim?'),
        options: [german('Gassigeher für das Wochenende'), german('Neue Tierärzte'), german('Futter für Katzen')],
      },
      {
        kind: 'question',
        prompt: german('Was macht Tom bis Samstag?'),
        options: [
          german('Er fragt den Vermieter.'),
          german('Er kauft Hundefutter.'),
          german('Er sucht eine neue Wohnung.'),
        ],
      },
    ],
  },
  {
    id: 'b1-tagesschau-extra',
    level: 'b1',
    scene: 'office',
    cast: ['kim', 'leo'],
    languages: ['de'],
    title: german('Die Brücke ist gesperrt'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Montag, 11:30 Uhr, in der Redaktion eines kleinen Lokalradios. Kim und Leo bereiten die Nachrichten für 12 Uhr vor. Plötzlich teilen viele Leute im Internet dieselbe Meldung.',
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        mood: 'surprised',
        text: german(
          'Kim, lies mal: „Die Rheinbrücke ist ab heute für ein Jahr komplett gesperrt!“ Das ist ja eine Riesennachricht. Das bringen wir sofort.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        text: german('Moment. Woher kommt die Meldung? Wer hat sie zuerst geschrieben?'),
      },
      {
        kind: 'line',
        speaker: 'leo',
        text: german('Hm … Ein Account ohne Namen. Aber schon zweitausend Leute haben sie geteilt.'),
      },
      {
        kind: 'line',
        speaker: 'kim',
        text: german(
          'Das heißt noch gar nichts. Wenn wir eine falsche Nachricht senden, glauben uns die Hörer nicht mehr. Ich rufe bei der Pressestelle der Stadt an.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Kim telefoniert fünf Minuten. Leo sucht inzwischen auf der Webseite der Stadt nach einer offiziellen Mitteilung.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        mood: 'laughing',
        text: german(
          'Wie ich gedacht habe: Die Brücke wird nicht für ein Jahr gesperrt, sondern nur zwei Nächte lang, von 22 bis 5 Uhr. Wegen Bauarbeiten.',
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        mood: 'sad',
        text: german('Oh Mann. Und ich wollte die Meldung einfach so vorlesen. Das wäre peinlich gewesen.'),
      },
      {
        kind: 'line',
        speaker: 'kim',
        text: german(
          'Das passiert allen am Anfang. {name}, du machst bei uns ein Praktikum. Was sollte man tun, bevor man eine Meldung aus dem Internet sendet?',
        ),
      },
      {
        kind: 'reply',
        to: 'kim',
        options: [
          german('Man sollte die Quelle prüfen und bei einer offiziellen Stelle nachfragen.'),
          german('Man sollte warten, bis mindestens zweitausend Leute die Meldung geteilt haben.'),
          german('Man sollte die Meldung lauter vorlesen, dann stimmt sie.'),
        ],
      },
      {
        kind: 'narration',
        text: german(
          'Um 12 Uhr liest Leo die Nachrichten. Er erklärt die richtige Sperrung und warnt die Hörer vor der falschen Meldung im Internet.',
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        mood: 'happy',
        text: german(
          'Nach der Sendung haben zwanzig Hörer angerufen und sich bedankt. Ich glaube, heute habe ich wirklich etwas gelernt.',
        ),
      },
      {
        kind: 'question',
        prompt: german('Wo arbeiten Kim und Leo?'),
        options: [german('In einem Lokalradio'), german('Bei der Stadt'), german('Bei der Polizei')],
      },
      {
        kind: 'question',
        prompt: german('Was steht in der Meldung im Internet?'),
        options: [
          german('Die Rheinbrücke ist ein Jahr lang gesperrt.'),
          german('Die Rheinbrücke ist eingestürzt.'),
          german('Die Rheinbrücke wird neu gebaut.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wen ruft Kim an?'),
        options: [german('Die Pressestelle der Stadt'), german('Den Account ohne Namen'), german('Die Hörer')],
      },
      {
        kind: 'question',
        prompt: german('Wie lange ist die Brücke wirklich gesperrt?'),
        options: [german('Zwei Nächte, von 22 bis 5 Uhr'), german('Ein ganzes Jahr'), german('Zwei Wochen')],
      },
      {
        kind: 'question',
        prompt: german('Was machen viele Hörer nach der Sendung?'),
        options: [
          german('Sie rufen an und bedanken sich.'),
          german('Sie beschweren sich über Leo.'),
          german('Sie teilen die falsche Meldung.'),
        ],
      },
    ],
  },

  {
    id: 'b2-airport-extra',
    level: 'b2',
    scene: 'airport',
    cast: ['tom', 'oma'],
    languages: ['de'],
    title: german('Omas erster Flug allein'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Dienstag, 6:15 Uhr, Flughafen München. Oma fliegt zum ersten Mal allein ins Ausland: Sie besucht ihre Schwester in Toronto, mit Umstieg in London. Tom begleitet sie bis zur Sicherheitskontrolle.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        text: german('Ich habe dich gestern schon online eingecheckt, Oma. Deine Bordkarte ist hier auf deinem Handy.'),
      },
      {
        kind: 'line',
        speaker: 'oma',
        mood: 'worried',
        text: german(
          'Auf dem Handy? Und wenn der Akku leer ist? Ich hätte lieber eine Bordkarte aus Papier, die man anfassen kann.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'laughing',
        text: german(
          'Kein Problem, die drucken wir dir am Schalter aus. Wir müssen ohnehin noch deinen Koffer abgeben.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Am Schalter zeigt die Waage 25 Kilo. Erlaubt sind nur 23. Die Mitarbeiterin verlangt für das Übergepäck 70 Euro.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        mood: 'angry',
        text: german('Siebzig Euro für zwei Kilo? Das sind doch nur die Marmeladengläser für meine Schwester!'),
      },
      {
        kind: 'line',
        speaker: 'tom',
        text: german(
          'Dann packen wir zwei Gläser in mein Auto, und ich schicke sie dir per Post nach. Das ist billiger. Ins Handgepäck dürfen sie übrigens auch nicht – Flüssigkeiten nur bis hundert Milliliter.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Nach dem Umpacken wiegt der Koffer 22,8 Kilo. Die Mitarbeiterin lächelt und druckt Oma zwei Bordkarten aus Papier aus: München–London und London–Toronto.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        mood: 'worried',
        text: german(
          'In London habe ich nur fünfundfünfzig Minuten zum Umsteigen. Was ist, wenn mein erster Flug Verspätung hat?',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        text: german(
          'Du hast ein durchgehendes Ticket, da kümmert sich die Fluggesellschaft um dich. Und dein Koffer wird bis Toronto durchgecheckt.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        mood: 'curious',
        text: german(
          'Entschuldigung, {name}, Sie fliegen doch auch über London nach Toronto. Was mache ich, wenn ich den Anschluss trotzdem verpasse?',
        ),
      },
      {
        kind: 'reply',
        to: 'oma',
        options: [
          german('Dann bucht die Fluggesellschaft Sie kostenlos auf den nächsten Flug um.'),
          german('Dann müssen Sie Ihren Koffer in London selbst nach Toronto tragen.'),
          german('Dann gilt Ihr Ticket nicht mehr, und Sie müssen nach München zurückfliegen.'),
        ],
      },
      {
        kind: 'line',
        speaker: 'oma',
        mood: 'happy',
        text: german(
          'Das beruhigt mich. Dann bleiben wir einfach zusammen. Tom, du kannst jetzt nach Hause fahren – ich habe ja eine Reisebegleitung.',
        ),
      },
      {
        kind: 'question',
        prompt: german('Wohin fliegt Oma?'),
        options: [
          german('Nach Toronto, mit Umstieg in London'),
          german('Nach London, mit Umstieg in Toronto'),
          german('Direkt nach Lissabon'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Warum möchte Oma eine Bordkarte aus Papier?'),
        options: [
          german('Sie hat Angst, dass der Akku ihres Handys leer wird.'),
          german('Ihr Handy ist kaputt.'),
          german('Online-Bordkarten gelten in Kanada nicht.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Warum ist Omas Koffer zu schwer?'),
        options: [
          german('Wegen der Marmeladengläser für ihre Schwester'),
          german('Wegen ihrer Winterkleidung'),
          german('Wegen zu vieler Bücher'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Warum darf die Marmelade nicht ins Handgepäck?'),
        options: [
          german('Flüssigkeiten sind nur bis hundert Milliliter erlaubt.'),
          german('Glas ist im Flugzeug verboten.'),
          german('Lebensmittel dürfen nicht nach Kanada.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wie viel Zeit hat Oma in London zum Umsteigen?'),
        options: [german('Fünfundfünfzig Minuten'), german('Zwei Stunden'), german('Fünfzehn Minuten')],
      },
    ],
  },
  {
    id: 'b2-conference-extra',
    level: 'b2',
    scene: 'office',
    cast: ['kim', 'leo'],
    languages: ['de'],
    title: german('Fünfzehn statt dreißig Minuten'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Mittwochabend, 19 Uhr, im Büro eines Forschungsinstituts. Morgen stellen Kim und Leo auf einer Fachkonferenz ihre Studie zur Nutzung von Lastenrädern in der Stadt vor. Dann kommt eine E-Mail der Veranstalter.',
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        mood: 'surprised',
        text: german(
          'Das darf doch nicht wahr sein! Wegen einer Programmänderung haben wir statt dreißig nur noch fünfzehn Minuten.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        mood: 'worried',
        text: german('Fünfzehn Minuten? Unsere Präsentation hat zweiunddreißig Folien. Das schaffen wir nie.'),
      },
      {
        kind: 'line',
        speaker: 'leo',
        text: german(
          'Dann sprechen wir eben schneller. Jede Zahl in dieser Analyse hat uns Monate gekostet. Ich will nichts davon weglassen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        text: german(
          'Leo, wenn wir durch zweiunddreißig Folien rasen, bleibt beim Publikum gar nichts hängen. Wir brauchen einen anderen Aufbau – eine zentrale Botschaft statt einer Datenflut.',
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        mood: 'curious',
        text: german('Und welche Botschaft wäre das deiner Meinung nach?'),
      },
      {
        kind: 'line',
        speaker: 'kim',
        text: german(
          'Dass in unserer Stichprobe der Anteil der Lieferfahrten mit dem Auto um vierzig Prozent gesunken ist, sobald es sichere Abstellplätze für Lastenräder gab. Alles andere ist Hintergrund.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Leo scrollt schweigend durch die Folien. Fast die Hälfte erklärt die Methodik und die Befragung im Detail.',
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        mood: 'curious',
        text: german('{name}, du hast die Befragung mit uns durchgeführt. Was würdest du an unserer Stelle kürzen?'),
      },
      {
        kind: 'reply',
        to: 'leo',
        options: [
          german('Die Methodik nur kurz erklären und die wichtigsten Ergebnisse in den Mittelpunkt stellen.'),
          german('Die Ergebnisse weglassen und dafür die Methodik ausführlicher erklären.'),
          german('Alle zweiunddreißig Folien zeigen, aber ohne etwas dazu zu sagen.'),
        ],
      },
      {
        kind: 'line',
        speaker: 'kim',
        mood: 'happy',
        text: german(
          'Genau. Und die Details verschwinden nicht: Wir legen ein Handout mit einem QR-Code aus. Wer sich für die Methodik interessiert, findet dort alles.',
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        mood: 'laughing',
        text: german(
          'Na gut, du hast mich überzeugt. Zehn Folien, eine Botschaft – und ich spreche ausnahmsweise mal langsam.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Am nächsten Tag ist der Vortrag nach vierzehn Minuten zu Ende. In der Pause stehen mehr Leute an ihrem Stand als bei jedem anderen Team.',
        ),
      },
      {
        kind: 'question',
        prompt: german('Worum geht es in der Studie von Kim und Leo?'),
        options: [
          german('Um die Nutzung von Lastenrädern in der Stadt'),
          german('Um den öffentlichen Nahverkehr auf dem Land'),
          german('Um Elektroautos in Firmen'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was ändert sich durch die E-Mail der Veranstalter?'),
        options: [
          german('Sie haben nur noch fünfzehn statt dreißig Minuten.'),
          german('Der Vortrag fällt ganz aus.'),
          german('Sie müssen auf Englisch vortragen.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was möchte Leo zuerst?'),
        options: [
          german('Schneller sprechen und nichts weglassen'),
          german('Den Vortrag absagen'),
          german('Nur die Methodik präsentieren'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was ist laut Kim die zentrale Botschaft?'),
        options: [
          german('Lieferfahrten mit dem Auto sind um vierzig Prozent gesunken, wenn es sichere Abstellplätze gab.'),
          german('Lastenräder sind zu teuer für die meisten Firmen.'),
          german('Die Befragung hat Monate gedauert.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wie kommen die Interessierten an die Details?'),
        options: [german('Über ein Handout mit QR-Code'), german('Über einen zweiten Vortrag'), german('Gar nicht')],
      },
    ],
  },
  {
    id: 'b2-environment-extra',
    level: 'b2',
    scene: 'park',
    cast: ['mia', 'tom'],
    languages: ['de'],
    weathers: ['sunny', 'cloudy'],
    title: german('Bäume oder Kita?'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Samstagvormittag im Stadtpark. An vierzig alten Linden hängen rote Bänder. Die Stadt will hier im Frühjahr eine neue Kita bauen, und dafür sollen die Bäume gefällt werden. Mia hat gerade eine Petition dagegen unterschrieben.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'angry',
        text: german(
          'Manche dieser Bäume sind über hundert Jahre alt. Im Sommer ist das hier der einzige kühle Ort im ganzen Viertel. Und die wollen sie einfach absägen!',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        text: german(
          'Ich verstehe dich. Aber meine Schwester sucht seit einem Jahr einen Kitaplatz für ihren Sohn. In unserem Viertel fehlen über zweihundert Plätze. Irgendwo muss die Kita ja hin.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: german(
          'Natürlich brauchen wir Kitas. Aber die Stadt sagt doch selbst, dass sie für jeden gefällten Baum zwei neue pflanzt.',
        ),
      },
      { kind: 'line', speaker: 'tom', mood: 'curious', text: german('Ist das nicht ein fairer Ausgleich?') },
      {
        kind: 'line',
        speaker: 'mia',
        text: german(
          'Leider nicht. Ein junger Baum braucht Jahrzehnte, bis er so viel Schatten spendet und so viel CO2 bindet wie eine alte Linde. Achtzig kleine Bäume ersetzen vierzig große noch lange nicht.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Tom holt sein Handy heraus und öffnet den Bebauungsplan auf der Webseite der Stadt. Am Rand des Parks ist ein großer Parkplatz eingezeichnet, der kaum genutzt wird.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'surprised',
        text: german(
          'Schau mal hier. Warum baut man die Kita nicht auf den Parkplatz an der Nordseite? Der ist doch fast immer leer.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'happy',
        text: german(
          'Das wäre ja die perfekte Lösung! Die Kinder hätten den Park direkt vor der Tür, und die Bäume blieben stehen. {name}, wie siehst du das?',
        ),
      },
      {
        kind: 'reply',
        to: 'mia',
        options: [
          german('Das klingt vernünftig. So bekäme das Viertel die Kitaplätze, ohne die alten Bäume zu verlieren.'),
          german(
            'Das klingt vernünftig. Dann fällen wir die Bäume und bauen auf dem Parkplatz einen zweiten Parkplatz.',
          ),
          german('Kitas sind schlecht für die Umwelt, deshalb sollte man gar keine bauen.'),
        ],
      },
      {
        kind: 'line',
        speaker: 'tom',
        text: german(
          'Dann schreiben wir das in die Petition – nicht nur „Nein zur Fällung“, sondern „Ja zur Kita auf dem Parkplatz“. Mit einem konkreten Vorschlag nimmt uns der Gemeinderat ernster.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Drei Wochen später haben über dreitausend Menschen die neue Petition unterschrieben. Der Gemeinderat beschließt, den Standort noch einmal prüfen zu lassen.',
        ),
      },
      {
        kind: 'question',
        prompt: german('Was plant die Stadt im Park?'),
        options: [
          german('Vierzig alte Linden für eine neue Kita zu fällen'),
          german('Einen großen Parkplatz zu bauen'),
          german('Achtzig neue Linden zu pflanzen'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Warum ist Tom zuerst nicht gegen den Plan?'),
        options: [
          german('Im Viertel fehlen viele Kitaplätze.'),
          german('Er findet die Bäume hässlich.'),
          german('Er arbeitet bei der Stadt.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Warum ist das Pflanzen neuer Bäume laut Mia kein fairer Ausgleich?'),
        options: [
          german('Junge Bäume brauchen Jahrzehnte, bis sie so viel leisten wie alte.'),
          german('Junge Bäume sind zu teuer.'),
          german('Die Stadt pflanzt die neuen Bäume woanders.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Welchen Standort schlägt Tom vor?'),
        options: [
          german('Den fast leeren Parkplatz an der Nordseite'),
          german('Die Wiese in der Mitte des Parks'),
          german('Ein anderes Viertel'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was beschließt der Gemeinderat?'),
        options: [
          german('Den Standort noch einmal prüfen zu lassen'),
          german('Die Bäume sofort zu fällen'),
          german('Keine Kita zu bauen'),
        ],
      },
    ],
  },
  {
    id: 'b2-police-extra',
    level: 'b2',
    scene: 'office',
    cast: ['kim', 'leo'],
    languages: ['de'],
    title: german('Die falsche Paketnachricht'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Montagvormittag auf dem Polizeirevier. Leo sitzt bleich vor dem Schreibtisch von Kommissarin Kim. Er möchte Anzeige erstatten.',
        ),
      },
      { kind: 'line', speaker: 'kim', text: german('Erzählen Sie bitte der Reihe nach, was passiert ist.') },
      {
        kind: 'line',
        speaker: 'leo',
        mood: 'sad',
        text: german(
          'Am Freitag habe ich eine SMS bekommen: Mein Paket könne nicht zugestellt werden, ich solle eine Gebühr von 1,99 Euro bezahlen. Ich habe tatsächlich ein Paket erwartet, also habe ich auf den Link geklickt und meine Kreditkartendaten eingegeben.',
        ),
      },
      { kind: 'line', speaker: 'kim', text: german('Und dann wurde mehr abgebucht als 1,99 Euro, nehme ich an.') },
      {
        kind: 'line',
        speaker: 'leo',
        mood: 'angry',
        text: german(
          'Viel mehr! Heute Morgen habe ich gesehen, dass über das Wochenende 840 Euro in einem Onlineshop ausgegeben wurden. Ich habe dort nie etwas bestellt.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        text: german(
          'Leider sind Sie damit nicht allein. Allein in diesem Monat hatten wir über dreißig solcher Fälle. Haben Sie Ihre Karte schon sperren lassen?',
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        text: german('Ja, gleich heute Morgen über den Sperrnotruf. Bekomme ich das Geld zurück?'),
      },
      {
        kind: 'line',
        speaker: 'kim',
        text: german(
          'Gute Chancen. Melden Sie die Abbuchungen sofort Ihrer Bank und widersprechen Sie ihnen. Für die Bank ist unsere Anzeige ein wichtiger Nachweis. Haben Sie die SMS noch?',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Leo zeigt ihr das Handy. Der Absender ist eine unbekannte Nummer aus dem Ausland, der Link führt zu einer Seite, die fast genauso aussieht wie die eines bekannten Paketdienstes.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        text: german(
          'Typisch. Bitte machen Sie Screenshots von der SMS und den Abbuchungen und schicken Sie sie mir. {name}, Sie wohnen mit ihm zusammen. Woran hätte man die Nachricht erkennen können?',
        ),
      },
      {
        kind: 'reply',
        to: 'kim',
        options: [
          german('Am unbekannten Absender, am seltsamen Link und an der Forderung, schnell zu bezahlen.'),
          german('Daran, dass Leo wirklich ein Paket erwartet hat.'),
          german('Daran, dass die Gebühr nur 1,99 Euro betragen hat.'),
        ],
      },
      {
        kind: 'line',
        speaker: 'leo',
        mood: 'sad',
        text: german(
          'Im Nachhinein ist das alles so offensichtlich. Aber in dem Moment habe ich einfach nicht nachgedacht.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        text: german(
          'Genau darauf setzen die Täter. Echte Paketdienste verlangen keine Gebühren per SMS. Im Zweifel: nie auf den Link klicken, sondern die offizielle App oder Webseite öffnen.',
        ),
      },
      {
        kind: 'question',
        prompt: german('Warum ist Leo auf dem Polizeirevier?'),
        options: [
          german('Er möchte Anzeige wegen eines Betrugs erstatten.'),
          german('Er hat ein Paket gefunden.'),
          german('Er hatte einen Autounfall.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was stand in der SMS?'),
        options: [
          german('Sein Paket könne nicht zugestellt werden, er solle 1,99 Euro bezahlen.'),
          german('Er habe in einem Gewinnspiel gewonnen.'),
          german('Seine Kreditkarte sei abgelaufen.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wie viel Geld wurde von Leos Karte abgebucht?'),
        options: [german('840 Euro'), german('1,99 Euro'), german('30 Euro')],
      },
      {
        kind: 'question',
        prompt: german('Was soll Leo der Polizei schicken?'),
        options: [
          german('Screenshots von der SMS und den Abbuchungen'),
          german('Seine Kreditkarte'),
          german('Das Paket'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was rät Kim für die Zukunft?'),
        options: [
          german('Nie auf den Link klicken, sondern die offizielle App oder Webseite öffnen'),
          german('Keine Pakete mehr bestellen'),
          german('Nur noch bar bezahlen'),
        ],
      },
    ],
  },
  {
    id: 'b2-favourite-food-extra',
    level: 'b2',
    scene: 'cafe',
    cast: ['mia', 'tom'],
    languages: ['de'],
    title: german('Der Currywurst-Test'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Ein Mittwochmittag in einem kleinen Café in Berlin-Kreuzberg. Mia schreibt einen Foodblog. Heute testet sie die neue vegane Speisekarte. Tom, der eigentlich nur Fleisch isst, begleitet sie.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'angry',
        text: german(
          'Vegane Currywurst? Das ist doch ein Widerspruch in sich. Die Currywurst ist ein Stück Berliner Kultur, die kann man nicht einfach durch Soja ersetzen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'laughing',
        text: german(
          'Du hast sie ja noch nicht mal probiert. Ich schlage dir einen Deal vor: ein Blindtest. Zwei Würste, eine mit Fleisch, eine vegan. Wenn du den Unterschied erkennst, bezahle ich.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'happy',
        text: german('Abgemacht. Ich esse seit dreißig Jahren Currywurst. Das ist leicht verdientes Geld.'),
      },
      {
        kind: 'narration',
        text: german(
          'Die Kellnerin bringt zwei Teller ohne Beschriftung. Tom probiert lange, kaut nachdenklich und zeigt dann entschlossen auf den linken Teller.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        text: german('Ganz klar: Die linke ist die echte. Die ist würziger, die hat Biss.'),
      },
      { kind: 'line', speaker: 'mia', mood: 'laughing', text: german('Tut mir leid, Tom. Die linke ist die vegane.') },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'surprised',
        text: german(
          'Das kann nicht sein! Ich hätte schwören können … Na gut. Aber warum kostet die vegane Wurst dann einen Euro mehr? Das ergibt doch keinen Sinn.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: german(
          'Das liegt unter anderem daran, dass Fleisch in Deutschland stark subventioniert wird und die Ersatzprodukte noch in kleineren Mengen hergestellt werden. Das ist übrigens ein guter Punkt für meinen Artikel. {name}, du hast Toms Gesicht beim Test gesehen. Hat er den Unterschied bemerkt?',
        ),
      },
      {
        kind: 'reply',
        to: 'mia',
        options: [
          german('Nein, er hat die vegane Wurst für die echte gehalten.'),
          german('Ja, er hat sofort erkannt, dass die linke Wurst vegan ist.'),
          german('Nein, er hat keine der beiden Würste probiert.'),
        ],
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'laughing',
        text: german(
          'Schon gut, schon gut. Ich gebe zu: Die vegane war richtig lecker. Aber verrate in deinem Blog bitte nicht meinen Namen.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Eine Woche später erscheint Mias Artikel: „Der Currywurst-Test – warum selbst ein Fleischliebhaber den Unterschied nicht schmeckt“. Er wird über tausend Mal geteilt.',
        ),
      },
      {
        kind: 'question',
        prompt: german('Was schreibt Mia?'),
        options: [german('Einen Foodblog'), german('Ein Kochbuch'), german('Die Speisekarte des Cafés')],
      },
      {
        kind: 'question',
        prompt: german('Was hält Tom am Anfang von veganer Currywurst?'),
        options: [
          german('Er hält sie für einen Widerspruch in sich.'),
          german('Er findet sie gesünder.'),
          german('Er isst sie jeden Tag.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Welche Abmachung treffen Mia und Tom?'),
        options: [
          german('Wenn Tom den Unterschied erkennt, bezahlt Mia.'),
          german('Wenn Tom verliert, muss er vegan leben.'),
          german('Wer verliert, schreibt den Artikel.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Warum ist die vegane Wurst laut Mia teurer?'),
        options: [
          german('Fleisch wird subventioniert, und Ersatzprodukte werden in kleineren Mengen hergestellt.'),
          german('Das Café will mit veganem Essen mehr verdienen.'),
          german('Soja muss aus Berlin importiert werden.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Worum bittet Tom Mia am Ende?'),
        options: [
          german('Seinen Namen im Blog nicht zu verraten'),
          german('Die Rechnung zu bezahlen'),
          german('Noch eine vegane Wurst zu bestellen'),
        ],
      },
    ],
  },
  {
    id: 'a1-extra1',
    level: 'a1',
    scene: 'office',
    cast: ['mia', 'tom'],
    languages: ['de'],
    title: german('Ein Formular für den Urlaub'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Dienstagmorgen im Büro. Mia möchte im August zwei Wochen Urlaub machen. Dafür muss sie ein Formular ausfüllen.',
        ),
      },
      { kind: 'line', speaker: 'mia', mood: 'curious', text: german('Tom, wo ist das Formular für den Urlaub?') },
      {
        kind: 'line',
        speaker: 'tom',
        text: german('Im Computer, im Ordner „Personal“. Aber Achtung: Der Drucker ist heute kaputt.'),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'sad',
        text: german('Schon wieder? Dann schreibe ich das Formular am Computer.'),
      },
      {
        kind: 'narration',
        text: german('Mia schreibt ihren Namen, ihre Abteilung und das Datum: vom 4. bis zum 18. August.'),
      },
      { kind: 'line', speaker: 'tom', mood: 'curious', text: german('Wohin fährst du denn im August?') },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'happy',
        text: german('An die Ostsee. Ich möchte schwimmen, lesen und viel schlafen.'),
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'laughing',
        text: german('Schlafen kannst du auch hier im Büro. Aber die Ostsee ist schöner.'),
      },
      {
        kind: 'narration',
        text: german('Mia schickt das Formular an die Chefin. Jetzt muss sie auf eine Antwort warten.'),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: german('Hoffentlich sagt sie Ja. {name}, wie lange wartet man normalerweise auf eine Antwort?'),
      },
      {
        kind: 'reply',
        to: 'mia',
        options: [
          german('Ein oder zwei Tage, glaube ich.'),
          german('Zwei Wochen an der Ostsee.'),
          german('Ich bin ein Formular.'),
        ],
      },
      {
        kind: 'narration',
        text: german(
          'Schon nach einer Stunde kommt eine E-Mail von der Chefin: „Der Urlaub ist in Ordnung. Viel Spaß!“',
        ),
      },
      { kind: 'line', speaker: 'mia', mood: 'happy', text: german('Ja! Tom, heute Mittag lade ich dich zum Eis ein.') },
      {
        kind: 'question',
        prompt: german('Was muss Mia ausfüllen?'),
        options: [
          german('Ein Formular für den Urlaub'),
          german('Eine Liste mit Kunden'),
          german('Einen Brief an die Ostsee'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was ist heute kaputt?'),
        options: [german('Der Drucker'), german('Der Computer'), german('Die Lampe')],
      },
      {
        kind: 'question',
        prompt: german('Wann macht Mia Urlaub?'),
        options: [german('Vom 4. bis zum 18. August'), german('Im Dezember'), german('Morgen')],
      },
      {
        kind: 'question',
        prompt: german('Wohin fährt Mia?'),
        options: [german('An die Ostsee'), german('In die Berge'), german('Nach Spanien')],
      },
      {
        kind: 'question',
        prompt: german('Was antwortet die Chefin?'),
        options: [
          german('Der Urlaub ist in Ordnung.'),
          german('Mia muss im August arbeiten.'),
          german('Das Formular ist falsch.'),
        ],
      },
    ],
  },
  {
    id: 'a1-extra2',
    level: 'a1',
    scene: 'town',
    cast: ['kim', 'leo'],
    languages: ['de'],
    title: german('Erst zur Bank, dann zur Bahn'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Es ist halb zehn. Kim und Leo fahren heute mit der Bahn nach München. Der Zug fährt um zehn Uhr ab. Aber Kim hat kein Bargeld.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        text: german('Leo, ich gehe schnell zur Bank. Der Geldautomat ist gleich hier.'),
      },
      {
        kind: 'line',
        speaker: 'leo',
        mood: 'worried',
        text: german('Okay, aber beeil dich! Wir haben nur noch dreißig Minuten.'),
      },
      {
        kind: 'narration',
        text: german('Kim steckt ihre Karte in den Automaten. Auf dem Bildschirm steht: „Außer Betrieb“.'),
      },
      { kind: 'line', speaker: 'kim', mood: 'angry', text: german('Oh nein! Der Automat funktioniert nicht.') },
      {
        kind: 'narration',
        text: german(
          'In der Bank arbeitet ein freundlicher Mann. Er gibt Kim Auskunft: Der nächste Automat ist im Bahnhof, neben der Bäckerei.',
        ),
      },
      { kind: 'line', speaker: 'kim', mood: 'happy', text: german('Im Bahnhof? Perfekt! Da müssen wir sowieso hin.') },
      {
        kind: 'narration',
        text: german(
          'Kim und Leo laufen zum Bahnhof. Kim holt fünfzig Euro am Automaten. Leo kauft zwei Brezeln in der Bäckerei.',
        ),
      },
      { kind: 'line', speaker: 'leo', text: german('Es ist zehn vor zehn. Unser Zug fährt von Gleis sieben.') },
      { kind: 'narration', text: german('Am Bahnsteig wartet {name} mit einem großen Koffer.') },
      { kind: 'line', speaker: 'leo', mood: 'curious', text: german('Hallo {name}! Fährst du auch nach München?') },
      {
        kind: 'reply',
        to: 'leo',
        options: [
          german('Ja, ich fahre zu meiner Familie.'),
          german('Ja, ich bin eine Brezel.'),
          german('Nein, ich bin ein Geldautomat.'),
        ],
      },
      { kind: 'narration', text: german('Um zehn Uhr fährt der Zug pünktlich ab. Kim und Leo essen ihre Brezeln.') },
      {
        kind: 'question',
        prompt: german('Wohin fahren Kim und Leo?'),
        options: [german('Nach München'), german('Nach Köln'), german('Nach Hamburg')],
      },
      {
        kind: 'question',
        prompt: german('Warum geht Kim zur Bank?'),
        options: [
          german('Sie hat kein Bargeld.'),
          german('Sie möchte dort arbeiten.'),
          german('Sie kauft dort Brezeln.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was steht auf dem Bildschirm vom Automaten?'),
        options: [german('„Außer Betrieb“'), german('„Guten Morgen“'), german('„Gleis sieben“')],
      },
      {
        kind: 'question',
        prompt: german('Wo ist der nächste Automat?'),
        options: [german('Im Bahnhof, neben der Bäckerei'), german('Im Zug'), german('In der Schule')],
      },
      {
        kind: 'question',
        prompt: german('Von welchem Gleis fährt der Zug?'),
        options: [german('Von Gleis sieben'), german('Von Gleis zehn'), german('Von Gleis eins')],
      },
    ],
  },
  {
    id: 'a1-extra3',
    level: 'a1',
    scene: 'shop',
    cast: ['mia', 'tom'],
    languages: ['de'],
    title: german('Der Pfandautomat'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Samstag im Supermarkt. Tom hat eine große Tasche mit leeren Flaschen. Er bringt sie zum Pfandautomaten.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        text: german('Zwölf Flaschen! Für jede Flasche bekomme ich fünfundzwanzig Cent zurück.'),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'laughing',
        text: german('Das sind drei Euro. Davon kaufen wir Schokolade!'),
      },
      {
        kind: 'narration',
        text: german(
          'Tom steckt die erste Flasche in den Automaten. Der Automat macht ein lautes Geräusch. Die Flasche kommt wieder heraus.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'angry',
        text: german('Was ist das? Der Automat nimmt meine Flasche nicht!'),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'curious',
        text: german('Zeig mal … Ah, das Etikett ist kaputt. Der Automat kann das Zeichen nicht lesen.'),
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'sad',
        text: german('Und die anderen Flaschen? Hoffentlich sind sie in Ordnung.'),
      },
      {
        kind: 'narration',
        text: german(
          'Tom probiert die anderen Flaschen. Elf Flaschen sind in Ordnung. Der Automat druckt einen Bon: zwei Euro fünfundsiebzig.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: german('Die kaputte Flasche bringst du an die Kasse. Die Kassiererin hilft dir bestimmt.'),
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'curious',
        text: german('Gute Idee. {name}, was kaufen wir mit dem Pfand?'),
      },
      {
        kind: 'reply',
        to: 'tom',
        options: [
          german('Wir kaufen Schokolade!'),
          german('Wir kaufen einen Pfandautomaten!'),
          german('Ich bin eine Flasche.'),
        ],
      },
      {
        kind: 'narration',
        text: german(
          'An der Kasse bekommt Tom auch für die letzte Flasche fünfundzwanzig Cent. Mia legt eine Tafel Schokolade auf das Band.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'happy',
        text: german('Drei Euro Pfand, eine Tafel Schokolade. Ein guter Tag!'),
      },
      {
        kind: 'question',
        prompt: german('Wie viele Flaschen hat Tom?'),
        options: [german('Zwölf'), german('Elf'), german('Drei')],
      },
      {
        kind: 'question',
        prompt: german('Wie viel Pfand gibt es für eine Flasche?'),
        options: [german('Fünfundzwanzig Cent'), german('Einen Euro'), german('Zehn Cent')],
      },
      {
        kind: 'question',
        prompt: german('Warum nimmt der Automat die erste Flasche nicht?'),
        options: [german('Das Etikett ist kaputt.'), german('Die Flasche ist voll.'), german('Der Automat ist aus.')],
      },
      {
        kind: 'question',
        prompt: german('Wer hilft Tom mit der kaputten Flasche?'),
        options: [german('Die Kassiererin'), german('Ein Polizist'), german('Der Automat')],
      },
      {
        kind: 'question',
        prompt: german('Was kauft Mia am Ende?'),
        options: [german('Eine Tafel Schokolade'), german('Neue Flaschen'), german('Brot und Käse')],
      },
    ],
  },
  {
    id: 'a1-extra4',
    level: 'a1',
    scene: 'market',
    cast: ['kim', 'leo'],
    languages: ['de'],
    title: german('Äpfel im Angebot'),
    beats: [
      {
        kind: 'narration',
        text: german('Mittwochnachmittag auf dem Markt. Kim möchte einen Apfelkuchen backen. Leo kommt mit.'),
      },
      {
        kind: 'line',
        speaker: 'kim',
        text: german('Für den Kuchen brauche ich ein Kilo Äpfel, Butter, Zucker und Eier.'),
      },
      {
        kind: 'line',
        speaker: 'leo',
        mood: 'curious',
        text: german('Butter und Zucker haben wir zu Hause. Und Eier?'),
      },
      { kind: 'line', speaker: 'kim', text: german('Nur noch zwei. Ich brauche vier.') },
      {
        kind: 'narration',
        text: german('Am Obststand hängt ein großes Schild: „Aktion! Drei Kilo Äpfel nur fünf Euro!“'),
      },
      {
        kind: 'line',
        speaker: 'leo',
        mood: 'surprised',
        text: german('Schau mal, Kim! Drei Kilo für fünf Euro. Das ist ein gutes Angebot.'),
      },
      { kind: 'line', speaker: 'kim', mood: 'laughing', text: german('Drei Kilo? Das ist zu viel für einen Kuchen!') },
      {
        kind: 'line',
        speaker: 'leo',
        mood: 'happy',
        text: german('Dann backen wir eben drei Kuchen. Einen für uns, einen für Oma und einen für die Nachbarn.'),
      },
      {
        kind: 'narration',
        text: german('Kim kauft die Äpfel. Am Eierstand nebenan kauft Leo sechs Eier. Sie kosten zwei Euro.'),
      },
      { kind: 'line', speaker: 'kim', mood: 'curious', text: german('Hallo {name}! Isst du auch gern Apfelkuchen?') },
      {
        kind: 'reply',
        to: 'kim',
        options: [
          german('Ja, sehr gern! Am liebsten mit Sahne.'),
          german('Ja, ich bin ein Apfel.'),
          german('Nein, ich esse nur Eierstände.'),
        ],
      },
      {
        kind: 'line',
        speaker: 'kim',
        mood: 'happy',
        text: german('Dann bekommst du morgen ein Stück! Komm um vier Uhr zum Kaffee.'),
      },
      {
        kind: 'narration',
        text: german('Zu Hause backen Kim und Leo drei Kuchen. Die ganze Wohnung riecht nach Äpfeln und Zimt.'),
      },
      {
        kind: 'question',
        prompt: german('Was möchte Kim backen?'),
        options: [german('Einen Apfelkuchen'), german('Brot'), german('Pizza')],
      },
      {
        kind: 'question',
        prompt: german('Was ist die Aktion am Obststand?'),
        options: [
          german('Drei Kilo Äpfel für fünf Euro'),
          german('Ein Kilo Äpfel für zehn Euro'),
          german('Sechs Eier für zwei Euro'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wie viele Kuchen backen Kim und Leo?'),
        options: [german('Drei'), german('Einen'), german('Sechs')],
      },
      {
        kind: 'question',
        prompt: german('Was kauft Leo?'),
        options: [german('Sechs Eier'), german('Butter und Zucker'), german('Drei Kilo Äpfel')],
      },
      {
        kind: 'question',
        prompt: german('Wann gibt es bei Kim Kaffee und Kuchen?'),
        options: [german('Morgen um vier Uhr'), german('Heute um zwei Uhr'), german('Am Sonntag')],
      },
    ],
  },
  {
    id: 'a1-extra5',
    level: 'a1',
    scene: 'factory',
    cast: ['mia', 'tom'],
    languages: ['de'],
    title: german('In der Schokoladenfabrik'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Montagmorgen, sieben Uhr. Mia hat einen neuen Job in einer Schokoladenfabrik. Tom arbeitet schon lange hier. Er zeigt ihr alles.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        text: german(
          'Guten Morgen, Mia! Zuerst musst du diese Kleidung anziehen: eine weiße Jacke, eine Haube und Handschuhe.',
        ),
      },
      { kind: 'line', speaker: 'mia', mood: 'laughing', text: german('Mit der Haube sehe ich lustig aus!') },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'laughing',
        text: german('Wir alle sehen lustig aus. Aber das ist wichtig. Keine Haare in der Schokolade!'),
      },
      {
        kind: 'narration',
        text: german(
          'In der großen Halle ist es warm und laut. Überall riecht es nach Schokolade. Auf einem Band fahren hunderte Pralinen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        text: german(
          'Deine Arbeit ist hier am Band. Du legst die Pralinen in die Schachteln. Immer zwölf in eine Schachtel.',
        ),
      },
      { kind: 'line', speaker: 'mia', mood: 'worried', text: german('Das Band ist aber sehr schnell!') },
      {
        kind: 'line',
        speaker: 'tom',
        text: german('Am Anfang ja. Nach einer Woche ist es ganz leicht. Und Achtung: Nicht essen!'),
      },
      { kind: 'narration', text: german('Um zehn Uhr haben sie Pause. Tom gibt Mia eine kleine Praline mit Nuss.') },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'happy',
        text: german(
          'In der Pause dürfen wir probieren. Das ist die neue Sorte. {name}, möchtest du auch eine Praline?',
        ),
      },
      {
        kind: 'reply',
        to: 'tom',
        options: [
          german('Ja, gern! Danke schön.'),
          german('Ja, ich bin eine Praline.'),
          german('Nein, ich möchte eine Haube essen.'),
        ],
      },
      { kind: 'line', speaker: 'mia', mood: 'happy', text: german('Mmh, lecker! Ich glaube, dieser Job gefällt mir.') },
      {
        kind: 'narration',
        text: german('Um drei Uhr ist die Arbeit fertig. Mia hat heute zweihundert Schachteln gepackt.'),
      },
      {
        kind: 'question',
        prompt: german('Wo arbeitet Mia?'),
        options: [german('In einer Schokoladenfabrik'), german('In einer Bäckerei'), german('In einem Büro')],
      },
      {
        kind: 'question',
        prompt: german('Was muss Mia zuerst anziehen?'),
        options: [
          german('Eine weiße Jacke, eine Haube und Handschuhe'),
          german('Einen Mantel und Stiefel'),
          german('Ein rotes Kleid'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wie viele Pralinen kommen in eine Schachtel?'),
        options: [german('Zwölf'), german('Zehn'), german('Zweihundert')],
      },
      {
        kind: 'question',
        prompt: german('Wann dürfen sie probieren?'),
        options: [german('In der Pause'), german('Immer am Band'), german('Nie')],
      },
      {
        kind: 'question',
        prompt: german('Wie viele Schachteln packt Mia heute?'),
        options: [german('Zweihundert'), german('Zwölf'), german('Hundert')],
      },
    ],
  },
  {
    id: 'c1-democracy-extra',
    level: 'c1',
    scene: 'square',
    cast: ['simon', 'jana'],
    languages: ['de'],
    weathers: ['sunny', 'cloudy'],
    title: german('Per Los in den Bürgerrat'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Samstagvormittag auf dem Marktplatz. Die Stadt hat hundertsechzig Einwohnerinnen und Einwohner per Los ausgewählt, die in einem Bürgerrat Empfehlungen zur Verkehrsplanung erarbeiten sollen. Jana ist eine davon und betreut heute den Infostand. Simon bleibt skeptisch davor stehen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        mood: 'curious',
        text: german(
          'Moin, Jana. Ich versteh das nicht ganz. Wir haben doch einen gewählten Gemeinderat. Wozu braucht es da noch hundertsechzig zufällig ausgeloste Leute?',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german(
          'Gerade weil sie zufällig ausgewählt wurden. Im Gemeinderat sitzen überwiegend Akademiker über fünfzig. Im Bürgerrat sitzt die Pflegekraft im Schichtdienst neben dem Azubi und der Rentnerin vom Dorfrand – Menschen, die sonst nie für ein Amt kandidieren würden.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: german(
          'Schön und gut. Aber niemand hat diese Leute gewählt. Wem gegenüber sind sie denn rechenschaftspflichtig? Ein Gemeinderat, der Mist baut, wird abgewählt. Ein ausgeloster Bürger geht einfach wieder nach Hause.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german(
          'Deshalb entscheidet der Bürgerrat auch nichts. Er gibt Empfehlungen ab, und der Gemeinderat muss öffentlich begründen, ob und warum er ihnen folgt. Die Verantwortung bleibt also dort, wo sie hingehört.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Jana zeigt Simon den Ablauf: vier Wochenenden, an denen Fachleute aus Verkehrsplanung, Handel und Umweltverbänden vortragen. Erst danach wird in kleinen, moderierten Gruppen diskutiert.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        mood: 'curious',
        text: german('Und was soll dabei rauskommen, was nicht auch bei einer Bürgerversammlung rauskäme?'),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german(
          'Zu einer Bürgerversammlung kommen vor allem die, die ohnehin schon eine feste Meinung haben – meist die Lautesten. Hier dagegen müssen sich Leute, die mit einer Position kommen, wochenlang mit Argumenten auseinandersetzen. Studien zeigen, dass viele dabei ihre Meinung tatsächlich ändern.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        mood: 'laughing',
        text: german(
          'Dat wär ja mal wat. Im Internet ändert keiner seine Meinung. {name}, wat meinst du: Hat so ein ausgeloster Rat überhaupt eine demokratische Legitimation?',
        ),
      },
      {
        kind: 'reply',
        to: 'simon',
        options: [
          german(
            'Er ersetzt das Parlament nicht, kann aber dessen Entscheidungen durch gut begründete Empfehlungen verbessern.',
          ),
          german('Ja, er sollte den Gemeinderat ersetzen, weil Losen gerechter ist als Wählen.'),
          german('Nein, denn ausgeloste Menschen dürfen in Deutschland gar nicht wählen gehen.'),
        ],
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: german(
          'Na gut. Unter einer Bedingung lass ich mich überzeugen: Wenn der Gemeinderat die Empfehlungen ignoriert, will ich eine öffentliche Begründung lesen – nicht nur einen Satz im Protokoll.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        mood: 'happy',
        text: german(
          'Genau das steht in der Satzung. Komm doch zur Abschlusspräsentation im Mai. Dann kannst du dir selbst ein Urteil bilden.',
        ),
      },
      {
        kind: 'question',
        prompt: german('Wie wurden die Mitglieder des Bürgerrats ausgewählt?'),
        options: [german('Per Los'), german('Durch eine Wahl'), german('Vom Gemeinderat ernannt')],
      },
      {
        kind: 'question',
        prompt: german('Was ist laut Jana ein Vorteil des Losverfahrens?'),
        options: [
          german('Es bringt Menschen zusammen, die sonst nie für ein Amt kandidieren würden.'),
          german('Es ist billiger als eine Wahl.'),
          german('Es ersetzt den Gemeinderat.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was kritisiert Simon zunächst?'),
        options: [
          german('Die ausgelosten Mitglieder seien niemandem gegenüber rechenschaftspflichtig.'),
          german('Der Bürgerrat tage zu selten.'),
          german('Es seien zu viele Akademiker dabei.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Welche Befugnis hat der Bürgerrat?'),
        options: [
          german('Er gibt Empfehlungen ab, über die der Gemeinderat entscheidet.'),
          german('Er beschließt verbindliche Gesetze.'),
          german('Er kann den Gemeinderat absetzen.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Worin unterscheidet sich der Bürgerrat laut Jana von einer Bürgerversammlung?'),
        options: [
          german('Die Teilnehmer setzen sich wochenlang mit Argumenten auseinander.'),
          german('Dort dürfen nur Fachleute sprechen.'),
          german('Er findet ausschließlich online statt.'),
        ],
      },
    ],
  },
  {
    id: 'c1-social-media-extra',
    level: 'c1',
    scene: 'cafe',
    cast: ['mia', 'tom'],
    languages: ['de'],
    title: german('Ab sechzehn?'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Ein Café nahe der Gesamtschule, Freitagnachmittag. Mia unterrichtet dort Deutsch und Politik. Tom ist Vater einer dreizehnjährigen Tochter. Auf dem Tisch liegt eine Zeitung mit der Schlagzeile: „Soziale Netzwerke erst ab 16? Bundesregierung prüft Verbot“.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        text: german(
          'Ehrlich gesagt wäre ich erleichtert. Meine Tochter verbringt täglich vier Stunden mit kurzen Videos. Seitdem schläft sie schlecht und vergleicht sich ständig mit irgendwelchen Influencerinnen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: german(
          'Das Problem sehe ich jeden Tag im Unterricht. Trotzdem bezweifle ich, dass ein Verbot es löst. Wie willst du denn kontrollieren, wie alt jemand ist?',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'curious',
        text: german(
          'Über eine Altersverifikation, etwa mit dem Personalausweis. Beim Online-Banking funktioniert das ja auch.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: german(
          'Dann müssten aber alle Nutzer, auch Erwachsene, ihre Identität gegenüber Plattformen nachweisen, deren Geschäftsmodell auf dem Sammeln von Daten beruht. Datenschutzrechtlich halte ich das für hochproblematisch. Und technisch versierte Jugendliche umgehen so etwas mit einem VPN in fünf Minuten.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'angry',
        text: german(
          'Also sollen wir einfach zusehen? Wir verbieten Dreizehnjährigen auch Alkohol, obwohl manche trotzdem trinken.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: german(
          'Der Vergleich hinkt ein wenig. Soziale Medien sind für Jugendliche auch ein Ort, an dem sie sich informieren, Freundschaften pflegen und – gerade wenn sie in ihrem Umfeld ausgegrenzt werden – Gleichgesinnte finden. Ein pauschales Verbot nimmt ihnen das alles.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Tom rührt eine Weile schweigend in seinem Kaffee. Dann erzählt er, dass seine Tochter über eine Plattform Anschluss an eine Gruppe queerer Jugendlicher gefunden habe, die ihr sehr geholfen habe.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        text: german(
          'Vielleicht ist das Problem weniger das Alter als die Art, wie die Plattformen gebaut sind. Endloses Scrollen, Algorithmen, die auf maximale Verweildauer optimiert sind … {name}, wo würdest du ansetzen?',
        ),
      },
      {
        kind: 'reply',
        to: 'tom',
        options: [
          german(
            'Bei den Plattformen: süchtig machende Funktionen für Minderjährige einschränken und zugleich Medienkompetenz in der Schule stärken.',
          ),
          german('Bei den Jugendlichen: Man sollte ihnen ihre Handys bis zum achtzehnten Geburtstag wegnehmen.'),
          german('Gar nicht, denn Algorithmen haben keinerlei Einfluss darauf, was Jugendliche sehen.'),
        ],
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'happy',
        text: german(
          'Genau so sehe ich es auch. Und wir Erwachsenen sollten ehrlich sein: Wer beim Abendessen selbst ständig aufs Handy schaut, kann von seinen Kindern schwer etwas anderes erwarten.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'laughing',
        text: german(
          'Touché. Dann fange ich heute Abend bei mir selbst an: Handys bleiben beim Essen in der Küche – meins eingeschlossen.',
        ),
      },
      {
        kind: 'question',
        prompt: german('Worüber wird in der Zeitung berichtet?'),
        options: [
          german('Über ein mögliches Verbot sozialer Netzwerke unter 16 Jahren'),
          german('Über eine neue Schule in der Stadt'),
          german('Über Datenschutz beim Online-Banking'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Warum macht sich Tom Sorgen um seine Tochter?'),
        options: [
          german('Sie verbringt täglich vier Stunden mit Videos, schläft schlecht und vergleicht sich ständig.'),
          german('Sie hat keine Freunde in der Schule.'),
          german('Sie möchte Influencerin werden.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Welche Bedenken hat Mia gegenüber einer Altersverifikation?'),
        options: [
          german(
            'Alle Nutzer müssten Plattformen ihre Identität nachweisen, und Jugendliche könnten sie leicht umgehen.',
          ),
          german('Sie wäre zu teuer für die Schulen.'),
          german('Sie würde nur für Erwachsene gelten.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Warum hält Mia den Vergleich mit Alkohol für unpassend?'),
        options: [
          german('Soziale Medien bieten Jugendlichen auch Information, Freundschaft und Gemeinschaft.'),
          german('Alkohol ist für Jugendliche erlaubt.'),
          german('Soziale Medien sind völlig ungefährlich.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was beschließt Tom am Ende?'),
        options: [
          german('Beim Abendessen bleiben alle Handys in der Küche, auch seins.'),
          german('Er verbietet seiner Tochter alle sozialen Netzwerke.'),
          german('Er schreibt einen Brief an die Bundesregierung.'),
        ],
      },
    ],
  },
  {
    id: 'c1-workshop-extra',
    level: 'c1',
    scene: 'office',
    cast: ['simon', 'jana'],
    languages: ['de'],
    title: german('Wer ist schuld?'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Montag, 9 Uhr, Besprechungsraum eines Herstellers von Medizintechnik. Vor drei Wochen musste die Firma tausend Blutzuckermessgeräte zurückrufen, weil ein Sensor falsch kalibriert war. Jana moderiert heute einen Workshop zur Fehleranalyse. Simons Team hat den Sensor entwickelt.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        mood: 'angry',
        text: german(
          'Bevor wir anfangen: Mein Team hat sauber gearbeitet. Die Kalibrierwerte stammen aus der Spezifikation, die wir vom Vertrieb bekommen haben. Wenn da Fehler drin waren, ist das nicht unsere Schuld.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german(
          'Simon, genau darum geht es heute nicht. Ich möchte nicht wissen, wer schuld ist, sondern wie es dazu kommen konnte, dass ein falscher Wert durch vier Abteilungen gegangen ist, ohne dass es jemandem auffiel.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: german('Nö, Moment. Wenn wir keinen Verantwortlichen benennen, lernt doch niemand etwas daraus.'),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german(
          'Im Gegenteil. Wenn Menschen Angst haben, für Fehler bestraft zu werden, verschweigen sie Probleme – und dann wiederholen sie sich. In der Luftfahrt gilt das schon seit Jahrzehnten: Wer einen Beinahe-Unfall meldet, wird nicht bestraft. Deshalb ist Fliegen heute so sicher.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'An der Wand entsteht eine Zeitleiste. Schritt für Schritt wird deutlich: Der falsche Wert stammte aus einer veralteten Excel-Tabelle. Zwei Mitarbeiterinnen hatten Zweifel – aber niemand war offiziell für die Prüfung zuständig.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        mood: 'surprised',
        text: german(
          'Kiek mal an. Eine Kollegin aus meinem Team hat damals sogar nachgefragt, aber die Antwort war nur: „Passt schon, die Werte sind freigegeben.“ Und dann hat sie nicht weiter gebohrt.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german(
          'Und genau das ist der Punkt: Der Fehler lag nicht bei einer einzelnen Person, sondern im Prozess. Es gab keine klare Zuständigkeit und keine Kultur, in der Zweifel ernst genommen werden. {name}, Sie waren damals in der Qualitätssicherung. Was wäre aus Ihrer Sicht die wichtigste Konsequenz?',
        ),
      },
      {
        kind: 'reply',
        to: 'jana',
        options: [
          german(
            'Eine unabhängige Prüfung der Kalibrierwerte und ein Weg, Zweifel ohne Angst vor Nachteilen zu melden.',
          ),
          german('Die Kollegin, die nachgefragt hat, sollte abgemahnt werden.'),
          german('Man sollte künftig auf Sensoren verzichten, dann kann auch nichts falsch kalibriert werden.'),
        ],
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: german(
          'Dat kann ich unterschreiben. Und ich nehme meinen Satz von vorhin zurück. Es ging mir weniger um den Sensor als darum, mein Team zu schützen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        mood: 'happy',
        text: german(
          'Das ehrt dich. Aber dein Team schützt du am besten, indem es Fehler offen ansprechen kann – ohne dass jemand den Kopf hinhalten muss.',
        ),
      },
      {
        kind: 'question',
        prompt: german('Warum musste die Firma Geräte zurückrufen?'),
        options: [
          german('Ein Sensor war falsch kalibriert.'),
          german('Die Akkus waren zu schwach.'),
          german('Die Geräte waren zu teuer.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wie reagiert Simon zu Beginn des Workshops?'),
        options: [
          german('Er verteidigt sein Team und schiebt die Schuld auf den Vertrieb.'),
          german('Er entschuldigt sich sofort.'),
          german('Er schlägt vor, den Workshop abzusagen.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Welches Beispiel nennt Jana für eine gute Fehlerkultur?'),
        options: [
          german('Die Luftfahrt, in der Beinahe-Unfälle straffrei gemeldet werden'),
          german('Die Autoindustrie, die Fehler immer verschweigt'),
          german('Die Bahn, die nie Fehler macht'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Woher stammte der falsche Wert?'),
        options: [
          german('Aus einer veralteten Excel-Tabelle'),
          german('Von einem Fehler im Sensor selbst'),
          german('Aus einer Kundenreklamation'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wo lag laut Jana die eigentliche Ursache?'),
        options: [
          german('Im Prozess: keine klare Zuständigkeit und keine Kultur, in der Zweifel ernst genommen werden'),
          german('Bei der Kollegin, die nachgefragt hat'),
          german('Bei Simon persönlich'),
        ],
      },
    ],
  },
  {
    id: 'c1-climate-extra',
    level: 'c1',
    scene: 'park',
    cast: ['mia', 'tom'],
    languages: ['de'],
    weathers: ['sunny', 'cloudy'],
    title: german('Fliegen oder nicht fliegen'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Ein lauer Abend im Mai. Mia und Tom joggen eine Runde durch den Park und setzen sich danach auf eine Bank am Teich. Tom hat seit einem Jahr kein Flugzeug mehr betreten – aus Überzeugung.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'worried',
        text: german(
          'Ich muss dir was sagen. Im Dezember fliege ich nach Santiago. Meine Großmutter wird neunzig, und die ganze Familie kommt zusammen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'surprised',
        text: german(
          'Nach Chile? Weißt du, wie viel CO2 so ein Flug verursacht? Hin und zurück kommst du locker auf vier bis fünf Tonnen. Das ist mehr als doppelt so viel, wie ein Mensch in Indien im ganzen Jahr ausstößt.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: german(
          'Das weiß ich. Und ich habe ehrlich gesagt ein schlechtes Gewissen. Aber es ist vielleicht die letzte Gelegenheit, meine Großmutter zu sehen. Soll ich darauf verzichten, damit meine Bilanz stimmt?',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        text: german(
          'Nein, so meinte ich das nicht. Aber man könnte die Emissionen wenigstens kompensieren – über ein Projekt, das Wälder aufforstet oder Solaranlagen finanziert.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: german(
          'Kompensation ist leider oft ein Ablasshandel. Untersuchungen haben gezeigt, dass viele Zertifikate weit weniger CO2 einsparen, als sie versprechen. Ich halte es für ehrlicher, weniger zu fliegen, statt weiterzufliegen und sich freizukaufen.',
        ),
      },
      { kind: 'narration', text: german('Tom schweigt eine Weile. Auf dem Teich landen zwei Enten.') },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'sad',
        text: german(
          'Manchmal frage ich mich ohnehin, ob mein Verzicht etwas bringt. Solange Kohlekraftwerke laufen und Kerosin steuerfrei ist, ist das doch ein Tropfen auf den heißen Stein.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: german(
          'Ich glaube, beides gehört zusammen: Politische Rahmenbedingungen verändern am meisten, aber persönliche Entscheidungen verschieben, was gesellschaftlich als normal gilt. {name}, wie siehst du das: Bringt individueller Verzicht etwas?',
        ),
      },
      {
        kind: 'reply',
        to: 'mia',
        options: [
          german('Allein reicht er nicht, aber er kann Normen verändern und politischen Wandel glaubwürdiger machen.'),
          german('Ja, wenn alle aufhören zu fliegen, braucht man keine Klimapolitik mehr.'),
          german('Nein, denn Flugzeuge verursachen überhaupt kein CO2.'),
        ],
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'happy',
        text: german(
          'Dann schlage ich dir einen Kompromiss vor: Du fliegst zu deiner Großmutter, bleibst aber gleich vier Wochen statt zehn Tagen. Und für den Rest des Jahres machen wir alle Reisen mit dem Zug.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'laughing',
        text: german('Abgemacht. Und du hörst auf, mir ständig Tonnen vorzurechnen.'),
      },
      {
        kind: 'question',
        prompt: german('Warum möchte Mia nach Chile fliegen?'),
        options: [
          german('Ihre Großmutter wird neunzig, und die Familie kommt zusammen.'),
          german('Sie hat dort eine neue Stelle.'),
          german('Sie möchte dort Urlaub am Meer machen.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wie viel CO2 verursacht der Flug laut Tom ungefähr?'),
        options: [german('Vier bis fünf Tonnen'), german('Eine halbe Tonne'), german('Fünfzig Tonnen')],
      },
      {
        kind: 'question',
        prompt: german('Was hält Mia von Kompensation?'),
        options: [
          german('Sie hält sie oft für einen Ablasshandel, weil viele Zertifikate weniger einsparen als versprochen.'),
          german('Sie findet sie die beste Lösung.'),
          german('Sie weiß nicht, was das ist.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Warum zweifelt Tom an seinem Verzicht?'),
        options: [
          german('Weil Kohlekraftwerke laufen und Kerosin steuerfrei ist'),
          german('Weil er gern wieder fliegen möchte'),
          german('Weil Züge zu teuer sind'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Welchen Kompromiss schlägt Tom vor?'),
        options: [
          german('Mia bleibt länger in Chile, und alle anderen Reisen des Jahres machen sie mit dem Zug.'),
          german('Mia fliegt nur in eine Richtung.'),
          german('Tom fliegt mit nach Chile.'),
        ],
      },
    ],
  },
  {
    id: 'c1-science-extra',
    level: 'c1',
    scene: 'library',
    cast: ['simon', 'jana'],
    languages: ['de'],
    title: german('Ein Ergebnis, das keiner will'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Die Universitätsbibliothek, kurz vor Mitternacht. Jana sitzt seit Stunden vor ihrem Laptop. Für ihre Masterarbeit hat sie eine berühmte psychologische Studie wiederholt – mit dreimal so vielen Versuchspersonen wie im Original. Simon bringt ihr einen Kaffee.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: german('Moin, oder besser: Gute Nacht. Du siehst aus, als hättest du ein Gespenst gesehen.'),
      },
      {
        kind: 'line',
        speaker: 'jana',
        mood: 'sad',
        text: german(
          'Schlimmer. Ich habe gar nichts gesehen. Der Effekt aus der Originalstudie taucht in meinen Daten schlicht nicht auf. Null. Monatelange Arbeit – und kein Ergebnis.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        mood: 'curious',
        text: german(
          'Moment mal. Kein Effekt ist doch auch ein Ergebnis. Bist du sicher, dass du alles genauso gemacht hast wie im Original?',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german(
          'Ich habe mein Vorgehen sogar vorher öffentlich registriert: Hypothese, Stichprobengröße, Auswertungsmethode. Ich konnte also gar nicht nachträglich an den Daten herumdrehen, bis irgendwas signifikant wird.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: german(
          'Dann ist dein Ergebnis wahrscheinlich belastbarer als die Originalstudie. Die hatte, wenn ich mich recht entsinne, gerade mal vierzig Versuchspersonen.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Jana öffnet einen Artikel über die sogenannte Replikationskrise. In einem großen Projekt ließen sich nur knapp vierzig Prozent von hundert psychologischen Studien erfolgreich wiederholen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        mood: 'worried',
        text: german(
          'Aber Fachzeitschriften veröffentlichen fast nur positive Ergebnisse. Mit einem „Hat nicht funktioniert“ lockt man niemanden hinter dem Ofen hervor. Meine Betreuerin hat selbst auf dieser Studie aufgebaut. Die wird nicht begeistert sein.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: german(
          'Wenn nur Erfolge veröffentlicht werden, entsteht ein völlig schiefes Bild. Dann glauben alle an Effekte, die es gar nicht gibt. {name}, du schreibst gerade deine Doktorarbeit über Forschungsmethoden. Sollte Jana ihr Ergebnis veröffentlichen?',
        ),
      },
      {
        kind: 'reply',
        to: 'simon',
        options: [
          german(
            'Ja, gerade Nullergebnisse sind wichtig, damit die Forschung kein verzerrtes Bild von der Wirklichkeit bekommt.',
          ),
          german(
            'Nein, sie sollte lieber so lange weitere Versuchspersonen testen, bis der Effekt doch noch auftaucht.',
          ),
          german('Nein, eine Studie mit mehr Versuchspersonen ist grundsätzlich weniger aussagekräftig.'),
        ],
      },
      {
        kind: 'line',
        speaker: 'jana',
        mood: 'happy',
        text: german(
          'Ihr habt recht. Es gibt inzwischen sogar Zeitschriften, die Studien nach der Registrierung annehmen – unabhängig davon, was herauskommt. Dort reiche ich sie ein.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Zwei Wochen später antwortet ihre Betreuerin überraschend positiv: Sie wolle die Arbeit gemeinsam mit Jana veröffentlichen – und ihre eigene These überdenken.',
        ),
      },
      {
        kind: 'question',
        prompt: german('Was hat Jana in ihrer Masterarbeit gemacht?'),
        options: [
          german('Sie hat eine berühmte psychologische Studie mit mehr Versuchspersonen wiederholt.'),
          german('Sie hat eine völlig neue Theorie entwickelt.'),
          german('Sie hat eine Umfrage in der Bibliothek durchgeführt.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was ist Janas Ergebnis?'),
        options: [
          german('Der Effekt aus der Originalstudie tritt nicht auf.'),
          german('Der Effekt ist doppelt so stark wie im Original.'),
          german('Ihre Daten sind verloren gegangen.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Warum konnte Jana ihre Daten nicht nachträglich manipulieren?'),
        options: [
          german('Sie hatte ihr Vorgehen vorher öffentlich registriert.'),
          german('Simon hat sie kontrolliert.'),
          german('Ihr Laptop war gesperrt.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wie viele der hundert Studien ließen sich im großen Projekt erfolgreich wiederholen?'),
        options: [german('Knapp vierzig Prozent'), german('Fast alle'), german('Keine einzige')],
      },
      {
        kind: 'question',
        prompt: german('Wie reagiert Janas Betreuerin?'),
        options: [
          german('Sie will die Arbeit gemeinsam mit Jana veröffentlichen.'),
          german('Sie lehnt die Arbeit ab.'),
          german('Sie verlangt eine neue Auswertung.'),
        ],
      },
    ],
  },

  {
    id: 'c2-ethics-extra',
    level: 'c2',
    scene: 'office',
    cast: ['simon', 'jana'],
    languages: ['de'],
    title: german('Loyalität hat Grenzen'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Donnerstagabend, das Großraumbüro eines Herstellers von Heizungsanlagen ist längst verwaist. Simon hat Jana, die Compliance-Beauftragte des Unternehmens, gebeten, noch zu bleiben. Auf seinem Bildschirm ist Programmcode zu sehen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        mood: 'worried',
        text: german(
          'Ich hab die Steuerungssoftware unserer neuen Gasheizung durchgesehen. Kiek mal hier: Die Anlage erkennt, wenn sie auf einem Prüfstand läuft, und drosselt dann die Leistung. Im Normalbetrieb liegen die Stickoxidwerte fast doppelt so hoch wie zertifiziert.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        mood: 'surprised',
        text: german(
          'Das wäre im Grunde dasselbe Muster wie beim Dieselskandal. Bist du dir sicher, dass es sich nicht um eine legitime Schutzfunktion handelt?',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: german(
          'Ich hab es dreimal überprüft. Eine Schutzfunktion bräuchte keinen Code, der gezielt die Prüfzyklen der Zertifizierungsstelle abfragt. Dat is kein Versehen, dat is Absicht.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german(
          'Dann stehen wir vor einer ernsten Frage. Du hast eine Loyalitätspflicht gegenüber dem Arbeitgeber – aber die endet dort, wo du an einem Rechtsbruch mitwirken würdest, der Dritten schadet.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        mood: 'worried',
        text: german(
          'Ehrlich gesagt hab ich Angst. Ich hab zwei Kinder und einen Kredit fürs Haus. Wer so etwas meldet, gilt doch schnell als Nestbeschmutzer – und ist am Ende derjenige, der gehen muss.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german(
          'Diese Sorge ist berechtigt, aber seit dem Hinweisgeberschutzgesetz bist du deutlich besser geschützt. Repressalien wie Kündigung oder Versetzung sind verboten, und im Streitfall muss der Arbeitgeber beweisen, dass eine Maßnahme nichts mit deiner Meldung zu tun hat.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Simon lehnt sich zurück und starrt eine Weile an die Decke. Draußen fährt die letzte S-Bahn vorbei.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        mood: 'curious',
        text: german(
          'Und dann? Geh ich direkt zur Presse? {name}, du hast doch Jura studiert. Wat wär der richtige erste Schritt?',
        ),
      },
      {
        kind: 'reply',
        to: 'simon',
        options: [
          german(
            'Zuerst den Verdacht über die interne oder eine externe Meldestelle melden und die Belege sorgfältig dokumentieren.',
          ),
          german('Den Code heimlich löschen, damit niemand je davon erfährt.'),
          german('Abwarten, bis die Heizung zertifiziert ist, denn danach kann ohnehin niemand mehr belangt werden.'),
        ],
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german(
          'Genau. Die Presse ist nur unter engen Voraussetzungen eine Option – etwa wenn eine Meldung folgenlos bleibt oder Gefahr im Verzug ist. Und als Compliance-Beauftragte nehme ich deinen Hinweis hiermit offiziell entgegen. Ab jetzt bin ich verpflichtet, ihm nachzugehen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        mood: 'sad',
        text: german(
          'Merkwürdig. Ich dachte, ich würde mich erleichtert fühlen. Stattdessen fühlt es sich an, als hätte ich gerade meine Firma verraten.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german(
          'Verraten haben sie diejenigen, die den Code geschrieben und abgesegnet haben. Du hast nur verhindert, dass Tausende Haushalte jahrelang mehr Schadstoffe einatmen, als ihnen versprochen wurde.',
        ),
      },
      {
        kind: 'question',
        prompt: german('Was hat Simon in der Steuerungssoftware entdeckt?'),
        options: [
          german('Die Anlage erkennt den Prüfstand und drosselt dann die Leistung.'),
          german('Die Heizung schaltet sich nachts automatisch ab.'),
          german('Die Software sammelt heimlich Kundendaten.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Warum hält Simon den Code nicht für eine Schutzfunktion?'),
        options: [
          german('Er fragt gezielt die Prüfzyklen der Zertifizierungsstelle ab.'),
          german('Er wurde von einem Praktikanten geschrieben.'),
          german('Er ist zu kurz für eine Schutzfunktion.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wovor hat Simon Angst?'),
        options: [
          german('Als Nestbeschmutzer zu gelten und seine Stelle zu verlieren'),
          german('Dass Jana ihn anzeigt'),
          german('Dass die Heizung explodiert'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wie schützt das Hinweisgeberschutzgesetz laut Jana?'),
        options: [
          german('Repressalien sind verboten, und der Arbeitgeber trägt im Streitfall die Beweislast.'),
          german('Hinweisgeber erhalten eine hohe Belohnung.'),
          german('Hinweisgeber dürfen anonym bei der Presse kündigen.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wann ist der Gang zur Presse laut Jana eine Option?'),
        options: [
          german('Nur unter engen Voraussetzungen, etwa wenn eine Meldung folgenlos bleibt'),
          german('Immer als erster Schritt'),
          german('Nie, unter keinen Umständen'),
        ],
      },
    ],
  },
  {
    id: 'c2-freedom-extra',
    level: 'c2',
    scene: 'library',
    cast: ['simon', 'jana'],
    languages: ['de'],
    title: german('Wer darf hier sprechen?'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Der Lesesaal der Universitätsbibliothek, eine Stunde vor Schließung. Jana organisiert eine Lesereihe und hat einen Publizisten eingeladen, dessen jüngstes Buch über Migration heftig umstritten ist. Ein offener Brief mit vierhundert Unterschriften fordert, die Lesung abzusagen. Simon hat ihn unterschrieben.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        mood: 'angry',
        text: german(
          'Ausgerechnet du, Simon. Ich hätte nicht gedacht, dass ausgerechnet ein Ingenieur, der sonst auf jedes Argument eine Gegenrechnung hat, ein Redeverbot unterstützt.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: german(
          'Nö, so einfach ist das nicht. Niemand verbietet ihm zu reden. Er kann seine Thesen in jeder Talkshow ausbreiten, und das tut er ja auch ausgiebig. Die Frage ist nur, ob eine Universität ihm dafür eine Bühne bieten muss.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german(
          'Formal hast du recht: Die Meinungsfreiheit schützt vor staatlicher Zensur, nicht vor ausbleibenden Einladungen. Aber wenn Universitäten anfangen, nur noch Leute einzuladen, deren Ansichten niemanden stören, verfehlen sie ihren Zweck. Wissenschaft lebt vom Streit.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: german(
          'Vom Streit, ja – aber von einem, der sich an Fakten hält. In seinem Buch stehen Zahlen zur Kriminalität, die nachweislich aus dem Zusammenhang gerissen sind. Soll eine Universität das adeln, indem sie ihn unter ihr Logo stellt?',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        mood: 'curious',
        text: german(
          'Und wer entscheidet, wo die Grenze verläuft? Heute trifft es jemanden, dessen Thesen du für falsch hältst. Morgen trifft es vielleicht eine Klimaforscherin, deren Ergebnisse einer anderen Mehrheit nicht passen.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Simon zieht ein abgegriffenes Taschenbuch aus dem Regal: Poppers „Die offene Gesellschaft und ihre Feinde“. Er schlägt die Stelle zum Paradox der Toleranz auf.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: german(
          'Popper sagt: Unbegrenzte Toleranz führt zum Verschwinden der Toleranz. Aber – und das wird oft vergessen – er meint damit nicht, intolerante Ansichten zu unterdrücken, solange man ihnen mit rationalen Argumenten begegnen kann. Erst wenn jemand das Argument durch Gewalt ersetzt.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        mood: 'surprised',
        text: german(
          'Dann spricht dein eigenes Zitat gegen deinen Brief. {name}, du hast die Debatte im Studierendenparlament mitverfolgt. Welcher Umgang mit der Lesung wäre deiner Meinung nach angemessen?',
        ),
      },
      {
        kind: 'reply',
        to: 'jana',
        options: [
          german(
            'Die Lesung stattfinden lassen, aber mit einer Wissenschaftlerin auf dem Podium, die seine Zahlen kritisch einordnet.',
          ),
          german('Die Lesung absagen und das Buch aus allen Bibliotheken des Landes entfernen lassen.'),
          german('Die Lesung abhalten, aber jede kritische Frage aus dem Publikum verbieten.'),
        ],
      },
      {
        kind: 'line',
        speaker: 'simon',
        mood: 'laughing',
        text: german(
          'Na schön, ich geb mich geschlagen – unter einer Bedingung: Ich darf die erste Frage stellen. Und ich bring die Originaldaten mit.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        mood: 'happy',
        text: german('Abgemacht. Genau so stelle ich mir eine Universität vor: Widerspruch, aber im selben Raum.'),
      },
      {
        kind: 'question',
        prompt: german('Warum ist die Lesung umstritten?'),
        options: [
          german('Das Buch des Publizisten über Migration wird heftig kritisiert.'),
          german('Der Autor hat keine Erlaubnis der Bibliothek.'),
          german('Die Lesung soll Eintritt kosten.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wie begründet Simon zunächst, dass es kein Redeverbot sei?'),
        options: [
          german('Der Autor könne überall reden; die Frage sei nur, ob die Universität ihm eine Bühne bieten müsse.'),
          german('Der Autor habe selbst abgesagt.'),
          german('Die Meinungsfreiheit gelte nicht für Bücher.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wovor schützt die Meinungsfreiheit laut Jana formal?'),
        options: [
          german('Vor staatlicher Zensur'),
          german('Vor jeder Form von Kritik'),
          german('Vor ausbleibenden Einladungen'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was kritisiert Simon inhaltlich an dem Buch?'),
        options: [
          german('Zahlen zur Kriminalität seien aus dem Zusammenhang gerissen.'),
          german('Es sei zu lang.'),
          german('Es enthalte zu viele Fremdwörter.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wie versteht Simon Poppers Paradox der Toleranz?'),
        options: [
          german('Intolerante Ansichten soll man mit Argumenten bekämpfen und erst bei Gewalt unterdrücken.'),
          german('Man soll alle umstrittenen Meinungen sofort verbieten.'),
          german('Toleranz ist grundsätzlich überflüssig.'),
        ],
      },
    ],
  },
  {
    id: 'c2-court-extra',
    level: 'c2',
    scene: 'office',
    cast: ['simon', 'jana'],
    languages: ['de'],
    title: german('Das Beratungsgeheimnis'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Eine Anwaltskanzlei in der Hamburger Innenstadt, Mittwochabend. Simon ist seit Jahresbeginn Schöffe am Amtsgericht. Nach seiner ersten Verhandlung besucht er seine alte Studienfreundin Jana, die als Strafverteidigerin arbeitet.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        mood: 'sad',
        text: german(
          'Ich muss das loswerden. Heute stand eine Frau Mitte siebzig vor uns, die im Supermarkt Butter und Kaffee für elf Euro gestohlen hat. Ihre Rente reicht hinten und vorne nicht. Und wir mussten …',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german(
          'Stopp, Simon. Bevor du weitersprichst: Über die Beratung des Gerichts darfst du mit niemandem reden – auch nicht mit mir. Das Beratungsgeheimnis gilt für Schöffen genauso wie für Berufsrichter, und zwar lebenslang.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        mood: 'surprised',
        text: german(
          'Lebenslang? Dat wusste ich nicht. Na gut, dann frag ich allgemein: Wie kann es sein, dass so ein Fall überhaupt vor Gericht landet? Elf Euro!',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german(
          'Bei geringwertigen Sachen wird ein Diebstahl in der Regel nur auf Antrag verfolgt – es sei denn, die Staatsanwaltschaft sieht ein besonderes öffentliches Interesse. Häufig wird so ein Verfahren wegen Geringfügigkeit eingestellt. Wenn es trotzdem zur Verhandlung kommt, gibt es dafür meist Gründe, etwa einschlägige Vorstrafen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: german(
          'Ohne Details zu nennen: Mir fiel es schwer, das Gesetz und mein Mitgefühl auseinanderzuhalten. Als Ingenieur bin ich gewohnt, dass eine Rechnung entweder aufgeht oder nicht.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german(
          'Genau deshalb gibt es Schöffen. Das Gesetz lässt bei der Strafzumessung bewusst Spielraum – für die Lebensumstände, die Motive, die Reue. Ihr sollt die Perspektive der Gesellschaft einbringen, nicht die Rechenlogik einer Maschine.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Jana holt zwei Gläser und eine Flasche Wasser. Durch das Fenster sieht man die Lichter der Speicherstadt.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        mood: 'curious',
        text: german(
          'Und was mach ich, wenn ich mit dem Urteil nicht einverstanden bin? {name}, du hast doch selbst schon mal als Schöffe gearbeitet. Wat sagst du?',
        ),
      },
      {
        kind: 'reply',
        to: 'simon',
        options: [
          german(
            'Du kannst in der Beratung überstimmt werden, musst das Urteil aber mittragen und darfst nicht verraten, wie abgestimmt wurde.',
          ),
          german(
            'Dann kannst du das Urteil am nächsten Tag in der Zeitung öffentlich kritisieren und die Abstimmung offenlegen.',
          ),
          german('Dann gilt das Urteil automatisch nicht, weil Schöffen ein Vetorecht haben.'),
        ],
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german(
          'Und vergiss nicht: Eure Stimmen wiegen genauso viel wie die des Berufsrichters. Am Schöffengericht können zwei Schöffen den Richter sogar überstimmen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        mood: 'happy',
        text: german(
          'Dann hab ich wohl mehr Verantwortung, als mir heute Morgen klar war. Und ich lern das Strafgesetzbuch jetzt etwas gründlicher als mein Lehrbuch für Statik.',
        ),
      },
      {
        kind: 'question',
        prompt: german('Warum unterbricht Jana Simon?'),
        options: [
          german('Er darf wegen des Beratungsgeheimnisses nicht über die Beratung sprechen.'),
          german('Sie hat keine Zeit für ihn.'),
          german('Sie vertritt die Angeklagte.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wie lange gilt das Beratungsgeheimnis?'),
        options: [german('Lebenslang'), german('Bis zum Urteil'), german('Ein Jahr lang')],
      },
      {
        kind: 'question',
        prompt: german('Wie wird der Diebstahl geringwertiger Sachen laut Jana in der Regel verfolgt?'),
        options: [
          german('Nur auf Antrag, außer bei besonderem öffentlichen Interesse'),
          german('Immer mit einer Gefängnisstrafe'),
          german('Gar nicht'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wozu gibt es laut Jana Schöffen?'),
        options: [
          german('Um die Perspektive der Gesellschaft in die Rechtsprechung einzubringen'),
          german('Um die Arbeit der Richter zu kontrollieren'),
          german('Um Gerichtskosten zu sparen'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Welche Macht haben die Schöffen am Schöffengericht?'),
        options: [
          german('Zwei Schöffen können den Berufsrichter überstimmen.'),
          german('Sie dürfen das Urteil allein fällen.'),
          german('Sie haben nur eine beratende Stimme.'),
        ],
      },
    ],
  },
  {
    id: 'c2-language-extra',
    level: 'c2',
    scene: 'home',
    cast: ['simon', 'jana'],
    languages: ['de'],
    title: german('Omas plattdeutsche Briefe'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Ein verregneter Sonntag in Simons Wohnung. Auf dem Esstisch liegen Kartons mit Briefen seiner verstorbenen Großmutter aus Wilhelmsburg – fast alle auf Plattdeutsch. Jana hilft ihm beim Sortieren.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        mood: 'curious',
        text: german(
          '„Moin Jung, wo geiht di dat?“ – Das verstehe ich gerade noch. Aber ab der zweiten Zeile bin ich raus. Kannst du das lesen?',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        mood: 'sad',
        text: german(
          'Büschen. Verstehen kann ich vieles, sprechen kaum. Meine Eltern haben mit mir nur Hochdeutsch geredet. Platt galt damals als Sprache der Bauern und Fischer – wer es in der Schule sprach, wurde belächelt oder sogar bestraft.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german(
          'Das ist ein Muster, das sich weltweit wiederholt: Eine Sprache verschwindet selten, weil sie verboten wird, sondern weil Eltern glauben, ihren Kindern mit der Prestigesprache einen Vorteil zu verschaffen. Nach zwei, drei Generationen ist die Kette dann gerissen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: german(
          'Dabei ist Plattdeutsch kein verdorbenes Hochdeutsch, wie viele denken. Es ist eine eigene Sprache, die lange vor dem Hochdeutschen die Verkehrssprache der Hanse war. Von Brügge bis Nowgorod wurde auf Niederdeutsch gehandelt.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        mood: 'laughing',
        text: german(
          'Und heute verwenden Hamburger wie du nur noch die Reste: Moin, schnacken, Schietwetter. Fast wie Souvenirs.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Simon zieht einen Brief aus dem Jahr 1962 heraus. Die Großmutter beschreibt darin die Sturmflut, bei der ihr Haus unter Wasser stand. Simon liest langsam vor und übersetzt Satz für Satz.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        mood: 'sad',
        text: german(
          'Merkst du was? In der Übersetzung geht etwas verloren. Auf Platt klingt es nüchtern und gleichzeitig zärtlich. Auf Hochdeutsch klingt es wie ein Polizeibericht.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german(
          'Genau das meinen Sprachwissenschaftler, wenn sie sagen, mit jeder Sprache sterbe eine eigene Art, die Welt zu sehen. {name}, du beschäftigst dich doch mit Regionalsprachen. Wie könnte Simon das Plattdeutsche für sich zurückgewinnen?',
        ),
      },
      {
        kind: 'reply',
        to: 'jana',
        options: [
          german(
            'Mit einem Kurs, plattdeutschem Radio und Gesprächen mit älteren Sprechern – und indem er die Briefe weiter selbst liest.',
          ),
          german('Gar nicht, denn eine Sprache kann man nach dem zwölften Lebensjahr nicht mehr lernen.'),
          german('Indem er die Briefe ins Hochdeutsche übersetzen lässt und die Originale wegwirft.'),
        ],
      },
      {
        kind: 'line',
        speaker: 'simon',
        mood: 'happy',
        text: german(
          'In Hamburg gibt es tatsächlich noch ein plattdeutsches Theater. Und die Volkshochschule bietet Kurse an – vielleicht sitzen da ja mehr Leute in meinem Alter, die dasselbe bereuen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        mood: 'laughing',
        text: german(
          'Dann erwarte ich, dass du mir nächstes Jahr den Brief von der Sturmflut vorliest – ohne Übersetzung.',
        ),
      },
      {
        kind: 'question',
        prompt: german('Warum spricht Simon kaum Plattdeutsch?'),
        options: [
          german('Seine Eltern haben mit ihm nur Hochdeutsch gesprochen.'),
          german('Er ist nicht in Norddeutschland aufgewachsen.'),
          german('Plattdeutsch ist in Hamburg verboten.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Warum verschwinden Sprachen laut Jana meistens?'),
        options: [
          german(
            'Eltern geben sie nicht weiter, weil sie sich von der Prestigesprache Vorteile für ihre Kinder versprechen.',
          ),
          german('Weil sie offiziell verboten werden.'),
          german('Weil sie zu schwer zu lernen sind.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Welche Rolle spielte das Niederdeutsche früher?'),
        options: [
          german('Es war die Verkehrssprache der Hanse.'),
          german('Es war die Sprache des Kaiserhofs.'),
          german('Es wurde nur auf Bauernhöfen gesprochen.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Worüber schreibt die Großmutter im Brief von 1962?'),
        options: [
          german('Über die Sturmflut, bei der ihr Haus unter Wasser stand'),
          german('Über ihre Hochzeit'),
          german('Über einen Umzug nach Hamburg'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was geht laut Simon in der Übersetzung verloren?'),
        options: [
          german('Der zugleich nüchterne und zärtliche Ton'),
          german('Die Jahreszahlen'),
          german('Die Namen der Personen'),
        ],
      },
    ],
  },
  {
    id: 'c2-value-extra',
    level: 'c2',
    scene: 'workshop',
    cast: ['simon', 'jana'],
    languages: ['de'],
    title: german('Was ist eine alte Maschine wert?'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Samstagnachmittag in Simons Werkstatt. Auf der Werkbank steht eine mechanische Rechenmaschine aus den Fünfzigerjahren, gebaut in einer Hamburger Fabrik, die es längst nicht mehr gibt. Simon hat sie in zwei Jahren Kleinarbeit restauriert. Jana, Volkswirtin, schaut ihm über die Schulter.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        mood: 'happy',
        text: german(
          'Kiek mal: Sie dividiert wieder. Dreihundertvierzig Einzelteile, jedes gereinigt, geölt und justiert. Die hat mein Opa im Kontor benutzt.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german(
          'Beeindruckend. Und gestern hat dir ein Sammler aus München viertausend Euro dafür geboten, habe ich gehört. Hast du angenommen?',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: german('Nö. Wieso sollte ich? Unter zehntausend geb ich die nicht her – und eigentlich nicht mal dafür.'),
      },
      {
        kind: 'line',
        speaker: 'jana',
        mood: 'laughing',
        text: german(
          'Du bist ein Paradebeispiel für den Besitztumseffekt. Menschen bewerten einen Gegenstand deutlich höher, sobald er ihnen gehört. In Experimenten verlangen Leute für eine Tasse, die man ihnen gerade geschenkt hat, etwa doppelt so viel, wie sie selbst für dieselbe Tasse zahlen würden.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: german(
          'Dat mag für Tassen gelten. Aber diese Maschine hat einen Wert, der sich nicht in Euro ausdrücken lässt. Zwei Jahre meines Lebens stecken da drin. Und die Erinnerung an meinen Opa.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german(
          'Die klassischen Ökonomen hätten dir zum Teil recht gegeben. Adam Smith unterschied zwischen Gebrauchswert und Tauschwert, Marx sah den Wert in der aufgewendeten Arbeit. Die moderne Ökonomie dagegen sagt: Etwas ist genau so viel wert, wie jemand bereit ist, dafür zu zahlen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        mood: 'curious',
        text: german('Dann wäre sie nach dieser Logik viertausend Euro wert. Und meine zwei Jahre Arbeit null.'),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german(
          'Nicht ganz. Nach der subjektiven Wertlehre ist sie für den Sammler viertausend Euro wert – und für dich offenbar mehr als jeder Preis. Genau deshalb kommt der Tausch nicht zustande. {name}, du handelst doch mit Antiquitäten. Wie würdest du erklären, warum der Handel scheitert?',
        ),
      },
      {
        kind: 'reply',
        to: 'jana',
        options: [
          german('Weil Simon der Maschine einen höheren Wert beimisst, als der Sammler zu zahlen bereit ist.'),
          german('Weil die Maschine objektiv wertlos ist, da sie nicht elektrisch rechnet.'),
          german('Weil Sammler grundsätzlich nur Gegenstände aus Süddeutschland kaufen dürfen.'),
        ],
      },
      {
        kind: 'line',
        speaker: 'simon',
        mood: 'happy',
        text: german(
          'Dann bleibt sie hier. Und eines Tages zeig ich meiner Nichte, wie man damit Wurzeln zieht. Wenn sie dann versteht, warum ihr Uropa so stolz auf das Ding war, hat sich jede Stunde gelohnt.',
        ),
      },
      {
        kind: 'narration',
        text: german('Jana dreht vorsichtig an der Kurbel. Mit einem satten Klacken springt das Ergebnis ins Fenster.'),
      },
      {
        kind: 'question',
        prompt: german('Wem hat die Rechenmaschine früher gehört?'),
        options: [german('Simons Großvater'), german('Janas Vater'), german('Einem Sammler aus München')],
      },
      {
        kind: 'question',
        prompt: german('Wie viel hat der Sammler geboten?'),
        options: [german('Viertausend Euro'), german('Zehntausend Euro'), german('Dreihundertvierzig Euro')],
      },
      {
        kind: 'question',
        prompt: german('Was beschreibt der Besitztumseffekt?'),
        options: [
          german('Menschen bewerten etwas höher, sobald es ihnen gehört.'),
          german('Menschen kaufen gern alte Dinge.'),
          german('Alte Maschinen werden mit der Zeit wertvoller.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Worin sah Marx laut Jana den Wert einer Ware?'),
        options: [
          german('In der aufgewendeten Arbeit'),
          german('In der Zahlungsbereitschaft der Käufer'),
          german('Im Alter der Ware'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was hat Simon mit der Maschine vor?'),
        options: [
          german('Er behält sie und will sie eines Tages seiner Nichte zeigen.'),
          german('Er verkauft sie für zehntausend Euro.'),
          german('Er schenkt sie einem Museum.'),
        ],
      },
    ],
  },

  {
    id: 'a2-extra1',
    level: 'a2',
    scene: 'office',
    cast: ['mia', 'tom'],
    languages: ['de'],
    title: german('Der letzte Tag vor dem Urlaub'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Es ist Freitag, halb fünf. Morgen fliegt Mia in den Urlaub. Vorher muss sie noch einen Bericht für ihre Chefin beenden.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'worried',
        text: german('Oh nein! Der Computer hat etwas geändert. Meine Tabelle sieht ganz anders aus.'),
      },
      { kind: 'narration', enters: ['tom'], text: german('Tom kommt mit zwei Tassen Kaffee ins Büro.') },
      { kind: 'line', speaker: 'tom', text: german('Was ist los? Du siehst so ärgerlich aus.') },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'angry',
        text: german(
          'Ich ärgere mich so! Ich habe den Bericht heute Morgen begonnen, und jetzt zeigt der Computer nur noch Zahlen an. Keine Wörter, keine Bilder.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'curious',
        text: german(
          'Hm, ich habe keine Ahnung von Tabellen. Aber vielleicht hast du nur auf die falsche Taste gedrückt. Darf ich mal?',
        ),
      },
      { kind: 'narration', text: german('Tom klickt zweimal. Plötzlich sind alle Wörter und Bilder wieder da.') },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'laughing',
        text: german('Siehst du? Nur die Ansicht war falsch. Jetzt musst du dich aber beeilen.'),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'happy',
        text: german('Danke, Tom! Ich bedanke mich mit einem Stück Schokolade aus Italien – nach dem Urlaub.'),
      },
      { kind: 'line', speaker: 'tom', text: german('Abgemacht. {name}, was wünschst du Mia für den Urlaub?') },
      {
        kind: 'reply',
        to: 'tom',
        options: [
          german('Ich wünsche dir einen schönen Urlaub und viel Sonne!'),
          german('Ich wünsche dir einen schönen Bericht und viele Zahlen!'),
          german('Ich wünsche dir eine gute Tabelle für morgen!'),
        ],
      },
      {
        kind: 'narration',
        text: german(
          'Um sechs Uhr ist der Bericht fertig. Mia schickt ihn an die Chefin, macht den Computer aus und schließt das Büro ab.',
        ),
      },
      { kind: 'line', speaker: 'mia', mood: 'happy', text: german('Geschafft! Jetzt beginnt endlich mein Urlaub.') },
      {
        kind: 'question',
        prompt: german('Was muss Mia vor dem Urlaub beenden?'),
        options: [german('Einen Bericht'), german('Einen Brief an Tom'), german('Ein Buch über Italien')],
      },
      {
        kind: 'question',
        prompt: german('Warum ärgert sich Mia über den Computer?'),
        options: [
          german('Der Computer zeigt nur noch Zahlen an.'),
          german('Tom hat ihren Kaffee getrunken.'),
          german('Ihr Flug ist ausgefallen.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was war das Problem mit der Tabelle?'),
        options: [
          german('Die Ansicht war falsch.'),
          german('Die Tabelle war gelöscht.'),
          german('Der Computer war kaputt.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wie bedankt sich Mia bei Tom?'),
        options: [german('Mit Schokolade aus Italien'), german('Mit einem Kaffee'), german('Mit einem Abendessen')],
      },
      {
        kind: 'question',
        prompt: german('Was macht Mia am Ende?'),
        options: [
          german('Sie schließt das Büro ab.'),
          german('Sie beginnt einen neuen Bericht.'),
          german('Sie ruft ihre Chefin an.'),
        ],
      },
    ],
  },
  {
    id: 'a2-extra2',
    level: 'a2',
    scene: 'town',
    cast: ['kim', 'leo'],
    languages: ['de'],
    weathers: ['sunny', 'cloudy'],
    title: german('Die Prüfung ist bestanden'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Mittags in der Stadt. Leo sitzt auf einer Bank am Brunnen. Kim kommt direkt aus der Uni und läuft schnell auf ihn zu.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        mood: 'happy',
        text: german('Leo! Ich habe es geschafft! Ich habe die Prüfung in Biologie bestanden!'),
      },
      {
        kind: 'line',
        speaker: 'leo',
        mood: 'surprised',
        text: german('Wirklich? Herzlichen Glückwunsch! Du hattest doch so viel Angst.'),
      },
      {
        kind: 'line',
        speaker: 'kim',
        text: german(
          'Ja, aber die Fragen waren gar nicht so schwer. Ich musste eine Pflanze beschreiben und über Zellen berichten.',
        ),
      },
      { kind: 'line', speaker: 'leo', text: german('Und was machst du jetzt? Suchst du einen Job?') },
      {
        kind: 'line',
        speaker: 'kim',
        text: german(
          'Ich habe mich schon beworben – im Naturkundemuseum. Die Chefin dort ist eine berühmte Forscherin. Sie hat mich gestern gut beraten.',
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        mood: 'curious',
        text: german('Das klingt toll. Und wann weißt du, ob du die Stelle bekommst?'),
      },
      {
        kind: 'line',
        speaker: 'kim',
        text: german('Nächste Woche. Aber heute will ich nicht mehr an die Arbeit denken. Heute will ich feiern!'),
      },
      {
        kind: 'line',
        speaker: 'leo',
        mood: 'laughing',
        text: german('Dann gehen wir heute Abend in die Disko! Oder ist das eine dumme Idee?'),
      },
      {
        kind: 'line',
        speaker: 'kim',
        mood: 'laughing',
        text: german('Das ist keine dumme Idee. Da müssen wir nicht lange diskutieren. {name}, kommst du auch mit?'),
      },
      {
        kind: 'reply',
        to: 'kim',
        options: [
          german('Ja, gern! Um wie viel Uhr treffen wir uns?'),
          german('Ja, ich habe die Prüfung auch nicht bestanden.'),
          german('Nein, ich bin ein Museum.'),
        ],
      },
      {
        kind: 'line',
        speaker: 'kim',
        text: german('Um neun Uhr hier am Brunnen. Aber jetzt brauche ich dringend etwas zu essen!'),
      },
      { kind: 'narration', text: german('Kim und Leo gehen zusammen zum Imbiss an der Ecke.') },
      {
        kind: 'question',
        prompt: german('Welche Prüfung hat Kim bestanden?'),
        options: [german('Biologie'), german('Mathematik'), german('Englisch')],
      },
      {
        kind: 'question',
        prompt: german('Was musste Kim in der Prüfung beschreiben?'),
        options: [german('Eine Pflanze'), german('Ein Tier'), german('Ein Museum')],
      },
      {
        kind: 'question',
        prompt: german('Wo hat sich Kim beworben?'),
        options: [german('Im Naturkundemuseum'), german('In einer Disko'), german('An der Uni')],
      },
      {
        kind: 'question',
        prompt: german('Wer hat Kim gestern beraten?'),
        options: [german('Die Chefin des Museums'), german('Leo'), german('Ihre Mutter')],
      },
      {
        kind: 'question',
        prompt: german('Wann treffen sich alle am Abend?'),
        options: [
          german('Um neun Uhr am Brunnen'),
          german('Um sieben Uhr an der Uni'),
          german('Um zehn Uhr im Museum'),
        ],
      },
    ],
  },
  {
    id: 'a2-extra3',
    level: 'a2',
    scene: 'shop',
    cast: ['mia', 'tom'],
    languages: ['de'],
    title: german('Eine Jacke für den Winter'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Tom zieht nächste Woche in seine eigene Wohnung ein. Vorher braucht er noch eine warme Jacke. Mia geht mit ihm ins Einkaufszentrum.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        text: german('Schau mal, diese schwarze Jacke gefällt mir. Und sie kostet nur dreißig Euro.'),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'curious',
        text: german('Zeig mal … Die ist aber sehr dünn. Im Winter frierst du darin.'),
      },
      { kind: 'line', speaker: 'tom', text: german('Hm, du hast recht. Welche Jacke würdest du mir empfehlen?') },
      {
        kind: 'line',
        speaker: 'mia',
        text: german(
          'Die grüne da hinten. Sie ist dick und hat eine Kapuze. Meine Schwester hat die gleiche, und sie ist sehr zufrieden.',
        ),
      },
      {
        kind: 'narration',
        text: german('Tom probiert die grüne Jacke an. Sie passt perfekt, kostet aber achtzig Euro.'),
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'worried',
        text: german('Achtzig Euro … Das ist viel Geld. Ich brauche doch auch noch Möbel für die Wohnung.'),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: german('Aber eine gute Jacke hast du viele Jahre. Eine dünne Jacke kaufst du jeden Winter neu.'),
      },
      { kind: 'line', speaker: 'tom', mood: 'happy', text: german('Okay, einverstanden. Ich nehme die grüne.') },
      {
        kind: 'narration',
        text: german('An der Kasse packt die Verkäuferin die Jacke ein. Plötzlich wird Tom ganz ernst.'),
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'surprised',
        text: german(
          'Oh! Jetzt erinnere ich mich: Morgen hat meine Mutter Geburtstag, und ich habe noch kein Geschenk!',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'laughing',
        text: german(
          'Kein Problem. Hier gibt es auch eine Buchhandlung. {name}, was schenken wir Toms Mutter? Sie liest gern.',
        ),
      },
      {
        kind: 'reply',
        to: 'mia',
        options: [
          german('Wir können ihr ein E-Book oder einen schönen Roman schenken.'),
          german('Wir können ihr eine dünne Jacke für den Winter schenken.'),
          german('Wir können ihr Toms neue Wohnung schenken.'),
        ],
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'happy',
        text: german('Gute Idee! Danke, ihr zwei. Heute war der Einkauf ein voller Erfolg.'),
      },
      {
        kind: 'question',
        prompt: german('Warum braucht Tom eine neue Jacke?'),
        options: [
          german('Er braucht eine warme Jacke für den Winter.'),
          german('Seine alte Jacke ist zu groß.'),
          german('Er hat seine Jacke verloren.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was ist das Problem mit der schwarzen Jacke?'),
        options: [german('Sie ist zu dünn.'), german('Sie ist zu teuer.'), german('Sie ist zu klein.')],
      },
      {
        kind: 'question',
        prompt: german('Wie viel kostet die grüne Jacke?'),
        options: [german('Achtzig Euro'), german('Dreißig Euro'), german('Fünfzig Euro')],
      },
      {
        kind: 'question',
        prompt: german('Woran erinnert sich Tom an der Kasse?'),
        options: [
          german('An den Geburtstag seiner Mutter'),
          german('An seinen Termin beim Arzt'),
          german('An seinen Schlüssel'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was macht Tom nächste Woche?'),
        options: [
          german('Er zieht in seine eigene Wohnung ein.'),
          german('Er fährt in den Urlaub.'),
          german('Er beginnt eine neue Arbeit.'),
        ],
      },
    ],
  },
  {
    id: 'a2-extra4',
    level: 'a2',
    scene: 'market',
    cast: ['kim', 'leo'],
    languages: ['de'],
    weathers: ['sunny', 'cloudy'],
    title: german('Einkaufen für die Feier'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Samstagmorgen auf dem Markt. Morgen ist ein Feiertag, und Leo macht heute Abend eine Feier für seine Freunde. Kim hilft ihm beim Einkaufen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        text: german('Wir brauchen frisches Obst, Tomaten, Brot und Käse. Und vielleicht Blumen für den Tisch.'),
      },
      { kind: 'line', speaker: 'kim', mood: 'curious', text: german('Wie viele Leute kommen denn?') },
      {
        kind: 'line',
        speaker: 'leo',
        text: german('Zwölf. Meine Schwester kommt sogar aus der Ferne – sie hat einen Flug aus Spanien genommen.'),
      },
      {
        kind: 'narration',
        text: german('Kim nimmt ihr Handy und fotografiert die bunten Stände mit Äpfeln, Erdbeeren und Kürbissen.'),
      },
      {
        kind: 'line',
        speaker: 'kim',
        mood: 'happy',
        text: german('Ich bin ein großer Fan von diesem Markt. Hier ist alles frisch, und die Leute sind so nett.'),
      },
      {
        kind: 'line',
        speaker: 'leo',
        mood: 'laughing',
        text: german('Du bist heute aber fleißig! Und ich dachte, du bist am Wochenende immer faul.'),
      },
      {
        kind: 'line',
        speaker: 'kim',
        mood: 'laughing',
        text: german('Faul? Ich bin jeden Morgen am Fluss joggen. Ich bin total fit!'),
      },
      { kind: 'narration', text: german('Nach einer Stunde haben die beiden vier schwere Taschen.') },
      {
        kind: 'line',
        speaker: 'leo',
        mood: 'worried',
        text: german(
          'Oh je, wie bringen wir das alles nach Hause? Der Bus fährt laut Fahrplan erst in vierzig Minuten.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        text: german(
          'Kein Problem. Ich habe seit letztem Monat meinen Führerschein. Das Auto von meinem Vater steht gleich hier um die Ecke.',
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        mood: 'happy',
        text: german('Super! {name}, du kommst heute Abend doch auch zum Fest, oder?'),
      },
      {
        kind: 'reply',
        to: 'leo',
        options: [
          german('Ja, natürlich! Ich bringe einen Kuchen mit.'),
          german('Ja, ich fahre mit dem Fluss.'),
          german('Nein, ich bin heute ein Feiertag.'),
        ],
      },
      { kind: 'line', speaker: 'leo', text: german('Wunderbar. Ich fühle mich schon wie im Urlaub!') },
      {
        kind: 'question',
        prompt: german('Warum geht Leo auf den Markt?'),
        options: [
          german('Er macht heute Abend eine Feier.'),
          german('Er verkauft dort Obst.'),
          german('Er sucht ein neues Auto.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wie viele Leute kommen zur Feier?'),
        options: [german('Zwölf'), german('Vier'), german('Vierzig')],
      },
      {
        kind: 'question',
        prompt: german('Woher kommt Leos Schwester?'),
        options: [german('Aus Spanien'), german('Aus Italien'), german('Vom Markt')],
      },
      {
        kind: 'question',
        prompt: german('Was macht Kim jeden Morgen?'),
        options: [german('Sie joggt am Fluss.'), german('Sie fährt mit dem Bus.'), german('Sie schläft lange.')],
      },
      {
        kind: 'question',
        prompt: german('Wie bringen Kim und Leo die Taschen nach Hause?'),
        options: [german('Mit dem Auto von Kims Vater'), german('Mit dem Bus'), german('Zu Fuß')],
      },
    ],
  },
  {
    id: 'a2-extra5',
    level: 'a2',
    scene: 'park',
    cast: ['mia', 'tom'],
    languages: ['de'],
    weathers: ['sunny', 'cloudy'],
    title: german('Picknick im Herbst'),
    beats: [
      {
        kind: 'narration',
        text: german('Es ist Herbst. Die Blätter sind gelb und rot. Mia und Tom machen ein Picknick im Park.'),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'happy',
        text: german('Ich habe Kartoffelsalat und Würstchen mitgebracht. Hast du die Gabeln?'),
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'surprised',
        text: german('Die Gabeln? Oh nein, die liegen noch zu Hause auf dem Tisch.'),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'laughing',
        text: german('Typisch! Na gut, dann essen wir die Würstchen eben mit den Fingern.'),
      },
      {
        kind: 'narration',
        text: german('Plötzlich sieht Tom etwas an einem Baum. Ein blauer Schal hängt an einem Ast.'),
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'curious',
        text: german('Schau mal, da hängt ein Schal. Vielleicht hat ihn jemand verloren.'),
      },
      { kind: 'line', speaker: 'mia', text: german('Der ist aber hässlich. Blau mit orangen Punkten!') },
      {
        kind: 'line',
        speaker: 'tom',
        text: german(
          'Vielleicht, aber im Herbst ist es kalt. Bestimmt sucht jemand seinen Schal. Ohne Schal tut mir immer gleich der Hals weh.',
        ),
      },
      { kind: 'line', speaker: 'mia', mood: 'curious', text: german('Und was machen wir jetzt mit ihm?') },
      {
        kind: 'line',
        speaker: 'tom',
        text: german(
          'Ich habe eine Idee: Wir bringen ihn morgen ins Fundbüro. Auf der Homepage der Stadt steht eine Liste mit allen Fundsachen.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'In diesem Moment kommt eine alte Frau vorbei. Sie grüßt freundlich und schaut auf den Schal. Ihr Gesicht strahlt.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'happy',
        text: german('Ich glaube, wir brauchen das Fundbüro nicht mehr. {name}, was sagen wir zu der Frau?'),
      },
      {
        kind: 'reply',
        to: 'mia',
        options: [
          german('Ist das Ihr Schal? Er hing an diesem Baum.'),
          german('Ist das Ihre Gabel? Sie lag auf dem Tisch.'),
          german('Ist das Ihr Baum? Er ist sehr hässlich.'),
        ],
      },
      {
        kind: 'narration',
        text: german(
          'Die Frau lacht. Ihr Enkel hat den Schal für sie gestrickt. Gestern hat sie ihn verloren und gehofft, dass jemand ihn findet. Jetzt hat sie ihn wieder.',
        ),
      },
      {
        kind: 'question',
        prompt: german('Was hat Tom vergessen?'),
        options: [german('Die Gabeln'), german('Den Kartoffelsalat'), german('Seinen Schal')],
      },
      {
        kind: 'question',
        prompt: german('Wo hängt der Schal?'),
        options: [german('An einem Baum'), german('An einer Bank'), german('An Toms Hals')],
      },
      {
        kind: 'question',
        prompt: german('Wie findet Mia den Schal?'),
        options: [german('Hässlich'), german('Wunderschön'), german('Zu teuer')],
      },
      {
        kind: 'question',
        prompt: german('Wohin will Tom den Schal bringen?'),
        options: [german('Ins Fundbüro'), german('Nach Hause'), german('In ein Geschäft')],
      },
      {
        kind: 'question',
        prompt: german('Wer hat den Schal gestrickt?'),
        options: [german('Der Enkel der Frau'), german('Mia'), german('Die alte Frau selbst')],
      },
    ],
  },

  {
    id: 'b1-extra1',
    level: 'b1',
    scene: 'office',
    cast: ['mia', 'tom'],
    languages: ['de'],
    title: german('Weniger Müll im Büro'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Montagmorgen in der Marketingabteilung. Mia steht vor dem Abfalleimer in der Küche, der schon wieder voll ist: Pappbecher, Plastikverpackungen, Papier und Essensreste – alles durcheinander.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'angry',
        text: german(
          'Das kann so nicht weitergehen! Wir produzieren jeden Tag einen ganzen Sack Abfall. Und das in einer Firma, die sich angeblich für die Umwelt einsetzt.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        text: german(
          'Ich gebe zu, ich nehme mir morgens auch immer einen Pappbecher vom Bäcker mit. Aber was sollen wir dagegen tun?',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: german(
          'Ich habe vor, eine Aktion zu starten: „Ein Monat ohne Einwegbecher“. Jeder bringt seine eigene Tasse mit, und wir stellen drei Mülleimer zum Trennen auf.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'curious',
        text: german(
          'Klingt gut, aber du weißt, wie die Kollegen sind. Ob sie das akzeptieren, hängt davon ab, ob es bequem ist. Wenn es zu kompliziert ist, macht keiner mit.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: german(
          'Deshalb brauchen wir eine klare Anleitung. Ich schreibe einen kurzen Text für den Newsletter, mit einem Abschnitt zu jedem Mülleimer und einer Abbildung, was wohin gehört.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'happy',
        text: german(
          'Und ich frage die Chefin, ob die Firma jedem eine Tasse mit Logo schenkt. Wer eine schöne Tasse hat, benutzt sie auch.',
        ),
      },
      { kind: 'narration', text: german('Am Nachmittag kommt eine Antwort von der Chefin. Mia liest sie laut vor.') },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'surprised',
        text: german(
          '„Gute Absicht, tolle Idee! Die Firma bezahlt die Tassen. Wenn die Aktion Erfolg hat, machen wir sie zu einer festen Regel.“ – Tom, sie ist dafür!',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'laughing',
        text: german(
          'Dann ist das ja fast ein kleines Abenteuer für die Abteilung. {name}, du arbeitest doch auch hier. Machst du mit?',
        ),
      },
      {
        kind: 'reply',
        to: 'tom',
        options: [
          german('Klar, ich bringe ab morgen meine eigene Tasse mit und trenne den Müll.'),
          german('Klar, ich bringe ab morgen jeden Tag drei Pappbecher mit.'),
          german('Nein, ich habe den Newsletter schon abonniert.'),
        ],
      },
      {
        kind: 'narration',
        text: german(
          'Nach vier Wochen ist der Abfalleimer nur noch halb so voll. Die Aktion wird zur festen Regel, und Mia bekommt sogar ein Lob im nächsten Newsletter.',
        ),
      },
      {
        kind: 'question',
        prompt: german('Worüber ärgert sich Mia am Anfang?'),
        options: [
          german('Über den vielen Abfall in der Küche'),
          german('Über einen Fehler im Newsletter'),
          german('Über ihre Chefin'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wie heißt Mias Aktion?'),
        options: [
          german('Ein Monat ohne Einwegbecher'),
          german('Ein Monat ohne Papier'),
          german('Ein Monat ohne Kaffee'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wovon hängt es laut Tom ab, ob die Kollegen mitmachen?'),
        options: [
          german('Davon, ob es bequem ist'),
          german('Davon, ob es Geld gibt'),
          german('Davon, ob die Chefin mitmacht'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was soll im Newsletter zeigen, was in welchen Mülleimer gehört?'),
        options: [german('Eine Abbildung'), german('Ein Video'), german('Eine Tabelle mit Preisen')],
      },
      {
        kind: 'question',
        prompt: german('Was bezahlt die Firma?'),
        options: [german('Die Tassen mit Logo'), german('Den Kaffee vom Bäcker'), german('Neue Computer')],
      },
      {
        kind: 'question',
        prompt: german('Was ist nach vier Wochen passiert?'),
        options: [
          german('Der Abfalleimer ist nur noch halb so voll.'),
          german('Niemand hat mitgemacht.'),
          german('Die Küche wurde geschlossen.'),
        ],
      },
    ],
  },
  {
    id: 'b1-extra2',
    level: 'b1',
    scene: 'town',
    cast: ['kim', 'leo'],
    languages: ['de'],
    title: german('Der Weg zum Bürgeramt'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Dienstagvormittag in der Innenstadt. Kim ist vor einem Monat umgezogen und muss ihre neue Adresse beim Amt anmelden. Vor dem Bürgeramt trifft sie Leo.',
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        mood: 'surprised',
        text: german('Kim! Was machst du denn hier? Du siehst ziemlich gestresst aus.'),
      },
      {
        kind: 'line',
        speaker: 'kim',
        mood: 'worried',
        text: german(
          'Ich muss die Änderung meiner Adresse melden. Eigentlich hat man dafür nur zwei Wochen Zeit, und ich bin schon spät dran. Außerdem habe ich keine Ahnung, welche Unterlagen ich brauche.',
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        text: german(
          'Zeig mal dein Formular. Ah, da fehlt eine Angabe: Du musst die Wohnungsgeberbestätigung beilegen – das ist die Anlage, die dein Vermieter unterschreibt.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        mood: 'sad',
        text: german('So ein Mist! Das Blatt liegt zu Hause auf dem Schreibtisch.'),
      },
      {
        kind: 'line',
        speaker: 'leo',
        text: german(
          'Keine Panik. Dann hast du heute eben keinen Anspruch auf eine Anmeldung, aber du kannst einen neuen Termin machen. Auf der Website der Stadt gibt es eine Anleitung, Schritt für Schritt.',
        ),
      },
      { kind: 'line', speaker: 'kim', mood: 'curious', text: german('Woher weißt du das alles so genau?') },
      {
        kind: 'line',
        speaker: 'leo',
        mood: 'laughing',
        text: german(
          'Weil ich das Gleiche letztes Jahr erlebt habe. Im Alltag denkt man an solche Sachen einfach nicht.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Plötzlich ertönt aus dem Gebäude ein lauter Alarm. Menschen kommen heraus und stellen sich auf den Platz.',
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        text: german(
          'Das ist nur eine Übung. Das machen sie hier zweimal im Jahr. Na ja, heute wäre dein Termin sowieso ausgefallen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        text: german(
          'Dann gibt es nur eine Alternative: Ich hole das Blatt und buche online einen neuen Termin. {name}, was meinst du, soll ich das gleich machen?',
        ),
      },
      {
        kind: 'reply',
        to: 'kim',
        options: [
          german('Ja, buch den Termin am besten sofort, damit du nicht noch später dran bist.'),
          german('Nein, warte lieber noch ein Jahr, das Amt hat ja Zeit.'),
          german('Ja, aber ohne Formular und ohne Vermieter.'),
        ],
      },
      {
        kind: 'narration',
        text: german(
          'Kim nimmt ihr Handy und findet einen Termin für Donnerstag um neun Uhr. Diesmal schreibt sie sich alles auf, was sie mitbringen muss.',
        ),
      },
      {
        kind: 'question',
        prompt: german('Warum muss Kim zum Bürgeramt?'),
        options: [
          german('Sie muss ihre neue Adresse anmelden.'),
          german('Sie braucht einen neuen Pass.'),
          german('Sie möchte dort arbeiten.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wie lange hat man normalerweise Zeit, eine neue Adresse zu melden?'),
        options: [german('Zwei Wochen'), german('Zwei Monate'), german('Ein Jahr')],
      },
      {
        kind: 'question',
        prompt: german('Welche Angabe fehlt in Kims Unterlagen?'),
        options: [german('Die Bestätigung vom Vermieter'), german('Ihr Geburtsdatum'), german('Ihre Telefonnummer')],
      },
      {
        kind: 'question',
        prompt: german('Woher weiß Leo so gut Bescheid?'),
        options: [
          german('Er hat das Gleiche letztes Jahr erlebt.'),
          german('Er arbeitet im Bürgeramt.'),
          german('Er hat eine Annonce gelesen.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Warum kommen die Menschen aus dem Gebäude?'),
        options: [
          german('Es gibt eine Alarmübung.'),
          german('Das Amt macht Mittagspause.'),
          german('Es brennt wirklich.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wann ist Kims neuer Termin?'),
        options: [
          german('Am Donnerstag um neun Uhr'),
          german('Am Dienstag um zehn Uhr'),
          german('Am Freitag um acht Uhr'),
        ],
      },
    ],
  },
  {
    id: 'b1-extra3',
    level: 'b1',
    scene: 'shop',
    cast: ['mia', 'tom'],
    languages: ['de'],
    title: german('Der erste Tag der Ausbildung'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Tom hat diese Woche eine Ausbildung zum Verkäufer in einem Modegeschäft angefangen. Heute hat ihm die Chefin seinen ersten eigenen Auftrag gegeben: Er soll allein Kunden beraten.',
        ),
      },
      {
        kind: 'narration',
        enters: ['mia'],
        text: german('Die Tür geht auf, und Mia kommt herein. Sie ist nervös und sieht sich hektisch um.'),
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'surprised',
        text: german('Mia! Du bist meine erste Kundin. Was kann ich für dich tun?'),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'worried',
        text: german(
          'Ich habe morgen ein Vorstellungsgespräch für eine neue Arbeitsstelle – in einer Apotheke. Und ich habe überhaupt nichts Passendes zum Anziehen!',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        text: german(
          'Atme erst mal tief durch. Wir finden etwas. Welche Art von Kleidung stellst du dir vor? Eher elegant oder eher bequem?',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: german('Ordentlich, aber nicht zu schick. In der Apotheke trage ich später sowieso einen weißen Kittel.'),
      },
      {
        kind: 'line',
        speaker: 'tom',
        text: german(
          'Dann würde ich eine dunkelblaue Hose und eine helle Bluse empfehlen. Moment, ich schreibe mir deine Größe auf, damit ich nichts vergesse.',
        ),
      },
      {
        kind: 'narration',
        text: german('Tom holt drei Blusen aus dem Lager. Mia probiert sie an und entscheidet sich für die hellgrüne.'),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'happy',
        text: german(
          'Perfekt! In dem Augenblick, als ich sie angezogen habe, war ich weniger nervös. Du bist ein guter Verkäufer.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'laughing',
        text: german(
          'Danke, das sage ich meiner Chefin. Aber jetzt zu morgen: Was antwortest du, wenn man dich fragt, warum du in der Apotheke arbeiten möchtest?',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'curious',
        text: german('Gute Frage. {name}, hilf mir mal. Was wäre eine gute Antwort?'),
      },
      {
        kind: 'reply',
        to: 'mia',
        options: [
          german('Ich arbeite gern mit Menschen und möchte ihnen helfen, gesund zu werden.'),
          german('Weil die Kittel in der Apotheke so schön weiß sind.'),
          german('Weil ich keine Lust auf eine andere Arbeitsstelle habe.'),
        ],
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'happy',
        text: german('Genau so sage ich es. Drückt mir morgen die Daumen!'),
      },
      {
        kind: 'question',
        prompt: german('Was macht Tom in dem Modegeschäft?'),
        options: [
          german('Eine Ausbildung zum Verkäufer'),
          german('Ein Praktikum als Apotheker'),
          german('Er ist dort der Chef.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Welchen Auftrag hat Tom heute bekommen?'),
        options: [
          german('Er soll allein Kunden beraten.'),
          german('Er soll das Lager aufräumen.'),
          german('Er soll die Kasse machen.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Warum braucht Mia neue Kleidung?'),
        options: [
          german('Sie hat morgen ein Vorstellungsgespräch.'),
          german('Sie geht auf eine Hochzeit.'),
          german('Ihre Kleidung ist kaputt.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wo möchte Mia arbeiten?'),
        options: [german('In einer Apotheke'), german('In einem Modegeschäft'), german('In einem Krankenhaus')],
      },
      {
        kind: 'question',
        prompt: german('Warum schreibt Tom sich Mias Größe auf?'),
        options: [
          german('Damit er nichts vergisst'),
          german('Weil die Chefin es verlangt'),
          german('Weil Mia es möchte'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Welche Bluse nimmt Mia?'),
        options: [german('Die hellgrüne'), german('Die dunkelblaue'), german('Die weiße')],
      },
    ],
  },
  {
    id: 'b1-extra4',
    level: 'b1',
    scene: 'market',
    cast: ['kim', 'leo'],
    languages: ['de'],
    weathers: ['sunny', 'cloudy'],
    title: german('Die Aushilfe am Gemüsestand'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Freitag auf dem Wochenmarkt. Leo arbeitet seit zwei Wochen als Aushilfe am Gemüsestand von einem Bauernhof aus der Region. Kim kauft hier jede Woche ein.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        mood: 'happy',
        text: german(
          'Hallo Leo! Was für eine Auswahl heute! Ich hätte gern ein Kilo Kartoffeln, einen Kürbis und zwei Bund Karotten.',
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        text: german(
          'Sehr gern. Die Karotten sind heute Morgen erst geerntet worden. Das macht zusammen elf Euro fünfzig.',
        ),
      },
      {
        kind: 'narration',
        text: german('Kim hält ihre Karte an das Lesegerät. Nichts passiert. Leo versucht es noch einmal.'),
      },
      {
        kind: 'line',
        speaker: 'leo',
        mood: 'worried',
        text: german(
          'Oh nein, die Batterie ist leer. Und die neue liegt im Auto, das ganz unten an der Ausfahrt vom Parkplatz steht.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        mood: 'sad',
        text: german(
          'Und ich habe nur fünf Euro Bargeld dabei. Als Ausländerin bin ich das nicht gewohnt: Bei mir zu Hause in Korea bezahlt man fast alles mit Karte. Ich wusste nicht, dass das auf dem Markt ein Problem sein kann.',
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        text: german(
          'Normalerweise gibt es bei uns nur Bargeld oder Karte, aber heute machen wir eine Ausnahme. Du kannst den Rest einfach überweisen. Ich schreibe dir die Kontonummer auf. Eine Bankleitzahl brauchst du nicht mehr, nur die IBAN.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        mood: 'happy',
        text: german('Danke, das ist wirklich nett. Ich überweise es dir noch heute Abend, versprochen.'),
      },
      {
        kind: 'line',
        speaker: 'leo',
        mood: 'curious',
        text: german('Kein Stress. Sag mal, wofür brauchst du so viel Gemüse?'),
      },
      {
        kind: 'line',
        speaker: 'kim',
        text: german(
          'Meine Tochter tanzt morgen zum ersten Mal Ballett auf einer Bühne. Danach kommt die ganze Familie zu mir, und ich koche eine große Suppe.',
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        mood: 'laughing',
        text: german(
          'Und ich habe morgen ein Basketballspiel. Wir haben also beide einen wichtigen Tag. {name}, du stehst ja auch in der Schlange. Was darf es bei dir sein?',
        ),
      },
      {
        kind: 'reply',
        to: 'leo',
        options: [
          german('Ich hätte gern ein halbes Kilo Tomaten, bitte. Ich zahle bar.'),
          german('Ich hätte gern eine neue Batterie für dein Auto.'),
          german('Ich hätte gern ein Kilo Ballett, bitte.'),
        ],
      },
      {
        kind: 'narration',
        text: german(
          'Am Abend schaut Leo auf sein Handy. Kim hat die sechs Euro fünfzig schon überwiesen, mit dem Betreff: „Danke für die Karotten!“',
        ),
      },
      {
        kind: 'question',
        prompt: german('Als was arbeitet Leo auf dem Markt?'),
        options: [german('Als Aushilfe am Gemüsestand'), german('Als Bauer'), german('Als Kassierer im Supermarkt')],
      },
      {
        kind: 'question',
        prompt: german('Warum funktioniert das Kartenlesegerät nicht?'),
        options: [german('Die Batterie ist leer.'), german('Kims Karte ist kaputt.'), german('Es regnet.')],
      },
      {
        kind: 'question',
        prompt: german('Wie viel Bargeld hat Kim dabei?'),
        options: [german('Fünf Euro'), german('Elf Euro fünfzig'), german('Gar keins')],
      },
      {
        kind: 'question',
        prompt: german('Welche Ausnahme macht Leo?'),
        options: [
          german('Kim darf den Rest überweisen.'),
          german('Kim bekommt das Gemüse geschenkt.'),
          german('Kim darf morgen bezahlen.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Warum kocht Kim eine große Suppe?'),
        options: [
          german('Ihre Tochter tanzt Ballett, und danach kommt die Familie.'),
          german('Sie hat Geburtstag.'),
          german('Sie verkauft die Suppe auf dem Markt.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was hat Leo morgen?'),
        options: [german('Ein Basketballspiel'), german('Eine Prüfung'), german('Einen freien Tag auf dem Bauernhof')],
      },
    ],
  },
  {
    id: 'b1-extra5',
    level: 'b1',
    scene: 'park',
    cast: ['mia', 'tom'],
    languages: ['de'],
    weathers: ['sunny', 'cloudy'],
    title: german('Die neue Drohne'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Sonntagnachmittag im Stadtpark. Tom hat zum Geburtstag eine kleine Drohne bekommen und will sie heute zum ersten Mal fliegen lassen. Mia hat die Bedienungsanleitung in der Hand.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'happy',
        text: german(
          'Gleich geht’s los! Die Bedienung ist ganz einfach: Mit dem linken Hebel steigt sie, mit dem rechten fliegt sie nach vorn.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'curious',
        text: german(
          'Moment mal. Hier steht etwas Wichtiges: Man darf eine Drohne nur unter bestimmten Bedingungen fliegen lassen. Hast du die gelesen?',
        ),
      },
      { kind: 'line', speaker: 'tom', text: german('Ach, die ist doch winzig. Die wiegt nur 200 Gramm.') },
      {
        kind: 'line',
        speaker: 'mia',
        text: german(
          'Trotzdem. Man darf nicht über Menschenmengen fliegen und muss die Drohne immer sehen können. Und weil sie eine Kamera hat, musst du sie bei der Behörde registrieren. Das steht hier ganz deutlich.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'surprised',
        text: german('Wirklich? Ich habe immer behauptet, dass man für so kleine Drohnen gar nichts braucht.'),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'laughing',
        text: german(
          'Dann hast du eben unrecht gehabt. Die Registrierung geht online, kostet nicht viel und dauert zehn Minuten.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Tom registriert die Drohne auf seinem Handy. Dann suchen sie sich eine leere Wiese am Rand des Parks.',
        ),
      },
      {
        kind: 'narration',
        sfx: 'hum',
        text: german(
          'Die Drohne summt und steigt langsam in die Luft. In diesem Moment begegnen sie einem großen Hund, der laut bellt und nach oben springt.',
        ),
      },
      { kind: 'line', speaker: 'mia', mood: 'worried', text: german('Vorsicht, Tom! Nicht dass er hineinbeißt!') },
      { kind: 'line', speaker: 'tom', text: german('Keine Sorge, ich lande sie sofort.') },
      {
        kind: 'narration',
        text: german(
          'Die Drohne landet sicher im Gras. Der Hund verliert das Interesse und läuft zu seinem Besitzer zurück.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'curious',
        text: german('Puh. {name}, was denkst du: Wo fliegen wir am besten das nächste Mal?'),
      },
      {
        kind: 'reply',
        to: 'tom',
        options: [
          german('Auf einem freien Feld ohne Menschen und Hunde, wo man die Drohne gut sehen kann.'),
          german('Mitten über dem Spielplatz, da ist am meisten los.'),
          german('Im Dunkeln, damit uns niemand sieht.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was hat Tom zum Geburtstag bekommen?'),
        options: [german('Eine kleine Drohne'), german('Einen Hund'), german('Ein neues Handy')],
      },
      {
        kind: 'question',
        prompt: german('Was liest Mia?'),
        options: [german('Die Bedienungsanleitung'), german('Eine Zeitung'), german('Einen Brief von der Behörde')],
      },
      {
        kind: 'question',
        prompt: german('Warum muss Tom die Drohne registrieren?'),
        options: [
          german('Weil sie eine Kamera hat'),
          german('Weil sie sehr schwer ist'),
          german('Weil er sie im Park fliegen will'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wie lange dauert die Registrierung?'),
        options: [german('Zehn Minuten'), german('Zwei Wochen'), german('Einen ganzen Tag')],
      },
      {
        kind: 'question',
        prompt: german('Warum landet Tom die Drohne sofort?'),
        options: [
          german('Ein großer Hund springt nach oben.'),
          german('Die Batterie ist leer.'),
          german('Es fängt an zu regnen.'),
        ],
      },
    ],
  },

  {
    id: 'b2-extra1',
    level: 'b2',
    scene: 'office',
    cast: ['mia', 'tom'],
    languages: ['de'],
    title: german('Der Absatz bricht ein'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Mittwochabend im Vertriebsbüro eines Herstellers von Fahrradhelmen. Morgen früh müssen Mia und Tom der Geschäftsführung erklären, warum der Absatz im letzten Quartal um 18 Prozent gesunken ist.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        text: german(
          'Für mich ist die Sache klar: Wir sind zu teuer. Die Konkurrenz verkauft ähnliche Helme für 30 Euro weniger. Wir senken den Preis, und das Problem ist gelöst.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'worried',
        text: german(
          'Das ist mir zu einfach. Wenn wir den Preis so stark senken, werten wir unsere eigene Marke ab. Unsere Kunden zahlen mehr, weil sie Qualität erwarten. Ein Billighelm ist nicht unser Ansatz.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        text: german('Und welches Argument willst du stattdessen anführen? Die Zahlen sind eindeutig.'),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: german(
          'Die Zahlen schon, aber nicht ihre Ursache. Ich habe eine genauere Analyse gemacht. Im Fachhandel verkaufen wir genauso viel wie im Vorjahr. Eingebrochen ist nur der Online-Verkauf – und der macht inzwischen einen Anteil von 40 Prozent aus.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'surprised',
        text: german('Moment, das heißt, es hängt gar nicht am Preis, sondern am Vertriebsweg?'),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: german(
          'Zumindest nicht nur. Seit dem Frühjahr erscheinen unsere Helme bei den großen Plattformen erst auf Seite drei. Die Konkurrenz ist dort viel aktiver: bessere Fotos, Videos, Hunderte Bewertungen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'curious',
        text: german('Das klingt abstrakt, aber plausibel. Was schlägst du konkret vor?'),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: german(
          'Wir passen unseren Online-Auftritt an, statt die Preise zu senken. Und wir bieten ein Einsteigermodell an, damit wir auch preisbewusste Kunden erreichen, ohne das Premiumsortiment anzutasten.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        text: german(
          'Ich bin nicht ganz überzeugt, aber ich sehe, dass deine Ansicht besser belegt ist als meine. {name}, du hast die Präsentation gegengelesen. Was sollten wir morgen als Erstes sagen?',
        ),
      },
      {
        kind: 'reply',
        to: 'tom',
        options: [
          german(
            'Dass der Rückgang fast nur online stattfindet und wir deshalb zuerst den Online-Auftritt verbessern sollten.',
          ),
          german('Dass wir alle Helme ab sofort zum halben Preis verkaufen sollten.'),
          german('Dass die Zahlen falsch sind und es eigentlich gar keinen Rückgang gibt.'),
        ],
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'happy',
        text: german(
          'Genau. Und falls die Geschäftsführung trotzdem eine Preissenkung anordnet, haben wir wenigstens gezeigt, welche Folgen das hätte.',
        ),
      },
      {
        kind: 'question',
        prompt: german('Um wie viel Prozent ist der Absatz im letzten Quartal gesunken?'),
        options: [german('Um 18 Prozent'), german('Um 40 Prozent'), german('Um 30 Prozent')],
      },
      {
        kind: 'question',
        prompt: german('Warum ist Mia gegen eine starke Preissenkung?'),
        options: [
          german('Weil sie die Marke abwerten würde'),
          german('Weil die Konkurrenz teurer ist'),
          german('Weil die Helme schon billig sind'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wo ist der Verkauf laut Mias Analyse eingebrochen?'),
        options: [german('Nur im Online-Verkauf'), german('Nur im Fachhandel'), german('Überall gleichermaßen')],
      },
      {
        kind: 'question',
        prompt: german('Welchen Anteil hat der Online-Verkauf inzwischen?'),
        options: [german('40 Prozent'), german('18 Prozent'), german('Drei Viertel')],
      },
      {
        kind: 'question',
        prompt: german('Warum ist die Konkurrenz online erfolgreicher?'),
        options: [
          german('Sie hat bessere Fotos, Videos und viele Bewertungen.'),
          german('Sie hat bessere Helme.'),
          german('Sie hat mehr Geschäfte in der Stadt.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wozu soll das Einsteigermodell dienen?'),
        options: [
          german('Preisbewusste Kunden zu erreichen, ohne das Premiumsortiment zu verbilligen'),
          german('Die alten Helme loszuwerden'),
          german('Den Fachhandel zu ersetzen'),
        ],
      },
    ],
  },
  {
    id: 'b2-extra2',
    level: 'b2',
    scene: 'town',
    cast: ['kim', 'leo'],
    languages: ['de'],
    title: german('Nach der Lesung'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Ein lauer Abend auf dem Marktplatz. Im Rahmen des Literaturfestivals hat eine bekannte Autorin aus ihrem neuen Roman gelesen. Rund zweihundert Zuhörer waren anwesend, darunter Kim und Leo.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        mood: 'happy',
        text: german(
          'Das war großartig! Ich schreibe gerade meine Bachelorarbeit über sie, und heute habe ich so viel Material bekommen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        mood: 'curious',
        text: german(
          'Mir hat die Lesung auch gefallen. Nur eine Äußerung hat mich gestört: Sie hat gesagt, das Dorf, in dem der Roman spielt, sei „ein Ort ohne Zukunft“. Ich komme selbst vom Dorf.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        text: german(
          'Ich glaube, das war eher als Ausdruck der Hauptfigur gemeint, nicht als ihre eigene Meinung. Der ganze Aufbau des Romans basiert darauf, dass die Figur ihr Urteil am Ende revidiert.',
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        text: german(
          'Mag sein, aber in der Diskussion danach hat sie es noch einmal wiederholt – ohne Distanz. Da sprach sie nicht als Erzählerin, sondern als Autorin.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        mood: 'curious',
        text: german(
          'Interessant, das habe ich anders verstanden. Genau mit solchen Fragen befasst sich übrigens mein drittes Kapitel: Wo endet die Figur, und wo beginnt die Autorin?',
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        text: german(
          'Dann solltest du sie fragen. Sie signiert doch noch Bücher. Die Anzahl der Leute in der Schlange ist überschaubar.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        mood: 'worried',
        text: german('Ich bin aber nervös. Was, wenn sie meine Frage für naiv hält?'),
      },
      {
        kind: 'line',
        speaker: 'leo',
        mood: 'laughing',
        text: german('Eine gut begründete Frage ist nie naiv. {name}, wie könnte Kim ihre Frage höflich formulieren?'),
      },
      {
        kind: 'reply',
        to: 'leo',
        options: [
          german(
            'Ich schreibe über Ihr Werk und würde gern wissen: Teilen Sie das Urteil Ihrer Hauptfigur über das Dorf, oder ist es bewusst von Ihrer Meinung getrennt?',
          ),
          german('Warum haben Sie so einen schlechten Roman über Dörfer geschrieben?'),
          german('Können Sie bitte meinen Aufsatz für mich schreiben?'),
        ],
      },
      {
        kind: 'narration',
        text: german('Kim stellt sich an. Als sie an der Reihe ist, hört die Autorin aufmerksam zu und lächelt.'),
      },
      {
        kind: 'line',
        speaker: 'kim',
        mood: 'surprised',
        text: german(
          'Sie hat gesagt, die Figur sehe das Dorf so, wie sie selbst es mit zwanzig gesehen habe – heute lebe sie aber wieder dort. Leo, du hattest beide Male ein bisschen recht!',
        ),
      },
      {
        kind: 'question',
        prompt: german('Worüber schreibt Kim ihre Bachelorarbeit?'),
        options: [german('Über die Autorin'), german('Über das Literaturfestival'), german('Über Leos Dorf')],
      },
      {
        kind: 'question',
        prompt: german('Welche Äußerung hat Leo gestört?'),
        options: [
          german('Das Dorf sei ein Ort ohne Zukunft.'),
          german('Die Stadt sei zu laut.'),
          german('Junge Leute läsen keine Bücher mehr.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Worauf basiert laut Kim der Aufbau des Romans?'),
        options: [
          german('Darauf, dass die Hauptfigur ihr Urteil am Ende ändert'),
          german('Auf einer wahren Geschichte'),
          german('Auf Briefen der Autorin'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Womit befasst sich Kims drittes Kapitel?'),
        options: [
          german('Mit der Grenze zwischen Figur und Autorin'),
          german('Mit dem Leben auf dem Dorf'),
          german('Mit der Geschichte des Marktplatzes'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was antwortet die Autorin?'),
        options: [
          german('Die Figur sieht das Dorf so wie sie selbst mit zwanzig; heute lebt sie wieder dort.'),
          german('Sie hat das Dorf nie besucht.'),
          german('Sie möchte nicht über ihren Roman sprechen.'),
        ],
      },
    ],
  },
  {
    id: 'b2-extra3',
    level: 'b2',
    scene: 'shop',
    cast: ['mia', 'tom'],
    languages: ['de'],
    title: german('Falscher Alarm'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Samstag, kurz vor Ladenschluss. Mia arbeitet als Verkäuferin in einer kleinen Boutique. Ihr Freund Tom hat bei ihrer Kollegin gerade einen teuren Wollschal als Geschenk für seine Mutter gekauft und geht zur Tür.',
        ),
      },
      {
        kind: 'narration',
        text: german('Als er durch die Tür geht, piept die Diebstahlsicherung laut. Alle Kunden drehen sich um.'),
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'angry',
        text: german(
          'Mia, das ist jetzt nicht dein Ernst! Ich habe den Schal eben bezahlt. Alle starren mich an, als würde ich hier einen Diebstahl begehen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: german(
          'Bleib ruhig, niemand wirft dir etwas vor. Darf ich kurz in deine Tüte schauen? Das ist reine Routine, die Kunden sehen ja zu.',
        ),
      },
      { kind: 'line', speaker: 'tom', text: german('Bitte. Hier ist auch der Beleg – das ist ja wohl Beweis genug.') },
      {
        kind: 'narration',
        text: german(
          'Mia sieht in die Tüte und findet am Schal ein kleines Plastikschild, das noch nicht entfernt worden ist.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'sad',
        text: german(
          'Oh nein. Meine Kollegin hat vergessen, die Sicherung zu entfernen. Es tut mir wirklich leid, dass du vor allen Leuten in diese Lage gekommen bist.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        text: german(
          'Ehrlich gesagt war das ziemlich peinlich. Jeder andere Kunde würde sich jetzt bei deiner Chefin beklagen und euren Laden im Internet schlecht bewerten.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: german(
          'Das wäre auch verständlich, ich will das gar nicht kleinreden. Als kleine Entschädigung bekommst du zehn Prozent auf deinen nächsten Einkauf. Das biete ich jedem an, dem so etwas passiert.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'curious',
        text: german('Hm. Und was bewirkt das, wenn es dem nächsten Kunden genauso geht?'),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: german(
          'Ich werde vorschlagen, dass wir an der Kasse jedes Teil zweimal kontrollieren. Deine Kritik hilft uns also tatsächlich. {name}, du hast alles gesehen. Wie findest du die Lösung?',
        ),
      },
      {
        kind: 'reply',
        to: 'mia',
        options: [
          german('Fair. Du hast den Fehler zugegeben, dich entschuldigt und willst etwas ändern.'),
          german('Unfair. Tom hätte den Schal einfach nicht bezahlen sollen.'),
          german('Egal. Diebstahlsicherungen piepen nie ohne Grund.'),
        ],
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'happy',
        text: german(
          'Na gut. Dein Benehmen war jedenfalls vorbildlich, ganz ohne Ausreden. Statt einer schlechten Bewertung schreibe ich lieber, wie fair ihr hier reagiert.',
        ),
      },
      {
        kind: 'question',
        prompt: german('Warum piept die Diebstahlsicherung?'),
        options: [
          german('Am Schal ist noch das Sicherungsschild.'),
          german('Tom hat den Schal nicht bezahlt.'),
          german('Die Anlage ist kaputt.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Womit beweist Tom, dass er bezahlt hat?'),
        options: [german('Mit dem Beleg'), german('Mit einem Foto'), german('Mit seiner Bankkarte')],
      },
      {
        kind: 'question',
        prompt: german('Wer hat vergessen, die Sicherung zu entfernen?'),
        options: [german('Mias Kollegin'), german('Mia selbst'), german('Die Chefin')],
      },
      {
        kind: 'question',
        prompt: german('Was würde laut Tom jeder andere Kunde jetzt tun?'),
        options: [
          german('Sich beschweren und den Laden schlecht bewerten'),
          german('Die Polizei rufen'),
          german('Den Schal zurückgeben'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was bietet Mia als Entschädigung an?'),
        options: [
          german('Zehn Prozent auf den nächsten Einkauf'),
          german('Einen zweiten Schal'),
          german('Das Geld zurück'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was schreibt Tom am Ende?'),
        options: [
          german('Eine Bewertung darüber, wie fair der Laden reagiert'),
          german('Eine Beschwerde an die Chefin'),
          german('Gar nichts'),
        ],
      },
    ],
  },
  {
    id: 'b2-extra4',
    level: 'b2',
    scene: 'market',
    cast: ['kim', 'leo'],
    languages: ['de'],
    weathers: ['sunny', 'cloudy'],
    title: german('Wochenmarkt oder Supermarkt?'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Samstagvormittag. Leo, ein ehemaliger Dozent für Agrarwirtschaft, betreibt heute einen Obststand. Kim, die in der Nähe wohnt, kauft eigentlich im Supermarkt ein. Heute will sie wissen, ob sich der Markt lohnt.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        mood: 'curious',
        text: german(
          'Ehrlich gesagt verstehe ich nicht, warum ich hier für ein Kilo Äpfel fast einen Euro mehr bezahlen soll. Im Supermarkt sind sie genauso rot.',
        ),
      },
      { kind: 'line', speaker: 'leo', text: german('Eine berechtigte Frage. Darf ich Ihnen etwas zeigen?') },
      { kind: 'narration', text: german('Leo holt ein laminiertes Blatt mit einem Diagramm unter der Theke hervor.') },
      {
        kind: 'line',
        speaker: 'leo',
        text: german(
          'Hier sehen Sie, wer am Preis eines Apfels verdient. Im Supermarkt bleibt beim Erzeuger oft nur ein kleiner Teil hängen, den Rest teilen sich Handel, Transport und Lager. Bei mir geht das Geld direkt an den Hof, zwanzig Kilometer von hier.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        text: german(
          'Das klingt gut, aber für viele Familien ist der Preis entscheidend, nicht die Gerechtigkeit. Das ist doch ein echtes Dilemma.',
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        mood: 'worried',
        text: german(
          'Da haben Sie recht. Und die großen Ketten sind so dominant, dass vielen kleinen Ständen die Schließung droht. Auf diesem Markt waren vor zehn Jahren noch dreißig Stände, heute sind es neunzehn – ein gutes Drittel weniger.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        mood: 'curious',
        text: german('Und was ist mit Lebensmittelverschwendung? Man hört ja, dass sehr viel weggeworfen wird.'),
      },
      {
        kind: 'line',
        speaker: 'leo',
        text: german(
          'Weltweit geht laut der Welternährungsorganisation etwa ein Drittel aller Lebensmittel verloren oder wird verschwendet. Ich verkaufe auch krumme Gurken und Äpfel mit kleinen Flecken, die im Supermarkt aussortiert würden – und zwar günstiger.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        mood: 'surprised',
        text: german('Das wusste ich nicht. Und was ist das für ein Code auf Ihrem Schild?'),
      },
      {
        kind: 'line',
        speaker: 'leo',
        text: german(
          'Ein QR-Code. Wenn Sie ihn scannen, sehen Sie Fotos vom Hof und wie die Äpfel unter dem Dach der alten Scheune gelagert werden. Wir haben nichts zu verbergen. {name}, Sie hören ja schon eine Weile zu. Was ist Ihre Meinung?',
        ),
      },
      {
        kind: 'reply',
        to: 'leo',
        options: [
          german(
            'Ich finde, man muss nicht alles auf dem Markt kaufen, aber Obst und Gemüse aus der Region sind den Aufpreis oft wert.',
          ),
          german('Ich finde, Äpfel sollten grundsätzlich nur im Winter verkauft werden.'),
          german('Ich finde, krumme Gurken sollte man verbieten.'),
        ],
      },
      {
        kind: 'line',
        speaker: 'kim',
        mood: 'happy',
        text: german(
          'Gut, überzeugt. Ich nehme ein Kilo von den Äpfeln mit Flecken – und nächsten Samstag komme ich wieder.',
        ),
      },
      {
        kind: 'question',
        prompt: german('Was war Leo früher von Beruf?'),
        options: [german('Dozent für Agrarwirtschaft'), german('Supermarktleiter'), german('Lkw-Fahrer')],
      },
      {
        kind: 'question',
        prompt: german('Was zeigt Leos Diagramm?'),
        options: [
          german('Wer am Preis eines Apfels verdient'),
          german('Wie viele Äpfel er verkauft'),
          german('Wie das Wetter die Ernte beeinflusst'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Welches Dilemma nennt Kim?'),
        options: [
          german('Für viele Familien ist der Preis wichtiger als die Gerechtigkeit.'),
          german('Der Markt ist zu weit weg.'),
          german('Bioäpfel schmecken schlechter.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wie viele Stände gibt es heute auf dem Markt?'),
        options: [german('Neunzehn'), german('Dreißig'), german('Zehn')],
      },
      {
        kind: 'question',
        prompt: german('Welcher Anteil der Lebensmittel geht laut Leo weltweit verloren oder wird verschwendet?'),
        options: [german('Etwa ein Drittel'), german('Etwa die Hälfte'), german('Etwa ein Zehntel')],
      },
      {
        kind: 'question',
        prompt: german('Was sieht man, wenn man den QR-Code scannt?'),
        options: [
          german('Fotos vom Hof und von der Lagerung'),
          german('Die Preise im Supermarkt'),
          german('Ein Rezept für Apfelkuchen'),
        ],
      },
    ],
  },
  {
    id: 'b2-extra5',
    level: 'b2',
    scene: 'park',
    cast: ['mia', 'tom'],
    languages: ['de'],
    weathers: ['sunny', 'cloudy'],
    title: german('Einsam in der großen Stadt'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Ein ruhiger Sonntagmorgen im Park. Mia und Tom sitzen auf einer Bank und beobachten einen älteren Herrn, der jeden Tag allein die Tauben füttert.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'sad',
        text: german('Er sitzt da jeden Tag, immer allein. Ich frage mich, ob er jemanden hat, mit dem er reden kann.'),
      },
      {
        kind: 'line',
        speaker: 'tom',
        text: german(
          'Einsamkeit ist ein größeres Problem, als viele denken. In manchen Umfragen gibt mehr als die Hälfte der Erwachsenen in Deutschland an, sich zumindest manchmal einsam zu fühlen. Und es trifft längst nicht nur alte Menschen, sondern auch viele junge.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'surprised',
        text: german('Auch junge? Die haben doch Hunderte Kontakte im Handy.'),
      },
      {
        kind: 'line',
        speaker: 'tom',
        text: german(
          'Genau das ist das Paradoxe. Hunderte Kontakte ersetzen keine einzige enge Freundschaft. Einsamkeit entsteht nicht dadurch, dass man allein ist, sondern dadurch, dass man sich nicht verbunden fühlt.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: german(
          'Und es ist ja nicht nur ein Gefühl. Ich habe gelesen, dass Einsamkeit auf Dauer ähnlich schädlich für die Gesundheit sein kann wie Rauchen. Menschen, die darunter leiden, erleiden häufiger Herzerkrankungen und Depressionen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'curious',
        text: german('Was könnte man denn hier im Viertel tun? Einzelne Gespräche sind schön, aber sie ändern wenig.'),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: german(
          'Ich hätte eine Idee: ein Nachbarschaftspicknick, einmal im Monat, hier im Park. Jeder bringt etwas mit, und das wichtigste Element ist, dass niemand eine Einladung braucht. Man kommt einfach.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        text: german(
          'Das gefällt mir. Aber wir sollten den Leuten mit Empathie begegnen, nicht mit Mitleid. Niemand möchte als „der Einsame“ eingeladen werden.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'happy',
        text: german(
          'Einverstanden. Lass uns auf einen Termin einigen: Der erste Sonntag im Monat? {name}, wie würdest du den Herrn mit den Tauben ansprechen?',
        ),
      },
      {
        kind: 'reply',
        to: 'mia',
        options: [
          german(
            'Guten Morgen! Wir organisieren hier nächsten Sonntag ein Picknick für die Nachbarschaft. Haben Sie Lust, vorbeizukommen?',
          ),
          german('Sie sehen so einsam aus, Sie brauchen dringend Hilfe!'),
          german('Füttern Sie bitte keine Tauben mehr, das ist verboten.'),
        ],
      },
      {
        kind: 'narration',
        text: german(
          'Tom geht zu dem älteren Herrn hinüber. Zuerst ist der Mann überrascht, dann lacht er und erzählt, dass er früher Bäcker war. Er verspricht, einen Kuchen mitzubringen.',
        ),
      },
      {
        kind: 'question',
        prompt: german('Wen beobachten Mia und Tom?'),
        options: [
          german('Einen älteren Herrn, der Tauben füttert'),
          german('Eine Gruppe junger Leute'),
          german('Einen Hund ohne Besitzer'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wie viele Erwachsene fühlen sich laut Tom zumindest manchmal einsam?'),
        options: [german('Mehr als die Hälfte'), german('Fast niemand'), german('Nur jeder hundertste')],
      },
      {
        kind: 'question',
        prompt: german('Wodurch entsteht Einsamkeit laut Tom?'),
        options: [
          german('Dadurch, dass man sich nicht verbunden fühlt'),
          german('Dadurch, dass man allein wohnt'),
          german('Dadurch, dass man kein Handy hat'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Womit vergleicht Mia die Folgen von Einsamkeit?'),
        options: [german('Mit Rauchen'), german('Mit zu wenig Schlaf'), german('Mit einer Erkältung')],
      },
      {
        kind: 'question',
        prompt: german('Warum soll man den Leuten laut Tom mit Empathie statt Mitleid begegnen?'),
        options: [
          german('Weil niemand als „der Einsame“ eingeladen werden möchte'),
          german('Weil Mitleid zu teuer ist'),
          german('Weil die Leute sonst nicht essen'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was war der ältere Herr früher von Beruf?'),
        options: [german('Bäcker'), german('Lehrer'), german('Gärtner')],
      },
    ],
  },

  {
    id: 'c1-extra1',
    level: 'c1',
    scene: 'office',
    cast: ['mia', 'tom'],
    languages: ['de'],
    title: german('Roboter auf dem Gehweg'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Besprechungsraum eines Lieferdienstes, Donnerstag, 16 Uhr. Tom leitet die Produktentwicklung und möchte ab Frühjahr autonome Lieferroboter in der Innenstadt einsetzen. Mia ist Anwältin in der Rechtsabteilung und soll das Vorhaben vorab prüfen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'happy',
        text: german(
          'Die Zahlen sind enorm: In der Testphase haben zwanzig Roboter über 4 000 Bestellungen ausgeliefert, mit einer Pünktlichkeit von 97 Prozent. Pro Lieferung sparen wir fast die Hälfte der Kosten.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: german(
          'Das bestreite ich gar nicht. Aber bevor wir über den Einsatz in der ganzen Stadt sprechen, müssen wir einige Punkte erörtern, die in deiner Präsentation mit keinem Wort erwähnt werden.',
        ),
      },
      { kind: 'line', speaker: 'tom', mood: 'curious', text: german('Zum Beispiel?') },
      {
        kind: 'line',
        speaker: 'mia',
        text: german(
          'Die Haftung. Wenn ein Roboter einem Kind über den Fuß fährt oder ein Rollstuhlfahrer seinetwegen auf die Straße ausweichen muss – wer haftet dann? Der Hersteller, wir als Betreiber oder der Mitarbeiter, der die Flotte aus der Ferne überwacht?',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        text: german(
          'Jede Einheit wird ja überwacht. Ein Mitarbeiter betreut zehn Roboter gleichzeitig und kann jederzeit eingreifen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'worried',
        text: german(
          'Genau das könnte sich vor Gericht als Schwachstelle erweisen. Wer zehn Geräte gleichzeitig überwachen soll, kann seine Aufsicht kaum wirksam ausüben. Man würde ihm vorwerfen, dass er gar nicht rechtzeitig reagieren konnte.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        text: german('Und die ethische Seite? Ich vermute, darauf willst du auch noch hinaus.'),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: german(
          'Allerdings. Gehwege sind öffentlicher Raum. Wenn wir dort dauerhaft Platz beanspruchen, erweckt das schnell den Eindruck, ein Unternehmen eigne sich etwas an, das allen gehört. Das kann brutal auf unseren Ruf zurückschlagen.',
        ),
      },
      { kind: 'line', speaker: 'tom', mood: 'sad', text: german('Also stirbt das Projekt, bevor es begonnen hat?') },
      {
        kind: 'line',
        speaker: 'mia',
        text: german(
          'Nein. Aber wir sollten uns nicht vorschnell an einen stadtweiten Start binden. {name}, du hast den Pilotbericht gelesen. Was würdest du der Geschäftsführung empfehlen?',
        ),
      },
      {
        kind: 'reply',
        to: 'mia',
        options: [
          german(
            'Einen zweiten, begrenzten Testlauf in einem Stadtteil, mit weniger Robotern pro Aufsicht, einer geklärten Haftungsfrage und einer Abstimmung mit der Stadt.',
          ),
          german('Sofort hundert Roboter in der ganzen Stadt einzusetzen, bevor die Konkurrenz es tut.'),
          german('Das Projekt geheim zu halten, damit niemand Fragen stellt.'),
        ],
      },
      {
        kind: 'line',
        speaker: 'tom',
        text: german(
          'Einverstanden. Lieber ein halbes Jahr später starten als im ersten Monat einen Unfall und einen Skandal erleben. Ich spreche morgen mit der Stadtverwaltung.',
        ),
      },
      {
        kind: 'question',
        prompt: german('Wie pünktlich waren die Roboter in der Testphase?'),
        options: [german('Zu 97 Prozent'), german('Zu 50 Prozent'), german('Zu 100 Prozent')],
      },
      {
        kind: 'question',
        prompt: german('Welchen Punkt erwähnt Toms Präsentation nicht?'),
        options: [
          german('Die Haftung bei Unfällen'),
          german('Die Kostenersparnis'),
          german('Die Zahl der Bestellungen'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wie viele Roboter betreut ein Mitarbeiter gleichzeitig?'),
        options: [german('Zehn'), german('Zwanzig'), german('Einen')],
      },
      {
        kind: 'question',
        prompt: german('Warum könnte sich die Überwachung laut Mia vor Gericht als Schwachstelle erweisen?'),
        options: [
          german('Weil eine Person zehn Geräte kaum wirksam beaufsichtigen kann'),
          german('Weil die Roboter keine Kameras haben'),
          german('Weil die Mitarbeiter nicht geschult sind'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Welches ethische Problem nennt Mia?'),
        options: [
          german('Ein Unternehmen beansprucht dauerhaft öffentlichen Raum.'),
          german('Die Roboter verbrauchen zu viel Strom.'),
          german('Die Kunden werden zu bequem.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wozu entschließt sich Tom am Ende?'),
        options: [
          german('Später zu starten und mit der Stadtverwaltung zu sprechen'),
          german('Das Projekt ganz aufzugeben'),
          german('Sofort in der ganzen Stadt zu starten'),
        ],
      },
    ],
  },
  {
    id: 'c1-extra2',
    level: 'c1',
    scene: 'town',
    cast: ['kim', 'leo'],
    languages: ['de'],
    title: german('Ein neuer Platz für die Altstadt'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Auf dem Marktplatz hängen seit gestern große Plakate: Die Stadt will den Platz für zwölf Millionen Euro umgestalten. Mittelpunkt des Entwurfs ist ein gewaltiges Dach aus Glas und Stahl. Kim, die Jura studiert, und der Architekt Leo stehen vor dem Modell.',
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        mood: 'happy',
        text: german(
          'Ich finde den Entwurf mutig. Das Dach erfüllt eine klare Funktion: Es spendet im Sommer Schatten, im Winter schützt es vor Regen, und der Markt kann das ganze Jahr stattfinden.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        text: german(
          'Mag sein, aber dieses Gebilde passt doch überhaupt nicht zu den Fachwerkhäusern ringsum. Der Kontrast ist mir zu hart.',
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        text: german(
          'Gerade der Kontrast ist gewollt. Gute Architektur muss sich nicht verstecken. Denk an die Glaspyramide vor dem Louvre – anfangs heftig kritisiert, heute ein Wahrzeichen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        mood: 'curious',
        text: german(
          'Mich stört weniger die Ästhetik als die Frage, wem der Platz künftig gehört. Im Entwurf ist die Hälfte der Fläche für Cafés mit Außengastronomie vorgesehen. Wer sich keinen Cappuccino für fünf Euro leisten kann, findet kaum noch eine Bank.',
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        mood: 'surprised',
        text: german(
          'Das ist ein berechtigter Punkt. Die fehlenden Sitzplätze ohne Konsumzwang sind mir gar nicht aufgefallen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        text: german(
          'Und genau so wächst die Kluft zwischen denen, die sich die Innenstadt leisten können, und denen, die nur noch hindurchgehen. Ein öffentlicher Platz sollte gerecht verteilt sein, nicht nur schön aussehen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        text: german(
          'Juristisch gesehen: Könnte die Stadt denn überhaupt so viel Fläche an private Betreiber vergeben?',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        mood: 'laughing',
        text: german(
          'Wie wir im Studium sagen: Es kommt darauf an. Rechtlich ist das zulässig, politisch aber eine Frage des Willens. Deshalb gibt es nächste Woche eine Bürgerversammlung, und ich werde dort sprechen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        mood: 'curious',
        text: german(
          'Dann solltest du einen konstruktiven Vorschlag mitbringen, nicht nur Kritik. {name}, was würdest du an dem Entwurf ändern?',
        ),
      },
      {
        kind: 'reply',
        to: 'leo',
        options: [
          german(
            'Ich würde das Dach behalten, aber einen größeren Teil der Fläche für öffentliche Bänke und Spielgeräte ohne Konsumzwang reservieren.',
          ),
          german('Ich würde den Platz komplett an ein einziges Café verkaufen.'),
          german('Ich würde die Fachwerkhäuser abreißen, damit das Dach besser zur Geltung kommt.'),
        ],
      },
      {
        kind: 'line',
        speaker: 'kim',
        mood: 'happy',
        text: german(
          'Das ist ein Kompromiss, mit dem beide Seiten leben könnten. Leo, hilfst du mir, eine Skizze dafür zu zeichnen? Dann wirkt mein Beitrag weniger wie die hektische Rede einer Jurastudentin.',
        ),
      },
      {
        kind: 'question',
        prompt: german('Wie viel soll die Umgestaltung des Platzes kosten?'),
        options: [german('Zwölf Millionen Euro'), german('Fünf Millionen Euro'), german('Zwanzig Millionen Euro')],
      },
      {
        kind: 'question',
        prompt: german('Welche Funktion hat das Dach laut Leo?'),
        options: [
          german('Es schützt vor Sonne und Regen, damit der Markt das ganze Jahr stattfinden kann.'),
          german('Es erzeugt Strom für die Altstadt.'),
          german('Es soll Touristen anlocken.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Warum erwähnt Leo die Glaspyramide vor dem Louvre?'),
        options: [
          german('Als Beispiel für ein anfangs kritisiertes Bauwerk, das heute ein Wahrzeichen ist'),
          german('Weil er sie selbst entworfen hat'),
          german('Weil sie aus Fachwerk besteht'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was stört Kim vor allem an dem Entwurf?'),
        options: [
          german('Dass zu wenige Plätze ohne Konsumzwang vorgesehen sind'),
          german('Dass das Dach zu klein ist'),
          german('Dass der Markt abgeschafft wird'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was studiert Kim?'),
        options: [german('Jura'), german('Architektur'), german('Kunstgeschichte')],
      },
      {
        kind: 'question',
        prompt: german('Was passiert nächste Woche?'),
        options: [
          german('Eine Bürgerversammlung'),
          german('Die Eröffnung des Platzes'),
          german('Kims Abschlussprüfung'),
        ],
      },
    ],
  },
  {
    id: 'c1-extra3',
    level: 'c1',
    scene: 'shop',
    cast: ['mia', 'tom'],
    languages: ['de'],
    title: german('Gedichte verkaufen sich nicht'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Eine kleine Buchhandlung in der Fußgängerzone, eine halbe Stunde vor Ladenschluss. Mia führt das Geschäft seit acht Jahren. Tom, ihr Steuerberater und alter Schulfreund, blättert in der Monatsbilanz.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'worried',
        text: german(
          'Mia, ich will ehrlich sein: Dein Regal mit Lyrik ist ein Verlustgeschäft. Im letzten Halbjahr hast du dort genau elf Bände verkauft. Die Regalmeter könntest du mit Krimis viel besser nutzen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: german(
          'Ich weiß, ich weiß. Aber eine Buchhandlung ohne Poesie ist für mich wie ein Garten ohne Blumen. Und das Paradoxe ist: Die Leute lieben Gedichte. Nur nicht als Buch.',
        ),
      },
      { kind: 'line', speaker: 'tom', mood: 'curious', text: german('Wie meinst du das?') },
      {
        kind: 'line',
        speaker: 'mia',
        text: german(
          'Meine Gedichtkalender und Postkarten mit Rilke-Versen sind jedes Jahr ausverkauft. Die Menschen neigen offenbar dazu, Poesie in kleinen Dosen zu genießen – eine Zeile am Kühlschrank, nicht zweihundert Seiten am Stück.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        text: german(
          'Dann senk doch die Preise für die Gedichtbände. Mit einem Rabatt würden sie sich vielleicht schneller verkaufen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'laughing',
        text: german(
          'Das darf ich gar nicht. In Deutschland gilt die Buchpreisbindung: Der Verlag legt den Preis für neue Bücher fest, und jeder Händler muss ihn einhalten – ob kleiner Laden oder großer Onlinehändler.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'surprised',
        text: german(
          'Ach ja, stimmt. Diese Regelung schützt euch ja vor einem Preiskrieg mit den großen Ketten. Paradoxerweise nimmt sie dir aber in diesem Fall ein Werkzeug aus der Hand.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: german(
          'Genau. Ich kann also nicht über den Preis gehen, sondern nur über Erlebnisse. Ich denke an einen Lyrikabend einmal im Monat: Eine Dichterin aus der Region liest, die Leute trinken ein Glas Wein und kaufen danach vielleicht ein signiertes Buch.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        text: german(
          'Das klingt nach mehr Arbeit, aber auch nach etwas, das kein Onlinehändler bieten kann. {name}, du kaufst hier ja regelmäßig ein. Würdest du zu so einem Abend kommen?',
        ),
      },
      {
        kind: 'reply',
        to: 'tom',
        options: [
          german(
            'Ja, gern. Ein Abend, an dem man die Gedichte von der Dichterin selbst hört, ist etwas ganz anderes, als sie allein zu lesen.',
          ),
          german('Nur wenn die Bücher an dem Abend die Hälfte kosten.'),
          german('Nein, Gedichte sollten verboten werden, weil sie sich nicht verkaufen.'),
        ],
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'happy',
        text: german(
          'Siehst du, Tom? Die Poesie ist noch nicht verloren. Du rechnest mir aus, was der Abend kosten darf, und ich lade die erste Dichterin ein.',
        ),
      },
      {
        kind: 'question',
        prompt: german('Wie viele Gedichtbände hat Mia im letzten Halbjahr verkauft?'),
        options: [german('Elf'), german('Zweihundert'), german('Acht')],
      },
      {
        kind: 'question',
        prompt: german('Was ist laut Mia das Paradoxe?'),
        options: [
          german('Die Leute lieben Gedichte, aber nicht als Buch.'),
          german('Krimis verkaufen sich schlechter als Gedichte.'),
          german('Gedichte sind teurer als Romane.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was verkauft sich bei Mia jedes Jahr sehr gut?'),
        options: [
          german('Gedichtkalender und Postkarten mit Versen'),
          german('Signierte Gedichtbände'),
          german('Wein'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Warum kann Mia die Preise für neue Gedichtbände nicht senken?'),
        options: [
          german('Wegen der Buchpreisbindung'),
          german('Weil ihr Steuerberater es verbietet'),
          german('Weil die Bücher schon reduziert sind'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wer legt in Deutschland den Preis für neue Bücher fest?'),
        options: [german('Der Verlag'), german('Der Händler'), german('Der Staat')],
      },
      {
        kind: 'question',
        prompt: german('Was plant Mia?'),
        options: [
          german('Einen monatlichen Lyrikabend mit einer Dichterin aus der Region'),
          german('Das Lyrikregal durch Krimis zu ersetzen'),
          german('Ihre Buchhandlung zu verkaufen'),
        ],
      },
    ],
  },
  {
    id: 'c1-extra4',
    level: 'c1',
    scene: 'market',
    cast: ['kim', 'leo'],
    languages: ['de'],
    weathers: ['cloudy', 'rainy'],
    title: german('Wo früher die Mauer stand'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Ein grauer Novembersamstag in Berlin. Auf einem Platz, der bis 1989 zum Grenzstreifen gehörte, findet heute ein Wochenmarkt statt. Leo, 62, verkauft hier seit über zwanzig Jahren Honig. Kim, eine Studentin aus Süddeutschland, hält an seinem Stand.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        mood: 'curious',
        text: german(
          'Auf der Tafel dort steht, dass hier früher die Mauer verlief. Das kann man sich heute kaum vorstellen – mit den Marktständen und den Kindern auf den Fahrrädern.',
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        text: german(
          'Ich bin keine zweihundert Meter von hier aufgewachsen, auf der Ostseite. Als Kind durfte ich nicht einmal in die Nähe. Der Streifen war beleuchtet, bewacht und für Flüchtende tödlich.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        mood: 'sad',
        text: german('Wie viele Menschen sind an der Berliner Mauer ums Leben gekommen?'),
      },
      {
        kind: 'line',
        speaker: 'leo',
        text: german(
          'Nach den Forschungen der Historiker mindestens 140 – in den 28 Jahren von 1961 bis 1989. Die meisten wollten nur in den Westen. Für dieses Unrecht wurden später einige Grenzsoldaten und Politiker verurteilt, aber viele Familien finden bis heute, dass die Strafen zu mild waren.',
        ),
      },
      { kind: 'line', speaker: 'kim', text: german('Und wie haben Sie den Fall der Mauer erlebt?') },
      {
        kind: 'line',
        speaker: 'leo',
        mood: 'happy',
        text: german(
          'Am Abend des 9. November saß ich mit meiner Frau vor dem Fernseher. Erst haben wir unseren Ohren nicht getraut. Dann sind wir in unseren Hausschuhen losgelaufen. Um Mitternacht standen wir auf der anderen Seite und haben mit Fremden Sekt getrunken.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        mood: 'curious',
        text: german('Und nach der Wende? Hat sich Ihr Leben zum Besseren verändert?'),
      },
      {
        kind: 'line',
        speaker: 'leo',
        text: german(
          'Teils, teils. Die Freiheit war ein Geschenk. Aber mein Betrieb wurde aufgelöst, und mit Ende zwanzig musste ich ganz neu anfangen. Nach ein paar Umwegen bin ich beim Honig gelandet. Und dieser Platz hat einen enormen Wandel durchgemacht. Wo früher Brache war, stehen heute Wohnungen, die sich viele Alteingesessene nicht mehr leisten können. Wohnraum ist hier knapp geworden.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        text: german(
          'Das ist fast die Ironie der Geschichte: Erst trennte eine Mauer die Menschen, jetzt trennt sie die Miete.',
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        mood: 'laughing',
        text: german(
          'Gut gesagt, das schreibe ich mir auf. {name}, Sie hören ja schon eine Weile zu. Was nehmen Sie aus so einem Ort mit?',
        ),
      },
      {
        kind: 'reply',
        to: 'leo',
        options: [
          german(
            'Dass die Teilung erst eine Generation her ist und dass man solche Orte erhalten sollte, damit sie nicht vergessen wird.',
          ),
          german('Dass die Mauer eigentlich gar nicht so schlimm war.'),
          german('Dass man auf einem Markt nicht über Geschichte sprechen sollte.'),
        ],
      },
      {
        kind: 'narration',
        text: german(
          'Kim kauft ein Glas Lindenhonig. Leo legt ihr eine alte Postkarte vom Grenzübergang dazu – „für Ihr Studium“, sagt er.',
        ),
      },
      {
        kind: 'question',
        prompt: german('Was befand sich bis 1989 auf dem Platz des heutigen Marktes?'),
        options: [german('Der Grenzstreifen der Berliner Mauer'), german('Ein Bahnhof'), german('Ein großer Park')],
      },
      {
        kind: 'question',
        prompt: german('Wie viele Menschen sind laut Leo mindestens an der Berliner Mauer ums Leben gekommen?'),
        options: [german('140'), german('28'), german('1 000')],
      },
      {
        kind: 'question',
        prompt: german('Wie lange stand die Berliner Mauer?'),
        options: [german('28 Jahre'), german('40 Jahre'), german('Zwölf Jahre')],
      },
      {
        kind: 'question',
        prompt: german('Wie hat Leo vom Fall der Mauer erfahren?'),
        options: [
          german('Aus dem Fernsehen'),
          german('Von einem Grenzsoldaten'),
          german('Aus der Zeitung am nächsten Morgen'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Warum verkauft Leo heute Honig?'),
        options: [
          german('Sein Betrieb wurde nach der Wende aufgelöst, und er musste neu anfangen.'),
          german('Er hat schon immer Bienen gehalten.'),
          german('Er hat den Stand von seinem Vater geerbt.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was meint Kim mit „jetzt trennt sie die Miete“?'),
        options: [
          german('Dass hohe Mieten heute viele Menschen aus dem Viertel verdrängen'),
          german('Dass die Mauer wieder aufgebaut wird'),
          german('Dass die Marktstände zu teuer sind'),
        ],
      },
    ],
  },
  {
    id: 'c1-extra5',
    level: 'c1',
    scene: 'park',
    cast: ['mia', 'tom'],
    languages: ['de'],
    weathers: ['sunny'],
    title: german('Hitze in der Stadt'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Ende Juli, die dritte Hitzewelle des Sommers. Am Nachmittag zeigt das Thermometer in der Innenstadt 36 Grad. Mia und Tom haben sich in den Schatten der alten Linden im Stadtpark geflüchtet.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'sleepy',
        text: german(
          'Es ist unglaublich: Hier unter den Bäumen ist es gefühlt zehn Grad kühler als auf dem Marktplatz.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: german(
          'Das ist nicht nur gefühlt. Ich arbeite ja im Umweltamt, und wir haben gemessen: Auf dem gepflasterten Platz heizt sich die Oberfläche auf über fünfzig Grad auf, hier im Gras bleibt sie unter dreißig. Ein großer Baum verdunstet an einem heißen Tag Hunderte Liter Wasser und kühlt so wie eine natürliche Klimaanlage.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'curious',
        text: german('Und warum werden dann nicht einfach überall Bäume gepflanzt?'),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: german(
          'Weil der Untergrund voller Leitungen ist, weil Bäume Platz brauchen, der heute von Parkplätzen belegt ist, und weil ein junger Baum zwanzig Jahre braucht, bis er wirklich Schatten spendet. Klimaanpassung ist ein Marathon, kein Sprint.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        text: german(
          'Aber Parkplätze abzuschaffen, ist politisch heikel. Jeder, der das vorschlägt, hat sofort den halben Stadtrat gegen sich.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'worried',
        text: german(
          'Ich weiß. Nur ist Hitze kein Komfortproblem, sondern ein Gesundheitsrisiko. In heißen Sommern sterben in Deutschland nach Schätzungen des Robert Koch-Instituts mehrere Tausend Menschen zusätzlich, vor allem Ältere und chronisch Kranke.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'surprised',
        text: german(
          'Mehrere Tausend? Das war mir nicht bewusst. Darüber wird viel weniger berichtet als über Verkehrsunfälle.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: german(
          'Weil Hitzetote unsichtbar sind. Niemand stirbt dramatisch auf der Straße; es ist das geschwächte Herz in einer stickigen Dachwohnung. Deshalb planen wir einen Hitzeaktionsplan: Trinkbrunnen, kühle Räume in öffentlichen Gebäuden und Nachbarn, die bei älteren Menschen klingeln.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        text: german(
          'Das klingt vernünftig, aber es behandelt nur die Symptome. Ist das nicht eine Ausrede, um die eigentlichen Ursachen nicht anzugehen?',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: german(
          'Das eine schließt das andere nicht aus. Wir müssen Emissionen senken und uns gleichzeitig an das Klima anpassen, das wir schon haben. {name}, was hältst du für die wirksamste Maßnahme in einer Stadt wie dieser?',
        ),
      },
      {
        kind: 'reply',
        to: 'mia',
        options: [
          german(
            'Ich würde gepflasterte Flächen entsiegeln und mehr Bäume pflanzen, auch wenn dafür Parkplätze wegfallen, und kurzfristig kühle Räume für ältere Menschen einrichten.',
          ),
          german('Ich würde jedem Haushalt eine Klimaanlage schenken, dann ist das Problem gelöst.'),
          german('Ich würde gar nichts tun; im Sommer ist es nun einmal heiß.'),
        ],
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'happy',
        text: german(
          'Ich gebe mich geschlagen. Aber bevor wir die Stadt retten, hole ich uns zwei Wasser. Auch das gehört zum Hitzeschutz.',
        ),
      },
      {
        kind: 'question',
        prompt: german('Wie warm ist es in der Innenstadt?'),
        options: [german('36 Grad'), german('30 Grad'), german('50 Grad')],
      },
      {
        kind: 'question',
        prompt: german('Wie kühlt ein großer Baum seine Umgebung?'),
        options: [
          german('Er verdunstet viel Wasser.'),
          german('Er hält den Wind ab.'),
          german('Er speichert die Wärme im Holz.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Warum werden nicht einfach überall Bäume gepflanzt?'),
        options: [
          german('Wegen Leitungen im Boden, fehlendem Platz und weil Bäume lange wachsen müssen'),
          german('Weil Bäume zu teuer sind'),
          german('Weil die Bürger keine Bäume wollen'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wer ist laut Mia durch Hitze besonders gefährdet?'),
        options: [
          german('Ältere und chronisch kranke Menschen'),
          german('Kinder auf Spielplätzen'),
          german('Autofahrer'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Warum nennt Mia Hitzetote „unsichtbar“?'),
        options: [
          german('Weil sie still in ihren Wohnungen sterben, nicht dramatisch in der Öffentlichkeit'),
          german('Weil es sie gar nicht gibt'),
          german('Weil die Statistik geheim ist'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was kritisiert Tom am Hitzeaktionsplan?'),
        options: [
          german('Er behandle nur die Symptome, nicht die Ursachen.'),
          german('Er sei zu teuer.'),
          german('Er komme zu früh.'),
        ],
      },
    ],
  },

  {
    id: 'c2-extra1',
    level: 'c2',
    scene: 'office',
    cast: ['mia', 'tom'],
    languages: ['de'],
    title: german('Drei Wochen bis zur Insolvenz'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Ein verglastes Büro in einem Start-up für Lernsoftware, kurz nach 22 Uhr. Gründer Tom starrt auf eine E-Mail: Der wichtigste Investor steigt aus, die zugesagte Finanzierungsrunde über drei Millionen Euro platzt. Mia, die Finanzchefin, hat gerade die Liquiditätsplanung durchgerechnet.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'sad',
        text: german('Sag mir bitte, dass es nicht so schlimm ist, wie es aussieht.'),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: german(
          'Ich wünschte, ich könnte es. Ende des Monats müssen wir 180 000 Euro an Gehältern löhnen, auf dem Konto liegen 64 000. Ohne frisches Geld sind wir in neun Tagen zahlungsunfähig.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        text: german(
          'Dann überbrücken wir das eben. Ich rufe morgen die anderen Investoren an, und bis dahin zögern wir die Lieferantenrechnungen hinaus. Das hat beim letzten Mal auch funktioniert.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'worried',
        text: german(
          'Tom, genau davor muss ich dich warnen. Sobald wir zahlungsunfähig sind, hast du als Geschäftsführer höchstens drei Wochen Zeit, um entweder die Lage zu bereinigen oder den Insolvenzantrag zu stellen. Wer das verschleppt, macht sich strafbar – und haftet unter Umständen mit seinem Privatvermögen für Zahlungen, die er danach noch leistet.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'angry',
        text: german(
          'Insolvenz – das Wort allein klingt wie ein Todesurteil. Dann sind unsere Anteile wertlos, und die Arbeit von vier Jahren war umsonst.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: german(
          'Nicht zwangsläufig. Das deutsche Insolvenzrecht ist längst kein reines Abwicklungsverfahren mehr. In einer Insolvenz in Eigenverwaltung behältst du die Geschäftsführung, ein Sachwalter schaut dir über die Schulter, und die Agentur für Arbeit zahlt den Mitarbeitern bis zu drei Monate lang Insolvenzgeld. Das verschafft uns Luft für eine Sanierung.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'curious',
        text: german('Und das Stigma? Wer einmal pleite war, bekommt in diesem Land doch nie wieder einen Kredit.'),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: german(
          'Das ist eine sehr deutsche Angst. In den USA gilt ein gescheitertes Unternehmen fast als Lehrjahr. Hierzulande wird Scheitern eher als Charakterfehler gelesen – aber was dir viel nachhaltiger schadet, ist eine Verschleppung, nicht ein rechtzeitig gestellter Antrag.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        text: german(
          'Also: Entweder ich finde in den nächsten Tagen einen Investor mit belastbarer Zusage, oder wir gehen den geordneten Weg. {name}, du sitzt im Beirat. Wie siehst du das?',
        ),
      },
      {
        kind: 'reply',
        to: 'tom',
        options: [
          german(
            'Sprich parallel mit den Investoren und mit einem Sanierungsanwalt, aber setz dir eine harte Frist. Ohne schriftliche Zusage bis dahin stellst du den Antrag – rechtzeitig, statt auf ein Wunder zu hoffen.',
          ),
          german('Bezahl einfach die Gehälter nicht und sag den Mitarbeitern nichts, bis sich etwas ergibt.'),
          german('Schieb den Antrag so lange hinaus wie möglich; vielleicht bemerkt es ja niemand.'),
        ],
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'happy',
        text: german(
          'Danke. Dann rufe ich morgen um acht die Anwältin an, und du die Investoren. Und Tom – wir sagen es dem Team selbst, bevor sie es aus der Zeitung erfahren.',
        ),
      },
      {
        kind: 'question',
        prompt: german('Warum ist das Start-up plötzlich in Not?'),
        options: [
          german('Der wichtigste Investor ist ausgestiegen.'),
          german('Ein Kunde hat das Unternehmen verklagt.'),
          german('Die Software funktioniert nicht.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wie viel Geld liegt noch auf dem Konto?'),
        options: [german('64 000 Euro'), german('180 000 Euro'), german('Drei Millionen Euro')],
      },
      {
        kind: 'question',
        prompt: german('Wie lange hat ein Geschäftsführer nach Eintritt der Zahlungsunfähigkeit höchstens Zeit?'),
        options: [german('Drei Wochen'), german('Drei Monate'), german('Neun Tage')],
      },
      {
        kind: 'question',
        prompt: german('Was droht bei einer Insolvenzverschleppung?'),
        options: [
          german('Strafbarkeit und unter Umständen die Haftung mit dem Privatvermögen'),
          german('Nur eine kleine Verwaltungsgebühr'),
          german('Gar nichts, wenn man später zahlt'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was kennzeichnet die Insolvenz in Eigenverwaltung?'),
        options: [
          german('Die Geschäftsführung bleibt im Amt und wird von einem Sachwalter beaufsichtigt.'),
          german('Das Unternehmen wird sofort aufgelöst.'),
          german('Die Mitarbeiter übernehmen die Leitung.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wie unterscheidet sich laut Mia der Blick auf das Scheitern in den USA?'),
        options: [
          german('Dort gilt ein gescheitertes Unternehmen fast als Lehrjahr.'),
          german('Dort ist Insolvenz verboten.'),
          german('Dort bekommt man nach einer Pleite nie wieder Kredit.'),
        ],
      },
    ],
  },
  {
    id: 'c2-extra2',
    level: 'c2',
    scene: 'town',
    cast: ['kim', 'leo'],
    languages: ['de'],
    title: german('Ein Straßenschild und seine Geschichte'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Ein Infostand am Rand der Fußgängerzone. Der Gemeinderat will die Wissmannstraße umbenennen, benannt nach einem Kolonialoffizier, der Ende des 19. Jahrhunderts in Deutsch-Ostafrika Aufstände blutig niederschlagen ließ. Kim, Historikerin an der Universität, wirbt für die Umbenennung. Leo, der in der Straße seit dreißig Jahren ein Schreibwarengeschäft führt, ist skeptisch.',
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        text: german(
          'Verstehen Sie mich nicht falsch, ich habe nichts für Kolonialherren übrig. Aber muss man denn die Geschichte gleich aus dem Stadtbild tilgen? Sonst vergisst doch erst recht jeder, was damals geschehen ist.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        text: german(
          'Das Argument höre ich oft, aber es verwechselt Erinnern mit Ehren. Ein Straßenname ist kein Geschichtsbuch, sondern eine Auszeichnung. Niemand käme auf die Idee, eine Straße nach einem Kriegsverbrecher zu benennen, um an seine Verbrechen zu erinnern.',
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        mood: 'curious',
        text: german(
          'Zugegeben. Nur: Wo zieht man die Grenze? Wenn wir jeden Namen an den moralischen Maßstäben von heute messen, bleibt am Ende kaum einer übrig. Auch Luther hat sich übel über Juden geäußert.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        text: german(
          'Ein berechtigter Einwand, den man nicht mit einem Schlagwort abtun sollte. Der Unterschied liegt für mich darin, wofür jemand geehrt wird. Luther steht für die Reformation und die Bibelübersetzung, trotz seiner Schattenseiten. Bei Wissmann ist der koloniale Feldzug kein Makel am Rand der Biografie, sondern genau der Grund, weshalb man ihm damals eine Straße gewidmet hat.',
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        mood: 'worried',
        text: german(
          'Und ganz pragmatisch: Ich müsste Briefpapier, Stempel und Visitenkarten neu drucken lassen, meine Kunden müssten sich umgewöhnen. Das kostet Geld, das ich nicht übrig habe.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        text: german(
          'Das nehme ich ernst. In anderen Städten hat man Übergangsfristen von mehreren Jahren eingeräumt und den Gewerbetreibenden die Kosten erstattet. Genau so etwas sollten wir in den Antrag aufnehmen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        text: german(
          'Und der neue Name? Wenn nur ausgetauscht wird, ohne dass jemand erfährt, warum, hat doch niemand etwas gelernt.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        mood: 'happy',
        text: german(
          'Da sind wir uns näher, als ich dachte. Unser Vorschlag ist, die Straße nach einer Person aus dem Widerstand gegen die Kolonialherrschaft zu benennen und unter dem neuen Schild eine Tafel anzubringen, die den alten Namen und seine Geschichte erklärt. {name}, Sie hören schon eine Weile zu. Überzeugt Sie dieser Kompromiss?',
        ),
      },
      {
        kind: 'reply',
        to: 'kim',
        options: [
          german(
            'Weitgehend. Die Erklärtafel nimmt Leos Sorge ums Vergessen auf, und wenn die Stadt die Kosten trägt, wird niemand für die Umbenennung bestraft.',
          ),
          german('Nein, Straßennamen sollte man grundsätzlich alle hundert Jahre auslosen.'),
          german('Ja, aber nur, wenn die Straße nach dem Gemeinderat selbst benannt wird.'),
        ],
      },
      {
        kind: 'line',
        speaker: 'leo',
        mood: 'laughing',
        text: german(
          'Na gut. Unterschreiben werde ich erst, wenn das mit den Kosten schwarz auf weiß drinsteht. Aber den Kugelschreiber dafür verkaufe ich Ihnen gern.',
        ),
      },
      {
        kind: 'question',
        prompt: german('Warum soll die Wissmannstraße umbenannt werden?'),
        options: [
          german('Ihr Namensgeber ließ als Kolonialoffizier Aufstände blutig niederschlagen.'),
          german('Der Name ist zu schwer auszusprechen.'),
          german('Die Straße soll verbreitert werden.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Welche Unterscheidung trifft Kim zu Beginn?'),
        options: [
          german('Zwischen Erinnern und Ehren'),
          german('Zwischen Kunst und Politik'),
          german('Zwischen Stadt und Land'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Welchen Einwand bringt Leo mit dem Beispiel Luther vor?'),
        options: [
          german('Dass kaum ein Name übrig bliebe, wenn man alle an heutigen Maßstäben misst'),
          german('Dass Luther ebenfalls Kolonialoffizier war'),
          german('Dass Straßen nur nach Theologen benannt werden sollten'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Worin liegt für Kim der Unterschied zwischen Luther und Wissmann?'),
        options: [
          german('Wissmann wurde gerade für das geehrt, was heute kritisiert wird.'),
          german('Luther lebte früher als Wissmann.'),
          german('Wissmann war bekannter als Luther.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Welche praktische Sorge hat Leo?'),
        options: [
          german('Die Kosten für neue Drucksachen seines Geschäfts'),
          german('Dass seine Miete steigt'),
          german('Dass die Straße gesperrt wird'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was sieht der Kompromissvorschlag vor?'),
        options: [
          german('Einen neuen Namen aus dem antikolonialen Widerstand und eine Tafel, die den alten Namen erklärt'),
          german('Den alten Namen zu behalten und eine Tafel anzubringen'),
          german('Die Straße nummeriert statt benannt'),
        ],
      },
    ],
  },
  {
    id: 'c2-extra3',
    level: 'c2',
    scene: 'shop',
    cast: ['mia', 'tom'],
    languages: ['de'],
    title: german('Das T-Shirt für fünf Euro'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Eine Modeboutique, die nur fair produzierte Kleidung führt. Mia hat sie vor drei Jahren eröffnet. Ihr Bruder Tom, Betriebswirt bei einer großen Handelskette, hält ein schlichtes T-Shirt hoch und liest ungläubig das Preisschild: 39 Euro.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'surprised',
        text: german(
          'Neununddreißig Euro für ein weißes T-Shirt? Bei uns gibt es das im Dreierpack für fünfzehn. Wer soll sich das leisten?',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: german(
          'Die Frage ist eher, wer sich deine fünf Euro leisten kann. Nämlich die Näherin, die es für einen Hungerlohn genäht hat. Bei einem T-Shirt für fünf Euro landet nur ein winziger Bruchteil des Preises bei den Menschen, die es herstellen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        text: german(
          'Das ist mir zu moralisierend. Für viele Familien in Bangladesch ist die Textilindustrie der einzige Weg aus der Armut. Wenn alle so einkaufen würden wie deine Kundschaft, wären diese Arbeitsplätze weg.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'angry',
        text: german(
          'Niemand will die Arbeitsplätze abschaffen, sondern menschenwürdig machen. Erinnerst du dich an Rana Plaza? 2013 ist in Bangladesch ein Fabrikgebäude eingestürzt, mehr als 1 100 Menschen sind gestorben. Die Risse in den Wänden waren am Vortag bekannt, und trotzdem wurden die Arbeiterinnen wieder hineingeschickt.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        text: german(
          'Das war entsetzlich, keine Frage. Aber seitdem hat sich viel getan: Es gibt ein Abkommen über Brandschutz und Gebäudesicherheit, und auch in Deutschland verpflichtet das Lieferkettengesetz große Unternehmen, Menschenrechtsrisiken in ihren Lieferketten zu prüfen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: german(
          'Das ist ein Fortschritt, aber das Gesetz gilt nur für große Konzerne, und es verlangt Sorgfalt, nicht Erfolg. Ein Unternehmen muss nachweisen, dass es sich bemüht hat – nicht, dass in seinen Fabriken tatsächlich niemand ausgebeutet wird.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'curious',
        text: german(
          'Und dein Siegel garantiert mehr? Auch Zertifikate werden gefälscht oder nachlässig kontrolliert.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: german(
          'Vollkommene Gewissheit gibt es nicht, da hast du recht. Deshalb arbeite ich nur mit vier Werkstätten, die ich selbst besucht habe. Aber der Kern ist ein anderer: Ein T-Shirt für fünf Euro ist nicht billig, sondern es sind andere, die den Preis dafür bezahlen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        text: german(
          'Ein starker Satz, nur ändert er nichts am Budget einer alleinerziehenden Mutter. {name}, wie siehst du das: Ist faire Mode ein Luxus?',
        ),
      },
      {
        kind: 'reply',
        to: 'tom',
        options: [
          german(
            'Für manche ist sie leider ein Luxus. Gerade deshalb müssen verbindliche Standards für die ganze Branche gelten, statt die Verantwortung allein auf die Kaufentscheidung Einzelner abzuwälzen.',
          ),
          german('Nein, wer billig kauft, ist selbst schuld an allem, was in den Fabriken passiert.'),
          german('Ja, deshalb sollte man am besten gar keine Kleidung mehr tragen.'),
        ],
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'happy',
        text: german(
          'Da kann ich mitgehen. Und Tom – vielleicht erzählst du deinem Einkaufsleiter einmal von meinen Werkstätten. Veränderung im Großen beginnt manchmal mit einem Gespräch unter Geschwistern.',
        ),
      },
      {
        kind: 'question',
        prompt: german('Was kostet das T-Shirt in Mias Boutique?'),
        options: [german('39 Euro'), german('15 Euro'), german('5 Euro')],
      },
      {
        kind: 'question',
        prompt: german('Welches Argument bringt Tom für die Textilindustrie in Bangladesch vor?'),
        options: [
          german('Sie sei für viele Familien der einzige Weg aus der Armut.'),
          german('Sie sei umweltfreundlicher als die europäische.'),
          german('Sie zahle höhere Löhne als in Deutschland.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was geschah 2013 in Rana Plaza?'),
        options: [
          german('Ein Fabrikgebäude stürzte ein, mehr als 1 100 Menschen starben.'),
          german('Eine Fabrik wurde fair zertifiziert.'),
          german('Die Arbeiterinnen streikten erfolgreich.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Welche Schwäche des Lieferkettengesetzes nennt Mia?'),
        options: [
          german('Es verlangt nur Sorgfalt, nicht den tatsächlichen Erfolg.'),
          german('Es gilt nur für kleine Läden.'),
          german('Es verbietet Importe aus Bangladesch.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wie stellt Mia sicher, dass ihre Ware fair produziert wird?'),
        options: [
          german('Sie arbeitet nur mit vier Werkstätten, die sie selbst besucht hat.'),
          german('Sie verlässt sich vollständig auf Siegel.'),
          german('Sie näht alles selbst.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was meint Mia mit „es sind andere, die den Preis dafür bezahlen“?'),
        options: [
          german('Die niedrigen Kosten gehen zulasten der Menschen, die die Kleidung herstellen.'),
          german('Die Kunden zahlen später eine Gebühr.'),
          german('Der Staat übernimmt einen Teil des Preises.'),
        ],
      },
    ],
  },
  {
    id: 'c2-extra4',
    level: 'c2',
    scene: 'market',
    cast: ['kim', 'leo'],
    languages: ['de'],
    weathers: ['sunny', 'cloudy'],
    title: german('Gefühlte Inflation'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Wochenmarkt, Samstag kurz nach neun. Leo verkauft seit fünfzehn Jahren Käse. Kim, Volkswirtin bei einer Bank und Stammkundin, hat gerade die Zeitung aufgeschlagen: Die Inflationsrate ist auf 2,1 Prozent gesunken.',
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        mood: 'laughing',
        text: german(
          'Zwei Prozent? Das glauben die doch selbst nicht. Fragen Sie mal meine Kundschaft. Jeder zweite sagt mir, dass er sich den Bergkäse kaum noch leisten kann.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        text: german(
          'Beides kann zugleich stimmen. Die Inflationsrate misst, wie sich die Preise im Vergleich zum Vorjahr verändern, nicht, wie hoch sie sind. Wenn die Preise zwei Jahre lang stark steigen und dann nur noch langsam, bleibt das hohe Niveau – es wächst bloß nicht mehr so schnell.',
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        text: german(
          'Also sinkt die Inflation, aber billiger wird nichts. Das ist ein Trost, den man niemandem an der Kasse erklären kann.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        mood: 'curious',
        text: german(
          'Hinzu kommt die sogenannte gefühlte Inflation. Unsere Wahrnehmung orientiert sich an den Dingen, die wir oft kaufen: Butter, Brot, Käse, Kaffee. Gerade Lebensmittel waren zeitweise um mehr als zwanzig Prozent teurer als im Vorjahr. Dass Fernseher oder Laptops billiger geworden sind, merkt man dagegen kaum, weil man sie selten kauft.',
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        text: german(
          'Da haben Sie einen Punkt. Meine Kunden kommen jede Woche, und jede Woche sehen sie meine Preisschilder. Den Fernseher kaufen sie alle zehn Jahre.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        text: german(
          'Und wir neigen dazu, Preissteigerungen stärker zu gewichten als Preissenkungen – ein Verlust schmerzt uns mehr, als uns ein gleich großer Gewinn freut. Die Verhaltensökonomie nennt das Verlustaversion.',
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        mood: 'worried',
        text: german(
          'Nur: Mein Käse ist nicht wegen der Psychologie teurer geworden. Die Milch kostet mich mehr, der Strom für die Kühlung kostet mich mehr, der Diesel für den Transporter auch. Ich habe nur einen Teil davon weitergegeben, sonst wären die Leute weggeblieben.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        text: german(
          'Das ist der Teil, der in der Debatte oft untergeht: Kleine Händler wie Sie haben die Kostensteigerungen zum Teil aus der eigenen Marge bezahlt. {name}, Sie kaufen ja auch hier. Wie gehen Sie selbst mit den höheren Preisen um?',
        ),
      },
      {
        kind: 'reply',
        to: 'kim',
        options: [
          german(
            'Ich kaufe bewusster ein: lieber ein kleineres Stück guten Käse vom Markt als viel billige Ware, die ich am Ende wegwerfe.',
          ),
          german('Ich warte, bis die Inflationsrate negativ wird, und kaufe dann alles auf einmal.'),
          german('Ich kaufe nichts mehr, bis Käse wieder so viel kostet wie vor zwanzig Jahren.'),
        ],
      },
      {
        kind: 'line',
        speaker: 'leo',
        mood: 'happy',
        text: german(
          'Das höre ich gern. Und für die Volkswirtin heute ein Stück Bergkäse zum alten Preis – als Honorar für die Vorlesung.',
        ),
      },
      {
        kind: 'question',
        prompt: german('Auf wie viel Prozent ist die Inflationsrate laut Zeitung gesunken?'),
        options: [german('Auf 2,1 Prozent'), german('Auf 20 Prozent'), german('Auf null Prozent')],
      },
      {
        kind: 'question',
        prompt: german('Was misst die Inflationsrate laut Kim?'),
        options: [
          german('Die Veränderung der Preise im Vergleich zum Vorjahr'),
          german('Wie hoch die Preise insgesamt sind'),
          german('Wie viel die Menschen einkaufen'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Warum ist die gefühlte Inflation oft höher als die gemessene?'),
        options: [
          german('Weil wir uns an Dingen orientieren, die wir häufig kaufen, etwa Lebensmittel'),
          german('Weil die Statistik gefälscht wird'),
          german('Weil Fernseher teurer geworden sind'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was versteht man unter Verlustaversion?'),
        options: [
          german('Ein Verlust schmerzt mehr, als ein gleich großer Gewinn freut.'),
          german('Man meidet Geschäfte, in denen man schon einmal betrogen wurde.'),
          german('Man spart lieber, als zu investieren.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Warum ist Leos Käse teurer geworden?'),
        options: [
          german('Milch, Strom und Diesel kosten ihn mehr.'),
          german('Er möchte mehr verdienen.'),
          german('Die Kunden kaufen weniger.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wie hat Leo auf die gestiegenen Kosten reagiert?'),
        options: [
          german('Er hat nur einen Teil an die Kunden weitergegeben.'),
          german('Er hat die Kosten vollständig weitergegeben.'),
          german('Er hat die Preise gesenkt.'),
        ],
      },
    ],
  },
  {
    id: 'c2-extra5',
    level: 'c2',
    scene: 'park',
    cast: ['mia', 'tom'],
    languages: ['de'],
    weathers: ['sunny', 'cloudy'],
    title: german('Lob des Müßiggangs'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Ein Dienstagnachmittag im Park. Tom hat sich zum ersten Mal seit Monaten einen halben Tag freigenommen, kann aber nicht aufhören, auf sein Handy zu schauen. Mia liegt neben ihm im Gras und betrachtet die Wolken.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'laughing',
        text: german(
          'Du hast jetzt viermal in zehn Minuten deine Mails gecheckt. Sogar dein Feierabend scheint ein Projekt mit Zielvorgaben zu sein.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'worried',
        text: german(
          'Ich weiß. Wenn ich nichts tue, habe ich das Gefühl, Zeit zu verschwenden. Selbst beim Joggen zähle ich Kilometer, damit es sich lohnt.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: german(
          'Genau das beschreibt Byung-Chul Han in seinem Essay „Müdigkeitsgesellschaft“. Früher hat uns ein Vorgesetzter ausgebeutet, heute beuten wir uns selbst aus – und halten das auch noch für Freiheit. Der Antreiber sitzt nicht mehr im Chefbüro, sondern im eigenen Kopf.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        text: german(
          'Klingt mir ein bisschen zu kulturpessimistisch. Ehrgeiz ist ja nicht per se krankhaft. Ohne Menschen, die mehr leisten wollten, gäbe es weder Impfstoffe noch Brücken.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: german(
          'Einverstanden, und Han übertreibt sicher gern. Aber der Gedanke ist alt. Schon Aristoteles schrieb, dass wir arbeiten, um Muße zu haben – nicht umgekehrt. Muße war für ihn nicht Faulheit, sondern die Zeit, in der man denkt, sich bildet und überhaupt erst zu sich kommt.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'curious',
        text: german('Und wie unterscheidet man Muße von bloßem Herumhängen? Mir kommt beides gleich unproduktiv vor.'),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: german(
          'Vielleicht liegt da schon der Denkfehler: dass alles produktiv sein muss. Die Psychologie weiß übrigens seit Langem, dass dem Gehirn gerade in Phasen ohne Aufgabe oft die besten Einfälle kommen. Viele Ideen entstehen unter der Dusche, nicht im Meeting.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'laughing',
        text: german(
          'Jetzt rechtfertigst du die Muße mit ihrem Nutzen. Ist das nicht genau die Logik, die du kritisierst?',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'surprised',
        text: german(
          'Touché. Du hast mich erwischt. Vielleicht muss man den Müßiggang gar nicht rechtfertigen, sondern sich einfach erlauben. {name}, wie siehst du das: Braucht Nichtstun eine Begründung?',
        ),
      },
      {
        kind: 'reply',
        to: 'mia',
        options: [
          german(
            'Eigentlich nicht. Wer sich Ruhe nur gönnt, weil sie hinterher die Leistung steigert, hat das Prinzip der Leistung bloß in die Freizeit verlängert.',
          ),
          german('Ja, Nichtstun ist nur erlaubt, wenn man es vorher mit dem Chef abgesprochen hat.'),
          german('Nein, weil man beim Nichtstun ohnehin die meisten Kilometer läuft.'),
        ],
      },
      {
        kind: 'narration',
        text: german(
          'Tom zögert, dann schaltet er sein Handy aus und legt sich neben Mia ins Gras. Eine Weile sagt keiner von beiden etwas. Über ihnen zieht eine Wolke vorbei, die aussieht wie ein Elefant.',
        ),
      },
      {
        kind: 'question',
        prompt: german('Warum zieht Mia Tom am Anfang auf?'),
        options: [
          german('Weil er in kurzer Zeit mehrfach seine Mails kontrolliert hat'),
          german('Weil er beim Joggen zu langsam ist'),
          german('Weil er zu spät gekommen ist'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was ist laut Byung-Chul Han das Neue an der heutigen Ausbeutung?'),
        options: [
          german('Man beutet sich selbst aus und hält das für Freiheit.'),
          german('Die Vorgesetzten sind strenger geworden.'),
          german('Niemand arbeitet mehr freiwillig.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Welchen Einwand bringt Tom gegen Han vor?'),
        options: [
          german('Ehrgeiz sei nicht per se krankhaft und habe viel Gutes hervorgebracht.'),
          german('Han habe nie selbst gearbeitet.'),
          german('Muße sei ein modernes Phänomen.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was bedeutete Muße für Aristoteles?'),
        options: [
          german('Zeit zum Denken und Sich-Bilden, nicht Faulheit'),
          german('Die Belohnung für besonders harte Arbeit'),
          german('Eine Form der Faulheit'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Worin ertappt Tom Mia?'),
        options: [
          german('Sie rechtfertigt die Muße mit ihrem Nutzen.'),
          german('Sie hat selbst heimlich ihre Mails gelesen.'),
          german('Sie hat Aristoteles falsch zitiert.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was tut Tom am Ende?'),
        options: [
          german('Er schaltet sein Handy aus und legt sich ins Gras.'),
          german('Er geht zurück ins Büro.'),
          german('Er läuft noch ein paar Kilometer.'),
        ],
      },
    ],
  },
  {
    id: 'a1-german-regenschirm',
    level: 'a1',
    scene: 'cafe',
    cast: ['mia', 'oma'],
    languages: ['de'],
    title: german('Der falsche Regenschirm'),
    beats: [
      {
        kind: 'narration',
        text: german('Es regnet. Mia sitzt mit Oma in einem kleinen Café. Der Kaffee ist warm und der Kuchen ist süß.'),
      },
      { kind: 'line', speaker: 'oma', text: german('Mia, mein Regenschirm ist grün. Er hat einen braunen Griff.') },
      {
        kind: 'line',
        speaker: 'mia',
        text: german(
          'Und meiner ist rot mit weißen Punkten und einem braunen Griff. Oben ist ein Bild von einem kleinen Theater.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Nach einer Stunde stehen beide auf. An der Tür stehen drei Regenschirme: ein grüner, ein roter und ein blauer.',
        ),
      },
      { kind: 'line', speaker: 'mia', text: german('Oma, nimmst du den grünen? Ich nehme den roten.') },
      {
        kind: 'line',
        speaker: 'oma',
        mood: 'laughing',
        text: german(
          'Mia, dein roter Schirm hat einen braunen Griff. Dieser hier hat einen schwarzen. Das ist nicht deiner.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Mia sieht genauer hin. Der rote Schirm ist schön, aber er hat einen schwarzen Griff. Am Griff hängt ein Zettel.',
        ),
      },
      { kind: 'line', speaker: 'mia', text: german('Hier steht: „Für Frau Schulz. Danke für die Blumen.“') },
      {
        kind: 'line',
        speaker: 'oma',
        text: german('Oh! Dann haben wir den Schirm von Frau Schulz genommen. Wir fragen morgen im Café nach.'),
      },
      {
        kind: 'narration',
        text: german(
          'Am nächsten Tag ist die Sonne da. Die Frau im Café lächelt und zeigt auf einen roten Regenschirm mit weißen Punkten und einem kleinen Theater.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'happy',
        text: german('Das ist meiner! Er hat einen braunen Griff und weiße Punkte.'),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: german('Und meiner ist auch wieder da. Der braune Griff ist ein bisschen nass.'),
      },
      { kind: 'line', speaker: 'mia', text: german('{name}, welche Farbe hat dein Regenschirm?') },
      {
        kind: 'reply',
        to: 'mia',
        options: [
          german('Mein Regenschirm ist blau.'),
          german('Mein Regenschirm ist schwarz.'),
          german('Ich habe meinen Regenschirm zu Hause vergessen.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wo sind Mia und Oma?'),
        options: [german('In einem Café'), german('Im Zoo'), german('Auf dem Flughafen')],
      },
      {
        kind: 'question',
        prompt: german('Wie sieht Omas Regenschirm aus?'),
        options: [
          german('Grün mit braunem Griff'),
          german('Rot mit weißen Punkten'),
          german('Blau mit einem Bild von einem Theater'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wem gehört der rote Schirm mit schwarzem Griff?'),
        options: [german('Frau Schulz'), german('Dem Bäcker'), german('Einem Hund')],
      },
      {
        kind: 'question',
        prompt: german('Was macht Mia am nächsten Tag?'),
        options: [
          german('Sie holt ihren Schirm im Café ab.'),
          german('Sie kauft einen neuen Schirm.'),
          german('Sie geht ohne Schirm nach Hause.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wie ist das Wetter am nächsten Tag?'),
        options: [german('Die Sonne scheint.'), german('Es schneit.'), german('Es gibt ein Gewitter.')],
      },
    ],
  },
  {
    id: 'a1-german-lilith-kiste',
    level: 'a1',
    scene: 'home',
    cast: ['mia', 'tom', 'lilith'],
    languages: ['de'],
    title: german('Lilith und die Kiste'),
    beats: [
      {
        kind: 'narration',
        text: german('Am Dienstag kommt ein Paket für Tom. Der Bote bringt einen großen Karton in die Wohnung.'),
      },
      { kind: 'line', speaker: 'tom', text: german('Danke! Das sind meine neuen Schuhe.') },
      { kind: 'line', speaker: 'mia', text: german('Und was ist das? Eine große Kiste!') },
      {
        kind: 'narration',
        text: german(
          'Tom stellt die Kiste auf den Boden. Lilith kommt in die Küche. Sie sieht die Kiste und bleibt stehen.',
        ),
      },
      { kind: 'line', speaker: 'lilith', mood: 'curious', text: german('Miau?') },
      { kind: 'narration', text: german('Lilith springt in die Kiste. Sie dreht sich zwei Mal und legt sich hin.') },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'laughing',
        text: german('Tom, die Schuhe sind ausgepackt, aber Lilith ist in der Kiste!'),
      },
      {
        kind: 'line',
        speaker: 'tom',
        text: german('Natürlich. Eine Kiste ist für eine Katze viel besser als ein Bett.'),
      },
      {
        kind: 'narration',
        text: german(
          'Mia legt Lilith eine Decke in die Kiste. Tom gibt einen alten Pullover dazu. Lilith schläft sofort ein.',
        ),
      },
      { kind: 'line', speaker: 'mia', text: german('Sie schnurrt wie ein kleiner Motor.') },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'happy',
        text: german('Dann lassen wir die Kiste hier. Sie ist jetzt ein Katzenhaus.'),
      },
      {
        kind: 'narration',
        text: german(
          'Am Abend möchte Mia die Kiste verschieben. Lilith öffnet ein Auge und legt eine Pfote auf Mias Hand.',
        ),
      },
      { kind: 'line', speaker: 'mia', text: german('Okay, okay! Die Kiste bleibt genau hier.') },
      { kind: 'line', speaker: 'tom', text: german('{name}, was macht deine Katze am liebsten?') },
      {
        kind: 'reply',
        to: 'tom',
        options: [
          german('Sie schläft in einer Kiste.'),
          german('Sie schreibt Briefe an den Bäcker.'),
          german('Sie fährt jeden Tag mit dem Flugzeug.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was ist in der Kiste?'),
        options: [german('Toms neue Schuhe'), german('Ein neuer Tisch'), german('Ein Buch über Katzen')],
      },
      {
        kind: 'question',
        prompt: german('Was macht Lilith mit der Kiste?'),
        options: [
          german('Sie springt hinein und schläft.'),
          german('Sie wirft die Kiste weg.'),
          german('Sie kocht Wasser in der Kiste.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was gibt Mia zu der Kiste?'),
        options: [german('Eine Decke'), german('Ein Fahrrad'), german('Einen Kuchen')],
      },
      {
        kind: 'question',
        prompt: german('Was macht Tom mit der Kiste?'),
        options: [
          german('Er gibt sie Lilith als Katzenhaus.'),
          german('Er bringt sie zurück zum Paketdienst.'),
          german('Er baut eine Bank daraus.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Warum bleibt die Kiste am Ende stehen?'),
        options: [
          german('Weil Lilith die Pfote auf Mias Hand legt.'),
          german('Weil der Boden zu schmutzig ist.'),
          german('Weil Tom die Kiste nicht heben kann.'),
        ],
      },
    ],
  },
  {
    id: 'a1-german-teich',
    level: 'a1',
    scene: 'park',
    cast: ['mia', 'oma'],
    languages: ['de'],
    title: german('Enten am Teich'),
    beats: [
      {
        kind: 'narration',
        text: german('Oma und Mia gehen am Sonntag in den Park. Die Sonne scheint und die Bäume sind grün.'),
      },
      { kind: 'line', speaker: 'mia', mood: 'happy', text: german('Oma, da ist der Teich! Siehst du die Enten?') },
      {
        kind: 'line',
        speaker: 'oma',
        text: german('Ja, aber wir füttern sie nicht mit Brot. Brot ist nicht gut für Enten.'),
      },
      { kind: 'line', speaker: 'mia', text: german('Was ist gut für Enten?') },
      {
        kind: 'line',
        speaker: 'oma',
        text: german('Haferflocken oder kleine Körner. Ich habe eine Tüte mitgebracht.'),
      },
      {
        kind: 'narration',
        text: german(
          'Mia setzt sich auf eine Bank. Die Enten schwimmen langsam ans Ufer. Hinter ihnen kommen drei kleine Enten.',
        ),
      },
      { kind: 'line', speaker: 'mia', text: german('Oh, die drei sind so klein! Sie haben gelbe Köpfe.') },
      {
        kind: 'narration',
        text: german(
          'Mia wirft ein paar Haferflocken ins Wasser. Die Enten fressen. Die kleinen Enten bleiben bei ihrer Mutter.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: german('Sieh mal, ein Junge hat einen roten Ball verloren. Der Ball schwimmt im Wasser.'),
      },
      { kind: 'narration', text: german('Ein kleiner Junge steht am Ufer und weint fast. Mia und Oma gehen zu ihm.') },
      { kind: 'line', speaker: 'mia', text: german('Keine Sorge! Wir holen den Ball mit einem Stock.') },
      {
        kind: 'narration',
        text: german(
          'Oma findet einen langen Stock. Mia zieht den Ball vorsichtig ans Ufer. Der Junge lacht und bedankt sich.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        mood: 'happy',
        text: german('Jetzt ist der Ball wieder trocken. Und die Enten haben ihr Futter.'),
      },
      { kind: 'line', speaker: 'mia', text: german('{name}, welche Tiere siehst du gern im Park?') },
      {
        kind: 'reply',
        to: 'mia',
        options: [
          german('Ich sehe gern Enten und Eichhörnchen.'),
          german('Ich sehe gern Krokodile im Bus.'),
          german('Im Park gibt es nur Computer.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wann gehen Oma und Mia in den Park?'),
        options: [german('Am Sonntag'), german('Am Montagabend'), german('In der Nacht')],
      },
      {
        kind: 'question',
        prompt: german('Warum füttern sie die Enten nicht mit Brot?'),
        options: [
          german('Brot ist nicht gut für Enten.'),
          german('Sie haben kein Brot gekauft.'),
          german('Die Enten sind im Urlaub.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was gibt Mia den Enten?'),
        options: [german('Haferflocken'), german('Schokolade'), german('Käse')],
      },
      {
        kind: 'question',
        prompt: german('Wie viele kleine Enten schwimmen hinter der Mutter?'),
        options: [german('Drei'), german('Zwei'), german('Zehn')],
      },
      {
        kind: 'question',
        prompt: german('Wer hat den roten Ball verloren?'),
        options: [german('Ein kleiner Junge'), german('Oma'), german('Der Bäcker')],
      },
    ],
  },
  {
    id: 'a2-german-flohmarkt-fahrrad',
    level: 'a2',
    scene: 'market',
    cast: ['leo', 'jana'],
    languages: ['de'],
    title: german('Das Fahrrad vom Flohmarkt'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Am Samstag gehen Leo und Jana auf den Flohmarkt. Zwischen alten Stühlen und Kisten finden sie ein blaues Fahrrad.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        mood: 'happy',
        text: german('Leo, sieh mal! Das Fahrrad kostet nur dreißig Euro.'),
      },
      {
        kind: 'line',
        speaker: 'leo',
        text: german('Es ist schön, aber die Kette ist rostig. Und die Klingel klingt komisch.'),
      },
      { kind: 'narration', text: german('Der Verkäufer sagt: „Es stand zehn Jahre im Keller. Der Rahmen ist gut.“') },
      {
        kind: 'line',
        speaker: 'jana',
        text: german('Wir können es reparieren. Robert hat Werkzeug in seiner Werkstatt.'),
      },
      { kind: 'line', speaker: 'leo', mood: 'curious', text: german('Und wer bezahlt das Werkzeug?') },
      { kind: 'line', speaker: 'jana', text: german('Ich zahle das Fahrrad, du kaufst Öl und eine neue Klingel.') },
      {
        kind: 'narration',
        text: german(
          'Am Nachmittag stehen sie in der Werkstatt. Leo reinigt die Kette, Jana putzt die Felgen. Nach zwei Stunden klingelt das Rad hell.',
        ),
      },
      { kind: 'line', speaker: 'leo', mood: 'happy', text: german('Jetzt fährt es wie ein neues Fahrrad!') },
      { kind: 'line', speaker: 'jana', text: german('Komm, wir fahren einmal um den Block.') },
      {
        kind: 'narration',
        text: german('Sie fahren durch die Stadt. Der Wind weht, die Sonne scheint, und Jana lächelt die ganze Zeit.'),
      },
      {
        kind: 'line',
        speaker: 'leo',
        text: german('Nächstes Mal suchen wir noch ein Rad für mich. Dann fahren wir zusammen zum See.'),
      },
      { kind: 'line', speaker: 'jana', text: german('{name}, fährst du lieber Fahrrad oder Bus?') },
      {
        kind: 'reply',
        to: 'jana',
        options: [
          german('Ich fahre lieber Fahrrad.'),
          german('Ich fahre lieber mit einem Sofa.'),
          german('Ich gehe immer mit dem Kühlschrank.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wo finden Leo und Jana das Fahrrad?'),
        options: [german('Auf dem Flohmarkt'), german('Im Schwimmbad'), german('In der Schule')],
      },
      {
        kind: 'question',
        prompt: german('Was ist an dem Fahrrad nicht in Ordnung?'),
        options: [
          german('Die Kette ist rostig und die Klingel klingt komisch.'),
          german('Der Rahmen ist aus Papier.'),
          german('Es hat vier Räder zu viel.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was macht Leo in der Werkstatt?'),
        options: [german('Er reinigt die Kette.'), german('Er kauft ein Auto.'), german('Er schläft auf dem Stuhl.')],
      },
      {
        kind: 'question',
        prompt: german('Was macht Jana in der Werkstatt?'),
        options: [german('Sie putzt die Felgen.'), german('Sie kocht Suppe.'), german('Sie malt ein Bild.')],
      },
      {
        kind: 'question',
        prompt: german('Was wollen sie nächstes Mal machen?'),
        options: [
          german('Ein Rad für Leo suchen und zum See fahren'),
          german('Das Fahrrad verkaufen'),
          german('Die Werkstatt schließen'),
        ],
      },
    ],
  },
  {
    id: 'a2-german-nachbarin-katze',
    level: 'a2',
    scene: 'flat',
    cast: ['mia', 'kim'],
    languages: ['de'],
    title: german('Die Katze von Frau Yilmaz'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Mia wohnt in einem alten Haus. Im Erdgeschoss wohnt Frau Yilmaz. Sie hat eine graue Katze namens Pamuk.',
        ),
      },
      { kind: 'line', speaker: 'kim', text: german('Mia, deine Nachbarin sucht ihre Katze. Sie hat überall gerufen.') },
      { kind: 'line', speaker: 'mia', text: german('Pamuk ist bestimmt wieder bei uns. Sie liebt meinen Balkon.') },
      {
        kind: 'narration',
        text: german('Mia und Kim gehen in Mias Wohnung. Auf dem Balkon liegt eine graue Katze im Sonnenschein.'),
      },
      { kind: 'line', speaker: 'kim', mood: 'happy', text: german('Da ist sie! Sie schläft auf einem Handtuch.') },
      { kind: 'line', speaker: 'mia', text: german('Frau Yilmaz hat gesagt, dass Pamuk manchmal auf Reisen geht.') },
      {
        kind: 'narration',
        text: german('Die Katze öffnet ein Auge. Sie steht auf, streckt sich und reibt ihren Kopf an Mias Bein.'),
      },
      { kind: 'line', speaker: 'kim', text: german('Sie hat keine Angst. Sie kennt dich schon gut.') },
      {
        kind: 'narration',
        text: german(
          'Mia trägt die Katze nach unten. Frau Yilmaz öffnet die Tür und lacht: „Ach, du bist wieder bei Mia gewesen!“',
        ),
      },
      { kind: 'line', speaker: 'mia', text: german('Sie war auf meinem Balkon. Möchten Sie einen Kaffee trinken?') },
      {
        kind: 'narration',
        text: german(
          'Sie trinken Kaffee in der Küche von Frau Yilmaz. Pamuk schläft auf einem neuen Kissen, und Kim erzählt eine Geschichte von ihrer Katze.',
        ),
      },
      { kind: 'line', speaker: 'kim', text: german('{name}, hast du ein Haustier?') },
      {
        kind: 'reply',
        to: 'kim',
        options: [
          german('Ja, ich habe einen Hund.'),
          german('Ja, ich habe einen Vogel im Kühlschrank.'),
          german('Nein, Haustiere sind immer aus Metall.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wie heißt die Katze von Frau Yilmaz?'),
        options: [german('Pamuk'), german('Lilith'), german('Berta')],
      },
      {
        kind: 'question',
        prompt: german('Wo findet Mia die Katze?'),
        options: [german('Auf ihrem Balkon'), german('Im Supermarkt'), german('Im Keller')],
      },
      {
        kind: 'question',
        prompt: german('Was macht die Katze, als sie aufwacht?'),
        options: [
          german('Sie reibt ihren Kopf an Mias Bein.'),
          german('Sie springt über das Dach.'),
          german('Sie bellt laut.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was macht Frau Yilmaz, als sie die Katze sieht?'),
        options: [
          german('Sie lacht und freut sich.'),
          german('Sie ruft die Polizei.'),
          german('Sie schließt die Tür.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was machen Mia, Kim und Frau Yilmaz zusammen?'),
        options: [
          german('Sie trinken Kaffee.'),
          german('Sie kaufen ein Fahrrad.'),
          german('Sie fahren in den Urlaub.'),
        ],
      },
    ],
  },
  {
    id: 'a2-german-gewitter-picknick',
    level: 'a2',
    scene: 'park',
    cast: ['kim', 'paul', 'mia'],
    languages: ['de'],
    title: german('Picknick im Gewitter'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Kim, Paul und Mia möchten am Sonntag im Park picknicken. Sie packen Brot, Käse, Tomaten und eine Flasche Limonade ein.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        mood: 'happy',
        text: german('Das Wetter ist schön! Wir suchen eine Wiese unter dem großen Baum.'),
      },
      { kind: 'line', speaker: 'paul', text: german('Ich habe auch einen Kuchen von meiner Mutter mitgebracht.') },
      { kind: 'line', speaker: 'mia', text: german('Perfekt. Aber seht ihr die dunklen Wolken im Westen?') },
      {
        kind: 'narration',
        text: german(
          'Eine halbe Stunde später wird der Himmel grau. Der Wind wird stärker und die Blätter bewegen sich laut.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        mood: 'worried',
        text: german('Oh nein! Es kommt ein Gewitter. Wir müssen schnell packen.'),
      },
      { kind: 'line', speaker: 'paul', text: german('Da hinten ist ein kleiner Pavillon. Wir können dort warten.') },
      {
        kind: 'narration',
        text: german(
          'Sie nehmen die Decke und das Essen und laufen zum Pavillon. Der Regen beginnt genau in diesem Moment.',
        ),
      },
      { kind: 'line', speaker: 'mia', mood: 'surprised', text: german('Wir sind gerade noch rechtzeitig gekommen!') },
      {
        kind: 'line',
        speaker: 'kim',
        mood: 'laughing',
        text: german('Das Picknick ist jetzt drinnen. Das ist auch gemütlich.'),
      },
      {
        kind: 'narration',
        text: german(
          'Im Pavillon setzen sie sich auf die Bank. Sie teilen den Kuchen, und Paul erzählt einen Witz über einen Regenschirm.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: german('Sieh mal! Der Regen wird schwächer. Gleich können wir nach Hause gehen.'),
      },
      { kind: 'line', speaker: 'paul', text: german('{name}, was machst du bei einem Gewitter am liebsten?') },
      {
        kind: 'reply',
        to: 'paul',
        options: [
          german('Ich sitze gern drinnen und trinke Tee.'),
          german('Ich schwimme gern im Regen.'),
          german('Ich fliege mit dem Blitz nach Berlin.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was nehmen Kim, Paul und Mia zum Picknick mit?'),
        options: [
          german('Brot, Käse, Tomaten und Limonade'),
          german('Nur einen alten Schuh'),
          german('Zwei Fahrräder und einen Fernseher'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was bringt Paul von seiner Mutter mit?'),
        options: [german('Einen Kuchen'), german('Ein Zelt'), german('Einen Hund')],
      },
      {
        kind: 'question',
        prompt: german('Warum müssen sie schnell packen?'),
        options: [
          german('Weil ein Gewitter kommt.'),
          german('Weil der Park schließt.'),
          german('Weil Kim Hunger hat.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wohin gehen sie, als der Regen kommt?'),
        options: [german('In einen Pavillon'), german('In ein Kino'), german('In den Zug')],
      },
      {
        kind: 'question',
        prompt: german('Was machen sie im Pavillon?'),
        options: [
          german('Sie teilen den Kuchen und erzählen Witze.'),
          german('Sie schlafen bis zum Morgen.'),
          german('Sie rufen den Wetterdienst an.'),
        ],
      },
    ],
  },
  {
    id: 'b1-german-nachtbus',
    level: 'b1',
    scene: 'station',
    cast: ['leo', 'jana', 'becker'],
    languages: ['de'],
    title: german('Der Nachtbus nach Hause'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Leo und Jana kommen um kurz nach elf aus dem Kino. Der letzte Zug ist gerade weg. Am Bahnhof steht nur noch ein Bus mit der Nummer 47.',
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        text: german('Oh nein. Der Zug fährt nicht mehr. Wie kommen wir jetzt nach Hause?'),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german('Der Bus 47 fährt bis zum Marktplatz. Von dort sind es nur zehn Minuten zu Fuß.'),
      },
      {
        kind: 'narration',
        text: german(
          'Herr Becker sitzt schon an der Haltestelle. Er hat einen Stapel Hefte auf den Knien und wartet auf denselben Bus.',
        ),
      },
      {
        kind: 'line',
        speaker: 'becker',
        text: german('Guten Abend! Der Bus kommt heute leider unregelmäßig. Der Fahrer hat eine Panne gemeldet.'),
      },
      { kind: 'line', speaker: 'leo', text: german('Und wie lange müssen wir warten?') },
      {
        kind: 'line',
        speaker: 'becker',
        text: german('Vielleicht zwanzig Minuten. Setzen Sie sich. Ich habe noch Tee in meiner Thermosflasche.'),
      },
      {
        kind: 'narration',
        text: german(
          'Sie teilen den Tee in drei kleine Becher. Der Bahnhof ist fast leer. Eine Lampe flackert über der Uhr.',
        ),
      },
      { kind: 'line', speaker: 'jana', text: german('Herr Becker, warum sind Sie so spät unterwegs?') },
      {
        kind: 'line',
        speaker: 'becker',
        text: german('Ich habe die Klassenarbeiten fertig korrigiert. Morgen früh muss ich sie zurückgeben.'),
      },
      {
        kind: 'narration',
        text: german(
          'Endlich kommt der Bus. Der Fahrer entschuldigt sich. Innen ist es warm und riecht nach frischem Brot.',
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        mood: 'happy',
        text: german('Das ist der ruhigste Bus, den ich je gesehen habe.'),
      },
      {
        kind: 'line',
        speaker: 'becker',
        text: german(
          'Nachts sieht die Stadt anders aus. Die Schaufenster sind dunkel und die Ampeln leuchten nur für uns.',
        ),
      },
      { kind: 'line', speaker: 'jana', text: german('Genau. Als ob wir durch ein leeres Theater fahren.') },
      {
        kind: 'narration',
        text: german(
          'Am Marktplatz steigen alle drei aus. Herr Becker schenkt ihnen ein Lächeln und geht die dunkle Straße hinunter.',
        ),
      },
      { kind: 'line', speaker: 'jana', text: german('{name}, fährst du nachts lieber Bus oder gehst du zu Fuß?') },
      {
        kind: 'reply',
        to: 'jana',
        options: [
          german('Ich fahre nachts lieber Bus.'),
          german('Ich gehe nachts lieber mit einem Drachen.'),
          german('Ich schlafe immer an der Haltestelle.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Woher kommen Leo und Jana?'),
        options: [german('Aus dem Kino'), german('Aus der Schule'), german('Aus dem Schwimmbad')],
      },
      {
        kind: 'question',
        prompt: german('Warum müssen sie auf den Bus warten?'),
        options: [
          german('Der letzte Zug ist weg.'),
          german('Sie haben kein Geld.'),
          german('Der Bahnhof ist geschlossen.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wen treffen sie an der Haltestelle?'),
        options: [german('Herrn Becker'), german('Robert'), german('Frau Yilmaz')],
      },
      {
        kind: 'question',
        prompt: german('Was macht Herr Becker im Bus?'),
        options: [
          german('Er erzählt von der Stadt bei Nacht.'),
          german('Er schläft sofort ein.'),
          german('Er isst alle Hefte auf.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was passiert am Marktplatz?'),
        options: [
          german('Alle drei steigen aus und gehen nach Hause.'),
          german('Der Bus fährt zurück zum Bahnhof.'),
          german('Sie warten auf einen Zug.'),
        ],
      },
    ],
  },
  {
    id: 'b1-german-lesekreis',
    level: 'b1',
    scene: 'library',
    cast: ['oma', 'kim', 'becker'],
    languages: ['de'],
    title: german('Der Lesekreis im Hinterzimmer'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Oma gibt in der Bücherei ein altes Buch zurück. Als sie es aufschlägt, fällt ein gelber Zettel heraus.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: german('Kim, schau mal. Hier steht: „Donnerstag, 18 Uhr, hinter der letzten Reihe. Bring ein Buch mit.“'),
      },
      {
        kind: 'line',
        speaker: 'kim',
        mood: 'curious',
        text: german('Klingt wie ein Geheimnis. Oma, sollen wir hingehen?'),
      },
      { kind: 'line', speaker: 'oma', mood: 'happy', text: german('Warum nicht? Ich bin neugierig und habe Zeit.') },
      {
        kind: 'narration',
        text: german(
          'Am Donnerstag gehen sie in die Bücherei. Die Uhr zeigt sechs. Hinter der letzten Reihe ist eine schmale Tür.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        text: german('Die Tür war mir nie aufgefallen. Sie ist aus Holz und hat einen kleinen Messinggriff.'),
      },
      {
        kind: 'narration',
        text: german(
          'Herr Becker öffnet die Tür. In dem kleinen Raum stehen zwölf Stühle im Kreis. Auf einem Tisch liegen Tee, Kekse und Bücher.',
        ),
      },
      {
        kind: 'line',
        speaker: 'becker',
        text: german('Willkommen! Ich bin froh, dass Sie den Zettel gefunden haben.'),
      },
      { kind: 'line', speaker: 'oma', text: german('Was ist das für ein Kreis?') },
      {
        kind: 'line',
        speaker: 'becker',
        text: german('Wir lesen jeden Monat ein Buch und sprechen darüber. Niemand muss etwas vorbereiten.'),
      },
      { kind: 'line', speaker: 'kim', text: german('Darf ich auch mitmachen? Ich lese gern Comics und Fantasy.') },
      {
        kind: 'line',
        speaker: 'becker',
        mood: 'happy',
        text: german('Natürlich. Diesen Monat haben wir Kurzgeschichten aus verschiedenen Ländern.'),
      },
      {
        kind: 'narration',
        text: german(
          'Oma setzt sich in den Kreis. Sie liest eine Geschichte über einen alten Leuchtturm vor. Alle hören zu, und danach reden sie lange über Erinnerungen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: german('Das ist schöner als fernzusehen. Hier sprechen die Menschen miteinander.'),
      },
      { kind: 'line', speaker: 'kim', text: german('{name}, liest du lieber allein oder in einer Gruppe?') },
      {
        kind: 'reply',
        to: 'kim',
        options: [
          german('Ich lese lieber in einer Gruppe, wenn wir über die Geschichte sprechen.'),
          german('Ich lese nur Rückseiten von Joghurtbechern.'),
          german('Gruppen machen jedes Buch kaputt.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was findet Oma in dem Buch?'),
        options: [german('Einen gelben Zettel'), german('Eine Fahrkarte'), german('Ein Foto von Kim')],
      },
      {
        kind: 'question',
        prompt: german('Was steht auf dem Zettel?'),
        options: [
          german('Eine Einladung zum Lesekreis am Donnerstag'),
          german('Ein Rezept für Apfelkuchen'),
          german('Eine Warnung vor dem Hausmeister'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wer öffnet die Tür im hinteren Raum?'),
        options: [german('Herr Becker'), german('Oma'), german('Ein Hund')],
      },
      {
        kind: 'question',
        prompt: german('Was macht der Lesekreis?'),
        options: [
          german('Er liest Bücher und spricht darüber.'),
          german('Er verkauft Bücher auf dem Flohmarkt.'),
          german('Er schreibt jeden Abend Prüfungen.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wie fühlt sich Oma im Kreis?'),
        options: [
          german('Sie findet es schöner als fernzusehen.'),
          german('Sie findet es langweilig.'),
          german('Sie möchte sofort gehen.'),
        ],
      },
    ],
  },
  {
    id: 'b1-german-dachboden-fund',
    level: 'b1',
    scene: 'attic',
    cast: ['robert', 'mia'],
    languages: ['de'],
    title: german('Der Fund auf dem Dachboden'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Mia hilft Robert beim Aufräumen. Auf dem Dachboden des alten Hauses stehen Kisten, ein Kinderfahrrad und eine Staubschicht von dreißig Jahren.',
        ),
      },
      { kind: 'line', speaker: 'mia', text: german('Robert, was ist das? Da hinten im Regal steht ein Holzradio.') },
      {
        kind: 'line',
        speaker: 'robert',
        text: german('Das ist ein Röhrenradio. Mein Großvater hat es früher repariert.'),
      },
      {
        kind: 'narration',
        text: german(
          'Mia zieht das Radio aus dem Regal. Das Holz ist dunkel und trocken. Auf der Rückseite klebt ein kleiner Zettel.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'curious',
        text: german('Hier steht: „Für Leo und Robert. Nicht verkaufen.“'),
      },
      {
        kind: 'line',
        speaker: 'robert',
        mood: 'surprised',
        text: german('Leo und Robert? Das sind mein Bruder und ich!'),
      },
      { kind: 'line', speaker: 'mia', text: german('Du hattest einen Bruder?') },
      {
        kind: 'line',
        speaker: 'robert',
        text: german('Ja. Er ist vor vielen Jahren nach Kanada gegangen. Wir haben uns lange nicht gesehen.'),
      },
      {
        kind: 'narration',
        text: german(
          'Robert öffnet die Rückwand. Innen liegt ein Briefumschlag mit einem Foto von zwei Jungen vor dem Haus.',
        ),
      },
      {
        kind: 'line',
        speaker: 'robert',
        mood: 'sad',
        text: german('Das sind wir. Leo und ich. Wir wollten dieses Radio niemals wegwerfen.'),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: german('Können wir das Radio reparieren? Vielleicht spielt es dann wieder.'),
      },
      {
        kind: 'line',
        speaker: 'robert',
        text: german(
          'Das Kabel ist brüchig. Wir brauchen ein neues und eine neue Sicherung. Es wird ein bisschen dauern.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Am Abend ruft Robert seinen Bruder in Kanada an. Sie sprechen zum ersten Mal seit fünf Jahren. Am Ende lachen beide.',
        ),
      },
      { kind: 'line', speaker: 'mia', text: german('Und was passiert mit dem Radio?') },
      {
        kind: 'line',
        speaker: 'robert',
        mood: 'happy',
        text: german('Wir reparieren es zusammen. Leo kommt im Sommer zu Besuch.'),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: german('{name}, hast du einen Gegenstand, der dich an eine Person erinnert?'),
      },
      {
        kind: 'reply',
        to: 'mia',
        options: [
          german('Ja, ein altes Foto von meinem Großvater.'),
          german('Ja, eine Tüte vom Supermarkt.'),
          german('Nein, Gegenstände erinnern sich nie.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was finden Mia und Robert auf dem Dachboden?'),
        options: [german('Ein altes Holzradio'), german('Ein neues Fahrrad'), german('Eine Kiste voller Geld')],
      },
      {
        kind: 'question',
        prompt: german('Was steht auf dem Zettel am Radio?'),
        options: [
          german('„Für Leo und Robert. Nicht verkaufen.“'),
          german('„Bitte sofort wegwerfen.“'),
          german('„Hier wohnt ein Hund.“'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wer ist Leo?'),
        options: [german('Roberts Bruder'), german('Mias Lehrer'), german('Ein Nachbar')],
      },
      {
        kind: 'question',
        prompt: german('Warum ist das Kabel ein Problem?'),
        options: [
          german('Es ist brüchig und muss ersetzt werden.'),
          german('Es ist aus Gold.'),
          german('Es liegt nicht im Haus.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was passiert am Ende der Geschichte?'),
        options: [
          german('Robert ruft seinen Bruder an und Leo kommt im Sommer.'),
          german('Mia kauft ein neues Radio.'),
          german('Robert verkauft den Dachboden.'),
        ],
      },
    ],
  },
  {
    id: 'b2-german-toaster-reparatur',
    level: 'b2',
    scene: 'workshop',
    cast: ['robert', 'mia', 'jana'],
    languages: ['de'],
    title: german('Der Toaster, der bleiben darf'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Im Reparaturcafé der Stadt treffen sich einmal im Monat Freiwillige, um kaputte Dinge wieder in Gang zu bringen. Diesmal bringt Mia einen Toaster mit.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: german(
          'Er schaltet sich nach zehn Sekunden ab und riecht komisch. Ein neuer kostet nur zwölf Euro, aber ich mag ihn.',
        ),
      },
      {
        kind: 'line',
        speaker: 'robert',
        text: german(
          'Zwölf Euro für ein neues Gerät, dreißig für eine Reparatur. Deshalb landet so viel auf dem Müll.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german('Darf ich helfen? Ich habe gestern gelernt, wie man ein Multimeter benutzt.'),
      },
      {
        kind: 'narration',
        text: german(
          'Robert öffnet den Boden des Toasters. Im Inneren ist ein dünnes Kabel geschmolzen. Die anderen Bauteile sehen noch gut aus.',
        ),
      },
      {
        kind: 'line',
        speaker: 'robert',
        text: german('Das Gehäuse ist stabil, der Schalter funktioniert. Nur diese eine Leitung hat versagt.'),
      },
      { kind: 'line', speaker: 'mia', text: german('Warum ist das Kabel geschmolzen?') },
      {
        kind: 'line',
        speaker: 'robert',
        text: german(
          'Es war zu dünn für die Hitze. Viele Geräte werden mit billigen Teilen gebaut, damit man sie nach ein paar Jahren ersetzt.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german(
          'Das nennt man geplante Obsoleszenz. In der EU gibt es inzwischen ein Recht auf Reparatur, aber Ersatzteile sind trotzdem schwer zu bekommen.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Mia sucht in einer Kiste nach einem passenden Kabel. Sie findet eines mit gleicher Länge und Stärke. Robert lötet es ein, Jana prüft den Widerstand.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        mood: 'happy',
        text: german('Der Widerstand ist in Ordnung. Wir können ihn vorsichtig einstecken.'),
      },
      {
        kind: 'narration',
        text: german(
          'Der Toaster brummt leise. Nach zehn Sekunden klickt er, und zwei Scheiben Brot werden goldbraun. Die Menschen im Raum klatschen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'happy',
        text: german('Er funktioniert besser als vorher! Ich verspreche, ihn nie wegen eines Kabels wegzuwerfen.'),
      },
      {
        kind: 'line',
        speaker: 'robert',
        text: german('Und du bringst beim nächsten Mal jemanden mit, der auch etwas reparieren lernen will.'),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: german('{name}, welches Gerät würdest du reparieren lassen, statt es zu ersetzen?'),
      },
      {
        kind: 'reply',
        to: 'mia',
        options: [
          german('Meine alte Kaffeemaschine.'),
          german('Meine leere Zahnpastatube.'),
          german('Meinen kaputten Fernseher, der nie existiert hat.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was bringt Mia ins Reparaturcafé mit?'),
        options: [german('Einen Toaster'), german('Ein Fahrrad'), german('Einen Laptop')],
      },
      {
        kind: 'question',
        prompt: german('Was ist im Toaster kaputt?'),
        options: [
          german('Ein dünnes Kabel ist geschmolzen.'),
          german('Der Stecker fehlt.'),
          german('Das Brot ist zu alt.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Warum werden viele Geräte schnell ersetzt?'),
        options: [
          german('Billige Teile und schwierige Ersatzteile machen Reparaturen teuer.'),
          german('Weil niemand Werkzeug besitzt.'),
          german('Weil neue Geräte verboten sind.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was sagt Jana über die EU?'),
        options: [
          german('Es gibt ein Recht auf Reparatur, aber Ersatzteile sind schwer zu finden.'),
          german('Die EU verbietet alle Toaster.'),
          german('In der EU darf man nichts reparieren.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was passiert am Ende mit dem Toaster?'),
        options: [
          german('Er funktioniert wieder und röstet Brot.'),
          german('Er wird sofort weggeworfen.'),
          german('Mia verkauft ihn für dreißig Euro.'),
        ],
      },
    ],
  },
  {
    id: 'b2-german-inselstrom',
    level: 'b2',
    scene: 'cliffs',
    cast: ['simon', 'oma', 'hans'],
    languages: ['de'],
    title: german('Strom für die Insel'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Die kleine Insel vor der Küste hat ein Problem: Das alte Dieselkraftwerk ist teuer und störanfällig. Nun soll eine Genossenschaft Windräder und Solaranlagen bauen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: german(
          'Der Wind weht hier fast das ganze Jahr. Zwei moderne Windräder könnten den halben Strombedarf decken.',
        ),
      },
      {
        kind: 'line',
        speaker: 'hans',
        text: german(
          'Und im Winter, wenn es dunkel und windstill ist? Dann brauchen wir trotzdem Strom für die Heizung.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: german('Speicher sind teuer. Aber ohne Speicher bleibt die Insel im Winter von Diesel abhängig.'),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: german(
          'Man könnte die Batterien mit dem Festland teilen. Ein Seekabel ist bereits vorhanden, nur zu schwach für den gesamten Bedarf.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Am Abend treffen sich die Bewohner in der alten Schule. Die Stimmung ist gespalten: Die einen fürchten steigende Kosten, die anderen sehen eine Chance für die Zukunft.',
        ),
      },
      {
        kind: 'line',
        speaker: 'hans',
        text: german(
          'Meine Familie lebt seit Generationen vom Fischfang. Wir kennen den Wind und das Meer. Aber wir haben kein Geld für große Investitionen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: german(
          'Deshalb soll es eine Genossenschaft werden. Jeder kann Anteile kaufen, und wer wenig hat, zahlt weniger ein.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: german(
          'Die Gemeinde kann außerdem Fördermittel beantragen. Die Anlagen gehören dann den Menschen hier, nicht einem Konzern auf dem Festland.',
        ),
      },
      {
        kind: 'line',
        speaker: 'hans',
        mood: 'curious',
        text: german('Und wer repariert die Windräder, wenn ein Sturm sie beschädigt?'),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: german(
          'Zwei junge Leute aus dem Dorf können eine Ausbildung machen. Die Genossenschaft bezahlt sie, wenn sie dafür auf der Insel bleiben.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Nach drei Stunden Abstimmung nimmt die Versammlung den Plan an. Ein Jahr später drehen sich die ersten Windräder über den Klippen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'hans',
        mood: 'happy',
        text: german('Ich hätte nie gedacht, dass ich noch erlebe, wie die Insel ihren eigenen Strom macht.'),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: german('Und der Dieselgenerator wird zum Denkmal. Die Kinder dürfen ihn im Sommer besichtigen.'),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: german('{name}, würdest du in eine solche Energiegenossenschaft investieren?'),
      },
      {
        kind: 'reply',
        to: 'simon',
        options: [
          german('Ja, wenn ich den Nutzen für die Insel sehe.'),
          german('Nein, ich kaufe nur noch Kerzen.'),
          german('Nur wenn der Strom aus Käse hergestellt wird.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was ist das Problem der Insel?'),
        options: [
          german('Das alte Dieselkraftwerk ist teuer und veraltet.'),
          german('Die Insel hat zu viel Strom.'),
          german('Es gibt keine Straßen auf der Insel.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was schlägt Simon für den Winter vor?'),
        options: [
          german('Batterien mit dem Festland teilen und ein Seekabel verbessern'),
          german('Die Insel im Winter verlassen'),
          german('Kohle aus dem Meer holen'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Warum ist Hans skeptisch?'),
        options: [
          german('Seine Familie hat wenig Geld für große Investitionen.'),
          german('Er glaubt nicht an Elektrizität.'),
          german('Er möchte die Insel verkaufen.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was geschieht mit den Windrädern?'),
        options: [
          german('Sie gehören der Genossenschaft der Inselbewohner.'),
          german('Sie gehören einem Konzern auf dem Festland.'),
          german('Sie werden nie gebaut.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was passiert ein Jahr später?'),
        options: [
          german('Die ersten Windräder drehen sich über den Klippen.'),
          german('Die Insel wird evakuiert.'),
          german('Der Dieselgenerator wird verkauft.'),
        ],
      },
    ],
  },
  {
    id: 'b2-german-theaterprobe',
    level: 'b2',
    scene: 'town',
    cast: ['sabine', 'becker', 'kumar'],
    languages: ['de'],
    title: german('Theater in der Bäckerei'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Das kleine Stadttheater bereitet ein Stück über die Geschichte der Stadt vor. Sabine spielt die Bürgermeisterin, Herr Becker den Chronisten und Kumar den jungen Erfinder.',
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: german(
          'Die Aufführung ist für Samstag geplant. Aber die Stadt hat die Heizung im Saal abgestellt, um Energie zu sparen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'becker',
        text: german('Ohne Heizung können wir das Stück nicht aufführen. Die Zuschauer würden im Mantel sitzen.'),
      },
      {
        kind: 'line',
        speaker: 'kumar',
        text: german('Und die Bühne ist zu dunkel für die Kostüme. Zwei Scheinwerfer sind kaputt.'),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: german('Wir haben kein Geld für neue Technik. Die Förderung wurde dieses Jahr gekürzt.'),
      },
      {
        kind: 'line',
        speaker: 'becker',
        text: german(
          'Dann muss das Stück eben anders aussehen. Vielleicht passt eine schlichte Bühne sogar besser zu unserer Zeit.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kumar',
        mood: 'curious',
        text: german('Wie wäre es mit Laternen? Wir könnten auf dem Platz vor dem Rathaus spielen.'),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: german('Im Winter? Das ist zu kalt für die Schauspieler und das Publikum.'),
      },
      {
        kind: 'line',
        speaker: 'kumar',
        text: german('Dann fragen wir die Bäckerei nebenan. Ihr hinterer Raum ist groß und warm.'),
      },
      {
        kind: 'narration',
        text: german(
          'Sie gehen zu dritt zur Bäckerei. Die Bäckerin hört sich den Plan an und lacht: „Spielen dürft ihr hier, aber nur bis Mitternacht.“',
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        mood: 'happy',
        text: german('Das ist wunderbar! Wir bauen die Bühne aus Mehlkästen und einer alten Tür.'),
      },
      {
        kind: 'line',
        speaker: 'becker',
        text: german(
          'Und die Beleuchtung übernehmen die Ofenfenster. Das Feuer im Ofen flackert wie ein Scheinwerfer.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Am Samstag sitzen achtzig Menschen zwischen Brotregalen und Ofenwärme. Als das Stück zu Ende ist, riechen sie nicht nur Theaterluft, sondern auch frisches Brot.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kumar',
        mood: 'happy',
        text: german('Das war die beste Vorstellung unseres Lebens. Die Zuschauer haben nicht einmal gefroren.'),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: german('Vielleicht sollten wir öfter ohne Bühne spielen. Das Theater kommt zu den Menschen.'),
      },
      {
        kind: 'line',
        speaker: 'becker',
        text: german('Wo würdest du ein Theaterstück aufführen, wenn es keine Bühne gäbe?'),
      },
      {
        kind: 'reply',
        to: 'becker',
        options: [
          german('In einer Bibliothek zwischen den Regalen.'),
          german('In einem Aufzug ohne Knöpfe.'),
          german('Auf einem Fahrrad, das rückwärts fährt.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Warum kann die Aufführung nicht im Stadttheater stattfinden?'),
        options: [
          german('Die Heizung ist abgestellt und Scheinwerfer sind kaputt.'),
          german('Der Saal ist zu klein.'),
          german('Die Schauspieler haben keine Kostüme.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was schlägt Kumar zuerst vor?'),
        options: [
          german('Das Stück auf dem Platz vor dem Rathaus zu spielen'),
          german('Das Theater im Sommer zu schließen'),
          german('Die Eintrittskarten zu erhöhen'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wo findet die Aufführung dann statt?'),
        options: [german('Im hinteren Raum der Bäckerei'), german('In der Schule von Herrn Becker'), german('Im Park')],
      },
      {
        kind: 'question',
        prompt: german('Woraus bauen sie die Bühne?'),
        options: [
          german('Aus Mehlkästen und einer alten Tür'),
          german('Aus Autobatterien'),
          german('Aus Büchern der Bibliothek'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was ist am Samstag besonders?'),
        options: [
          german('Die Vorstellung riecht nach frischem Brot und es ist warm.'),
          german('Niemand kommt zur Vorstellung.'),
          german('Der Ofen explodiert.'),
        ],
      },
    ],
  },
  {
    id: 'c1-german-woerterbuchstreit',
    level: 'c1',
    scene: 'library',
    cast: ['becker', 'jana'],
    languages: ['de'],
    title: german('Der Streit ums Wörterbuch'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'In der Stadtbibliothek diskutiert ein kleiner Kreis über die neue Ausgabe des großen Wörterbuchs. Auf dem Tisch liegt ein Band mit fast zweitausend Seiten.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german('Warum druckt man so ein Buch noch? Niemand trägt zweitausend Seiten in der Tasche.'),
      },
      {
        kind: 'line',
        speaker: 'becker',
        text: german('Weil ein Wörterbuch nicht nur ein Nachschlagewerk ist. Es ist ein Gedächtnis der Sprache.'),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german(
          'Aber die Sprache verändert sich schneller als jede Druckauflage. Letztes Jahr habe ich „ghosten“ nur auf Social Media gelesen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'becker',
        text: german(
          'Genau deshalb gibt es die Onlineausgabe. Sie wird viermal im Jahr aktualisiert. Der gedruckte Band zeigt dagegen einen festen Stand.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        mood: 'curious',
        text: german('Und wer entscheidet, was aufgenommen wird? Ist das nicht eine Machtfrage?'),
      },
      {
        kind: 'line',
        speaker: 'becker',
        text: german(
          'Selbstverständlich. Wer ein Wörterbuch macht, wählt aus. Aber die Redaktion dokumentiert ihre Kriterien inzwischen öffentlich.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german(
          'Trotzdem finde ich es merkwürdig, dass Wörter wie „Lügenpresse“ oder „auf Augenhöhe“ so verschieden behandelt werden.',
        ),
      },
      {
        kind: 'line',
        speaker: 'becker',
        text: german(
          'Ein Wörterbuch beschreibt Gebrauch, es empfiehlt ihn nicht. Gerade das macht den Unterschied zwischen Dokumentation und Propaganda aus.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german('Aber wenn ein Wort nur als abwertend markiert wird, verschwindet es nicht aus der Sprache.'),
      },
      {
        kind: 'line',
        speaker: 'becker',
        text: german(
          'Nein, es verschwindet nicht. Es wird sichtbarer. Die Markierung sagt dem Leser, wie das Wort wirkt.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Eine Studentin in der ersten Reihe meldet sich. Sie fragt, ob Dialektwörter in ein Standardwörterbuch gehören.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german('Auf jeden Fall! Mein Großvater sagt „Moin“ auch am Abend. Das ist kein Fehler, sondern Region.'),
      },
      {
        kind: 'line',
        speaker: 'becker',
        mood: 'happy',
        text: german('Dann sind wir uns einig: Das Wörterbuch ist keine Mauer, sondern eine Karte mit vielen Wegen.'),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german('{name}, welches neue Wort würdest du in ein Wörterbuch aufnehmen?'),
      },
      {
        kind: 'reply',
        to: 'jana',
        options: [
          german('Ein Wort aus meiner Familie, das nur wir benutzen.'),
          german('Ein Wort, das ich gerade erfunden habe und niemand kennt.'),
          german('Keines, Wörter müssen mindestens hundert Jahre alt sein.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Worüber diskutieren Becker und Jana?'),
        options: [
          german('Über die neue Ausgabe eines Wörterbuchs'),
          german('Über ein Theaterstück'),
          german('Über den Fahrplan der Bahn'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Warum hält Becker ein gedrucktes Wörterbuch für wichtig?'),
        options: [
          german('Es ist ein Gedächtnis der Sprache.'),
          german('Es kann nicht aktualisiert werden.'),
          german('Es ist billiger als Papier.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wie oft wird die Onlineausgabe aktualisiert?'),
        options: [german('Viermal im Jahr'), german('Einmal pro Jahrhundert'), german('Jeden Tag um Mitternacht')],
      },
      {
        kind: 'question',
        prompt: german('Was sagt Becker über abwertende Wörter?'),
        options: [
          german('Die Markierung macht sichtbar, wie sie wirken.'),
          german('Sie dürfen nicht vorkommen.'),
          german('Sie werden durch schönere Wörter ersetzt.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Womit vergleicht Becker das Wörterbuch am Ende?'),
        options: [
          german('Mit einer Karte mit vielen Wegen'),
          german('Mit einer Mauer'),
          german('Mit einem leeren Heft'),
        ],
      },
    ],
  },
  {
    id: 'c1-german-kaufhaus',
    level: 'c1',
    scene: 'square',
    cast: ['simon', 'oma'],
    languages: ['de'],
    title: german('Was wird aus dem Kaufhaus?'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Das Kaufhaus am Marktplatz wurde 1968 eröffnet. Heute stehen die Rolltreppen still, und die Fassade aus Beton ist grau geworden. Nun soll das Gebäude abgerissen werden.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: german(
          'Es ist ein typisches Beispiel der Nachkriegsmoderne. Die klare Struktur und die großen Fenster waren damals ein Zeichen von Fortschritt.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: german(
          'Ich habe dort mein erstes Kleid gekauft. Aber ich verstehe auch, dass niemand mehr in diesen Hallen einkaufen will.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: german(
          'Ein Abriss wäre billiger als eine Sanierung, sagt der Investor. Aber die Betonherstellung für einen Neubau verursacht enorme Emissionen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: german(
          'Und was passiert mit all den Geschichten? In den oberen Etagen gab es ein Café mit Blick auf den Platz.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: german(
          'Denkmalschützer schlagen vor, das Gebäude umzubauen. Die Tragstruktur ist stabil, und die großen Räume könnten zu Wohnungen werden.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        mood: 'curious',
        text: german('Wohnungen mitten in der Stadt? Das klingt gut, aber wer soll die Mieten bezahlen?'),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: german(
          'Genossenschaften wären eine Möglichkeit. Die Stadt könnte das Grundstück günstig abgeben, wenn dauerhaft bezahlbare Wohnungen entstehen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: german(
          'Und der Platz? Früher war er offen und hell. Mit einem neuen Hochhaus würde er den halben Tag im Schatten liegen.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Am Abend findet im Gemeindesaal eine Podiumsdiskussion statt. Der Investor sitzt links, eine Architektin rechts, und in der Mitte schweigt der Bürgermeister lange.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: german(
          'Wir müssen ehrlich sein: Eine Sanierung kostet zunächst mehr als ein Abriss. Aber über vierzig Jahre gerechnet kann sie günstiger sein.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: german('Und ein Neubau hat noch nie jemandem eine Erinnerung zurückgegeben.'),
      },
      {
        kind: 'narration',
        text: german(
          'Die Architektin zeigt Pläne mit einer offenen Erdgeschosszone, Werkstätten und einem Dachgarten. Ein Teil der alten Fassade bleibt erhalten.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        mood: 'happy',
        text: german(
          'Eine Mischung aus Erhalt und Neubau. Das ist kein fauler Kompromiss, sondern die schwierigere Aufgabe.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: german('{name}, würdest du das alte Kaufhaus lieber erhalten oder abreißen?'),
      },
      {
        kind: 'reply',
        to: 'oma',
        options: [
          german('Ich würde es umbauen und weiter nutzen.'),
          german('Ich würde es in einem Tag sprengen.'),
          german('Ich würde es mit Luftballons wegziehen.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wann wurde das Kaufhaus eröffnet?'),
        options: [german('1968'), german('1918'), german('2008')],
      },
      {
        kind: 'question',
        prompt: german('Was schlägt der Investor vor?'),
        options: [german('Abriss und Neubau'), german('Umbau zu Wohnungen'), german('Ein Denkmal daraus zu machen')],
      },
      {
        kind: 'question',
        prompt: german('Was argumentiert Simon gegen einen Neubau?'),
        options: [
          german('Die Betonherstellung verursacht viele Emissionen.'),
          german('Neubauten sind immer hässlich.'),
          german('Es gibt zu wenig Baustellen.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was schlagen Denkmalschützer vor?'),
        options: [
          german('Umbau zu Wohnungen mit bezahlbaren Mieten'),
          german('Abriss ohne Ersatz'),
          german('Verkauf ins Ausland'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was schlägt die Architektin vor?'),
        options: [
          german('Mischung aus Erhalt und Neubau mit offener Erdgeschosszone'),
          german('Nur einen Parkplatz auf dem Platz'),
          german('Ein Hochhaus aus Holz ohne Fenster'),
        ],
      },
    ],
  },
  {
    id: 'c1-german-pflege',
    level: 'c1',
    scene: 'home',
    cast: ['selma', 'oma', 'mia'],
    languages: ['de'],
    title: german('Zwei Stunden mehr'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Selma arbeitet als Pflegekraft in einem ambulanten Dienst. An diesem Morgen besucht sie Oma, die nach einer Operation Unterstützung braucht.',
        ),
      },
      { kind: 'line', speaker: 'selma', text: german('Guten Morgen! Wie haben Sie geschlafen?') },
      {
        kind: 'line',
        speaker: 'oma',
        text: german('Die Nacht war lang. Meine Hüfte schmerzt, und ich habe erst um vier Uhr geschlafen.'),
      },
      {
        kind: 'line',
        speaker: 'selma',
        text: german(
          'Ich helfe Ihnen beim Waschen und wechsle den Verband. Danach mache ich noch Frühstück, wenn Sie möchten.',
        ),
      },
      { kind: 'line', speaker: 'mia', text: german('Ich bin heute Morgen auch da. Ich kann kochen und einkaufen.') },
      {
        kind: 'line',
        speaker: 'selma',
        text: german('Das ist eine große Hilfe. Offiziell habe ich für diesen Besuch zwanzig Minuten.'),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'curious',
        text: german('Zwanzig Minuten für Waschen, Verband und Medikamente?'),
      },
      {
        kind: 'line',
        speaker: 'selma',
        text: german(
          'Manchmal sind es fünfundzwanzig. Wir dokumentieren jede Minute, und trotzdem bleibt die Zeit oft zu knapp.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: german(
          'Früher hatte die Pflege mehr Ruhe. Heute klingelt das Telefon, während sie mir die Strümpfe anzieht.',
        ),
      },
      {
        kind: 'line',
        speaker: 'selma',
        text: german(
          'Die Bürokratie frisst tatsächlich Kraft. Für jeden Besuch gibt es ein Formular, und viele Kollegen arbeiten in ihrer Pause weiter.',
        ),
      },
      { kind: 'line', speaker: 'mia', text: german('Warum werden nicht mehr Stellen geschaffen?') },
      {
        kind: 'line',
        speaker: 'selma',
        text: german(
          'Weil die Kassen nach Minuten bezahlen, nicht nach Bedarf. Eine gute Pflege lässt sich aber nicht in Minuten messen.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Selma hilft Oma in den Sessel. Sie nimmt sich zwei Minuten mehr Zeit, um zuzuhören, wie Oma von ihrem verstorbenen Mann erzählt.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        mood: 'happy',
        text: german('Danke, dass Sie nicht gleich wieder gehen. Das bedeutet mir viel.'),
      },
      {
        kind: 'line',
        speaker: 'selma',
        text: german('Das sollte selbstverständlich sein. Nur steht es leider auf keinem Formular.'),
      },
      { kind: 'line', speaker: 'mia', text: german('{name}, was würdest du ändern, damit Pflege mehr Zeit bekommt?') },
      {
        kind: 'reply',
        to: 'mia',
        options: [
          german('Weniger Bürokratie und mehr Personal vor Ort.'),
          german('Alle Patienten sollen schneller sprechen.'),
          german('Die Uhr abschaffen, aber nur am Sonntag.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Warum besucht Selma Oma?'),
        options: [
          german('Oma braucht nach einer Operation Unterstützung.'),
          german('Oma feiert Geburtstag.'),
          german('Selma möchte ein Rezept holen.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wie lange hat Selma offiziell für den Besuch?'),
        options: [german('Zwanzig Minuten'), german('Zwei Stunden'), german('Einen ganzen Tag')],
      },
      {
        kind: 'question',
        prompt: german('Was kritisiert Oma an der heutigen Pflege?'),
        options: [
          german('Es bleibt zu wenig Ruhe.'),
          german('Die Pflegekräfte kommen nie.'),
          german('Es gibt zu viel Kuchen.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Warum gibt es nicht mehr Stellen laut Selma?'),
        options: [
          german('Die Kassen bezahlen nach Minuten, nicht nach Bedarf.'),
          german('Niemand möchte Pflegekraft werden.'),
          german('Es gibt keine Patienten mehr.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was macht Selma am Ende der Szene?'),
        options: [
          german('Sie nimmt sich zwei Minuten mehr Zeit zum Zuhören.'),
          german('Sie verlässt sofort das Haus.'),
          german('Sie schreibt ein neues Formular.'),
        ],
      },
    ],
  },
  {
    id: 'c2-german-stille-post',
    level: 'c2',
    scene: 'library',
    cast: ['oma', 'kim'],
    languages: ['de'],
    title: german('Die stille Post'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Zwischen den Seiten eines alten Reiseberichts findet Kim einen gefalteten Brief. Die Tinte ist verblasst, und auf dem Umschlag steht nur ein Vorname: „An Elisabeth“.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        text: german('Oma, schau. Der Brief steckt seit Jahrzehnten in diesem Buch. Sollen wir ihn öffnen?'),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: german(
          'Er ist nicht an uns gerichtet. Aber vielleicht ist Elisabeth längst gegangen, und dann wäre es schade, wenn niemand die Worte liest.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        text: german('Er ist nicht versiegelt. Vielleicht hat ihn jemand absichtlich als Lesezeichen benutzt.'),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: german('Dann lesen wir ihn leise, wie man eine Postkarte liest, die auf dem Tisch offen liegt.'),
      },
      {
        kind: 'narration',
        text: german(
          'Kim faltet das Papier auseinander. Der Brief beschreibt einen Sommer am Meer, eine Fähre im Nebel und ein Versprechen, das nie eingelöst wurde.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        mood: 'curious',
        text: german('Am Ende steht: „Wenn du das liest, pflanze einen Baum für mich.“ Kein Absender, kein Datum.'),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: german('Ein merkwürdiger Wunsch. Aber vielleicht war ein Baum das Einzige, was sicher wachsen würde.'),
      },
      {
        kind: 'line',
        speaker: 'kim',
        text: german(
          'Sollen wir einen Baum pflanzen? Wir wissen nicht einmal, ob Elisabeth den Brief je bekommen hat.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: german(
          'Vielleicht ist das nicht die Frage. Der Brief ist eine Bitte, die ihren Weg verloren hat. Wir können ihr einen neuen Weg geben.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Sie fragen in der Bücherei nach. Niemand kennt Elisabeth. Doch die Bibliothekarin erzählt, dass früher viele Bücher aus privaten Nachlässen kamen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        text: german('Dann stammt das Buch vielleicht aus dem Nachlass einer Familie, die hier gelebt hat.'),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: german(
          'Ein Baum im Park wäre ein Anfang. Und wir schreiben einen zweiten Brief, der erklärt, wie es dazu kam.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Im Herbst setzen Oma und Kim einen jungen Ahorn in die Erde. Kim legt den Brief in einer Metallkapsel an den Wurzeln bei.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        mood: 'happy',
        text: german('Jetzt wächst nicht nur ein Baum. Auch die Geschichte bekommt eine Fortsetzung.'),
      },
      {
        kind: 'line',
        speaker: 'kim',
        text: german('{name}, wenn du einen Brief an die Zukunft schreiben würdest, was würdest du hineinlegen?'),
      },
      {
        kind: 'reply',
        to: 'kim',
        options: [
          german('Einen Wunsch für die Menschen, die hier leben werden.'),
          german('Eine Liste meiner Lieblingssocken.'),
          german('Nur ein leeres Blatt, damit niemand enttäuscht wird.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was findet Kim in dem alten Buch?'),
        options: [german('Einen Brief an Elisabeth'), german('Ein Foto von Oma'), german('Eine Fahrkarte nach Rom')],
      },
      {
        kind: 'question',
        prompt: german('Was steht am Ende des Briefes?'),
        options: [
          german('„Wenn du das liest, pflanze einen Baum für mich.“'),
          german('„Bitte bringe das Buch zurück.“'),
          german('„Rufe mich morgen um acht an.“'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was machen Oma und Kim im Herbst?'),
        options: [
          german('Sie pflanzen einen Ahorn und legen den Brief an die Wurzeln.'),
          german('Sie verkaufen das Buch auf dem Flohmarkt.'),
          german('Sie werfen den Brief in den Fluss.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Warum legt Kim den Brief an die Wurzeln?'),
        options: [
          german('Damit die Geschichte eine Fortsetzung bekommt.'),
          german('Weil der Brief sonst nasse Füße bekommt.'),
          german('Weil die Erde den Brief lesen soll.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was sagt Oma über die Bitte des Briefes?'),
        options: [
          german('Der Brief ist eine Bitte, die ihren Weg verloren hat.'),
          german('Der Brief ist eine Lüge.'),
          german('Der Brief gehört der Bibliothek.'),
        ],
      },
    ],
  },
  {
    id: 'c2-german-letzte-faehre',
    level: 'c2',
    scene: 'beach',
    cast: ['hans', 'paul', 'sabine'],
    languages: ['de'],
    title: german('Die letzte Fähre'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Seit hundert Jahren verbindet eine kleine Fähre die Insel mit dem Festland. In einer Woche wird eine Brücke eröffnet, und die letzte Überfahrt findet an einem stürmischen Abend statt.',
        ),
      },
      {
        kind: 'line',
        speaker: 'hans',
        text: german(
          'Das Wetter ist schlechter als angesagt. Wir warten noch zehn Minuten und fahren dann, wenn der Wind nicht stärker wird.',
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: german(
          'Die letzten Gäste sitzen im Warteraum. Eine Frau sagt, sie habe Angst um ihre Katze, die im Auto schläft.',
        ),
      },
      {
        kind: 'line',
        speaker: 'paul',
        text: german(
          'Die Fähre ist alt, aber sie hat schon schlimmere Stürme gesehen. Ich bin als Kind oft mit ihr gefahren.',
        ),
      },
      {
        kind: 'line',
        speaker: 'hans',
        text: german(
          'Damals gab es noch keinen Autoverkehr auf dem Deck. Heute müssen wir jedes Fahrzeug besonders sichern.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Die Mannschaft prüft die Rampen und die Rettungsringe. Der Wind peitscht das Regenwasser gegen die Fenster des Steuerhauses.',
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: german('Kapitän, wenn Sie entscheiden, nicht zu fahren, versteht das jeder. Niemand will ein Risiko.'),
      },
      {
        kind: 'line',
        speaker: 'hans',
        text: german(
          'Die Brücke wartet nicht auf uns. Aber das Meer auch nicht. Ich fahre nur, wenn die Sicht reicht.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Für kurze Zeit öffnet sich der Himmel über dem Horizont. Die Lichter des Festlands werden sichtbar, und Hans nickt.',
        ),
      },
      {
        kind: 'line',
        speaker: 'hans',
        text: german('Wir fahren. Jeder bleibt an seinem Platz, und auf dem Deck geht niemand ohne Weste.'),
      },
      {
        kind: 'narration',
        text: german(
          'Die Fähre legt ab. Die Wellen heben den Bug, und der alte Motor arbeitet ruhig und gleichmäßig. Sabine hält sich am Geländer fest.',
        ),
      },
      {
        kind: 'line',
        speaker: 'paul',
        text: german('Sieh die Lichter der Fischerboote. Sie begleiten uns ein Stück des Weges.'),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: german('Als Kind dachte ich immer, die Fähre schwimme zwischen zwei Welten.'),
      },
      {
        kind: 'narration',
        text: german(
          'Nach dreißig Minuten läuft die Fähre in den Hafen ein. Auf dem Kai warten Menschen mit Laternen und heißen Getränken. Als die Rampe fällt, klatschen die Passagiere.',
        ),
      },
      {
        kind: 'line',
        speaker: 'hans',
        mood: 'happy',
        text: german(
          'Die letzte Überfahrt ist geschafft. Morgen fahren die Autos über die Brücke, und wir werden das Boot pflegen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'paul',
        text: german('Vielleicht wird die Fähre wieder ein Ausflugsboot für Schulklassen.'),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: german('{name}, würdest du lieber über eine Brücke fahren oder mit einer Fähre übersetzen?'),
      },
      {
        kind: 'reply',
        to: 'sabine',
        options: [
          german('Mit der Fähre, weil man das Wasser spürt.'),
          german('Lieber über die Brücke, weil es schneller geht.'),
          german('Ich fahre lieber mit dem Zug.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was wird in einer Woche eröffnet?'),
        options: [german('Eine Brücke'), german('Ein Flughafen'), german('Ein Bahnhof')],
      },
      {
        kind: 'question',
        prompt: german('Warum zögert Hans mit der Abfahrt?'),
        options: [
          german('Das Wetter ist schlechter als angesagt.'),
          german('Der Motor fehlt.'),
          german('Die Passagiere schlafen.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wann entscheidet Hans zu fahren?'),
        options: [
          german('Als die Sicht zum Festland kurz besser wird.'),
          german('Als die Brücke einstürzt.'),
          german('Als alle Passagiere aussteigen.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was machen die Fischerboote?'),
        options: [
          german('Sie begleiten die Fähre ein Stück.'),
          german('Sie versperren den Hafen.'),
          german('Sie ziehen die Brücke um.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was schlägt Paul für die Zukunft der Fähre vor?'),
        options: [
          german('Sie als Ausflugsboot für Schulklassen zu nutzen'),
          german('Sie sofort zu verbrennen'),
          german('Sie auf die Brücke zu stellen'),
        ],
      },
    ],
  },
  {
    id: 'c2-german-gluecksindex',
    level: 'c2',
    scene: 'town',
    cast: ['banker', 'wirt', 'simon'],
    languages: ['de'],
    title: german('Der Glücksindex'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Die Stadt hat ein Forschungsinstitut beauftragt, einen Glücksindex zu entwickeln. Ab nächstem Jahr sollen Haushaltsbefragungen, Verkehrsdaten und Grünflächen in eine einzige Zahl einfließen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: german(
          'Der Index ist methodisch sauber. Wir messen Zufriedenheit, Gesundheit, Zeit für Familie und das Vertrauen in die Nachbarschaft.',
        ),
      },
      {
        kind: 'line',
        speaker: 'banker',
        text: german(
          'Und was macht man mit dieser Zahl? Investoren mögen Kennzahlen. Eine Stadt mit hohem Glücksindex wird attraktiver.',
        ),
      },
      {
        kind: 'line',
        speaker: 'wirt',
        text: german(
          'Genau das ist der Unsinn. Meine Gäste kommen nicht wegen einer Zahl an die Theke. Sie kommen, weil sie jemanden kennen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: german(
          'Aber ohne Messung übersehen wir Probleme. Ein hoher Durchschnitt kann verbergen, dass eine ganze Straße vergessen wurde.',
        ),
      },
      {
        kind: 'line',
        speaker: 'wirt',
        text: german('Dann fragt die Menschen in der Straße. Dafür braucht man keine Rangliste.'),
      },
      {
        kind: 'line',
        speaker: 'banker',
        text: german(
          'Eine Rangliste schafft Vergleichbarkeit. Wenn eine Stadt besser abschneidet, kann sie daraus politischen Druck machen.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Simon legt eine Karte auf den Tisch. Sie zeigt die Stadt in Farben: Grün für hohe Zufriedenheit, Rot für niedrige Werte. Die Innenstadt leuchtet hell, die Außenbezirke wirken blass.',
        ),
      },
      {
        kind: 'line',
        speaker: 'wirt',
        text: german(
          'Siehst du? Die Karte bestätigt nur, was jeder weiß. Wer Geld und Zeit hat, wohnt im Grünen. Die anderen kämpfen mit der Miete.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: german('Wenigstens wird dieser Unterschied sichtbar. Bisher wurde er nur gefühlt.'),
      },
      {
        kind: 'line',
        speaker: 'banker',
        text: german('Und was heißt sichtbar? Eine Statistik kann man fälschen, auswählen, schönreden.'),
      },
      {
        kind: 'line',
        speaker: 'wirt',
        text: german(
          'Jede Zahl ist eine Geschichte mit versteckten Annahmen. Die Frage ist, wer die Geschichte erzählt.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Am Ende beschließt der Stadtrat einen Kompromiss: Der Index wird veröffentlicht, aber nur mit einem Bericht, der die Methode und die Abweichungen offenlegt.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: german('Zusätzlich wird jedes Jahr eine Zufallsgruppe gefragt, was ihr Leben konkret verbessern würde.'),
      },
      {
        kind: 'line',
        speaker: 'banker',
        mood: 'happy',
        text: german('Einverstanden. Zahlen sind ein Fernrohr, kein Urteil.'),
      },
      {
        kind: 'line',
        speaker: 'wirt',
        text: german('Und ein gutes Gespräch bleibt trotzdem manchmal besser als jedes Fernrohr.'),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: german('{name}, was gehört für dich zu einem guten Leben in einer Stadt?'),
      },
      {
        kind: 'reply',
        to: 'simon',
        options: [
          german('Zeit für Freunde und ein Ort, an dem man sich kennt.'),
          german('Ein Parkplatz direkt vor der Haustür und sonst nichts.'),
          german('Eine möglichst hohe Zahl in der Zeitung.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was soll der Glücksindex messen?'),
        options: [
          german('Zufriedenheit, Gesundheit, Zeit und Vertrauen'),
          german('Nur das Einkommen der Stadt'),
          german('Nur die Zahl der Autos'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was kritisiert der Wirt an der Idee?'),
        options: [
          german('Eine Zahl ersetzt keine echten Begegnungen.'),
          german('Die Befragung dauert zu lange.'),
          german('Er mag keine Karten.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was zeigt die Karte der Stadt?'),
        options: [
          german('Große Unterschiede zwischen Innenstadt und Außenbezirken'),
          german('Überall denselben Wert'),
          german('Nur Wälder außerhalb der Stadt'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was fürchtet der Banker an Statistiken?'),
        options: [
          german('Dass sie gefälscht oder schöngeredet werden.'),
          german('Dass sie zu viele Farben haben.'),
          german('Dass niemand sie lesen kann.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was beschließt der Stadtrat?'),
        options: [
          german('Den Index mit einem Bericht über Methode und Abweichungen zu veröffentlichen'),
          german('Den Index zu verbieten'),
          german('Nur noch mit dem Wirt zu sprechen'),
        ],
      },
    ],
  },
  {
    id: 'a1-german-kuchenbus',
    level: 'a1',
    scene: 'station',
    cast: ['mia', 'oma'],
    languages: ['de'],
    title: german('Der Kuchen im Bus'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Mia hat einen Apfelkuchen gebacken. Sie möchte den Kuchen zu ihrer Freundin Lena bringen. Oma begleitet sie zur Bushaltestelle.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: german('Der Kuchen sieht sehr gut aus. Aber halte die Dose fest, der Bus fährt schnell um die Ecke.'),
      },
      { kind: 'line', speaker: 'mia', text: german('Keine Sorge, Oma. Ich halte die Dose mit beiden Händen.') },
      {
        kind: 'narration',
        text: german('Der Bus kommt. Mia und Oma steigen ein. Eine Frau mit einem großen Hund sitzt neben der Tür.'),
      },
      { kind: 'line', speaker: 'oma', text: german('Guten Morgen! Fährt dieser Bus zum Marktplatz?') },
      {
        kind: 'narration',
        text: german('Der Fahrer nickt. Der Bus fährt los. Mia sieht aus dem Fenster und summt ein Lied.'),
      },
      {
        kind: 'narration',
        text: german(
          'Plötzlich bremst der Bus. Die Kuchendose rutscht von Mias Knien. Oma fängt sie mit einer Hand auf.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'surprised',
        text: german('Oma! Das war schnell! Ist der Kuchen noch ganz?'),
      },
      {
        kind: 'line',
        speaker: 'oma',
        mood: 'laughing',
        text: german('Ja, die Dose ist stark und der Kuchen riecht wunderbar.'),
      },
      {
        kind: 'narration',
        text: german(
          'Am Marktplatz steigen sie aus. Lena wartet schon. Mia öffnet die Dose, und alle sehen den ganzen Kuchen.',
        ),
      },
      { kind: 'line', speaker: 'mia', mood: 'happy', text: german('Der Kuchen hat die Fahrt überlebt!') },
      { kind: 'line', speaker: 'oma', text: german('{name}, was backst du am liebsten?') },
      {
        kind: 'reply',
        to: 'oma',
        options: [
          german('Ich backe am liebsten Kuchen mit Äpfeln.'),
          german('Ich backe am liebsten Brot.'),
          german('Ich backe lieber Kekse als Kuchen.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wen besucht Mia mit dem Kuchen?'),
        options: [german('Ihre Freundin Lena'), german('Den Bäcker'), german('Herrn Becker')],
      },
      {
        kind: 'question',
        prompt: german('Wo warten Mia und Oma?'),
        options: [german('An der Bushaltestelle'), german('Am Flughafen'), german('Im Kino')],
      },
      {
        kind: 'question',
        prompt: german('Was passiert, als der Bus bremst?'),
        options: [
          german('Die Kuchendose rutscht, aber Oma fängt sie auf.'),
          german('Der Kuchen fällt aus dem Fenster.'),
          german('Der Bus fährt rückwärts.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wer wartet am Marktplatz?'),
        options: [german('Lena'), german('Oma'), german('Der Busfahrer')],
      },
      {
        kind: 'question',
        prompt: german('Wie ist der Kuchen am Ende?'),
        options: [german('Ganz und noch in der Dose'), german('Verbrannt und schwarz'), german('Im Bus vergessen')],
      },
    ],
  },
  {
    id: 'a1-german-hund-frieda',
    level: 'a1',
    scene: 'park',
    cast: ['tom', 'oma'],
    languages: ['de'],
    title: german('Frieda und der Ball'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Tom und Oma sitzen im Park auf einer Bank. Neben ihnen liegt der Hund Frieda von Frau Koch. Frieda ist braun und sehr neugierig.',
        ),
      },
      { kind: 'line', speaker: 'tom', text: german('Sieh mal, Frieda hat einen roten Ball in der Schnauze!') },
      {
        kind: 'line',
        speaker: 'oma',
        text: german('Der Ball gehört bestimmt einem Kind. Wir fangen Frieda und suchen das Kind.'),
      },
      {
        kind: 'narration',
        text: german('Frieda will nicht kommen. Sie läuft um die Bank und wedelt mit dem Schwanz. Tom lacht.'),
      },
      { kind: 'line', speaker: 'tom', text: german('Frieda, bleib stehen! Wir möchten nur den Ball sehen.') },
      {
        kind: 'narration',
        text: german(
          'Oma hat eine Idee. Sie nimmt ein Stück Brot aus ihrer Tasche und legt es auf den Boden. Frieda kommt sofort.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        mood: 'happy',
        text: german('Gut so, Frieda. Jetzt können wir den Ball nehmen.'),
      },
      {
        kind: 'narration',
        text: german(
          'Tom nimmt den Ball. Auf ihm steht ein Name: „Jan“. Ein kleiner Junge kommt gelaufen. Er ist der Sohn von Frau Koch.',
        ),
      },
      { kind: 'line', speaker: 'tom', text: german('Hallo Jan! Ist das dein Ball? Frieda hat ihn gefunden.') },
      {
        kind: 'narration',
        text: german(
          'Jan strahlt. Er wirft den Ball noch einmal für Frieda. Die Hündin springt hoch in die Luft und fängt ihn.',
        ),
      },
      { kind: 'line', speaker: 'oma', text: german('Jetzt alle zusammen: Frieda ist die beste Ballfängerin im Park!') },
      { kind: 'line', speaker: 'tom', text: german('{name}, magst du Hunde?') },
      {
        kind: 'reply',
        to: 'tom',
        options: [
          german('Ja, ich mag Hunde sehr.'),
          german('Nein, ich habe Angst vor Fahrrädern.'),
          german('Hunde sind immer aus Papier.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wem gehört der Hund Frieda?'),
        options: [german('Frau Koch und ihrem Sohn Jan'), german('Tom und Oma'), german('Einem Bäcker')],
      },
      {
        kind: 'question',
        prompt: german('Was hat Frieda in der Schnauze?'),
        options: [german('Einen roten Ball'), german('Ein Buch'), german('Einen Apfel')],
      },
      {
        kind: 'question',
        prompt: german('Wie lockt Oma Frieda zu sich?'),
        options: [german('Mit einem Stück Brot'), german('Mit einem Fahrrad'), german('Mit einer Kiste')],
      },
      {
        kind: 'question',
        prompt: german('Was macht Jan, als er den Ball bekommt?'),
        options: [
          german('Er wirft den Ball noch einmal für Frieda.'),
          german('Er geht sofort nach Hause.'),
          german('Er gibt Frieda das Brot.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wie nennt Oma Frieda am Ende?'),
        options: [german('Die beste Ballfängerin im Park'), german('Die kleinste Ente'), german('Den schnellsten Bus')],
      },
    ],
  },
  {
    id: 'a2-german-nachtwanderung',
    level: 'a2',
    scene: 'forest',
    cast: ['oma', 'kim'],
    languages: ['de'],
    title: german('Die Nachtwanderung'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Im Herbst machen Oma und Kim eine Nachtwanderung im Wald. Eine Führerin erklärt den Weg, und alle Kinder tragen Taschenlampen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        mood: 'curious',
        text: german('Oma, warum gehen wir im Dunkeln? Man sieht ja fast nichts!'),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: german('Deshalb machen wir es. Wenn man langsamer geht, hört man plötzlich viel mehr.'),
      },
      {
        kind: 'narration',
        text: german('Die Gruppe läuft durch die Bäume. Die Taschenlampen leuchten nur kleine Kreise auf den Boden.'),
      },
      { kind: 'line', speaker: 'kim', text: german('Ich habe Angst im Wald. Was ist, wenn ein Wildschwein kommt?') },
      {
        kind: 'line',
        speaker: 'oma',
        text: german('Wildschweine wollen keine Menschen treffen. Wir machen leise Geräusche und gehen auf dem Weg.'),
      },
      {
        kind: 'narration',
        text: german(
          'Plötzlich ruft die Führerin: „Halt! Hört ihr den Uhu?“ Alle stehen still. Ein tiefes „Hu-huu“ kommt aus den hohen Bäumen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        mood: 'surprised',
        text: german('Oh! Das ist ein echter Uhu! Sein Ruf klingt wie ein Fragezeichen.'),
      },
      {
        kind: 'narration',
        text: german(
          'Die Führerin zeigt nach oben. Zwischen den Ästen sieht Kim zwei gelbe Augen, die im Licht der Lampe leuchten.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: german('Siehst du? Im Wald ist nichts leer. Überall leben Tiere, die am Tag schlafen.'),
      },
      {
        kind: 'narration',
        text: german(
          'Am Ende der Wanderung gibt es warmen Kakao im alten Forsthaus. Kim hält die Tasse mit beiden Händen und lächelt.',
        ),
      },
      { kind: 'line', speaker: 'kim', mood: 'happy', text: german('Das war das beste Abenteuer in diesem Jahr.') },
      { kind: 'line', speaker: 'oma', text: german('{name}, würdest du auch gern bei Nacht in den Wald gehen?') },
      {
        kind: 'reply',
        to: 'oma',
        options: [
          german('Ja, aber nur mit einer Lampe und Freunden.'),
          german('Nein, ich gehe nur am Mittag in den Keller.'),
          german('Ja, aber ich nehme mein Sofa mit.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was machen Oma und Kim im Wald?'),
        options: [german('Eine Nachtwanderung'), german('Ein Picknick am Morgen'), german('Einen Umzug')],
      },
      {
        kind: 'question',
        prompt: german('Warum gehen sie im Dunkeln?'),
        options: [
          german('Weil man dann langsamer geht und mehr hört.'),
          german('Weil die Sonne zu heiß ist.'),
          german('Weil der Weg am Tag gesperrt ist.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wovor hat Kim Angst?'),
        options: [german('Vor einem Wildschwein'), german('Vor einem Auto'), german('Vor dem Kakao')],
      },
      {
        kind: 'question',
        prompt: german('Welches Tier hören sie im Wald?'),
        options: [german('Einen Uhu'), german('Einen Elefanten'), german('Eine Kuh')],
      },
      {
        kind: 'question',
        prompt: german('Was gibt es am Ende der Wanderung?'),
        options: [german('Warmen Kakao im Forsthaus'), german('Einen neuen Fernseher'), german('Eine lange Prüfung')],
      },
    ],
  },
  {
    id: 'a2-german-waschmaschine',
    level: 'a2',
    scene: 'home',
    cast: ['mia', 'kim', 'robert'],
    languages: ['de'],
    title: german('Die kaputte Waschmaschine'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Mia und Kim möchten Wäsche waschen. Mia drückt den Knopf, aber die Waschmaschine macht nur ein leises Klicken.',
        ),
      },
      { kind: 'line', speaker: 'mia', text: german('Oh nein. Sie bleibt stehen. Und der Boden wird schon nass!') },
      { kind: 'line', speaker: 'kim', text: german('Schnell, zieh den Stecker! Ich hole einen Eimer und Handtücher.') },
      {
        kind: 'narration',
        text: german(
          'Kim und Mia wischen das Wasser auf. Zum Glück ist es nur ein kleiner See. Dann klingelt das Telefon.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: german('Hallo Robert? Unsere Waschmaschine ist kaputt. Kannst du heute vorbeikommen?'),
      },
      {
        kind: 'line',
        speaker: 'robert',
        text: german('Ich komme in einer halben Stunde. Macht bitte keine neuen Programme.'),
      },
      {
        kind: 'narration',
        text: german(
          'Robert kommt mit einem Werkzeugkoffer. Er öffnet die Rückseite der Maschine und schaut lange auf den Schlauch.',
        ),
      },
      {
        kind: 'line',
        speaker: 'robert',
        text: german('Der Schlauch ist alt und hat ein Loch. Das Wasser läuft aus dem Behälter.'),
      },
      {
        kind: 'line',
        speaker: 'kim',
        text: german('Können wir das reparieren oder müssen wir eine neue Maschine kaufen?'),
      },
      {
        kind: 'line',
        speaker: 'robert',
        text: german('Wir brauchen nur einen neuen Schlauch. Das kostet weniger als ein Mittagessen.'),
      },
      {
        kind: 'narration',
        text: german(
          'Robert tauscht den Schlauch aus. Mia und Kim geben die nasse Wäsche in den Trockner. Nach einer Stunde läuft die Maschine wieder.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'happy',
        text: german('Danke, Robert! Du hast unsere Maschine und den Abend gerettet.'),
      },
      {
        kind: 'line',
        speaker: 'robert',
        text: german('Gern. Und merkt euch: Ein Schlauch ist kein Grund für eine neue Maschine.'),
      },
      { kind: 'line', speaker: 'kim', text: german('{name}, was machst du, wenn ein Gerät zu Hause kaputtgeht?') },
      {
        kind: 'reply',
        to: 'kim',
        options: [
          german('Ich frage jemanden, der es reparieren kann.'),
          german('Ich werfe es sofort aus dem Fenster.'),
          german('Ich singe ihm ein Lied und warte.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was ist mit der Waschmaschine?'),
        options: [
          german('Sie macht ein Klicken und bleibt stehen.'),
          german('Sie wird plötzlich ein Fahrrad.'),
          german('Sie kocht Suppe.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was machen Mia und Kim zuerst?'),
        options: [
          german('Sie ziehen den Stecker und wischen das Wasser auf.'),
          german('Sie kaufen eine neue Maschine.'),
          german('Sie rufen die Feuerwehr.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wer kommt zur Hilfe?'),
        options: [german('Robert'), german('Herr Becker'), german('Oma')],
      },
      {
        kind: 'question',
        prompt: german('Was ist kaputt?'),
        options: [german('Ein alter Schlauch'), german('Die Küchentür'), german('Der Trockner und das Sofa')],
      },
      {
        kind: 'question',
        prompt: german('Was sagt Robert am Ende?'),
        options: [
          german('Ein Schlauch ist kein Grund für eine neue Maschine.'),
          german('Die Maschine ist zu alt zum Reparieren.'),
          german('Wir müssen alles wegwerfen.'),
        ],
      },
    ],
  },
  {
    id: 'b1-german-fahrradspur',
    level: 'b1',
    scene: 'town',
    cast: ['leo', 'jana'],
    languages: ['de'],
    title: german('Die Spur am Fluss'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Leo und Jana fahren mit dem Fahrrad am Fluss entlang. Auf dem Weg neben der alten Mühle liegt eine schwarze Kameratasche.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        mood: 'curious',
        text: german('Sieh mal! Die Tasche ist ganz nass. Bestimmt hat sie jemand verloren.'),
      },
      {
        kind: 'line',
        speaker: 'leo',
        text: german('Wir dürfen sie nicht einfach mitnehmen. Schauen wir zuerst, ob ein Name darin steht.'),
      },
      {
        kind: 'narration',
        text: german(
          'Jana öffnet die Tasche vorsichtig. Darin liegt eine Kamera und ein Notizbuch. Auf der ersten Seite steht ein Name: „Mila“.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german('Auf dem Foto im Notizbuch ist die alte Brücke zu sehen. Vielleicht wohnt Mila in der Nähe.'),
      },
      {
        kind: 'line',
        speaker: 'leo',
        text: german('Vielleicht hat sie ein Café oder ein Geschäft in der Nähe besucht.'),
      },
      {
        kind: 'narration',
        text: german(
          'Auf der Kamera klebt ein Aufkleber: „Meine Fotos vom Fluss – Ausstellung im Café am Fluss, heute Abend um sieben.“ Leo kennt das Café.',
        ),
      },
      { kind: 'line', speaker: 'leo', mood: 'happy', text: german('Wir gehen ins Café und fragen nach ihr.') },
      {
        kind: 'narration',
        text: german(
          'Im Café hängt dasselbe Plakat: „Meine Fotos vom Fluss. Heute Abend um sieben.“ Die Frau hinter der Theke nickt, als Leo die Tasche zeigt.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german(
          'Sie ist heute Morgen mit dem Fahrrad am Fluss gefahren. Die Tasche muss ihr vom Gepäckträger gefallen sein.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Mila kommt wenig später. Sie ist erleichtert, als sie die Kamera sieht. Auf der Speicherkarte sind die Fotos für ihre Ausstellung.',
        ),
      },
      { kind: 'line', speaker: 'leo', text: german('Es ist alles da. Nichts ist kaputt.') },
      {
        kind: 'line',
        speaker: 'jana',
        mood: 'happy',
        text: german('Und wir sind heute Abend zur Ausstellung eingeladen!'),
      },
      { kind: 'line', speaker: 'leo', text: german('{name}, was würdest du tun, wenn du eine fremde Tasche findest?') },
      {
        kind: 'reply',
        to: 'leo',
        options: [
          german('Ich würde sie ins Fundbüro bringen oder nach dem Besitzer suchen.'),
          german('Ich würde sie ohne Nachricht behalten.'),
          german('Ich würde sie in den Fluss werfen.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was finden Leo und Jana am Fluss?'),
        options: [german('Eine schwarze Kameratasche'), german('Ein Fahrrad ohne Räder'), german('Einen Briefkasten')],
      },
      {
        kind: 'question',
        prompt: german('Warum öffnen sie die Tasche nur vorsichtig?'),
        options: [
          german('Sie wollen den Inhalt prüfen, ohne fremdes Eigentum zu beschädigen.'),
          german('Weil die Tasche aus Papier ist.'),
          german('Weil sie keine Hände haben.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Woran erkennen sie, dass Mila Fotografin ist?'),
        options: [
          german('An der Kamera, dem Notizbuch und der Ausstellung im Café.'),
          german('An ihrem Fahrradhelm.'),
          german('An einem Brief an die Polizei.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was hätte mit den Fotos passieren können?'),
        options: [
          german('Sie wären mit der Kamera verloren gegangen.'),
          german('Sie wären im Café verbrannt.'),
          german('Sie wären zu groß geworden.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was machen Leo und Jana am Abend?'),
        options: [
          german('Sie gehen zu Milas Ausstellung.'),
          german('Sie fahren zurück zur alten Mühle.'),
          german('Sie kaufen eine neue Kamera.'),
        ],
      },
    ],
  },
  {
    id: 'b1-german-hof-fest',
    level: 'b1',
    scene: 'square',
    cast: ['sabine', 'ali', 'tom'],
    languages: ['de'],
    title: german('Das Fest im Hof'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Der Innenhof zwischen den alten Häusern ist grau und voller Fahrräder. Sabine möchte dort im Sommer ein Fest für alle Nachbarn organisieren.',
        ),
      },
      {
        kind: 'line',
        speaker: 'ali',
        text: german('Ein Fest im Hof? Das klingt gut. Ich kann meinen Grill mitbringen und Brot backen.'),
      },
      {
        kind: 'line',
        speaker: 'tom',
        text: german('Und ich kenne eine Band aus der Nachbarschaft. Sie spielt Jazz und Folk.'),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: german(
          'Zuerst brauchen wir die Erlaubnis der Hausverwaltung. Außerdem müssen wir prüfen, ob genug Strom für die Musik vorhanden ist.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Sie schreiben einen Brief an alle Hausbewohner. Einige ältere Nachbarn haben Angst vor Lärm bis Mitternacht.',
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: german(
          'Wie wäre es, wenn wir um zehn Uhr mit der lauten Musik aufhören und danach nur noch leise Gitarre spielen?',
        ),
      },
      {
        kind: 'line',
        speaker: 'ali',
        mood: 'happy',
        text: german('Einverstanden. Ich mache außerdem eine lange Tafel mit Speisen aus meinem Laden.'),
      },
      {
        kind: 'narration',
        text: german(
          'Am Festtag hängen Laternen zwischen den Fenstern. Kinder malen mit Kreide auf den Boden, und Tom baut eine kleine Bühne aus Paletten.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        text: german(
          'Die Band kommt um sechs. Bis dahin müssen wir die Kabel sicher unter einer Matte verstecken, damit niemand darüber stolpert.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Um sieben Uhr beginnt das Fest. Ali grillt Gemüse und Fladenbrot, und die Nachbarn bringen Salate und Kuchen mit.',
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        mood: 'happy',
        text: german(
          'Schaut mal! Alle sitzen zusammen: die Kinder, die alten Damen und die Studenten aus dem Haus nebenan.',
        ),
      },
      {
        kind: 'line',
        speaker: 'ali',
        text: german('Ein Hof ist erst dann ein Hof, wenn Menschen darin essen und lachen.'),
      },
      { kind: 'line', speaker: 'tom', text: german('{name}, welches Essen bringst du zu einem Hoffest mit?') },
      {
        kind: 'reply',
        to: 'tom',
        options: [
          german('Ich bringe einen Salat und selbstgemachtes Brot.'),
          german('Ich bringe nur leere Teller mit.'),
          german('Ich bringe einen Fernseher ohne Stecker.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was möchte Sabine im Hof organisieren?'),
        options: [
          german('Ein Fest für alle Nachbarn'),
          german('Einen neuen Parkplatz'),
          german('Eine Prüfung für die Schule'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was bringt Ali zum Fest mit?'),
        options: [german('Grill und Fladenbrot'), german('Eine Bühne aus Paletten'), german('Lautsprecher und Kabel')],
      },
      {
        kind: 'question',
        prompt: german('Was ist Toms Beitrag?'),
        options: [
          german('Er kennt eine Band und baut eine Bühne.'),
          german('Er schreibt einen Brief an die Hausverwaltung.'),
          german('Er malt mit Kreide auf den Boden.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wie lösen sie das Problem mit dem Lärm?'),
        options: [
          german('Laute Musik endet um zehn, danach leise Gitarre.'),
          german('Das Fest findet ohne Musik statt.'),
          german('Die Nachbarn ziehen für eine Nacht aus.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was macht das Fest am Ende besonders?'),
        options: [
          german('Alle Generationen sitzen zusammen und lachen.'),
          german('Es regnet die ganze Zeit.'),
          german('Niemand bringt Essen mit.'),
        ],
      },
    ],
  },
  {
    id: 'b2-german-schule-glocken',
    level: 'b2',
    scene: 'school',
    cast: ['becker', 'sabine'],
    languages: ['de'],
    title: german('Die Schule ohne Glocken'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Die Gesamtschule testet für ein Jahr einen späteren Schulbeginn. Statt um acht Uhr beginnt der Unterricht um neun Uhr; dafür endet die letzte Stunde etwas später.',
        ),
      },
      {
        kind: 'line',
        speaker: 'becker',
        text: german(
          'Die Schlafforschung ist eindeutig: Jugendliche sind am Morgen biologisch schläfriger und werden erst später richtig wach als Erwachsene.',
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: german(
          'Aber die Eltern müssen zur Arbeit. Wenn die Kinder erst um neun Uhr anfangen, wer passt vorher auf die Kleinen auf?',
        ),
      },
      {
        kind: 'line',
        speaker: 'becker',
        text: german(
          'Die Schule öffnet um sieben Uhr mit einem Frühstücksraum und Hausaufgabenhilfe. Niemand muss allein zu Hause bleiben.',
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: german('Und die Busse? Der Verkehrsbetrieb hat seinen Fahrplan nicht geändert.'),
      },
      {
        kind: 'narration',
        text: german(
          'Auf dem Pausenhof hängen Plakate: „Mehr Schlaf, bessere Noten!“ und daneben „Wer bringt mein Kind um acht zur Arbeit?“',
        ),
      },
      {
        kind: 'line',
        speaker: 'becker',
        text: german(
          'Nach vier Wochen sehen wir erste Zahlen. Die Verspätungen sind um ein Drittel gesunken, und die Schüler essen mehr Frühstück.',
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: german('Aber die Sportvereine klagen, dass ihre Trainingszeiten später beginnen.'),
      },
      {
        kind: 'line',
        speaker: 'becker',
        text: german(
          'Man kann nicht alle Termine auf einmal ändern. Wichtig ist, dass wir ehrlich auswerten und nicht nur ein Plakat aufhängen.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Nach einem Jahr stimmt die Schulkonferenz ab. Der Beginn bleibt bei acht Uhr dreißig, ein Kompromiss zwischen Schlaf und Alltag.',
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        mood: 'happy',
        text: german(
          'Acht Uhr dreißig ist nicht perfekt, aber es ist eine vernünftige Entscheidung mit Rücksicht auf beide Seiten.',
        ),
      },
      {
        kind: 'line',
        speaker: 'becker',
        text: german('Und die Schulglocke klingelt jetzt zwanzig Minuten später ins Leben.'),
      },
      { kind: 'line', speaker: 'sabine', text: german('{name}, wann beginnt für dich ein guter Schultag?') },
      {
        kind: 'reply',
        to: 'sabine',
        options: [
          german('Wenn ich ausgeschlafen habe und in Ruhe frühstücken konnte.'),
          german('Wenn ich schon um fünf Uhr in der Schule sitze.'),
          german('Erst nachmittags, bitte.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was testet die Schule?'),
        options: [
          german('Einen späteren Schulbeginn um neun Uhr'),
          german('Unterricht am Samstag'),
          german('Keine Pausen mehr'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was sagen Eltern, die arbeiten müssen?'),
        options: [
          german('Sie fragen, wer die kleineren Kinder vorher betreut.'),
          german('Sie wollen den Unterricht um sechs Uhr morgens.'),
          german('Sie fordern längere Sommerferien.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wie reagiert die Schule auf das Betreuungsproblem?'),
        options: [
          german('Sie öffnet um sieben mit Frühstücksraum und Hausaufgabenhilfe.'),
          german('Sie schließt die Türen um sieben.'),
          german('Die Kinder bleiben allein zu Hause.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was zeigen die ersten Ergebnisse nach vier Wochen?'),
        options: [
          german('Weniger Verspätungen und mehr Frühstück.'),
          german('Mehr Fahrradunfälle.'),
          german('Alle Schüler schlafen im Klassenzimmer.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Welchen Kompromiss beschließt die Schulkonferenz?'),
        options: [
          german('Unterrichtsbeginn um acht Uhr dreißig'),
          german('Unterricht nur am Nachmittag'),
          german('Rückkehr zum alten Modell um sieben Uhr'),
        ],
      },
    ],
  },
  {
    id: 'b2-german-flussbaden',
    level: 'b2',
    scene: 'park',
    cast: ['jana', 'fritz'],
    languages: ['de'],
    title: german('Baden im Fluss?'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Vor dreißig Jahren war das Baden im Fluss verboten: Fabriken leiteten Abwasser hinein. Heute ist das Wasser wieder sauber, und die Gemeinde prüft ein neues Badeufer.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        mood: 'happy',
        text: german(
          'Das Wasser ist klar genug, um die Steine zu sehen. Ein Badeplatz am Fluss wäre im Sommer wunderbar.',
        ),
      },
      {
        kind: 'line',
        speaker: 'fritz',
        text: german(
          'Wunderbar für Menschen, gefährlich für Fische. Jedes Jahr kommen mehr Erholungssuchende, und die Ufer werden zertrampelt.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german('Man kann ein Badeufer mit Schwimmzone abgrenzen und die geschützten Bereiche sperren.'),
      },
      {
        kind: 'line',
        speaker: 'fritz',
        text: german('Und die Strömung? Der Fluss sieht ruhig aus, aber nach Regen wird er schnell und gefährlich.'),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german('Dann brauchen wir Warnschilder, Rettungsschwimmer und eine Ampel, die bei Hochwasser rot zeigt.'),
      },
      {
        kind: 'narration',
        text: german(
          'Sie organisieren eine öffentliche Begehung. Fachleute messen die Wasserqualität und markieren Stellen mit starker Strömung.',
        ),
      },
      {
        kind: 'line',
        speaker: 'fritz',
        text: german(
          'Die Messung zeigt, dass das Wasser nach starkem Regen Bakterien enthält. Ein Bad in diesen Tagen wäre riskant.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german(
          'Also keine festen Öffnungszeiten im Sommer, sondern tägliche Proben und eine klare App, die grün oder rot anzeigt.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Einige Anwohner beklagen sich über Parkplätze. Die Gemeinde schlägt vor, den Badeplatz nur zu Fuß und mit dem Fahrrad zu erreichen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'fritz',
        mood: 'happy',
        text: german(
          'Dann bleiben die Ufer frei, und die Kinder lernen gleich, dass sauberes Wasser keine Selbstverständlichkeit ist.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german('{name}, würdest du in einem Fluss baden, wenn das Wasser geprüft ist?'),
      },
      {
        kind: 'reply',
        to: 'jana',
        options: [
          german('Ja, wenn die Messwerte grün zeigen und Rettungsschwimmer da sind.'),
          german('Nein, ich bade nur in Limonade.'),
          german('Nur bei Sturm und starkem Regen.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Warum durfte man früher nicht im Fluss baden?'),
        options: [
          german('Fabriken leiteten Abwasser hinein.'),
          german('Der Fluss war ausgetrocknet.'),
          german('Es gab keine Badehosen.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was befürchtet Fritz für die Natur?'),
        options: [
          german('Die Ufer werden zertrampelt und die Fische gestört.'),
          german('Die Fische werden zu groß.'),
          german('Der Fluss fließt rückwärts.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Warum ist der Fluss nach Regen gefährlich?'),
        options: [
          german('Er wird schnell und das Wasser kann Bakterien enthalten.'),
          german('Er wird zu warm.'),
          german('Er verwandelt sich in Eis.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wie soll über die Wasserqualität informiert werden?'),
        options: [
          german('Durch tägliche Proben und eine App mit grün oder rot.'),
          german('Durch ein einziges Plakat im Frühling.'),
          german('Gar nicht, man sieht es ja.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was schlägt die Gemeinde für die Anreise vor?'),
        options: [
          german('Nur zu Fuß oder mit dem Fahrrad'),
          german('Ein Parkhaus direkt am Wasser'),
          german('Hubschrauberlandeplatz für jedes Kind'),
        ],
      },
    ],
  },
  {
    id: 'c1-german-lokalzeitung',
    level: 'c1',
    scene: 'office',
    cast: ['sabine', 'simon'],
    languages: ['de'],
    title: german('Die letzte Lokalzeitung'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Die Lokalzeitung erscheint seit 140 Jahren. Nun kündigt der Verlag an, die Druckausgabe einzustellen und nur noch eine kleine Redaktion im Internet zu betreiben.',
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: german(
          'Wenn die Zeitung verschwindet, erfährt niemand mehr, warum der Busfahrplan geändert wird oder wer im Stadtrat für den neuen Park stimmt.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: german(
          'Lokale Zeitungen sterben nicht aus Neugier, sondern weil Anzeigen ins Internet abgewandert sind. Jede vierte Gemeinde hat keine eigene Redaktion mehr.',
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: german(
          'Und was passiert dann? Menschen informieren sich über Facebook-Gruppen, in denen Gerüchte schneller sind als Fakten.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: german(
          'Die Forschung nennt das eine Wüste der Nachrichten. Weniger Kontrolle, mehr Korruption, weniger Menschen, die bei Wahlen mitmachen.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Sabine und Simon sitzen im Büro der Redaktion. An der Wand hängt eine alte Schreibmaschine, auf dem Tisch liegen die letzten Leserbriefe.',
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: german(
          'Könnten wir die Zeitung als Genossenschaft weiterführen? Das hat in anderen Städten funktioniert.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: german(
          'Dann brauchen wir Leserinnen und Leser, die Anteile kaufen. Aber viele junge Menschen lesen lieber kostenlose Nachrichten auf dem Handy.',
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: german(
          'Vielleicht müssen wir aufhören, nur Zeitung zu machen. Wir könnten einen Newsletter, einen Podcast und eine wöchentliche Sprechstunde im Rathaus anbieten.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Sie organisieren eine Versammlung im Gemeindesaal. Über hundert Menschen kommen, und viele bringen alte Ausgaben mit Fotos ihrer Familien mit.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: german(
          'Die Leute sagen, sie lesen die Geburtstags- und Sterbeanzeigen. Das sind nicht nur Daten, sondern Erinnerungen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        mood: 'happy',
        text: german(
          'Wir gründen eine Genossenschaft mit dreihundert Mitgliedern. Die alte Druckmaschine bleibt für Sonderausgaben stehen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: german('{name}, was müsste eine gute lokale Zeitung für dich enthalten?'),
      },
      {
        kind: 'reply',
        to: 'simon',
        options: [
          german('Berichte über Dinge, die wirklich in meiner Straße passieren.'),
          german('Nur Horoskope und Gewinnspiele.'),
          german('Nichts; Gerüchte reichen mir.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was plant der Verlag?'),
        options: [
          german('Die Druckausgabe einzustellen und nur noch online zu arbeiten'),
          german('Die Zeitung zu verkaufen'),
          german('Ein Fernsehstudio zu bauen'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Warum verschwinden Lokalzeitungen laut Simon?'),
        options: [
          german('Anzeigen sind ins Internet abgewandert.'),
          german('Die Leute können nicht lesen.'),
          german('Papier ist verboten.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was ist eine Wüste der Nachrichten?'),
        options: [
          german('Ein Ort ohne verlässliche lokale Information.'),
          german('Eine Wüste ohne Wasser.'),
          german('Ein Laden ohne Bücher.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wie wollen Sabine und Simon die Zeitung retten?'),
        options: [
          german('Als Genossenschaft mit Lesern und neuen Formaten.'),
          german('Durch Werbung für Autos.'),
          german('Durch ein Verbot von sozialen Medien.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was lesen viele Menschen besonders gern?'),
        options: [
          german('Geburtstags- und Sterbeanzeigen'),
          german('Nur Meldungen über Prominente'),
          german('Nur Anzeigen für Telefone'),
        ],
      },
    ],
  },
  {
    id: 'c1-german-denkmal',
    level: 'c1',
    scene: 'square',
    cast: ['oma', 'becker'],
    languages: ['de'],
    title: german('Das Denkmal für alle?'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Auf dem Marktplatz steht ein Denkmal aus dem 19. Jahrhundert. Es zeigt einen General zu Pferd, der in der Geschichte auch Kriege geführt hat. Nun soll der Platz neu gestaltet werden.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: german(
          'Meine Großmutter erzählte, dass der Platz früher ein Viehmarkt war. Das Denkmal stand damals noch gar nicht.',
        ),
      },
      {
        kind: 'line',
        speaker: 'becker',
        text: german(
          'Ein Denkmal sagt immer mehr über die Zeit aus, in der es errichtet wurde, als über die Person, die es zeigt.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: german('Manche wollen es abreißen, andere möchten es beschützen. Ich finde beides zu einfach.'),
      },
      {
        kind: 'line',
        speaker: 'becker',
        text: german(
          'Die Stadt schlägt vor, das Denkmal zu versetzen und eine ausführliche Tafel neben die Figuren zu stellen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: german('Wenn man die Geschichte daneben schreibt, bleibt das Denkmal ein Teil der Debatte.'),
      },
      {
        kind: 'narration',
        text: german(
          'In einer Ausstellung im Rathaus hängen Pläne und Fotos. Kinder haben den Platz gemalt, und einige wollen dort lieber einen Spielbrunnen haben.',
        ),
      },
      {
        kind: 'line',
        speaker: 'becker',
        text: german(
          'Wir könnten die freie Fläche für alle öffnen: einen Brunnen, Bäume und ein Denkmal mit Erklärung.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: german('Aber wer entscheidet, welche Erklärung dort steht? Ein Text kann auch steif und leer wirken.'),
      },
      {
        kind: 'line',
        speaker: 'becker',
        text: german(
          'Deshalb sollte der Text von Schülerinnen, Historikern und Anwohnern gemeinsam geschrieben werden.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Am Ende einigen sich die Bürger auf einen Wettbewerb für eine neue Tafel und einen Platz zum Sitzen. Das Reiterstandbild bleibt, aber nicht mehr allein.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        mood: 'happy',
        text: german('So wird der Platz kein Museum der Helden, sondern ein Ort, an dem man nachfragen darf.'),
      },
      {
        kind: 'line',
        speaker: 'becker',
        text: german('{name}, was würdest du mit einem umstrittenen Denkmal machen?'),
      },
      {
        kind: 'reply',
        to: 'becker',
        options: [
          german('Ich würde es umdeuten und die Geschichte sichtbar erklären.'),
          german('Ich würde es einfach heimlich morgens abreißen.'),
          german('Ich würde ein zweites Denkmal daneben setzen, das größer ist.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was zeigt das Denkmal auf dem Marktplatz?'),
        options: [german('Einen General zu Pferd'), german('Eine Bäckerin mit Brot'), german('Einen Zug')],
      },
      {
        kind: 'question',
        prompt: german('Was sagt Becker über Denkmäler?'),
        options: [
          german('Sie sagen mehr über ihre Entstehungszeit als über die dargestellte Person.'),
          german('Sie sind immer harmlos.'),
          german('Sie wurden alle im 20. Jahrhundert gebaut.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was schlägt die Stadt vor?'),
        options: [
          german('Das Denkmal zu versetzen und mit einer Tafel zu erklären.'),
          german('Das Denkmal zu verkaufen.'),
          german('Den Platz zu überdachen.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Warum sagt Oma, dass beides zu einfach ist?'),
        options: [
          german('Abreißen oder Bewahren löst die Frage der Erinnerung nicht.'),
          german('Sie mag weder Pferde noch Denkmäler.'),
          german('Sie hat die Abstimmung gewonnen.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was passiert am Ende?'),
        options: [
          german('Die Bürger wählen einen Wettbewerb für Tafel und Platzgestaltung.'),
          german('Das Denkmal wird heimlich gestohlen.'),
          german('Der Platz wird ein Parkplatz.'),
        ],
      },
    ],
  },
  {
    id: 'c2-german-zeichensprache',
    level: 'c2',
    scene: 'library',
    cast: ['sabine', 'kumar'],
    languages: ['de'],
    title: german('Die Sprache der Hände'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'In der Stadtbibliothek findet ein Abend über Gebärdensprachen statt. Sabine dolmetscht, und Kumar moderiert die Diskussion über eine neue automatische Übersetzungsapp.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kumar',
        text: german(
          'Die App soll Videos in Echtzeit in Gebärdensprache übersetzen. Das klingt wunderbar, doch viele Gehörlose sind skeptisch.',
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: german(
          'Weil Gebärden nicht Wörter für Wörter ersetzen. Eine kleine Bewegung der Augenbrauen kann eine Frage, Ironie oder Höflichkeit ausdrücken.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kumar',
        text: german('Die Entwickler sagen, ihre Kamera erkenne schon zweitausend Zeichen mit hoher Genauigkeit.'),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: german(
          'Genauigkeit beim Erkennen ist noch nicht Verstehen. Ein Avatar kann dieselbe Gebärde zeigen, aber den Rhythmus und die Mimik falsch setzen.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Im Publikum meldet sich eine gehörlose Frau. Sie erzählt, dass sie in der Schule gezwungen wurde, laut zu sprechen, obwohl sie ihre eigene Sprache längst beherrschte.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kumar',
        text: german('Welche Rolle spielt die Anerkennung der Gebärdensprache als eigene Sprache?'),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: german(
          'Eine rechtliche Rolle! In Deutschland ist die Deutsche Gebärdensprache seit 2002 als Sprache anerkannt. Trotzdem fehlen Dolmetscher an vielen Schulen und Ämtern.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kumar',
        text: german(
          'Die App könnte überall dort helfen, wo kein Mensch Zeit hat. Aber sie darf nicht die einzige Lösung sein, denn Sprachen brauchen Beziehungen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: german(
          'Genau. Technik kann eine Brücke sein, aber eine Brücke ohne Menschen auf beiden Seiten bleibt leer.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Am Ende beschließt die Bibliothek, die App nur als Ergänzung anzubieten und weiterhin bezahlte Dolmetscher für Veranstaltungen zu engagieren.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kumar',
        text: german('Vielleicht ist die beste Übersetzung die, die den Menschen nicht unsichtbar macht.'),
      },
      { kind: 'line', speaker: 'sabine', mood: 'happy', text: german('Und die, die zuhört, bevor sie antwortet.') },
      {
        kind: 'line',
        speaker: 'sabine',
        text: german('Wie können wir im Alltag besser auf gehörlose Menschen zugehen?'),
      },
      {
        kind: 'reply',
        to: 'sabine',
        options: [
          german('Indem wir ihnen direkt ins Gesicht sehen, deutlich sprechen und Geduld haben.'),
          german('Indem wir sehr laut schreien.'),
          german('Indem wir sie ignorieren und ihnen Zettel geben.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Worum geht es bei der Diskussion in der Bibliothek?'),
        options: [
          german('Um eine App, die Gebärdensprache übersetzen soll'),
          german('Um eine neue Bibliotheksordnung'),
          german('Um einen Kurs für Bauchredner'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Warum zweifelt Sabine an der App?'),
        options: [
          german('Gebärden umfassen auch Mimik, Rhythmus und Höflichkeit, die schwer zu übersetzen sind.'),
          german('Sie glaubt, Kameras funktionieren nicht.'),
          german('Sie versteht die Entwickler nicht.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was erzählt die gehörlose Frau aus dem Publikum?'),
        options: [
          german('Sie musste in der Schule sprechen lernen, obwohl sie ihre Gebärdensprache beherrschte.'),
          german('Sie hat die App erfunden.'),
          german('Sie möchte die Bibliothek schließen.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Seit wann ist die Deutsche Gebärdensprache in Deutschland anerkannt?'),
        options: [german('Seit 2002'), german('Seit 1990'), german('Noch gar nicht')],
      },
      {
        kind: 'question',
        prompt: german('Wie soll die Bibliothek die App einsetzen?'),
        options: [
          german('Nur als Ergänzung, weiterhin mit bezahlten Dolmetschern.'),
          german('Als einzige Lösung ohne Dolmetscher.'),
          german('Sie wird verboten.'),
        ],
      },
    ],
  },
  {
    id: 'c2-german-letzter-baecker',
    level: 'c2',
    scene: 'town',
    cast: ['oma', 'tom'],
    languages: ['de'],
    title: german('Der letzte Bäcker'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Im Dorf gibt es nur noch eine Bäckerei. Tom steht früh um halb fünf am Ofen, während Oma den Teig mit den Händen formt. Draußen dämmert der Morgen über den Dächern.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: german(
          'Früher gab es hier vier Bäcker. Heute fährt die halbe Gemeinde zwanzig Kilometer zum Supermarkt.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        text: german('Die Fabrik backt Brot in Minuten. Unser Roggenbrot braucht drei Tage Reife.'),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: german('Und trotzdem kommen alte Leute nur wegen des Geruchs von warmem Brot in den Laden.'),
      },
      {
        kind: 'line',
        speaker: 'tom',
        text: german('Die junge Generation bestellt online. Wenn wir nicht liefern, verlieren wir auch sie.'),
      },
      {
        kind: 'narration',
        text: german(
          'Tom öffnet die Tür zum Laden. Der Backofen wärmt den Raum. Auf dem Tisch liegt ein Brief der Stadt: Eine neue Bäckerei aus der Großstadt will im Supermarkt einen Laden eröffnen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: german('Zwanzig Sorten Brot und keine Handschrift. Aber die Miete ist für uns fast zu hoch.'),
      },
      {
        kind: 'line',
        speaker: 'tom',
        text: german(
          'Vielleicht sollten wir nicht gegen sie kämpfen, sondern unser Handwerk zeigen. Wir könnten Backkurse für Schulen anbieten.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: german('Und ein Abonnement mit Brot am Samstag, das die Nachbarn füreinander abholen.'),
      },
      {
        kind: 'narration',
        text: german(
          'Am Samstag hängen die Kinder der Grundschule Teigtaschen in die Auslage. Die Eltern kaufen Brot und hören Tom zu, der erklärt, warum der Sauerteig lebt.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'happy',
        text: german(
          'Der Supermarkt hat den Laden tatsächlich eröffnet. Aber unser Brot verkauft sich besser, weil die Leute wissen, wer es gebacken hat.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: german('Ein Dorf braucht nicht nur Getreide, sondern auch einen Ort, an dem man sich trifft.'),
      },
      { kind: 'line', speaker: 'tom', text: german('{name}, welches Brot oder Gebäck magst du am liebsten?') },
      {
        kind: 'reply',
        to: 'tom',
        options: [
          german('Ich mag schweres Roggenbrot mit Kruste.'),
          german('Ich mag lieber helle Brötchen.'),
          german('Ich esse morgens meistens Müsli.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wann arbeitet Tom an der Bäckerei?'),
        options: [
          german('Früh um halb fünf am Ofen'),
          german('Nur am Nachmittag'),
          german('Von Mitternacht bis drei Uhr'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wie unterscheidet sich das Dorfbrot vom Supermarktbrot?'),
        options: [
          german('Es braucht Tage zur Reife und wird von Hand gemacht.'),
          german('Es wird in Minuten aus Plastik hergestellt.'),
          german('Es kommt aus dem Ausland.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was plant die Großstadt-Bäckerei?'),
        options: [
          german('Einen Laden im Supermarkt zu eröffnen.'),
          german('Die Dorfbäckerei zu kaufen.'),
          german('Ein Backmuseum zu bauen.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was machen die Kinder in der Bäckerei?'),
        options: [
          german('Sie hängen Teigtaschen in die Auslage und lernen vom Sauerteig.'),
          german('Sie kaufen den ganzen Supermarkt leer.'),
          german('Sie schließen die Bäckerei.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was sagt Oma am Ende über das Dorf?'),
        options: [
          german('Es braucht einen Ort, an dem man sich trifft.'),
          german('Ein Dorf braucht nur einen Parkplatz.'),
          german('Das Dorf soll alle Bäckereien schließen.'),
        ],
      },
    ],
  },
  {
    id: 'a1-german-hausschuhe',
    level: 'a1',
    scene: 'home',
    cast: ['mia', 'tom', 'lilith'],
    languages: ['de'],
    title: german('Die verschwundenen Hausschuhe'),
    beats: [
      {
        kind: 'narration',
        text: german('Tom sucht am Morgen seine Hausschuhe. Er hat nur einen grauen Hausschuh. Der andere ist weg.'),
      },
      { kind: 'line', speaker: 'tom', text: german('Mia, hast du meinen zweiten Hausschuh gesehen?') },
      { kind: 'line', speaker: 'mia', text: german('Nein. Aber Lilith sitzt im Flur und sieht sehr zufrieden aus.') },
      {
        kind: 'narration',
        text: german(
          'Mia und Tom gehen in den Flur. Lilith liegt auf dem Teppich. Unter ihrem Bauch ist etwas Graues.',
        ),
      },
      { kind: 'line', speaker: 'tom', mood: 'curious', text: german('Lilith! Ist das mein Hausschuh?') },
      { kind: 'line', speaker: 'lilith', mood: 'sleepy', sfx: 'purr', text: german('Miau.') },
      {
        kind: 'narration',
        text: german('Mia kniet sich hin. Lilith hält den Hausschuh mit beiden Pfoten fest und schnurrt weiter.'),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'laughing',
        text: german('Sie liebt deinen Hausschuh. Er ist warm und weich.'),
      },
      { kind: 'line', speaker: 'tom', text: german('Und ich brauche ihn für meine kalten Füße.') },
      {
        kind: 'narration',
        text: german(
          'Mia holt einen alten Pullover und legt ihn in einen Korb. Lilith springt sofort in den Korb und lässt den Hausschuh los.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'happy',
        text: german('Danke, Mia. Jetzt habe ich zwei Hausschuhe und Lilith hat einen neuen Platz.'),
      },
      { kind: 'line', speaker: 'mia', text: german('{name}, was macht deine Katze mit Dingen, die sie gern hat?') },
      {
        kind: 'reply',
        to: 'mia',
        options: [
          german('Sie versteckt sie in einer Kiste.'),
          german('Sie schreibt damit Briefe.'),
          german('Sie kocht Suppe daraus.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was sucht Tom am Morgen?'),
        options: [german('Seinen zweiten Hausschuh'), german('Seine Jacke'), german('Seine Brille')],
      },
      {
        kind: 'question',
        prompt: german('Wo ist Lilith?'),
        options: [german('Im Flur auf dem Teppich'), german('Im Garten'), german('In der Küche')],
      },
      {
        kind: 'question',
        prompt: german('Was macht Lilith mit dem Hausschuh?'),
        options: [
          german('Sie hält ihn mit den Pfoten fest und schnurrt.'),
          german('Sie wirft ihn aus dem Fenster.'),
          german('Sie frisst ihn auf.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was gibt Mia Lilith als neues Bett?'),
        options: [
          german('Einen Korb mit einem alten Pullover'),
          german('Eine Kiste voller Steine'),
          german('Toms neuen Schuh'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wie endet die Geschichte?'),
        options: [
          german('Tom hat seine Hausschuhe, Lilith hat einen neuen Platz.'),
          german('Tom findet den Schuh nie wieder.'),
          german('Lilith zieht aus.'),
        ],
      },
    ],
  },
  {
    id: 'a1-german-erster-schnee',
    level: 'a1',
    scene: 'park',
    cast: ['mia', 'oma'],
    languages: ['de'],
    title: german('Der erste Schnee'),
    beats: [
      {
        kind: 'narration',
        text: german('Mia wacht auf und sieht aus dem Fenster. Alles ist weiß. Der erste Schnee ist gefallen.'),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'happy',
        text: german('Oma, schau! Die Straße ist weiß und die Bäume auch!'),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: german('Dann ziehen wir unsere warmen Mäntel und Mützen an und gehen in den Park.'),
      },
      { kind: 'narration', text: german('Im Park sind die Wege still. Mia hört ihre Schritte im Schnee knirschen.') },
      { kind: 'line', speaker: 'mia', text: german('Der Schnee ist so weich. Ich möchte einen Schneemann bauen!') },
      {
        kind: 'narration',
        text: german(
          'Sie rollen drei Kugeln. Die größte Kugel wird der Bauch, die mittlere der Kopf. Oma findet zwei kleine Steine für die Augen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: german('Hier ist noch eine Karotte aus meiner Tasche. Die Nase ist gerettet.'),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'laughing',
        text: german('Der Schneemann sieht aus wie ein kleiner Riese mit einer langen Nase!'),
      },
      {
        kind: 'narration',
        text: german(
          'Ein Vogel sitzt auf einem Ast und schüttelt Schnee auf Mias Mütze. Mia lacht und wirft ihm ein paar Körner hin.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: german('Die Vögel finden im Winter schwer Futter. Das war eine gute Idee.'),
      },
      { kind: 'line', speaker: 'mia', text: german('Morgen besuchen wir den Schneemann wieder!') },
      { kind: 'line', speaker: 'oma', text: german('{name}, was machst du gern im Schnee?') },
      {
        kind: 'reply',
        to: 'oma',
        options: [
          german('Ich baue gern Schneemänner und rodel.'),
          german('Ich schließe den Schnee in den Kühlschrank.'),
          german('Ich esse gern zwanzig Schneebälle.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was sieht Mia am Morgen aus dem Fenster?'),
        options: [german('Alles ist weiß vom Schnee.'), german('Die Sonne brennt heiß.'), german('Es regnet stark.')],
      },
      {
        kind: 'question',
        prompt: german('Was möchten Mia und Oma im Park bauen?'),
        options: [german('Einen Schneemann'), german('Ein Boot'), german('Ein Zelt')],
      },
      {
        kind: 'question',
        prompt: german('Was wird die Nase des Schneemanns?'),
        options: [german('Eine Karotte'), german('Ein Apfel'), german('Ein Schlüssel')],
      },
      {
        kind: 'question',
        prompt: german('Was macht der Vogel auf dem Ast?'),
        options: [
          german('Er schüttelt Schnee auf Mias Mütze.'),
          german('Er singt ein Lied.'),
          german('Er klaut die Karotte.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Warum wirft Mia Körner hin?'),
        options: [
          german('Weil die Vögel im Winter schwer Futter finden.'),
          german('Weil sie die Vögel fangen möchte.'),
          german('Weil der Schneemann Hunger hat.'),
        ],
      },
    ],
  },
  {
    id: 'a2-german-gitarre',
    level: 'a2',
    scene: 'attic',
    cast: ['leo', 'oma'],
    languages: ['de'],
    title: german('Die Gitarre vom Dachboden'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Oma und Leo räumen den Dachboden auf. Zwischen alten Koffern und Fotos finden sie eine braune Gitarre.',
        ),
      },
      { kind: 'line', speaker: 'leo', mood: 'curious', text: german('Oma, ist das deine Gitarre?') },
      {
        kind: 'line',
        speaker: 'oma',
        text: german('Ja! Ich habe sie als junges Mädchen gespielt. Aber eine Saite ist gerissen.'),
      },
      {
        kind: 'narration',
        text: german(
          'Leo zieht vorsichtig an den Saiten. Fünf Saiten klingen noch, die sechste hängt schlapp herunter.',
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        text: german('Können wir sie reparieren? Dann könntest du mir ein Lied beibringen.'),
      },
      {
        kind: 'line',
        speaker: 'oma',
        mood: 'happy',
        text: german('Das ist eine gute Idee. Im Musikgeschäft am Markt gibt es neue Saiten.'),
      },
      {
        kind: 'narration',
        text: german(
          'Im Musikgeschäft zeigt der Verkäufer Leo, wie man die Saite aufzieht. Es ist nicht schwer, aber man muss vorsichtig sein.',
        ),
      },
      { kind: 'line', speaker: 'leo', text: german('Darf ich sie aufziehen? Ich möchte es lernen.') },
      {
        kind: 'narration',
        text: german('Leo dreht die Saite langsam fester. Oma hört die neue Saite klingen und lächelt.'),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: german('Das klingt wie früher. Aber ich muss die Griffe erst wieder üben.'),
      },
      { kind: 'line', speaker: 'leo', text: german('Dann üben wir zusammen. Du die Gitarre und ich das Zuhören.') },
      {
        kind: 'line',
        speaker: 'oma',
        mood: 'laughing',
        text: german('Abgemacht. Sonntags gibt es bei uns ein kleines Hauskonzert.'),
      },
      { kind: 'line', speaker: 'leo', text: german('{name}, spielst du ein Instrument?') },
      {
        kind: 'reply',
        to: 'leo',
        options: [
          german('Ja, ich spiele ein bisschen Klavier.'),
          german('Ja, ich spiele die Kaffeemaschine.'),
          german('Nein, ich habe keine Hände.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was finden Oma und Leo auf dem Dachboden?'),
        options: [german('Eine braune Gitarre'), german('Ein neues Fahrrad'), german('Ein Klavier')],
      },
      {
        kind: 'question',
        prompt: german('Was ist an der Gitarre kaputt?'),
        options: [german('Eine Saite ist gerissen.'), german('Der Griff fehlt.'), german('Das Holz ist aus Papier.')],
      },
      {
        kind: 'question',
        prompt: german('Wer zieht die neue Saite auf?'),
        options: [german('Leo'), german('Oma'), german('Der Verkäufer')],
      },
      {
        kind: 'question',
        prompt: german('Was muss Oma wieder üben?'),
        options: [german('Die Griffe auf der Gitarre'), german('Das Klavierspielen'), german('Das Singen im Chor')],
      },
      {
        kind: 'question',
        prompt: german('Was wollen sie sonntags machen?'),
        options: [
          german('Ein kleines Hauskonzert'),
          german('Einen Umzug organisieren'),
          german('Die Gitarre verkaufen'),
        ],
      },
    ],
  },
  {
    id: 'a2-german-klassenfahrt',
    level: 'a2',
    scene: 'station',
    cast: ['becker', 'jana'],
    languages: ['de'],
    title: german('Die Klassenfahrt'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Die Klasse 9b fährt auf Klassenfahrt nach München. Herr Becker zählt am Bahnhof die Koffer und die Schüler.',
        ),
      },
      { kind: 'line', speaker: 'becker', text: german('Koffer eins, zwei, drei... Jana, wo steht dein Koffer?') },
      {
        kind: 'line',
        speaker: 'jana',
        mood: 'worried',
        text: german('Er steht noch dort hinten! Der blaue mit dem gelben Band.'),
      },
      {
        kind: 'narration',
        text: german(
          'Der Zug fährt ein. Alle steigen ein. Jana stellt ihren Koffer ins Gepäckfach und setzt sich ans Fenster.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        mood: 'surprised',
        text: german('Herr Becker, hier liegt ein anderer Koffer auf meinem Platz!'),
      },
      { kind: 'line', speaker: 'becker', text: german('Sieh mal, er ist auch blau. Aber dein gelbes Band fehlt.') },
      {
        kind: 'narration',
        text: german(
          'Jana schaut nach hinten. Ein Junge aus der Parallelklasse hält ihren Koffer in der Hand und sucht verwirrt nach seinem Platz.',
        ),
      },
      { kind: 'line', speaker: 'jana', text: german('Hallo! Ist das mein Koffer? Er hat ein gelbes Band.') },
      {
        kind: 'line',
        speaker: 'becker',
        text: german('Schau nur, der Junge hat deinen Koffer. Und du hast seinen Koffer genommen.'),
      },
      {
        kind: 'narration',
        text: german(
          'Jana und der Junge tauschen die Koffer und lachen. Der Zug fährt los. München ist noch zwei Stunden entfernt.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        mood: 'happy',
        text: german('Hoffentlich passiert das nicht noch einmal mit den Betten im Hostel!'),
      },
      { kind: 'line', speaker: 'becker', text: german('{name}, warst du schon einmal auf einer Klassenfahrt?') },
      {
        kind: 'reply',
        to: 'becker',
        options: [
          german('Ja, wir sind einmal ans Meer gefahren.'),
          german('Nein, ich fahre nur mit dem Aufzug.'),
          german('Ja, wir haben drei Jahre im Zug geschlafen.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wohin fährt die Klasse 9b?'),
        options: [german('Nach München'), german('Nach Hamburg'), german('Nach Wien')],
      },
      {
        kind: 'question',
        prompt: german('Was macht Herr Becker am Bahnhof?'),
        options: [
          german('Er zählt die Koffer und die Schüler.'),
          german('Er kauft eine Fahrkarte.'),
          german('Er schläft auf der Bank.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wie erkennt Jana ihren Koffer?'),
        options: [german('An dem gelben Band'), german('An der roten Farbe'), german('An einem schwarzen Griff')],
      },
      {
        kind: 'question',
        prompt: german('Wessen Koffer hat Jana zuerst genommen?'),
        options: [
          german('Den Koffer eines Jungen aus der Parallelklasse'),
          german('Den Koffer von Herrn Becker'),
          german('Den Koffer der Klasse 9a'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wie lange fahren sie noch bis München?'),
        options: [german('Zwei Stunden'), german('Zehn Minuten'), german('Zwei Tage')],
      },
    ],
  },
  {
    id: 'b1-german-garten-nachbarn',
    level: 'b1',
    scene: 'town',
    cast: ['sabine', 'oma'],
    languages: ['de'],
    title: german('Der Garten der Nachbarn'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Hinter dem Haus teilen sich sechs Familien einen alten Garten. Der Zaun ist kaputt, und der Komposthaufen steht genau vor Omas Fenster.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: german('Sabine, wir müssen etwas ändern. Im Sommer riecht der Kompost durch die ganze Wohnung.'),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: german(
          'Die anderen Familien sagen, der Kompost gehört in den Garten. Sie bauen damit Tomaten und Kräuter an.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: german('Ich mag die Tomaten ja auch. Aber muss der Haufen direkt vor meinem Fenster stehen?'),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: german('Wir können einen neuen Platz suchen. Hinter der Garage wäre mehr Schatten und Platz.'),
      },
      {
        kind: 'narration',
        text: german(
          'Sabine zeichnet einen Plan. Sie markiert den Kompost, die drei Gemüsebeete und einen Weg aus alten Steinen.',
        ),
      },
      { kind: 'line', speaker: 'oma', text: german('Und wer bezahlt den neuen Zaun?') },
      {
        kind: 'line',
        speaker: 'sabine',
        text: german(
          'Jede Familie gibt etwas dazu. Die Stadt hat außerdem einen Zuschuss für gemeinschaftliche Gärten.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Am Samstag treffen sich alle Nachbarn im Garten. Zuerst wird diskutiert, dann wird gearbeitet. Kinder tragen Steine, Erwachsene reparieren den Zaun.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        mood: 'happy',
        text: german('Der Kompost ist umgezogen, und vor meinem Fenster blühen jetzt Sonnenblumen.'),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: german('Nächstes Jahr bauen wir eine Bank für alle. Dann können wir abends zusammen sitzen.'),
      },
      { kind: 'line', speaker: 'oma', text: german('{name}, hast du einen Garten oder einen Balkon?') },
      {
        kind: 'reply',
        to: 'oma',
        options: [
          german('Ja, ich habe einen kleinen Balkon mit Blumen.'),
          german('Nein, ich wohne in einer Mondkapsel.'),
          german('Ja, mein Garten ist ein Parkplatz.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was stört Oma im gemeinsamen Garten?'),
        options: [
          german('Der Komposthaufen vor ihrem Fenster'),
          german('Die Kinder, die zu laut spielen'),
          german('Der kaputte Fernseher'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was schlägt Sabine vor?'),
        options: [
          german('Den Kompost hinter die Garage zu verlegen'),
          german('Den Garten an einen Investor zu verkaufen'),
          german('Alle Tomaten zu ernten'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Woher kommt Geld für den neuen Zaun?'),
        options: [
          german('Von jeder Familie und einem Zuschuss der Stadt'),
          german('Nur von Oma'),
          german('Aus einem Kredit der Bank'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was machen die Nachbarn am Samstag?'),
        options: [
          german('Sie diskutieren und arbeiten gemeinsam im Garten.'),
          german('Sie ziehen alle weg.'),
          german('Sie pflanzen nur Plastikblumen.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was wird für nächstes Jahr geplant?'),
        options: [german('Eine Bank für alle'), german('Ein Parkhaus'), german('Ein Zaun mit Stacheldraht')],
      },
    ],
  },
  {
    id: 'b1-german-altstadt',
    level: 'b1',
    scene: 'town',
    cast: ['jana', 'ali'],
    languages: ['de'],
    title: german('Die Altstadt nach Ladenschluss'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Nach sechs Uhr ist die Altstadt leer. Die Geschäfte schließen, die Straßen werden dunkel, und nur wenige Menschen gehen noch an den Schaufenstern vorbei.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german(
          'Ali, sieh dir das an. Vier Läden stehen leer. Die Vermieter warten auf große Ketten, aber es kommen keine.',
        ),
      },
      {
        kind: 'line',
        speaker: 'ali',
        text: german(
          'Große Ketten wollen nicht in eine alte Gasse mit kleinen Fenstern. Sie brauchen große Räume und viele Kunden.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german(
          'Was wäre, wenn wir junge Leute die leeren Läden für ein paar Monate nutzen lassen? Pop-up-Läden.',
        ),
      },
      {
        kind: 'line',
        speaker: 'ali',
        text: german('Du meinst Kunst, Bücher, Fahrradreparatur? Es fehlt schon jetzt an Handwerkern.'),
      },
      {
        kind: 'narration',
        text: german(
          'Jana und Ali sprechen mit einer Gruppe von Studenten und Handwerkern. Sie entwerfen einen Plan: drei Ladenlokale, niedrige Miete, gemeinsame Öffnungszeiten.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german(
          'Die Eigentümer haben Angst vor Verlusten. Vielleicht bezahlen sie für leerstehende Läden weniger Steuern?',
        ),
      },
      {
        kind: 'line',
        speaker: 'ali',
        text: german(
          'Wir können auch zeigen, wie viel Umsatz entsteht. Am Samstag machen wir einen Markt auf der Straße.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Der Samstagsmarkt füllt die Altstadt mit Ständen und Musik. Viele Anwohner bleiben zum ersten Mal seit Jahren wieder am Abend in der Gasse.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        mood: 'happy',
        text: german('Die Eigentümer sehen den Erfolg. Zwei von ihnen bieten uns die Läden zu einem fairen Preis an.'),
      },
      {
        kind: 'line',
        speaker: 'ali',
        text: german('Aus dem Experiment wird ein kleiner Laden mit lokalem Honig, Büchern und Fahrradservice.'),
      },
      { kind: 'line', speaker: 'jana', text: german('{name}, was fehlt in der Hauptstraße deiner Stadt am Abend?') },
      {
        kind: 'reply',
        to: 'jana',
        options: [
          german('Geschäfte und Cafés, die auch am Abend offen haben.'),
          german('Noch mehr leere Schaufenster.'),
          german('Lautere Werbung für Autos.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wie ist die Altstadt nach sechs Uhr?'),
        options: [
          german('Leer und dunkel'),
          german('Voll mit großen Ketten'),
          german('Ganz geschlossen wegen eines Umzugs'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Warum kommen große Ketten nicht in die Gasse?'),
        options: [
          german('Sie brauchen große Räume und viele Kunden.'),
          german('Die Miete ist zu niedrig.'),
          german('Die Straße ist zu eng.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was ist ein Pop-up-Laden?'),
        options: [
          german('Ein Laden, der nur für kurze Zeit in einem leeren Raum öffnet.'),
          german('Ein Laden, der nur im Keller verkauft.'),
          german('Ein Laden für Popmusik.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was machen Jana und Ali am Samstag?'),
        options: [
          german('Sie organisieren einen Markt auf der Straße.'),
          german('Sie schließen die Altstadt abends.'),
          german('Sie kaufen alle Gebäude.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was entsteht aus dem Experiment?'),
        options: [
          german('Ein kleiner Laden mit Honig, Büchern und Fahrradservice.'),
          german('Ein großes Kaufhaus.'),
          german('Ein Parkhaus.'),
        ],
      },
    ],
  },
  {
    id: 'b2-german-glasfaser',
    level: 'b2',
    scene: 'town',
    cast: ['simon', 'sabine'],
    languages: ['de'],
    title: german('Glasfaser für alle'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'In den Dörfern rund um die Stadt ist das Internet langsam. Simon und Sabine wollen herausfinden, warum der Ausbau so lange dauert.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: german(
          'Die Anbieter wollen nur dort graben, wo viele Kunden wohnen. Für kleine Dörfer rechnet sich das nicht.',
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: german(
          'Aber ohne schnelles Internet können Bauern ihre Anträge nicht digital stellen und Schüler nicht zu Hause lernen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: german(
          'Die Gemeinde könnte selbst ein Netz bauen und es an einen Betreiber verpachten. Einige Kommunen machen das schon.',
        ),
      },
      { kind: 'line', speaker: 'sabine', text: german('Das kostet Millionen. Woher soll das Geld kommen?') },
      {
        kind: 'line',
        speaker: 'simon',
        text: german(
          'Aus Förderprogrammen des Bundes und aus einem Kredit. Langfristig spart die Gemeinde sogar, denn Betriebe bleiben nur, wenn sie schnelles Internet haben.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Bei der Bürgerversammlung sitzen Landwirte, Eltern und Unternehmer zusammen. Ein Landwirt sagt, sein Hof könnte mit einem Stallroboter arbeiten, aber das Netz sei zu schwach.',
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: german(
          'Ein junger Mann fragt, ob der Staat wirklich das Internet bezahlen soll. Es sei doch eine private Sache.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: german(
          'Im 19. Jahrhundert war der Bau der Eisenbahn auch eine öffentliche Aufgabe. Ohne Bahnhof blieb ein Dorf wirtschaftlich abgehängt.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Die Gemeinde beschließt, ein eigenes Glasfasernetz zu bauen. Zwei Jahre später leuchtet in jedem Haus ein kleiner grüner Router.',
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        mood: 'happy',
        text: german(
          'Jetzt können die Kinder im Dorf am Onlineunterricht teilnehmen, und der Landwirt hat seinen Roboter.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: german('Technik allein ist kein Luxus. Sie entscheidet, wer am öffentlichen Leben teilnehmen kann.'),
      },
      { kind: 'line', speaker: 'sabine', text: german('{name}, wie wichtig ist dir schnelles Internet auf dem Land?') },
      {
        kind: 'reply',
        to: 'sabine',
        options: [
          german('Sehr wichtig, weil es Arbeit und Bildung überall möglich macht.'),
          german('Unwichtig, ich schreibe alles auf Steine.'),
          german('Nur für Videospiele wichtig.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Warum bauen Anbieter kein schnelles Internet in kleinen Dörfern?'),
        options: [
          german('Es lohnt sich für sie nicht finanziell.'),
          german('Glasfaser ist dort verboten.'),
          german('Die Dörfer haben kein Stromnetz.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was schlägt Simon vor?'),
        options: [
          german('Die Gemeinde baut ein eigenes Netz und verpachtet es.'),
          german('Die Dorfbewohner schreiben Briefe mit der Post.'),
          german('Alle ziehen in die Stadt.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Woher soll das Geld kommen?'),
        options: [
          german('Aus Förderprogrammen und einem Kredit.'),
          german('Von einem ausländischen Investor.'),
          german('Durch höhere Eintrittspreise für den Bahnhof.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Mit welchem historischen Beispiel vergleicht Simon den Netzausbau?'),
        options: [
          german('Mit dem Bau der Eisenbahn im 19. Jahrhundert.'),
          german('Mit dem Bau der Pyramiden.'),
          german('Mit der Erfindung des Telefons.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was ermöglicht das Glasfasernetz im Dorf?'),
        options: [
          german('Onlineunterricht und moderne Landwirtschaft.'),
          german('Mehr Parkplätze.'),
          german('Ein eigenes Kraftwerk.'),
        ],
      },
    ],
  },
  {
    id: 'b2-german-baum-bleibt',
    level: 'b2',
    scene: 'park',
    cast: ['oma', 'fritz'],
    languages: ['de'],
    title: german('Der Baum, der bleibt'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Seit über hundert Jahren steht eine alte Linde am Eingang des Parks. Nun soll eine neue Straße gebaut werden, und der Baum steht genau auf dem Plan.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: german('Diese Linde hat meine Großmutter gepflanzt. Im Sommer sitzen alle Kinder in ihrem Schatten.'),
      },
      {
        kind: 'line',
        speaker: 'fritz',
        text: german(
          'Ein alter Baum ist mehr als Holz. Seine Wurzeln halten den Boden, und in seiner Krone wohnen Vögel und Insekten.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: german(
          'Die Stadt sagt, die Straße entlastet den Verkehr. Aber sie könnte auch an der alten Turnhalle vorbeiführen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'fritz',
        text: german(
          'Dann würde sie zusätzlich an drei Häusern vorbeiführen. Die Bewohner wollen keine Lastwagen vor ihren Fenstern.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Oma und Fritz organisieren ein Treffen im Park. Kinder malen Plakate mit dem Gesicht der Linde. Ein Baumsachverständiger prüft den Stamm.',
        ),
      },
      {
        kind: 'line',
        speaker: 'fritz',
        text: german(
          'Der Baum ist gesund, aber seine Wurzeln reichen bis unter die geplante Fahrbahn. Eine Verpflanzung wäre ein Risiko.',
        ),
      },
      { kind: 'line', speaker: 'oma', text: german('Könnte die Straße einen Bogen um den Baum machen?') },
      {
        kind: 'line',
        speaker: 'fritz',
        text: german(
          'Das würde die Kurve enger machen. Für Busse wäre das schwierig, aber für normale Autos vielleicht machbar.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Der Stadtrat prüft die Variante. Am Ende wird die Straße schmaler geplant und die Linde bleibt stehen. Neben ihr entsteht eine kleine Bank.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        mood: 'happy',
        text: german(
          'Der Baum bleibt. Und die Straße ist nicht verschwunden, sie hat nur gelernt, Rücksicht zu nehmen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'fritz',
        text: german(
          'Nicht jeder Kompromiss ist eine Niederlage. Manchmal ist er die einzige Art, in einer Stadt zusammenzuleben.',
        ),
      },
      { kind: 'line', speaker: 'oma', text: german('{name}, was würdest du tun, um einen alten Baum zu retten?') },
      {
        kind: 'reply',
        to: 'oma',
        options: [
          german('Ich würde Unterschriften sammeln und einen anderen Plan vorschlagen.'),
          german('Ich würde den Baum einfach in der Nacht klauen.'),
          german('Ich würde die Straße mit Kuchen blockieren.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Warum ist die alte Linde bedroht?'),
        options: [
          german('Eine neue Straße soll über ihren Platz führen.'),
          german('Sie ist krank und muss gefällt werden.'),
          german('Ein Sturm hat sie umgeworfen.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Warum ist der Baum laut Fritz wertvoll?'),
        options: [
          german('Er hält den Boden und beherbergt Vögel und Insekten.'),
          german('Er produziert Strom.'),
          german('Er ist aus seltenem Metall.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was prüft der Baumsachverständige?'),
        options: [
          german('Den Stamm und die Wurzeln des Baums.'),
          german('Die Farbe der Straße.'),
          german('Die Zahl der Parkplätze.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was schlägt Oma vor?'),
        options: [
          german('Die Straße soll einen Bogen um den Baum machen.'),
          german('Die Straße soll durch den See führen.'),
          german('Der Baum soll in einen Topf gepflanzt werden.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wie endet der Streit um den Baum?'),
        options: [
          german('Die Straße wird schmaler geplant und der Baum bleibt stehen.'),
          german('Der Baum wird gefällt und die Straße zweispurig gebaut.'),
          german('Der Park wird geschlossen.'),
        ],
      },
    ],
  },
  {
    id: 'c1-german-ki-bewerbung',
    level: 'c1',
    scene: 'office',
    cast: ['jana', 'simon'],
    languages: ['de'],
    title: german('Der Algorithmus entscheidet mit'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Ein großes Unternehmen setzt bei Bewerbungen eine Software ein, die Lebensläufe nach Mustern sortiert. Jana und Simon sollen prüfen, ob das Verfahren fair ist.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german(
          'Das Programm liest tausend Bewerbungen in einer Stunde. Es erkennt Berufserfahrung, Sprachkenntnisse und Lücken im Lebenslauf.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: german(
          'Und es hat in den letzten Jahren vor allem junge Männer eingestellt, die dieselbe Universität besucht haben. Automatisch lernt das System dieses Muster und bevorzugt es weiter.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german('Dann reproduziert es nur, was Menschen vorher entschieden haben.'),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: german(
          'Ja, aber jetzt mit der Autorität einer neutralen Maschine. Das macht die Entscheidung noch schwerer zu hinterfragen.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Sie analysieren einen Testlauf. Frauen mit denselben Qualifikationen werden um zwei Stufen schlechter bewertet, weil ihre Lebensläufe wegen eines fehlenden Schulpraktikums abgestraft werden.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german(
          'Das Praktikum war in den 1990er Jahren nur an einer bestimmten Schule üblich. Das Programm misst also nicht Können, sondern Gewohnheit.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: german(
          'Wir müssen die Merkmale entfernen, die nur Herkunft abbilden, und die Auswahl regelmäßig auf Benachteiligung testen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german(
          'Und die Bewerber sollten erfahren, welche Daten über sie verwendet werden und wer Einspruch einlegen kann.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Das Unternehmen lenkt ein. Die Software darf nur noch vorsortieren; die Endauswahl treffen Menschen, die Protokolle schreiben.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        mood: 'happy',
        text: german(
          'Die Technik ist schneller geworden, aber die Verantwortung bleibt dort, wo sie hingehört: bei Personen, die man fragen kann.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: german('{name}, würdest du dich von einem Algorithmus auswählen lassen?'),
      },
      {
        kind: 'reply',
        to: 'jana',
        options: [
          german('Nur wenn seine Regeln offen sind und Menschen widersprechen können.'),
          german('Ja, Maschinen sind immer gerecht.'),
          german('Nein, ich schreibe Bewerbungen nur auf Papier.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was macht die Software bei Bewerbungen?'),
        options: [
          german('Sie sortiert Lebensläufe nach gelernten Mustern.'),
          german('Sie führt die Vorstellungsgespräche.'),
          german('Sie schreibt die Arbeitsverträge.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Welches Problem entdeckt Simon im System?'),
        options: [
          german('Es bevorzugt Bewerber mit demselben Profil wie frühere Einstellungen.'),
          german('Es kann keine Zahlen lesen.'),
          german('Es löscht alle Bewerbungen.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Warum werden Frauen im Test schlechter bewertet?'),
        options: [
          german('Ihr Lebenslauf wird wegen eines früher üblichen Praktikums abgestraft.'),
          german('Sie haben keine Sprachkenntnisse.'),
          german('Sie schreiben zu kurze Briefe.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was schlägt Jana für Bewerber vor?'),
        options: [
          german('Sie sollen wissen, welche Daten verwendet werden und Einspruch einlegen können.'),
          german('Sie sollen keine Daten mehr angeben.'),
          german('Sie sollen ihre Bewerbung von Hand malen.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wie wird das Verfahren geändert?'),
        options: [
          german('Die Software sortiert nur vor, Menschen entscheiden und protokollieren.'),
          german('Die Software entscheidet allein über alle Einstellungen.'),
          german('Es werden keine Bewerbungen mehr angenommen.'),
        ],
      },
    ],
  },
  {
    id: 'c1-german-schwammstadt',
    level: 'c1',
    scene: 'town',
    cast: ['simon', 'sabine'],
    languages: ['de'],
    title: german('Die Schwammstadt'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Nach einem Gewitter steht die Innenstadt knietief unter Wasser. Keller laufen voll, und die Kanalisation kann die Wassermassen nicht mehr aufnehmen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: german(
          'Die Stadtväter wollen die Kanäle vergrößern. Das kostet Hunderte Millionen und dauert zehn Jahre.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: german(
          'Es gibt einen anderen Ansatz: die Schwammstadt. Böden, Dächer und Grünflächen speichern Regenwasser und geben es langsam ab.',
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: german('Das klingt schön, aber reicht ein Park, um drei Straßenzüge zu entlasten?'),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: german(
          'Nicht allein. Aber wenn jeder Hof und jedes Dach Wasser zurückhält, sinkt die Spitze der Flutwelle. Die Kanalisation bekommt Zeit.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Sabine und Simon gehen durch das Viertel. Viele Hinterhöfe sind betoniert, und Regenrinnen leiten das Wasser direkt in die Straße.',
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: german('Die Hausbesitzer werden nicht freiwillig ihre Höfe aufreißen. Wer bezahlt das?'),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: german(
          'Die Stadt kann Zuschüsse geben und bei Neubauten begrünte Dächer vorschreiben. Außerdem sinkt die Versicherungsprämie, wenn ein Haus weniger überflutet wird.',
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: german('Und wer kümmert sich um die Pflanzen im Sommer? Ein Schwamm, der austrocknet, wird zum Stein.'),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: german(
          'Anwohner und Schulen können Patenschaften übernehmen. Das schafft zugleich mehr Aufmerksamkeit für das Wasser in der Stadt.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Im nächsten Frühjahr werden drei Straßen umgebaut: entsiegelte Flächen, Mulden und ein begrünter Platz. Bei einem Testregen bleibt das Wasser diesmal auf den Beeten.',
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        mood: 'happy',
        text: german('Der Keller unserer Bäckerei ist trocken geblieben. Zum ersten Mal seit Jahren.'),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: german('{name}, was könnte deine Straße tun, um Regenwasser besser aufzunehmen?'),
      },
      {
        kind: 'reply',
        to: 'simon',
        options: [
          german('Bäume pflanzen und Höfe begrünen statt alles zu betonieren.'),
          german('Jedes Haus mit einem Schwimmbad ausstatten.'),
          german('Bei jedem Regen die Straße sperren.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was passiert nach dem Gewitter in der Innenstadt?'),
        options: [
          german('Keller laufen voll und die Kanalisation ist überlastet.'),
          german('Die Straßen werden zu Eis.'),
          german('Es fällt kein Regen mehr.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was ist eine Schwammstadt?'),
        options: [
          german('Eine Stadt, die Regenwasser in Böden, Dächern und Grünflächen speichert.'),
          german('Eine Stadt, die komplett unter einem Dach liegt.'),
          german('Ein Ort, an dem es nie regnet.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Warum entlastet die Schwammstadt die Kanalisation?'),
        options: [
          german('Sie hält Wasser zurück und nimmt die Spitze der Flutwelle.'),
          german('Sie pumpt das Wasser ins Meer.'),
          german('Sie schließt die Kanäle bei Regen.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Welche Anreize schlägt Simon für Hausbesitzer vor?'),
        options: [
          german('Zuschüsse und Vorschriften für begrünte Dächer.'),
          german('Strafen für jedes Gartentor.'),
          german('Kostenlose Steine für jeden Hof.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was passiert beim Testregen?'),
        options: [
          german('Das Wasser bleibt auf den Beeten und der Keller bleibt trocken.'),
          german('Die ganze Straße schwimmt weg.'),
          german('Das Wasser läuft ungehindert in die Flüsse.'),
        ],
      },
    ],
  },
  {
    id: 'c2-german-ozean-archiv',
    level: 'c2',
    scene: 'cliffs',
    cast: ['hans', 'oma'],
    languages: ['de'],
    title: german('Der Ozean als Archiv'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Bei Ebbe gehen Hans und Oma über die Felsen unter den Klippen. Zwischen den Steinen liegen Muscheln, alte Fischernetze und ein Stück Plastik mit einer Nummer.',
        ),
      },
      {
        kind: 'line',
        speaker: 'hans',
        text: german(
          'Mein Vater warf nichts ins Meer. Was kaputt war, wurde geflickt; was zu klein war, wurde weitergereicht.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: german(
          'Und heute? Das Meer gibt alles zurück, was wir verloren haben. Nicht nur Flaschen, auch Chemikalien und winzige Fasern.',
        ),
      },
      {
        kind: 'line',
        speaker: 'hans',
        text: german(
          'Das Wasser vergisst nichts. Es trägt die Dinge an andere Küsten, wo niemand sie hergebracht hat.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: german(
          'Vielleicht ist der Ozean das ehrlichste Archiv der Menschheit. Er bewahrt unseren Überfluss, ob wir wollen oder nicht.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Oma hebt ein Stück Treibholz auf. In das Holz sind Buchstaben geritzt: ein Name und ein Datum von vor dreißig Jahren.',
        ),
      },
      {
        kind: 'line',
        speaker: 'hans',
        text: german(
          'Ich erinnere mich an solche Zeichen. Fischer ritzten ihre Namen in die Ruder, damit man sie nach einem Sturm wiedererkannte.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: german('Und jetzt ist das Ruder ein Stück Strandgut. Die See hat es umgeschrieben.'),
      },
      {
        kind: 'narration',
        text: german(
          'Sie sammeln den Müll in Säcken und wiegen ihn am Abend. Vierzehn Kilogramm liegen auf dem Tisch. Ein Teil davon stammt von weit entfernten Ländern.',
        ),
      },
      {
        kind: 'line',
        speaker: 'hans',
        text: german(
          'Manchmal denke ich, wir sollten den Müll nicht nur aufräumen, sondern ausstellen. Damit die Menschen sehen, wie ihr Alltag im Wasser aussieht.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: german(
          'Eine Ausstellung am Hafen wäre gut. Jeder Gegenstand bekommt ein Schild mit der Frage: Woher kommst du?',
        ),
      },
      {
        kind: 'line',
        speaker: 'hans',
        mood: 'happy',
        text: german(
          'Dann steht neben der Muschel bald eine Zahnbürste aus dem Jahr 1998 und daneben die Frage, welche Geschichte wir hinterlassen wollen.',
        ),
      },
      { kind: 'line', speaker: 'oma', text: german('{name}, was würdest du ins Meer werfen? Gar nichts, hoffe ich.') },
      {
        kind: 'reply',
        to: 'oma',
        options: [
          german('Gar nichts. Ich versuche, Dinge zu reparieren oder weiterzugeben.'),
          german('Nur alte Briefe, die sollen reisen.'),
          german('Alles, was kleiner als ein Finger ist.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was finden Hans und Oma bei Ebbe?'),
        options: [
          german('Muscheln, Netze und Plastik mit einer Nummer'),
          german('Eine Schatzkiste voller Gold'),
          german('Ein U-Boot'),
        ],
      },
      {
        kind: 'question',
        prompt: german("Was machte Hans' Vater mit kaputten Dingen?"),
        options: [
          german('Er reparierte sie oder reichte sie weiter.'),
          german('Er warf sie ins Meer.'),
          german('Er vergrub sie unter dem Haus.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Warum nennt Oma den Ozean ein Archiv?'),
        options: [
          german('Er bewahrt alles auf, was die Menschen verlieren oder wegwerfen.'),
          german('Er speichert Daten in Computern.'),
          german('Er ist ein Museum mit Eintritt.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was entdecken sie auf dem Treibholz?'),
        options: [
          german('Einen eingeritzten Namen und ein Datum von vor dreißig Jahren'),
          german('Eine Schatzkarte'),
          german('Eine Nachricht von einem Schiff'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was schlägt Hans für den Müll vor?'),
        options: [
          german('Eine Ausstellung am Hafen mit der Frage, woher die Gegenstände kommen'),
          german('Den Müll wieder ins Meer zu werfen'),
          german('Alles in der Bücherei zu verstecken'),
        ],
      },
    ],
  },
  {
    id: 'c2-german-werk-erbe',
    level: 'c2',
    scene: 'library',
    cast: ['becker', 'oma'],
    languages: ['de'],
    title: german('Was bleibt von einem Werk?'),
    beats: [
      {
        kind: 'narration',
        text: german(
          'Die Schriftstellerin Vera Lind ist gestorben. In ihrem Haus findet man Kisten voller unveröffentlichter Manuskripte, Briefe und ein Testament mit einer überraschenden Bedingung.',
        ),
      },
      {
        kind: 'line',
        speaker: 'becker',
        text: german(
          'Sie vermacht ihren literarischen Nachlass der Stadtbibliothek, aber nur unter einer Bedingung: Die Manuskripte dürfen erst nach dreißig Jahren geöffnet werden.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: german('Dreißig Jahre! Warum sollte jemand seine Arbeit so lange verstecken?'),
      },
      {
        kind: 'line',
        speaker: 'becker',
        text: german(
          'Vielleicht fürchtete sie, dass die Nachwelt nur nach ihr sucht, was sie erwartet. Oder sie hoffte, dass die Zeit eine gerechtere Leserin wird.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: german('Dann sitzen wir hier mit verschlossenen Kisten und dürfen nicht hineinsehen.'),
      },
      {
        kind: 'narration',
        text: german(
          'Die Bibliothek plant eine Ausstellung über Leben und Werk. Ohne die Manuskripte bleibt nur das, was zu Lebzeiten veröffentlicht wurde: drei Romane, ein Essayband, ein Interview.',
        ),
      },
      {
        kind: 'line',
        speaker: 'becker',
        text: german(
          'Die Verlagswerbung nannte sie eine Außenseiterin. Die Kritiken waren geteilt. Heute lesen junge Menschen ihre Bücher in Lesekreisen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: german(
          'Interessant. Zu ihrer Zeit hat man sie belächelt, jetzt entdeckt man sie neu. Was für ein Glück, dass sie nicht alles verbrannt hat.',
        ),
      },
      {
        kind: 'line',
        speaker: 'becker',
        text: german(
          'Aber das Schweigen gehört auch zu ihrem Werk. Wir müssen diese dreißig Jahre als Teil ihrer Entscheidung respektieren.',
        ),
      },
      {
        kind: 'narration',
        text: german(
          'Oma und Becker gestalten die Ausstellung so, dass die verschlossenen Kisten sichtbar bleiben. Daneben liegen Briefe von Leserinnen und Lesern, die erzählen, was die Romane für sie bedeuten.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: german('So ist der Nachlass nicht nur ein Geheimnis, sondern ein Gespräch, das weitergeht.'),
      },
      {
        kind: 'line',
        speaker: 'becker',
        mood: 'happy',
        text: german(
          'Am Eröffnungsabend liest eine Schauspielerin aus dem letzten veröffentlichten Roman. Danach schweigt der Saal lange, und niemand klatscht sofort.',
        ),
      },
      { kind: 'line', speaker: 'oma', text: german('{name}, was würdest du der Nachwelt von dir hinterlassen?') },
      {
        kind: 'reply',
        to: 'oma',
        options: [
          german('Briefe und Geschichten, die zeigen, was mir wichtig war.'),
          german('Nur meine unbezahlten Rechnungen.'),
          german('Nichts, ich verbrenne alles.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was findet man im Haus von Vera Lind?'),
        options: [
          german('Kisten mit Manuskripten, Briefen und einem Testament'),
          german('Ein neues Auto und einen Hund'),
          german('Nur leere Regale'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was ist die Bedingung ihres Testaments?'),
        options: [
          german('Die Manuskripte dürfen erst nach dreißig Jahren geöffnet werden.'),
          german('Alle Bücher müssen sofort gedruckt werden.'),
          german('Die Bibliothek muss das Haus abreißen.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Warum könnte Vera Lind die Manuskripte verborgen haben?'),
        options: [
          german('Vielleicht wollte sie nicht, dass man nur das Erwartete in ihr sucht.'),
          german('Sie hatte vergessen, wo sie lagen.'),
          german('Sie wollte sie an andere Verlage verkaufen.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Wie gehen Oma und Becker mit den verschlossenen Kisten um?'),
        options: [
          german('Sie lassen sie sichtbar und respektieren das Schweigen.'),
          german('Sie öffnen sie heimlich in der Nacht.'),
          german('Sie werfen sie in den Fluss.'),
        ],
      },
      {
        kind: 'question',
        prompt: german('Was passiert am Eröffnungsabend?'),
        options: [
          german('Nach der Lesung bleibt es lange still, bevor jemand klatscht.'),
          german('Die Gäste gehen sofort nach Hause.'),
          german('Jemand öffnet gewaltsam eine Kiste.'),
        ],
      },
    ],
  },
];
