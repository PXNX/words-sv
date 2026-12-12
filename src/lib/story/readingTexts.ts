import type { Language, VocabularyLevel } from '#lib/data/vocabulary.js';
import type { CharacterId, SceneId } from './stories';
import { selectReadingTexts } from './levelSelect';

// How a line is introduced when a story is turned into flowing prose.
export type SpeechStyle = 'say' | 'shout' | 'whisper' | 'ask' | 'answer' | 'laugh' | 'sigh' | 'murmur' | 'call';

export type ReadingBlock =
  | { kind: 'heading'; text: string }
  | { kind: 'paragraph'; text: string }
  | { kind: 'quote'; speaker: CharacterId | 'you'; text: string; speech?: SpeechStyle };

export type ReadingQuestion = { prompt: string; options: string[] };

export type ReadingText = {
  id: string;
  level: VocabularyLevel;
  scene: SceneId;
  cast: CharacterId[];
  title: string;
  subtitle: string;
  languages?: Language[];
  blocks: ReadingBlock[];
  questions: ReadingQuestion[];
  // Base forms of the level words the text practises, shown as a small word list under the text.
  keyWords?: string[];
};

/*
 * One written text per level, deliberately dense: everyday vocabulary at A1 and A2, work and
 * civic life at B1 and B2, and essayistic prose at C1 and C2. Dialogue is part of the prose and
 * carries an explicit speech style (says, shouts, whispers, asks, ...), so the reader always knows
 * who is speaking and how.
 */
export const readingTexts: ReadingText[] = [
  {
    id: 'reading-a1-city-day',
    level: 'a1',
    scene: 'frankfurt',
    cast: ['mia', 'tom', 'lilith', 'paul'],
    languages: ['de'],
    title: 'Ein Tag in der Stadt',
    subtitle: 'Mia wohnt in Frankfurt. Vom Frühstück bis zum Abend ist ihr Tag voller kleiner Geschichten.',
    keyWords: [
      'Wohnung', 'Frühstück', 'Küche', 'Kaffee', 'Milch', 'Brot', 'Butter', 'Käse', 'Apfel', 'Supermarkt',
      'Tomate', 'Kartoffel', 'Fisch', 'Kasse', 'bezahlen', 'Haltestelle', 'Bus', 'Bahnhof', 'Büro', 'Kollege',
      'Mittagspause', 'Salat', 'kochen', 'Gemüse', 'Schlüssel', 'Jacke', 'Telefon', 'Bett', 'schlafen', 'müde'
    ],
    blocks: [
      { kind: 'heading', text: 'Der Morgen' },
      { kind: 'paragraph', text: 'Mia wohnt in Frankfurt. Ihre Wohnung ist klein, aber hell. Am Morgen steht sie um sieben Uhr auf. Sie duscht, zieht sich an und macht das Frühstück. Es gibt Brot mit Butter und Käse, dazu einen Apfel und Kaffee mit Milch. Tom kommt in die Küche.' },
      { kind: 'quote', speaker: 'tom', text: 'Guten Morgen! Der Kaffee riecht gut.', speech: 'say' },
      { kind: 'quote', speaker: 'mia', text: 'Guten Morgen! Möchtest du auch ein Ei?', speech: 'ask' },
      { kind: 'quote', speaker: 'tom', text: 'Ja, gern! Ich habe Hunger.', speech: 'shout' },
      { kind: 'paragraph', text: 'Nach dem Frühstück geht Mia einkaufen. Der Supermarkt ist nicht weit. Sie braucht Milch, Brot, Tomaten, Kartoffeln und Fisch. Die Tomaten sind heute billig, aber der Fisch ist teuer. An der Kasse bezahlt sie mit Karte. Die Verkäuferin sagt: „Danke, schönen Tag noch!“ Mia antwortet: „Danke, Ihnen auch!“' },
      { kind: 'heading', text: 'Mit dem Bus ins Büro' },
      { kind: 'paragraph', text: 'Dann wartet Mia an der Haltestelle. Der Bus kommt leider zehn Minuten zu spät. Eine Frau mit einem Hund fragt: „Fährt dieser Bus zum Bahnhof?“ Im Bus ist es voll. Mia steht neben der Tür und hört Musik.' },
      { kind: 'quote', speaker: 'mia', text: 'Ja, der Bus fährt zum Bahnhof.', speech: 'answer' },
      { kind: 'paragraph', text: 'Um zwölf Uhr ist Mia im Büro. Sie arbeitet mit ihrem Kollegen Paul. In der Mittagspause essen sie Suppe und Salat. Paul hat eine Idee für den Abend.' },
      { kind: 'quote', speaker: 'paul', text: 'Gehen wir heute Abend ins Kino?', speech: 'ask' },
      { kind: 'quote', speaker: 'mia', text: 'Gute Idee! Aber ich muss zuerst kochen.', speech: 'say' },
      { kind: 'heading', text: 'Der Abend' },
      { kind: 'paragraph', text: 'Am Abend ist Mia zu Hause. Sie kocht Nudeln mit Gemüse. Tom deckt den Tisch. Lilith sitzt auf dem Sofa und schläft. Plötzlich hört Mia Tom aus der Küche.' },
      { kind: 'quote', speaker: 'tom', text: 'Wo ist mein Schlüssel?', speech: 'shout' },
      { kind: 'quote', speaker: 'mia', text: 'Er ist in deiner Jacke!', speech: 'laugh' },
      { kind: 'quote', speaker: 'tom', text: 'Ah, danke! Ich bin so müde.', speech: 'sigh' },
      { kind: 'paragraph', text: 'Nach dem Abendessen ruft Mia ihre Schwester an. Sie spricht lange am Telefon. Um zehn Uhr ist Mia im Bett. Sie liest noch ein Buch und schläft dann ein. Morgen ist auch ein Tag.' }
    ],
    questions: [
      { prompt: 'Wann steht Mia auf?', options: ['Um sieben Uhr', 'Um neun Uhr', 'Um fünf Uhr'] },
      { prompt: 'Was isst Mia zum Frühstück?', options: ['Brot mit Butter und Käse', 'Nudeln mit Gemüse', 'Suppe und Salat'] },
      { prompt: 'Was kauft Mia im Supermarkt?', options: ['Milch, Brot, Tomaten, Kartoffeln und Fisch', 'Kaffee, Kuchen und Eis', 'Blumen und Zeitungen'] },
      { prompt: 'Wie kommt Mia ins Büro?', options: ['Mit dem Bus', 'Mit dem Fahrrad', 'Zu Fuß'] },
      { prompt: 'Was macht Mia am Abend?', options: ['Sie kocht Nudeln mit Gemüse.', 'Sie geht ins Kino.', 'Sie arbeitet im Büro.'] },
      { prompt: 'Wo ist Toms Schlüssel?', options: ['In seiner Jacke', 'Auf dem Sofa', 'Im Supermarkt'] }
    ]
  },
  {
    id: 'reading-a2-weekend-lake',
    level: 'a2',
    scene: 'lindau',
    cast: ['leo', 'mia', 'oma', 'bello'],
    languages: ['de'],
    title: 'Ein Wochenende am See',
    subtitle: 'Ein Ausflug mit dem Fahrrad, ein plötzlicher Regen und ein Besuch bei Oma.',
    keyWords: [
      'Wochenende', 'Ausflug', 'Wetter', 'Fahrrad', 'See', 'Decke', 'Picknick', 'schwimmen', 'Boot', 'rudern',
      'Steg', 'Insel', 'Brücke', 'fotografieren', 'Wolke', 'Regen', 'Jacke', 'vergessen', 'leihen', 'Ausstellung',
      'Museum', 'Eintritt', 'Führung', 'Geschichte', 'Markt', 'Kuchen', 'backen', 'erzählen', 'müde', 'glücklich'
    ],
    blocks: [
      { kind: 'paragraph', text: 'Am Samstag fahren Leo und Mia mit dem Fahrrad zum See. Das Wetter ist schön: Die Sonne scheint, und der Himmel ist blau. Sie nehmen eine Decke, Brot, Käse, Obst und Wasser mit. Bello läuft neben ihnen und wedelt mit dem Schwanz.' },
      { kind: 'paragraph', text: 'Am See ist es noch ruhig. Ein paar Leute schwimmen, andere sitzen im Gras und lesen. Leo breitet die Decke aus.' },
      { kind: 'quote', speaker: 'leo', text: 'Hier ist es perfekt!', speech: 'shout' },
      { kind: 'quote', speaker: 'mia', text: 'Ja, aber das Wasser ist sicher kalt.', speech: 'laugh' },
      { kind: 'paragraph', text: 'Bello bellt: „Wuff! Wuff!“ Dann springt er ins Wasser und kommt mit nassen Pfoten zurück.' },
      { kind: 'heading', text: 'Auf dem See' },
      { kind: 'paragraph', text: 'Nach dem Picknick mieten sie ein kleines Boot. Der Mann am Steg fragt, ob sie schon einmal gerudert haben. Sie fahren zur kleinen Insel in der Mitte des Sees. Auf der Insel steht eine alte Brücke. Mia fotografiert die Blumen und die Enten.' },
      { kind: 'quote', speaker: 'leo', text: 'Ja, aber das ist lange her.', speech: 'answer' },
      { kind: 'paragraph', text: 'Plötzlich werden die Wolken dunkel. Es beginnt zu regnen.' },
      { kind: 'quote', speaker: 'mia', text: 'Schnell zurück!', speech: 'shout' },
      { kind: 'paragraph', text: 'Leo zieht seine Jacke an, aber Mia hat ihre Jacke im Auto vergessen.' },
      { kind: 'quote', speaker: 'leo', text: 'Nimm meine Jacke.', speech: 'say' },
      { kind: 'quote', speaker: 'mia', text: 'Danke.', speech: 'whisper' },
      { kind: 'heading', text: 'Bei Oma' },
      { kind: 'paragraph', text: 'Am Abend besuchen sie Oma. Sie wohnt in einem kleinen Haus am Markt. Oma hat Kuchen gebacken.' },
      { kind: 'quote', speaker: 'oma', text: 'Wie war es am See?', speech: 'ask' },
      { kind: 'quote', speaker: 'leo', text: 'Sehr schön, bis der Regen kam.', speech: 'say' },
      { kind: 'quote', speaker: 'oma', text: 'Im April macht das Wetter, was es will.', speech: 'laugh' },
      { kind: 'paragraph', text: 'Später sehen sie im Museum eine Ausstellung über das alte Dorf. Der Eintritt ist nicht teuer. Eine Führerin erklärt: „Vor hundert Jahren gab es hier keine Brücke.“ Mia findet die alten Fotos interessant. Leo kauft ein Buch über die Geschichte der Stadt. Müde, aber glücklich fahren sie nach Hause.' }
    ],
    questions: [
      { prompt: 'Wohin fahren Leo und Mia am Samstag?', options: ['Zum See', 'In die Berge', 'Zum Bahnhof'] },
      { prompt: 'Was nehmen sie mit?', options: ['Eine Decke, Brot, Käse, Obst und Wasser', 'Nur ein Buch', 'Einen Fernseher'] },
      { prompt: 'Was macht Bello am See?', options: ['Er springt ins Wasser.', 'Er schläft im Auto.', 'Er rudert das Boot.'] },
      { prompt: 'Warum müssen sie schnell zurück?', options: ['Weil es regnet', 'Weil es dunkel wird', 'Weil Oma anruft'] },
      { prompt: 'Wer leiht Mia die Jacke?', options: ['Leo', 'Oma', 'Der Mann am Steg'] },
      { prompt: 'Was sehen sie im Museum?', options: ['Eine Ausstellung über das alte Dorf', 'Einen neuen Film', 'Ein Konzert'] }
    ]
  },
  {
    id: 'reading-b1-first-day',
    level: 'b1',
    scene: 'office',
    cast: ['mia', 'kim', 'paul', 'tom'],
    languages: ['de'],
    title: 'Der erste Tag im neuen Job',
    subtitle: 'Mia beginnt eine neue Arbeitsstelle in Hamburg – mit einem Laptop, einer Besprechung und vielen neuen Namen.',
    keyWords: [
      'Arbeitsstelle', 'Firma', 'Abteilung', 'Besprechung', 'Kantine', 'Laptop', 'Ausweis', 'Schrank', 'Aufgabe',
      'Planung', 'Projekt', 'Erfahrung', 'Termin', 'Kollege', 'Chef', 'Überstunden', 'Ausgleich', 'Aufgabenbereich',
      'Zusammenfassung', 'Entscheidung', 'kritisieren', 'gerecht', 'streng', 'anstrengend', 'passt', 'Gefühl'
    ],
    blocks: [
      { kind: 'paragraph', text: 'Mia hat eine neue Arbeitsstelle. Sie arbeitet in einer großen Firma in Hamburg. Am ersten Tag steht sie früh auf, frühstückt und fährt mit der U-Bahn ins Büro. Sie ist ein bisschen nervös, denn alles ist neu.' },
      { kind: 'heading', text: 'Willkommen im Team' },
      { kind: 'paragraph', text: 'Im Büro begrüßt Kim sie herzlich.' },
      { kind: 'quote', speaker: 'kim', text: 'Willkommen im Team! Ich zeige dir alles.', speech: 'say' },
      { kind: 'paragraph', text: 'Sie erklärt Mia die Abteilung, den Kopierer, die Besprechungsräume und die Kantine. Mia bekommt einen Laptop, einen Ausweis und einen Schlüssel für den Schrank.' },
      { kind: 'quote', speaker: 'kim', text: 'Dein Arbeitsplatz ist neben mir. Bei Fragen kannst du dich jederzeit melden.', speech: 'say' },
      { kind: 'paragraph', text: 'Um zehn Uhr ist eine Besprechung. Paul, der Chef der Abteilung, stellt das neue Projekt vor. Es geht um eine App für Kunden.' },
      { kind: 'quote', speaker: 'paul', text: 'Wir haben nur sechs Wochen Zeit. Die wichtigste Aufgabe ist die Planung.', speech: 'say' },
      { kind: 'paragraph', text: 'Mia hört zu und macht Notizen. Sie hat schon Erfahrung mit solchen Projekten. Nach der Besprechung kommt Kim zu ihr.' },
      { kind: 'quote', speaker: 'kim', text: 'Hast du alles verstanden?', speech: 'ask' },
      { kind: 'quote', speaker: 'mia', text: 'Fast. Ich habe noch eine Frage zum Termin.', speech: 'answer' },
      { kind: 'heading', text: 'Mittagspause' },
      { kind: 'paragraph', text: 'In der Mittagspause gehen sie in die Kantine. Das Essen ist günstig, aber nicht besonders gut. Kim erzählt von ihren Kollegen.' },
      { kind: 'quote', speaker: 'kim', text: 'Paul ist streng, aber gerecht. Er kritisiert viel, aber er hilft auch.', speech: 'say' },
      { kind: 'quote', speaker: 'mia', text: 'Und die Überstunden?', speech: 'ask' },
      { kind: 'quote', speaker: 'kim', text: 'Im Moment leider oft. Aber wir bekommen einen Ausgleich.', speech: 'sigh' },
      { kind: 'heading', text: 'Der erste Auftrag' },
      { kind: 'paragraph', text: 'Am Nachmittag arbeitet Mia an ihrem ersten Aufgabenbereich. Sie prüft Daten, schreibt eine kurze Zusammenfassung und schickt sie an Paul. Eine Stunde später kommt eine E-Mail: „Gute Arbeit! Wir sprechen morgen darüber.“ Mia freut sich. Sie merkt, dass sie Entscheidungen selbst treffen darf.' },
      { kind: 'paragraph', text: 'Um sechs Uhr geht Mia nach Hause. Tom kocht schon.' },
      { kind: 'quote', speaker: 'tom', text: 'Wie war dein erster Tag?', speech: 'ask' },
      { kind: 'quote', speaker: 'mia', text: 'Anstrengend, aber schön. Ich glaube, die Stelle passt zu mir.', speech: 'say' },
      { kind: 'quote', speaker: 'tom', text: 'Das klingt gut. Und jetzt: Abendessen und keine E-Mails mehr.', speech: 'laugh' }
    ],
    questions: [
      { prompt: 'Wo arbeitet Mia?', options: ['In einer großen Firma in Hamburg', 'In einem Café in Frankfurt', 'In einer Schule in München'] },
      { prompt: 'Wer zeigt Mia das Büro?', options: ['Kim', 'Paul', 'Tom'] },
      { prompt: 'Worum geht es im neuen Projekt?', options: ['Um eine App für Kunden', 'Um ein neues Auto', 'Um einen Kuchen'] },
      { prompt: 'Wie viel Zeit hat das Team?', options: ['Sechs Wochen', 'Sechs Monate', 'Sechs Tage'] },
      { prompt: 'Wie beschreibt Kim den Chef?', options: ['Streng, aber gerecht', 'Freundlich, aber faul', 'Ruhig und schüchtern'] },
      { prompt: 'Was macht Mia am Nachmittag?', options: ['Sie prüft Daten und schreibt eine Zusammenfassung.', 'Sie kauft einen Laptop.', 'Sie fährt nach Hause.'] },
      { prompt: 'Was macht Mia nach der Arbeit?', options: ['Sie isst mit Tom zu Abend.', 'Sie geht ins Kino.', 'Sie arbeitet weiter.'] }
    ]
  },
  {
    id: 'reading-b2-city-debate',
    level: 'b2',
    scene: 'square',
    cast: ['kim', 'paul', 'robert', 'mia'],
    languages: ['de'],
    title: 'Die Debatte um die Innenstadt',
    subtitle: 'Eine Straße soll autofrei werden. Geschäfte, Anwohner und Stadtplanung streiten über Lärm, Umsatz und die Frage, wem die Stadt gehört.',
    keyWords: [
      'Innenstadt', 'Stadtrat', 'Verkehrskonzept', 'Verwaltung', 'Hauptstraße', 'Fußgänger', 'Anwohner', 'Sitzung',
      'Stadtplanung', 'Analyse', 'Lärm', 'Luftverschmutzung', 'Umsatz', 'Fußgängerzone', 'Einkaufszentrum',
      'Übergangslösung', 'Parkplatz', 'Lieferzeit', 'Gerechtigkeit', 'Fahrradweg', 'Pilotprojekt', 'Kompromiss',
      'Abstimmung', 'Mehrheit', 'Kosten', 'investieren', 'argumentieren', 'widersprechen', 'fordern'
    ],
    blocks: [
      { kind: 'paragraph', text: 'In der Innenstadt von Freiburg diskutiert der Stadtrat über ein neues Verkehrskonzept. Die Verwaltung schlägt vor, die Hauptstraße für Autos zu sperren. Fußgänger, Fahrräder und Busse sollen mehr Platz bekommen. Die Anwohner sind geteilter Meinung.' },
      { kind: 'heading', text: 'Argumente im Rathaus' },
      { kind: 'paragraph', text: 'Auf einer Sitzung im Rathaus erklärt Kim, eine Vertreterin der Stadtplanung, die Argumente.' },
      { kind: 'quote', speaker: 'kim', text: 'Eine Analyse der letzten fünf Jahre zeigt, dass der Lärm und die Luftverschmutzung deutlich zugenommen haben. Gleichzeitig sinkt der Umsatz der Geschäfte nicht, wie viele befürchten. In anderen Städten ist die Fußgängerzone ein Erfolg.', speech: 'say' },
      { kind: 'paragraph', text: 'Paul, der ein Bekleidungsgeschäft in der Hauptstraße besitzt, widerspricht.' },
      { kind: 'quote', speaker: 'paul', text: 'Für meine Kunden ist der Parkplatz wichtig. Viele kommen mit dem Auto und kaufen mehr als nur ein Hemd. Wenn sie nicht mehr parken können, gehen sie ins Einkaufszentrum am Stadtrand.', speech: 'shout' },
      { kind: 'paragraph', text: 'Er fordert eine Übergangslösung.' },
      { kind: 'quote', speaker: 'paul', text: 'Wir brauchen zuerst mehr Parkplätze am Rand und einen zuverlässigen Busverkehr.', speech: 'say' },
      { kind: 'heading', text: 'Stimmen aus der Nachbarschaft' },
      { kind: 'paragraph', text: 'Robert, ein Anwohner, meldet sich zu Wort.' },
      { kind: 'quote', speaker: 'robert', text: 'Ich wohne seit dreißig Jahren hier. Der Verkehr ist unerträglich geworden. Aber ich verstehe auch die Sorge der Geschäfte. Vielleicht sollten wir die Straße nur am Wochenende sperren und die Lieferzeiten morgens erlauben.', speech: 'say' },
      { kind: 'paragraph', text: 'Mia, eine Studentin, unterstützt den Vorschlag.' },
      { kind: 'quote', speaker: 'mia', text: 'Die Stadt muss sich verändern. Wir investieren viel Geld in Straßen, aber fast nichts in Fahrradwege. Das ist eine Frage der Gerechtigkeit. Kinder, alte Menschen und Menschen ohne Auto brauchen sichere Wege.', speech: 'say' },
      { kind: 'heading', text: 'Ein Kompromiss' },
      { kind: 'paragraph', text: 'Die Diskussion wird heftig. Ein Mitglied des Stadtrats warnt vor zu hohen Kosten. Eine andere Stimme fordert eine Abstimmung. Am Ende beschließt die Mehrheit, zunächst ein Pilotprojekt für sechs Monate zu starten. Die Hauptstraße wird samstags gesperrt.' },
      { kind: 'quote', speaker: 'kim', text: 'Das ist ein Kompromiss, aber ein wichtiger Anfang.', speech: 'say' },
      { kind: 'quote', speaker: 'paul', text: 'Wir werden sehen, ob die Kunden wiederkommen.', speech: 'murmur' }
    ],
    questions: [
      { prompt: 'Was schlägt die Verwaltung vor?', options: ['Die Hauptstraße für Autos zu sperren', 'Ein neues Einkaufszentrum zu bauen', 'Die Busse abzuschaffen'] },
      { prompt: 'Welche Folgen hatte der Verkehr laut Analyse?', options: ['Lärm und Luftverschmutzung haben zugenommen.', 'Die Geschäfte haben mehr Umsatz.', 'Es gibt mehr Parkplätze.'] },
      { prompt: 'Warum ist Paul gegen die Sperrung?', options: ['Er fürchtet um seine Kunden und den Umsatz.', 'Er wohnt nicht in der Stadt.', 'Er fährt kein Auto.'] },
      { prompt: 'Was schlägt Robert vor?', options: ['Die Straße nur am Wochenende sperren', 'Die Straße sofort ganz sperren', 'Mehr Autos in die Innenstadt lassen'] },
      { prompt: 'Wie argumentiert Mia?', options: ['Sie fordert mehr Gerechtigkeit und sichere Wege.', 'Sie will höhere Parkgebühren.', 'Sie will die Fußgängerzone abschaffen.'] },
      { prompt: 'Was beschließt die Mehrheit?', options: ['Ein Pilotprojekt für sechs Monate', 'Den sofortigen Bau einer Brücke', 'Die Schließung aller Geschäfte'] }
    ]
  },
  {
    id: 'reading-c1-ai-ethics',
    level: 'c1',
    scene: 'library',
    cast: ['simon', 'jana', 'selma', 'becker'],
    languages: ['de'],
    title: 'Die Verantwortung der künstlichen Intelligenz',
    subtitle: 'Zwischen Fortschritt und Kontrolle: Eine Tagung über Algorithmen, Macht und die Frage, wer haftet, wenn Maschinen entscheiden.',
    keyWords: [
      'künstliche Intelligenz', 'Algorithmus', 'Verantwortung', 'Transparenz', 'Kontrolle', 'Überwachung',
      'Menschenwürde', 'Gerechtigkeit', 'Aufklärung', 'Regulierung', 'Haftung', 'Prüfung', 'Entscheidung',
      'Vorurteil', 'Empfehlung', 'Paradox', 'Prinzip', 'Kriterium', 'Instanz', 'Betroffene', 'Wohlstand',
      'Entmündigung', 'unverantwortlich', 'unabhängig', 'notwendig', 'entscheidend', 'aushandeln'
    ],
    blocks: [
      { kind: 'paragraph', text: 'Künstliche Intelligenz ist längst keine Zukunftsvision mehr. Sie sortiert Bewerbungen, stellt Diagnosen, empfiehlt Kredite und entscheidet darüber, welche Inhalte wir sehen. Diese Entwicklung verspricht Effizienz und Fortschritt, erzeugt aber zugleich eine neue Art von Macht. Wer die Algorithmen kontrolliert, beeinflusst Chancen, ohne dass die Betroffenen den Entscheidungsprozess nachvollziehen können.' },
      { kind: 'heading', text: 'Nutzen und Risiko' },
      { kind: 'paragraph', text: 'Auf einer Tagung an der Universität diskutieren Simon, Jana und Selma über die ethischen Grenzen. Simon, ein Ingenieur, verteidigt den Nutzen.' },
      { kind: 'quote', speaker: 'simon', text: 'Systeme erkennen Muster, die Menschen übersehen. In der Medizin können sie Leben retten. Wer diese Möglichkeit aus Angst vor Risiken ablehnt, handelt unverantwortlich.', speech: 'say' },
      { kind: 'paragraph', text: 'Jana, eine Juristin, widerspricht.' },
      { kind: 'quote', speaker: 'jana', text: 'Es geht nicht um Angst, sondern um Kontrolle. Ein Algorithmus ist kein neutrales Werkzeug. Er lernt aus Daten, die von menschlichen Entscheidungen geprägt sind. Wenn diese Daten Vorurteile enthalten, wiederholt das System sie – nur schneller und schwerer zu erkennen.', speech: 'say' },
      { kind: 'paragraph', text: 'Sie fordert Transparenz und eine unabhängige Prüfung. Selma, eine Pflegekraft, erzählt von ihrem Alltag.' },
      { kind: 'quote', speaker: 'selma', text: 'Bei uns entscheidet nicht der Computer, sondern der Mensch. Aber die Zeit wird immer knapper. Wenn ein Programm sagt, welcher Patient zuerst drankommt, dann folgen viele Kollegen dieser Empfehlung, ohne sie zu hinterfragen.', speech: 'say' },
      { kind: 'quote', speaker: 'selma', text: 'So entsteht eine Verantwortung, die niemand mehr übernimmt.', speech: 'whisper' },
      { kind: 'heading', text: 'Wer gestaltet die Regeln?' },
      { kind: 'paragraph', text: 'Simon räumt ein, dass Regulierung notwendig ist.' },
      { kind: 'quote', speaker: 'simon', text: 'Aber wir dürfen die Entwicklung nicht allein den großen Unternehmen überlassen. Der Staat muss forschen, fördern und klare Regeln schaffen.', speech: 'say' },
      { kind: 'quote', speaker: 'jana', text: 'Und die Betroffenen müssen wissen, wann eine Maschine entscheidet und nach welchen Kriterien. Ohne Transparenz gibt es kein Vertrauen.', speech: 'answer' },
      { kind: 'paragraph', text: 'Am Ende der Tagung steht kein endgültiges Ergebnis. Es bleibt ein Paradox: Dieselbe Technologie, die Freiheit und Wohlstand ermöglichen kann, birgt das Risiko der Überwachung und der Entmündigung. Die entscheidende Frage ist nicht, ob wir künstliche Intelligenz nutzen, sondern nach welchen Prinzipien wir sie gestalten. Menschenwürde, Gerechtigkeit und Aufklärung sind keine technischen Parameter – sie müssen politisch ausgehandelt werden.' },
      { kind: 'paragraph', text: 'Herr Becker, ein Banker im Publikum, sagt trocken: „Wir brauchen klare Haftungsregeln. Sonst trägt am Ende niemand die Verantwortung.“ Jana nickt: „Genau darum geht es. Verantwortung braucht einen Namen, ein Gesetz und eine Instanz, die prüft.“ Der Applaus ist verhalten, aber die Diskussion beginnt erst.' }
    ],
    questions: [
      { prompt: 'Wofür wird künstliche Intelligenz laut Text eingesetzt?', options: ['Für Bewerbungen, Diagnosen, Kredite und Inhalte', 'Nur für Computerspiele', 'Ausschließlich für Werbung'] },
      { prompt: 'Warum hält Simon die Technologie für nützlich?', options: ['Sie erkennt Muster und kann in der Medizin Leben retten.', 'Sie ersetzt alle Ärzte.', 'Sie macht Gesetze überflüssig.'] },
      { prompt: 'Was befürchtet Jana?', options: ['Dass Algorithmen Vorurteile wiederholen und unkontrolliert entscheiden', 'Dass zu wenige Daten gesammelt werden', 'Dass die Universität die Forschung stoppt'] },
      { prompt: 'Welche Erfahrung schildert Selma?', options: ['Kollegen folgen Empfehlungen, ohne sie zu hinterfragen.', 'Computer entscheiden besser als Menschen.', 'Pflegekräfte haben zu viel Zeit.'] },
      { prompt: 'Was fordert Simon von der Politik?', options: ['Forschung, Förderung und klare Regeln', 'Den sofortigen Verzicht auf Technik', 'Mehr Macht für große Unternehmen'] },
      { prompt: 'Wieso nennt der Text die Lage paradox?', options: ['Weil dieselbe Technik Freiheit und Überwachung ermöglichen kann', 'Weil niemand mehr arbeitet', 'Weil es keine Daten gibt'] },
      { prompt: 'Was verlangt Herr Becker?', options: ['Klare Haftungsregeln', 'Ein neues Museum', 'Mehr Werbung für Banken'] }
    ]
  },
  {
    id: 'reading-c2-leisure',
    level: 'c2',
    scene: 'cafe',
    cast: ['albert', 'jana', 'robert', 'sabine'],
    languages: ['de'],
    title: 'Der Wert der Muße',
    subtitle: 'Warum eine Gesellschaft, die alles optimiert, gerade das verliert, was sie braucht: zweckfreie Zeit, Stille und die Fähigkeit, bei sich selbst zu bleiben.',
    keyWords: [
      'Muße', 'Müßiggang', 'Selbstoptimierung', 'Effizienz', 'Beschleunigung', 'Erschöpfung', 'Entfremdung',
      'Aufmerksamkeit', 'Zerstreuung', 'Langeweile', 'Kreativität', 'Zeitwohlstand', 'Verzicht', 'Achtsamkeit',
      'Resonanz', 'Entschleunigung', 'Produktivität', 'Leistungsdruck', 'Digitalisierung', 'Zweckfreiheit',
      'Subjekt', 'Identität', 'Paradox', 'Diskurs', 'Reflexion', 'existenzielle', 'unverfügbar', 'widerständig'
    ],
    blocks: [
      { kind: 'paragraph', text: 'Die moderne Gesellschaft hat die Muße fast vollständig aus ihrem Selbstverständnis verdrängt. Zeit gilt als Ressource, die optimiert, vermessen und verwertet werden muss. Wer nichts produziert, scheint nichts zu leisten; wer innehält, gerät unter Rechtfertigungsdruck. Selbst die Erholung wird zur Aufgabe, zur Selbstoptimierung, zur nächsten Effizienzsteigerung.' },
      { kind: 'heading', text: 'Was Muße einmal war' },
      { kind: 'paragraph', text: 'Dabei war Muße nie bloß Abwesenheit von Arbeit. Sie bedeutete zweckfreie Zeit, Aufmerksamkeit ohne Ziel, ein Verweilen bei den Dingen, das sich der Verwertung entzieht. In der Antike galt sie als Voraussetzung für Erkenntnis und politische Urteilskraft. Heute wird sie misstrauisch beobachtet, als Luxus oder als Müßiggang, der die wirtschaftliche Ordnung stört.' },
      { kind: 'paragraph', text: 'Albert, ein pensionierter Lehrer, sitzt im Café und beobachtet die Straße.' },
      { kind: 'quote', speaker: 'albert', text: 'Früher hatte ich immer das Gefühl, etwas zu verpassen. Heute weiß ich: Ich habe vor allem mich selbst verpasst. Die Stille war unerträglich, weil ich sie nicht mehr gewohnt war.', speech: 'say' },
      { kind: 'paragraph', text: 'Jana, eine Journalistin, lacht leise.' },
      { kind: 'quote', speaker: 'jana', text: 'Bei mir ist es das Telefon. Kaum ist eine Lücke im Tag, greife ich danach. Als könnte ich die Leere damit füllen.', speech: 'laugh' },
      { kind: 'heading', text: 'Die Zerstreuung als Norm' },
      { kind: 'paragraph', text: 'Die Digitalisierung hat diese Flucht vor der Leere beschleunigt. Benachrichtigungen zerlegen die Aufmerksamkeit in kleine Stücke; jede Pause wird gefüllt, jeder Moment verwertet. Was dabei verloren geht, ist nicht nur Ruhe, sondern die Fähigkeit, Zusammenhänge zu erkennen. Kreativität braucht Umwege, Irrwege und Langeweile. Wer ständig reagiert, kann nicht denken.' },
      { kind: 'paragraph', text: 'Robert, ein Unternehmer, hält dagegen.' },
      { kind: 'quote', speaker: 'robert', text: 'Muße ist ein Privileg. Wer Miete zahlen muss, kann sich Zweckfreiheit nicht leisten. Wir sollten nicht die Sehnsucht nach Stille romantisieren, sondern die Bedingungen ändern, unter denen Menschen arbeiten.', speech: 'say' },
      { kind: 'quote', speaker: 'jana', text: 'Das ist der entscheidende Punkt. Es geht nicht um Verzicht auf Leistung, sondern um Zeitwohlstand für alle.', speech: 'answer' },
      { kind: 'heading', text: 'Räume, die sich der Effizienz entziehen' },
      { kind: 'paragraph', text: 'Vielleicht liegt die Antwort in einer paradoxen Bewegung: Gerade weil die Gesellschaft auf Effizienz drängt, muss sie Räume schützen, die sich der Effizienz entziehen. Bibliotheken, Parks, Gespräche ohne Ziel, Tage ohne Plan. Nicht als Rückzug aus der Welt, sondern als Bedingung dafür, dass Menschen sich als Subjekte erfahren und nicht nur als Funktionen.' },
      { kind: 'paragraph', text: 'Sabine, eine Ärztin, sagt zum Abschied: „Ich verschreibe meinen Patienten längst keine Ruhe mehr. Ich frage sie, wann sie zuletzt etwas getan haben, das keinen Nutzen hatte.“ Albert lächelt: „Und? Wissen sie es?“ Sabine schüttelt den Kopf. „Fast nie.“ Draußen beginnt es zu dämmern. Niemand steht auf. Für einen Augenblick ist das Café ein Ort der Muße – zweckfrei, gelassen und still.' }
    ],
    questions: [
      { prompt: 'Wie verhält sich die Gesellschaft laut Text zur Muße?', options: ['Sie verdrängt sie und macht selbst Erholung zur Aufgabe.', 'Sie fördert sie stärker als früher.', 'Sie hat sie gesetzlich verboten.'] },
      { prompt: 'Was bedeutete Muße ursprünglich?', options: ['Zweckfreie Zeit und Aufmerksamkeit ohne Ziel', 'Möglichst schnelle Arbeit', 'Urlaub am Meer'] },
      { prompt: 'Welche Erfahrung schildert Albert?', options: ['Er hat sich selbst verpasst und musste Stille wieder lernen.', 'Er vermisst seinen Beruf.', 'Er liest keine Bücher mehr.'] },
      { prompt: 'Warum ist Kreativität auf Langeweile angewiesen?', options: ['Weil sie Umwege und Irrwege braucht', 'Weil sie Zeit spart', 'Weil sie sich planen lässt'] },
      { prompt: 'Welchen Einwand formuliert Robert?', options: ['Muße sei ein Privileg, das sich nicht jeder leisten kann.', 'Muße sei die wichtigste Tugend.', 'Alle sollten sofort aufhören zu arbeiten.'] },
      { prompt: 'Was fordert Jana statt Verzicht?', options: ['Zeitwohlstand für alle', 'Höhere Löhne für Manager', 'Mehr Werbung für Freizeit'] },
      { prompt: 'Was verschreibt Sabine ihren Patienten nicht mehr?', options: ['Ruhe', 'Medikamente', 'Sport'] }
    ]
  },
  // First texts in the newer learning languages. These are standalone originals rather than
  // translations: each one is written in its language and says so in `languages`.
  {
    id: 'reading-ru-a1-one-day',
    level: 'a1',
    scene: 'home',
    cast: ['mia', 'tom'],
    languages: ['ru'],
    title: 'Один день',
    subtitle: 'Короткая история о доме, школе и вечере.',
    keyWords: ['дом', 'стол', 'хлеб', 'молоко', 'вода', 'кот', 'школа', 'книга', 'река', 'яблоко'],
    blocks: [
      { kind: 'heading', text: 'Утро' },
      { kind: 'paragraph', text: 'Утро. Mia на кухне. На столе хлеб, молоко и яблоко. Вода в чашке. Кот сидит у окна.' },
      { kind: 'quote', speaker: 'mia', text: 'Ты хочешь есть?', speech: 'ask' },
      { kind: 'quote', speaker: 'tom', text: 'Да, я хочу хлеб и молоко.', speech: 'answer' },
      { kind: 'paragraph', text: 'Tom ест хлеб. Он смотрит в окно. Небо голубое, солнце тёплое.' },
      { kind: 'heading', text: 'В школу' },
      { kind: 'paragraph', text: 'Потом Mia и Tom идут в школу. У Tom есть книга. У Mia есть ручка. По дороге они видят реку.' },
      { kind: 'quote', speaker: 'tom', text: 'Смотри, река!', speech: 'shout' },
      { kind: 'quote', speaker: 'mia', text: 'Да! Там утка.', speech: 'laugh' },
      { kind: 'heading', text: 'Вечер' },
      { kind: 'paragraph', text: 'Вечером они дома. Мама готовит ужин. Папа читает газету. Сестра играет с котом.' },
      { kind: 'quote', speaker: 'mia', text: 'Добрый вечер!', speech: 'say' },
      { kind: 'quote', speaker: 'tom', text: 'Я устал. Хочу спать.', speech: 'sigh' },
      { kind: 'paragraph', text: 'Дом тихий. Все спят.' }
    ],
    questions: [
      { prompt: 'Где утром Mia?', options: ['На кухне', 'В школе', 'На море'] },
      { prompt: 'Что хочет есть Tom?', options: ['Хлеб и молоко', 'Рыбу и рис', 'Яблоко и сыр'] },
      { prompt: 'Куда идут Mia и Tom?', options: ['В школу', 'На море', 'В город'] },
      { prompt: 'Что они видят по дороге?', options: ['Реку', 'Море', 'Дом'] }
    ]
  },
  {
    id: 'reading-fa-a1-one-day',
    level: 'a1',
    scene: 'home',
    cast: ['mia', 'tom'],
    languages: ['fa'],
    title: 'یک روز',
    subtitle: 'داستان کوتاه برای خواندن اول: خانه، شهر و شب.',
    keyWords: ['خانه', 'مادر', 'نان', 'آب', 'گربه', 'شهر', 'دوست', 'کتاب', 'گل', 'شب', 'ماه', 'سگ'],
    blocks: [
      { kind: 'heading', text: 'صبح' },
      { kind: 'paragraph', text: 'خورشید می‌درخشد. Mia در خانه است. مادر نان می‌آورد. گربه کنار پنجره است.' },
      { kind: 'quote', speaker: 'mia', text: 'آب کجاست؟', speech: 'ask' },
      { kind: 'quote', speaker: 'tom', text: 'آب روی میز است.', speech: 'answer' },
      { kind: 'paragraph', text: 'آنها نان می‌خورند و آب می‌نوشند. نان تازه است.' },
      { kind: 'heading', text: 'در شهر' },
      { kind: 'paragraph', text: 'بعد Mia و Tom به شهر می‌روند. یک دوست آنجا کار می‌کند. راه دور نیست.' },
      { kind: 'quote', speaker: 'tom', text: 'دوست من اینجاست!', speech: 'shout' },
      { kind: 'quote', speaker: 'mia', text: 'خوب است!', speech: 'laugh' },
      { kind: 'paragraph', text: 'دوست آنها یک کتاب دارد. Mia کتاب را می‌خواند. Tom گل می‌بیند.' },
      { kind: 'heading', text: 'شب' },
      { kind: 'paragraph', text: 'شب می‌شود. ماه و ستاره‌ها در آسمان هستند. آنها به خانه برمی‌گردند. سگ در خانه منتظر است.' },
      { kind: 'quote', speaker: 'mia', text: 'شب بخیر!', speech: 'say' },
      { kind: 'quote', speaker: 'tom', text: 'خسته‌ام. می‌خوابم.', speech: 'sigh' },
      { kind: 'paragraph', text: 'خانه آرام است. همه می‌خوابند.' }
    ],
    questions: [
      { prompt: 'Mia کجاست؟', options: ['در خانه', 'در دریا', 'در مدرسه'] },
      { prompt: 'مادر چه می‌آورد؟', options: ['نان', 'گربه', 'ماه'] },
      { prompt: 'Mia و Tom به کجا می‌روند؟', options: ['به شهر', 'به دریا', 'به مدرسه'] },
      { prompt: 'دوست آنها چه دارد؟', options: ['یک کتاب', 'یک گربه', 'یک سگ'] }
    ]
  },
  {
    id: 'reading-ar-a1-one-day',
    level: 'a1',
    scene: 'home',
    cast: ['mia', 'tom'],
    languages: ['ar'],
    title: 'يوم جديد',
    subtitle: 'قصة قصيرة عن البيت والمدينة والبحر.',
    keyWords: ['بيت', 'مدينة', 'بحر', 'شمس', 'قمر', 'ليل', 'ماء', 'سمك', 'كتاب', 'قلم', 'كلب', 'قط'],
    blocks: [
      { kind: 'heading', text: 'الصباح' },
      { kind: 'paragraph', text: 'الشمس تشرق. الأم في البيت. الأب يقرأ كتابًا. القط نائم عند الباب.' },
      { kind: 'quote', speaker: 'mia', text: 'أين الماء؟', speech: 'ask' },
      { kind: 'quote', speaker: 'tom', text: 'الماء على الطاولة.', speech: 'answer' },
      { kind: 'paragraph', text: 'Mia تشرب الماء. Tom يأكل السمك.' },
      { kind: 'heading', text: 'في المدينة' },
      { kind: 'paragraph', text: 'Mia تمشي إلى المدينة. Tom يمشي معها. المدينة كبيرة وجميلة. صديقهم يعمل هناك.' },
      { kind: 'quote', speaker: 'tom', text: 'صديقي هنا!', speech: 'shout' },
      { kind: 'quote', speaker: 'mia', text: 'جيد!', speech: 'laugh' },
      { kind: 'paragraph', text: 'الصديق عنده قلم وكتاب. Mia تقرأ الكتاب. ثم يمشيان إلى البحر. البحر جميل.' },
      { kind: 'heading', text: 'الليل' },
      { kind: 'paragraph', text: 'الليل يأتي. القمر في السماء. يعودان إلى البيت. الكلب ينتظر عند الباب.' },
      { kind: 'quote', speaker: 'mia', text: 'إلى الغد!', speech: 'say' },
      { kind: 'quote', speaker: 'tom', text: 'أنا متعب. أنام.', speech: 'sigh' },
      { kind: 'paragraph', text: 'البيت هادئ. الكل نائم.' }
    ],
    questions: [
      { prompt: 'أين الماء؟', options: ['على الطاولة', 'في البحر', 'عند الباب'] },
      { prompt: 'ماذا يقرأ الأب؟', options: ['كتابًا', 'قلمًا', 'سمكًا'] },
      { prompt: 'إلى أين يمشيان بعد المدينة؟', options: ['إلى البحر', 'إلى البيت', 'إلى المدرسة'] },
      { prompt: 'من ينتظر عند الباب في الليل؟', options: ['الكلب', 'القط', 'الأب'] }
    ]
  },
  {
    id: 'reading-ja-a1-one-day',
    level: 'a1',
    scene: 'park',
    cast: ['mia', 'tom'],
    languages: ['ja'],
    title: 'いちにち',
    subtitle: 'あさから よるまで。はじめての よみものです。',
    keyWords: ['いえ', 'ごはん', 'たまご', 'さかな', 'みず', 'たべる', 'かわ', 'とり', 'いぬ', 'つき', 'ねこ', 'ねる', 'まど'],
    blocks: [
      { kind: 'heading', text: 'あさ' },
      { kind: 'paragraph', text: 'あさです。そらは あおいです。Miaは いえに います。Tomも いえに います。' },
      { kind: 'quote', speaker: 'mia', text: 'おはよう。', speech: 'say' },
      { kind: 'quote', speaker: 'tom', text: 'おはよう。ごはんは どこですか。', speech: 'ask' },
      { kind: 'paragraph', text: 'つくえの うえに たまごと さかなと みずが あります。' },
      { kind: 'quote', speaker: 'mia', text: 'たまごが ありますよ。', speech: 'say' },
      { kind: 'quote', speaker: 'tom', text: 'やった！ たべましょう。', speech: 'laugh' },
      { kind: 'heading', text: 'かわへ' },
      { kind: 'paragraph', text: 'ごはんの あとで、Miaと Tomは かわへ いきます。かわは しずかです。とりが います。' },
      { kind: 'quote', speaker: 'tom', text: 'とりが います！', speech: 'shout' },
      { kind: 'quote', speaker: 'mia', text: 'しずかに。', speech: 'whisper' },
      { kind: 'paragraph', text: 'いぬも きます。いぬは はしります。' },
      { kind: 'heading', text: 'よる' },
      { kind: 'paragraph', text: 'よるです。つきが でます。Miaと Tomは いえへ かえります。' },
      { kind: 'quote', speaker: 'mia', text: 'おやすみ。', speech: 'say' },
      { kind: 'quote', speaker: 'tom', text: 'つかれました。ねます。', speech: 'sigh' },
      { kind: 'paragraph', text: 'ねこは まどの そばで ねます。いえは しずかです。' }
    ],
    questions: [
      { prompt: 'あさ、だれが いえに いますか。', options: ['Miaと Tom', 'せんせい', 'とり'] },
      { prompt: 'つくえの うえに なにが ありますか。', options: ['たまごと さかなと みず', 'ほんと かばん', 'くるまと いぬ'] },
      { prompt: 'Miaと Tomは どこへ いきますか。', options: ['かわ', 'うみ', 'やま'] },
      { prompt: 'よる、なにが でますか。', options: ['つき', 'たいよう', 'あめ'] }
    ]
  },
  {
    id: 'reading-zh-a1-one-day',
    level: 'a1',
    scene: 'home',
    cast: ['mia', 'tom'],
    languages: ['zh'],
    title: '一天',
    subtitle: '一个简单的故事：早上、学校、晚上。',
    keyWords: ['今天', '早上', '妈妈', '面包', '牛奶', '苹果', '学校', '老师', '朋友', '火车', '晚上', '月亮', '米饭', '明天', '再见'],
    blocks: [
      { kind: 'heading', text: '早上' },
      { kind: 'paragraph', text: '早上，太阳出来了。天气很好。Mia在家里。妈妈在做早饭。' },
      { kind: 'quote', speaker: 'mia', text: '妈妈，早饭有什么？', speech: 'ask' },
      { kind: 'quote', speaker: 'tom', text: '有面包、牛奶和苹果。', speech: 'answer' },
      { kind: 'paragraph', text: 'Mia和Tom吃面包，喝牛奶。苹果很甜。' },
      { kind: 'heading', text: '在学校' },
      { kind: 'paragraph', text: '今天Mia和Tom去学校。学校很大。老师在那里。' },
      { kind: 'quote', speaker: 'tom', text: '老师，你好！', speech: 'say' },
      { kind: 'quote', speaker: 'mia', text: '你好！', speech: 'laugh' },
      { kind: 'paragraph', text: '老师的朋友坐火车来。他喜欢苹果。' },
      { kind: 'heading', text: '晚上' },
      { kind: 'paragraph', text: '晚上，月亮出来了。Mia和Tom回家。爸爸在家里。' },
      { kind: 'quote', speaker: 'mia', text: '晚上好！', speech: 'say' },
      { kind: 'quote', speaker: 'tom', text: '我累了，想睡觉。', speech: 'sigh' },
      { kind: 'paragraph', text: '一家人吃米饭。明天再见。' }
    ],
    questions: [
      { prompt: '早上谁在家里？', options: ['Mia', '老师', '朋友'] },
      { prompt: '早饭吃什么？', options: ['面包、牛奶和苹果', '米饭和鱼', '火车'] },
      { prompt: '老师的朋友怎么来？', options: ['坐火车', '坐飞机', '坐汽车'] },
      { prompt: '晚上谁出来了？', options: ['月亮', '太阳', '下雨'] }
    ]
  },
  {
    id: 'reading-el-a1-one-day',
    level: 'a1',
    scene: 'home',
    cast: ['mia', 'tom'],
    languages: ['el'],
    title: 'Μια μέρα',
    subtitle: 'Μια μικρή ιστορία για το σπίτι, το σχολείο και τη θάλασσα.',
    keyWords: ['σπίτι', 'μέρα', 'ήλιος', 'μητέρα', 'ψωμί', 'νερό', 'γάτα', 'σχολείο', 'φίλος', 'βιβλίο', 'νύχτα', 'φεγγάρι', 'σκύλος', 'πατέρας'],
    blocks: [
      { kind: 'heading', text: 'Το πρωί' },
      { kind: 'paragraph', text: 'Είναι πρωί. Ο ήλιος λάμπει. Η Mia είναι στο σπίτι. Ο Tom είναι στο σπίτι. Η μητέρα φέρνει ψωμί. Η γάτα κοιμάται.' },
      { kind: 'quote', speaker: 'mia', text: 'Πού είναι το νερό;', speech: 'ask' },
      { kind: 'quote', speaker: 'tom', text: 'Το νερό είναι στο τραπέζι.', speech: 'answer' },
      { kind: 'paragraph', text: 'Τρώνε ψωμί και πίνουν νερό.' },
      { kind: 'heading', text: 'Στο σχολείο' },
      { kind: 'paragraph', text: 'Μετά η Mia και ο Tom πάνε στο σχολείο. Το σχολείο είναι μεγάλο. Ο φίλος τους είναι εκεί.' },
      { kind: 'quote', speaker: 'tom', text: 'Γεια σου, φίλε!', speech: 'say' },
      { kind: 'quote', speaker: 'mia', text: 'Γεια σας!', speech: 'laugh' },
      { kind: 'paragraph', text: 'Ο φίλος έχει ένα βιβλίο. Η Mia διαβάζει. Το βιβλίο έχει πολλά χρώματα.' },
      { kind: 'heading', text: 'Το βράδυ' },
      { kind: 'paragraph', text: 'Το βράδυ βγαίνει το φεγγάρι. Η Mia και ο Tom γυρίζουν στο σπίτι. Ο πατέρας είναι εκεί. Ο σκύλος περιμένει.' },
      { kind: 'quote', speaker: 'mia', text: 'Καλησπέρα!', speech: 'say' },
      { kind: 'quote', speaker: 'tom', text: 'Είμαι κουρασμένος. Θέλω να κοιμηθώ.', speech: 'sigh' },
      { kind: 'paragraph', text: 'Το σπίτι είναι ήσυχο. Όλοι κοιμούνται.' }
    ],
    questions: [
      { prompt: 'Πού είναι η Mia και ο Tom το πρωί;', options: ['Στο σπίτι', 'Στο σχολείο', 'Στη θάλασσα'] },
      { prompt: 'Τι τρώνε;', options: ['Ψωμί', 'Ψάρι', 'Πατάτες'] },
      { prompt: 'Πού πάνε μετά;', options: ['Στο σχολείο', 'Στη θάλασσα', 'Στο βουνό'] },
      { prompt: 'Τι βγαίνει το βράδυ;', options: ['Το φεγγάρι', 'Ο ήλιος', 'Το τρένο'] }
    ]
  },
  // A second text for the six newer languages (A2) and a first text for the five remaining
  // languages (A1), again written in the language itself.
  {
    id: 'reading-fr-a1-journee',
    level: 'a1',
    scene: 'home',
    cast: ['mia', 'tom'],
    languages: ['fr'],
    title: 'Une journée',
    subtitle: 'Une fille, un garçon et une école.',
    keyWords: ['école', 'fille', 'garçon', 'livre', 'pomme', 'porte', 'table', 'couleur', 'cœur', 'rue', 'train', 'roue', 'lueur'],
    blocks: [
      { kind: 'heading', text: 'Le matin' },
      { kind: 'paragraph', text: "Le matin, Mia est à la maison. Elle mange une pomme sur la table. La porte est ouverte. Le chat est sur la chaise." },
      { kind: 'quote', speaker: 'mia', text: 'Tu veux une pomme, Tom ?', speech: 'ask' },
      { kind: 'quote', speaker: 'tom', text: 'Oui, et un peu de pain.', speech: 'answer' },
      { kind: 'paragraph', text: "Après le petit-déjeuner, Mia et Tom vont à l'école. La rue est calme. Un train passe." },
      { kind: 'quote', speaker: 'tom', text: 'Regarde le train !', speech: 'shout' },
      { kind: 'quote', speaker: 'mia', text: 'Il est rouge !', speech: 'laugh' },
      { kind: 'heading', text: "À l'école" },
      { kind: 'paragraph', text: "À l'école, il y a une fille et un garçon. La fille lit un livre. Le garçon dessine une roue." },
      { kind: 'quote', speaker: 'mia', text: 'Le livre a des couleurs.', speech: 'say' },
      { kind: 'quote', speaker: 'tom', text: "J'aime le rouge.", speech: 'say' },
      { kind: 'heading', text: 'Le soir' },
      { kind: 'paragraph', text: 'Le soir, Mia rentre à la maison. La lueur de la lampe est douce. Ils louent un film.' },
      { kind: 'paragraph', text: 'Le cœur content, Mia dit bonsoir.' },
      { kind: 'quote', speaker: 'mia', text: 'Bonne nuit, Tom !', speech: 'say' },
      { kind: 'quote', speaker: 'tom', text: 'Bonne nuit. Je suis fatigué.', speech: 'sigh' }
    ],
    questions: [
      { prompt: 'Que mange Mia le matin ?', options: ['Une pomme', 'Un gâteau', 'Un poisson'] },
      { prompt: 'Où vont Mia et Tom ?', options: ["À l'école", 'À la mer', 'Au marché'] },
      { prompt: "Qu'est-ce que le garçon dessine ?", options: ['Une roue', 'Un chat', 'Un train'] }
    ]
  },
  {
    id: 'reading-it-a1-scuola',
    level: 'a1',
    scene: 'home',
    cast: ['mia', 'tom'],
    languages: ['it'],
    title: 'A casa e a scuola',
    subtitle: 'Una mattina semplice con Mia, Tom e un gatto.',
    keyWords: ['casa', 'scuola', 'donna', 'uomo', 'gatto', 'libro', 'mare', 'amare', 'arte'],
    blocks: [
      { kind: 'heading', text: 'La mattina' },
      { kind: 'paragraph', text: "È mattina. Mia è a casa. Tom è a casa. Il gatto è sul tavolo. La donna prepara il caffè. L'uomo legge un libro." },
      { kind: 'quote', speaker: 'mia', text: 'Vuoi un caffè, Tom?', speech: 'ask' },
      { kind: 'quote', speaker: 'tom', text: "Sì, grazie. E un po' di pane.", speech: 'answer' },
      { kind: 'paragraph', text: 'Dopo la colazione, Mia e Tom vanno a scuola.' },
      { kind: 'quote', speaker: 'tom', text: 'Il gatto viene con noi!', speech: 'shout' },
      { kind: 'quote', speaker: 'mia', text: 'No, il gatto resta a casa!', speech: 'laugh' },
      { kind: 'heading', text: 'A scuola' },
      { kind: 'paragraph', text: "A scuola ci sono una donna e un uomo. La donna insegna arte. L'uomo legge un libro sul mare. Gli studenti amano la scuola." },
      { kind: 'quote', speaker: 'mia', text: 'Il mare è bello.', speech: 'say' },
      { kind: 'quote', speaker: 'tom', text: 'Sì, amo il mare.', speech: 'say' },
      { kind: 'heading', text: 'La sera' },
      { kind: 'paragraph', text: 'La sera, Mia torna a casa. Il gatto dorme. La casa è calma.' },
      { kind: 'quote', speaker: 'mia', text: 'Buona notte!', speech: 'say' },
      { kind: 'quote', speaker: 'tom', text: 'Buona notte. Sono stanco.', speech: 'sigh' }
    ],
    questions: [
      { prompt: 'Chi è sul tavolo la mattina?', options: ['Il gatto', 'La donna', "L'uomo"] },
      { prompt: 'Dove vanno Mia e Tom?', options: ['A scuola', 'Al mare', 'Al mercato'] },
      { prompt: 'Cosa insegna la donna?', options: ['Arte', 'Matematica', 'Musica'] }
    ]
  },
  {
    id: 'reading-es-a1-dia',
    level: 'a1',
    scene: 'home',
    cast: ['mia', 'tom'],
    languages: ['es'],
    title: 'Un día sencillo',
    subtitle: 'Mia, Tom, un gato y un perro.',
    keyWords: ['casa', 'escuela', 'mujer', 'hombre', 'gato', 'perro', 'libro', 'mar', 'amar', 'arte', 'mirar'],
    blocks: [
      { kind: 'heading', text: 'La mañana' },
      { kind: 'paragraph', text: 'Es por la mañana. Mia está en casa. Tom está en casa. La mujer prepara el desayuno. El hombre lee un libro. El gato mira por la ventana.' },
      { kind: 'quote', speaker: 'mia', text: '¿Quieres café, Tom?', speech: 'ask' },
      { kind: 'quote', speaker: 'tom', text: 'Sí, gracias. Y un poco de pan.', speech: 'answer' },
      { kind: 'paragraph', text: 'Después del desayuno, Mia y Tom van a la escuela.' },
      { kind: 'quote', speaker: 'tom', text: '¡El perro viene con nosotros!', speech: 'shout' },
      { kind: 'quote', speaker: 'mia', text: '¡No, el perro se queda en casa!', speech: 'laugh' },
      { kind: 'heading', text: 'En la escuela' },
      { kind: 'paragraph', text: 'En la escuela hay una mujer y un hombre. La mujer enseña arte. El hombre habla del mar. Los niños aman la escuela.' },
      { kind: 'quote', speaker: 'mia', text: 'El mar es bonito.', speech: 'say' },
      { kind: 'quote', speaker: 'tom', text: 'Sí, amo el mar.', speech: 'say' },
      { kind: 'heading', text: 'La noche' },
      { kind: 'paragraph', text: 'Por la noche, Mia vuelve a casa. El gato duerme. La casa está tranquila.' },
      { kind: 'quote', speaker: 'mia', text: '¡Buenas noches!', speech: 'say' },
      { kind: 'quote', speaker: 'tom', text: 'Buenas noches. Estoy cansado.', speech: 'sigh' }
    ],
    questions: [
      { prompt: '¿Quién mira por la ventana?', options: ['El gato', 'El perro', 'La mujer'] },
      { prompt: '¿Adónde van Mia y Tom?', options: ['A la escuela', 'Al mar', 'Al mercado'] },
      { prompt: '¿Qué enseña la mujer?', options: ['Arte', 'Matemáticas', 'Música'] }
    ]
  },
  {
    id: 'reading-pt-a1-dia',
    level: 'a1',
    scene: 'home',
    cast: ['mia', 'tom'],
    languages: ['pt'],
    title: 'Um dia simples',
    subtitle: 'Mia, Tom, um gato e o mar.',
    keyWords: ['casa', 'escola', 'mulher', 'homem', 'gato', 'livro', 'mar', 'tema'],
    blocks: [
      { kind: 'heading', text: 'A manhã' },
      { kind: 'paragraph', text: 'É de manhã. Mia está em casa. Tom está em casa. A mulher prepara o café. O homem lê um livro. O gato olha pela janela.' },
      { kind: 'quote', speaker: 'mia', text: 'Quer café, Tom?', speech: 'ask' },
      { kind: 'quote', speaker: 'tom', text: 'Sim, obrigado. E um pouco de pão.', speech: 'answer' },
      { kind: 'paragraph', text: 'Depois do café, Mia e Tom vão à escola.' },
      { kind: 'quote', speaker: 'tom', text: 'O gato vem com a gente!', speech: 'shout' },
      { kind: 'quote', speaker: 'mia', text: 'Não, o gato fica em casa!', speech: 'laugh' },
      { kind: 'heading', text: 'Na escola' },
      { kind: 'paragraph', text: 'Na escola há uma mulher e um homem. A mulher fala de arte. O homem lê um livro. O tema do livro é o mar. Os alunos gostam da escola.' },
      { kind: 'quote', speaker: 'mia', text: 'O mar é bonito.', speech: 'say' },
      { kind: 'quote', speaker: 'tom', text: 'Sim, eu amo o mar.', speech: 'say' },
      { kind: 'heading', text: 'A noite' },
      { kind: 'paragraph', text: 'À noite, Mia volta para casa. O gato dorme. A casa está calma.' },
      { kind: 'quote', speaker: 'mia', text: 'Boa noite!', speech: 'say' },
      { kind: 'quote', speaker: 'tom', text: 'Boa noite. Estou cansado.', speech: 'sigh' }
    ],
    questions: [
      { prompt: 'Quem olha pela janela?', options: ['O gato', 'O homem', 'A mulher'] },
      { prompt: 'Para onde vão Mia e Tom?', options: ['Para a escola', 'Para o mar', 'Para o mercado'] },
      { prompt: 'Qual é o tema do livro?', options: ['O mar', 'O futebol', 'A música'] }
    ]
  },
  {
    id: 'reading-uk-a1-one-day',
    level: 'a1',
    scene: 'home',
    cast: ['mia', 'tom'],
    languages: ['uk'],
    title: 'Один день',
    subtitle: 'Коротка історія про дім, школу і вечір.',
    keyWords: ['дім', 'мати', 'дитина', 'жінка', 'чоловік', 'кіт', 'книга', 'школа', 'рік', 'садок'],
    blocks: [
      { kind: 'heading', text: 'Ранок' },
      { kind: 'paragraph', text: 'Ранок. Mia вдома. Жінка на кухні. На столі хліб і молоко. Кіт сидить біля вікна.' },
      { kind: 'quote', speaker: 'mia', text: 'Ти хочеш їсти?', speech: 'ask' },
      { kind: 'quote', speaker: 'tom', text: 'Так, я хочу хліб і молоко.', speech: 'answer' },
      { kind: 'paragraph', text: 'Tom їсть хліб. Він дивиться у вікно. Небо синє, сонце тепле.' },
      { kind: 'heading', text: 'До школи' },
      { kind: 'paragraph', text: 'Потім Mia і Tom ідуть до школи. У Tom є книга. У Mia є ручка. По дорозі вони бачать річку.' },
      { kind: 'quote', speaker: 'tom', text: 'Дивись, річка!', speech: 'shout' },
      { kind: 'quote', speaker: 'mia', text: 'Так! Там качка.', speech: 'laugh' },
      { kind: 'heading', text: 'Вечір' },
      { kind: 'paragraph', text: 'Увечері вони вдома. Мати готує вечерю. Чоловік читає книгу. Дитина грає з котом у садку. Наступного року вона піде до школи.' },
      { kind: 'quote', speaker: 'mia', text: 'Добрий вечір!', speech: 'say' },
      { kind: 'quote', speaker: 'tom', text: 'Я втомився. Хочу спати.', speech: 'sigh' },
      { kind: 'paragraph', text: 'Дім тихий. Усі сплять.' }
    ],
    questions: [
      { prompt: 'Де Mia вранці?', options: ['Вдома', 'У школі', 'На морі'] },
      { prompt: 'Що хоче їсти Tom?', options: ['Хліб і молоко', 'Рибу і рис', 'Яблуко і сир'] },
      { prompt: 'Куди йдуть Mia і Tom?', options: ['До школи', 'На море', 'До міста'] },
      { prompt: 'Що вони бачать по дорозі?', options: ['Річку', 'Море', 'Дім'] }
    ]
  },
  {
    id: 'reading-ru-a2-family-saturday',
    level: 'a2',
    scene: 'home',
    cast: ['mia', 'tom'],
    languages: ['ru'],
    title: 'Семейная суббота',
    subtitle: 'Утро дома, обед в городе и тихий вечер.',
    keyWords: ['семья', 'муж', 'жена', 'дети', 'чай', 'мясо', 'читать', 'писать', 'день', 'ночь', 'окно', 'дом'],
    blocks: [
      { kind: 'heading', text: 'Утро' },
      { kind: 'paragraph', text: 'Сегодня суббота. Mia и её муж Tom дома. У них двое детей. Утром вся семья пьёт чай. На столе хлеб, сыр и яблоки.' },
      { kind: 'quote', speaker: 'mia', text: 'Кто хочет чай с молоком?', speech: 'ask' },
      { kind: 'quote', speaker: 'tom', text: 'Я хочу. И дай мне, пожалуйста, хлеб.', speech: 'answer' },
      { kind: 'paragraph', text: 'Дети читают книгу у окна. Потом они пишут письмо бабушке.' },
      { kind: 'heading', text: 'В городе' },
      { kind: 'paragraph', text: 'Днём семья идёт на рынок. Там они покупают мясо, рыбу и фрукты. Рынок большой и шумный.' },
      { kind: 'quote', speaker: 'tom', text: 'Этот сыр очень вкусный!', speech: 'shout' },
      { kind: 'quote', speaker: 'mia', text: 'Да, но он дорогой.', speech: 'laugh' },
      { kind: 'paragraph', text: 'После рынка они сидят в маленьком кафе. Жена пьёт кофе, а муж ест суп.' },
      { kind: 'heading', text: 'Вечер' },
      { kind: 'paragraph', text: 'Вечером они идут домой. За окном уже ночь. Дети спят. Mia читает, а Tom пишет.' },
      { kind: 'quote', speaker: 'mia', text: 'Какой хороший день!', speech: 'say' },
      { kind: 'quote', speaker: 'tom', text: 'Да, но я устал. Спокойной ночи!', speech: 'sigh' }
    ],
    questions: [
      { prompt: 'Что семья пьёт утром?', options: ['Чай', 'Кофе', 'Сок'] },
      { prompt: 'Что они покупают на рынке?', options: ['Мясо, рыбу и фрукты', 'Книги и ручки', 'Молоко и хлеб'] },
      { prompt: 'Что делает Tom вечером?', options: ['Пишет письмо', 'Читает книгу', 'Спит на диване'] }
    ]
  },
  {
    id: 'reading-fa-a2-market-day',
    level: 'a2',
    scene: 'square',
    cast: ['mia', 'tom'],
    languages: ['fa'],
    title: 'یک روز در بازار',
    subtitle: 'خانواده‌ای کوچک، یک بازار بزرگ و چای بعد از کار.',
    keyWords: ['امروز', 'دیروز', 'فردا', 'بچه', 'بزرگ', 'کوچک', 'چای', 'میوه', 'گوشت', 'غذا', 'زن', 'مرد', 'وقت', 'ساعت', 'هفته', 'رفتن'],
    blocks: [
      { kind: 'heading', text: 'صبح' },
      { kind: 'paragraph', text: 'امروز جمعه است. Mia و Tom در خانه هستند. آنها یک پسر و یک دختر دارند. همه دور میز می‌نشینند و چای می‌نوشند.' },
      { kind: 'quote', speaker: 'mia', text: 'بچه‌ها، میوه می‌خواهید؟', speech: 'ask' },
      { kind: 'quote', speaker: 'tom', text: 'بله، و کمی نان هم می‌خواهیم.', speech: 'answer' },
      { kind: 'paragraph', text: 'دیروز هوا سرد بود، اما امروز خورشید می‌درخشد.' },
      { kind: 'heading', text: 'در بازار' },
      { kind: 'paragraph', text: 'بعد از چای، زن و مرد با بچه‌ها به بازار می‌روند. بازار بزرگ است و آنها وقت زیادی دارند. میوه، گوشت و سبزی می‌خرند.' },
      { kind: 'quote', speaker: 'tom', text: 'این سیب‌ها خیلی قرمز هستند!', speech: 'shout' },
      { kind: 'quote', speaker: 'mia', text: 'بله، اما زیاد نگیر.', speech: 'laugh' },
      { kind: 'paragraph', text: 'مردی در بازار نان تازه می‌فروشد. دختر کوچک یک نان می‌گیرد.' },
      { kind: 'heading', text: 'بعد از کار' },
      { kind: 'paragraph', text: 'بعد از بازار، خانواده به خانه برمی‌گردد. ساعت پنج است. چای تازه آماده است. غذای گرم روی میز است.' },
      { kind: 'quote', speaker: 'mia', text: 'چه روز خوبی بود!', speech: 'say' },
      { kind: 'quote', speaker: 'tom', text: 'بله، اما من خسته‌ام. فردا کار دوباره شروع می‌شود.', speech: 'sigh' }
    ],
    questions: [
      { prompt: 'خانواده امروز چه می‌نوشد؟', options: ['چای', 'آب', 'قهوه'] },
      { prompt: 'آنها در بازار چه می‌خرند؟', options: ['میوه، گوشت و سبزی', 'کتاب و لباس', 'نان و چای'] },
      { prompt: 'ساعت چند چای آماده است؟', options: ['ساعت پنج', 'ساعت هشت', 'ساعت دوازده'] }
    ]
  },
  {
    id: 'reading-ar-a2-market-day',
    level: 'a2',
    scene: 'square',
    cast: ['mia', 'tom'],
    languages: ['ar'],
    title: 'يوم في السوق',
    subtitle: 'عائلة صغيرة تذهب إلى السوق ثم تعود إلى البيت.',
    keyWords: ['اليوم', 'أمس', 'غدا', 'أسبوع', 'رجل', 'امرأة', 'طفل', 'كبير', 'صغير', 'ساعة', 'وقت', 'شاي', 'طعام', 'فاكهة', 'لحم', 'يأكل', 'يذهب', 'نافذة'],
    blocks: [
      { kind: 'heading', text: 'الصباح' },
      { kind: 'paragraph', text: 'اليوم يوم جمعة. Mia و Tom في البيت. عندهما طفلان: طفل كبير وطفلة صغيرة. الشمس تدخل من النافذة. يجلس الجميع حول الطاولة ويشربون الشاي.' },
      { kind: 'quote', speaker: 'mia', text: 'هل تريدون الفاكهة يا أولاد؟', speech: 'ask' },
      { kind: 'quote', speaker: 'tom', text: 'نعم، نريد فاكهة وخبزا.', speech: 'answer' },
      { kind: 'paragraph', text: 'أمس كان الجو باردا، أما اليوم فالشمس تشرق.' },
      { kind: 'heading', text: 'في السوق' },
      { kind: 'paragraph', text: 'بعد الشاي، يذهب الرجل والمرأة مع الأطفال إلى السوق. السوق كبير، والوقت طويل. يشترون لحما وفاكهة وخضارا.' },
      { kind: 'quote', speaker: 'tom', text: 'هذا التفاح أحمر جدا!', speech: 'shout' },
      { kind: 'quote', speaker: 'mia', text: 'نعم، لكن لا تأخذ كثيرا.', speech: 'laugh' },
      { kind: 'paragraph', text: 'رجل في السوق يبيع خبزا ساخنا. الطفلة الصغيرة تأخذ خبزا واحدا.' },
      { kind: 'heading', text: 'بعد الظهر' },
      { kind: 'paragraph', text: 'بعد السوق، تعود العائلة إلى البيت. الساعة الخامسة. الشاي الجديد جاهز، والجميع يأكل الطعام الدافئ على الطاولة.' },
      { kind: 'quote', speaker: 'mia', text: 'يا له من يوم جميل!', speech: 'say' },
      { kind: 'quote', speaker: 'tom', text: 'نعم، لكنني متعب. غدا يبدأ أسبوع جديد.', speech: 'sigh' }
    ],
    questions: [
      { prompt: 'ماذا تشرب العائلة في الصباح؟', options: ['الشاي', 'القهوة', 'الحليب'] },
      { prompt: 'ماذا يشترون في السوق؟', options: ['لحما وفاكهة وخضارا', 'كتبا وملابس', 'شايا وخبزا'] },
      { prompt: 'كم الساعة عندما تعود العائلة إلى البيت؟', options: ['الخامسة', 'الثامنة', 'الثانية عشرة'] }
    ]
  },
  {
    id: 'reading-ja-a2-market-day',
    level: 'a2',
    scene: 'square',
    cast: ['mia', 'tom'],
    languages: ['ja'],
    title: 'いちばの ひ',
    subtitle: 'あさの おちゃから よるの たべものまで。',
    keyWords: ['あさ', 'きょう', 'きのう', 'あした', 'おおきい', 'ちいさい', 'おちゃ', 'くだもの', 'にく', 'たべもの', 'ひる', 'よる', 'よむ', 'いく', 'おとこ', 'おんな'],
    blocks: [
      { kind: 'heading', text: 'あさ' },
      { kind: 'paragraph', text: 'きょうは にちようびです。Miaと Tomは いえに います。こどもが ふたり います。みんなで おちゃを のみます。' },
      { kind: 'quote', speaker: 'mia', text: 'おちゃを もっと のみますか。', speech: 'ask' },
      { kind: 'quote', speaker: 'tom', text: 'はい、おねがいします。パンも たべたいです。', speech: 'answer' },
      { kind: 'paragraph', text: 'きのうは さむかったです。でも、きょうは はれです。' },
      { kind: 'heading', text: 'いちばで' },
      { kind: 'paragraph', text: 'おちゃの あとで、かぞくは いちばへ いきます。いちばは おおきいです。くだものと にくを かいます。' },
      { kind: 'quote', speaker: 'tom', text: 'この りんごは あかいですね！', speech: 'shout' },
      { kind: 'quote', speaker: 'mia', text: 'ええ。でも、たくさん かわないで ください。', speech: 'laugh' },
      { kind: 'paragraph', text: 'いちばには おとこの ひとと おんなの ひとが います。おとこの ひとは パンを うります。ちいさい こどもは パンを ひとつ かいます。' },
      { kind: 'heading', text: 'ひるから よる' },
      { kind: 'paragraph', text: 'ひるに なりました。かぞくは いえへ かえります。よる、おやは たべものを つくります。こどもは ほんを よみます。' },
      { kind: 'quote', speaker: 'mia', text: 'とても おいしいです！', speech: 'say' },
      { kind: 'quote', speaker: 'tom', text: 'おいしいです。でも、ねむいです。おやすみなさい。', speech: 'sigh' }
    ],
    questions: [
      { prompt: 'あさ、かぞくは なにを のみますか。', options: ['おちゃ', 'コーヒー', 'みず'] },
      { prompt: 'いちばで なにを かいますか。', options: ['くだものと にく', 'ほんと くつ', 'パンと おちゃ'] },
      { prompt: 'よる、こどもは なにを しますか。', options: ['ほんを よみます', 'パンを かいます', 'いちばへ いきます'] }
    ]
  },
  {
    id: 'reading-zh-a2-city-sunday',
    level: 'a2',
    scene: 'square',
    cast: ['mia', 'tom'],
    languages: ['zh'],
    title: '星期天在城市',
    subtitle: '一家人的一天：早上、市场、下午。',
    keyWords: ['城市', '街道', '孩子', '男人', '女人', '时间', '食物', '水果', '吃饭', '喝水', '读书', '写字', '开心', '星期', '下午', '中午', '昨天', '窗户', '黑色', '白色'],
    blocks: [
      { kind: 'heading', text: '早上' },
      { kind: 'paragraph', text: '今天是星期天。Mia和Tom在家里。他们有两个孩子。早上，一家人喝水，吃面包。' },
      { kind: 'quote', speaker: 'mia', text: '孩子们，你们要水果吗？', speech: 'ask' },
      { kind: 'quote', speaker: 'tom', text: '要，我们还要一点面包。', speech: 'answer' },
      { kind: 'paragraph', text: '昨天很冷，但是今天太阳很好。' },
      { kind: 'heading', text: '在城市里' },
      { kind: 'paragraph', text: '吃完早饭，他们去城市里。街道很大，人很多。他们买水果、蔬菜和肉。' },
      { kind: 'quote', speaker: 'tom', text: '这些苹果很红！', speech: 'shout' },
      { kind: 'quote', speaker: 'mia', text: '对，但是不要买太多。', speech: 'laugh' },
      { kind: 'paragraph', text: '街上有一个男人在卖面包。小女孩买了一个面包。' },
      { kind: 'heading', text: '下午' },
      { kind: 'paragraph', text: '中午，他们在小饭馆吃饭。下午，他们回家。时间不早了。女人做饭，男人读书。孩子写字。' },
      { kind: 'paragraph', text: '窗外是黑色的夜，月亮是白色的。' },
      { kind: 'quote', speaker: 'mia', text: '今天真开心！', speech: 'say' },
      { kind: 'quote', speaker: 'tom', text: '是，但是我累了。明天是星期一。', speech: 'sigh' }
    ],
    questions: [
      { prompt: '早上，一家人喝什么？', options: ['水', '咖啡', '茶'] },
      { prompt: '他们在城市里买什么？', options: ['水果、蔬菜和肉', '书和衣服', '面包和水'] },
      { prompt: '下午，孩子在做什么？', options: ['写字', '做饭', '买面包'] }
    ]
  },
  {
    id: 'reading-el-a2-market-day',
    level: 'a2',
    scene: 'square',
    cast: ['mia', 'tom'],
    languages: ['el'],
    title: 'Μια μέρα στην αγορά',
    subtitle: 'Μια μικρή οικογένεια, μια μεγάλη αγορά και ένα ήσυχο βράδυ.',
    keyWords: ['σήμερα', 'αύριο', 'άντρας', 'γυναίκα', 'παιδί', 'μεγάλο', 'μικρό', 'τσάι', 'φαγητό', 'φρούτο', 'κρέας', 'πίνω', 'τρώω', 'πηγαίνω', 'διαβάζω', 'γράφω', 'πόρτα', 'ώρα'],
    blocks: [
      { kind: 'heading', text: 'Το πρωί' },
      { kind: 'paragraph', text: 'Σήμερα είναι Σάββατο. Η Mia και ο Tom είναι στο σπίτι. Έχουν δύο παιδιά. Το πρωί όλη η οικογένεια πίνει τσάι. Η πόρτα είναι ανοιχτή και ο ήλιος μπαίνει μέσα.' },
      { kind: 'quote', speaker: 'mia', text: 'Παιδιά, θέλετε φρούτα;', speech: 'ask' },
      { kind: 'quote', speaker: 'tom', text: 'Ναι, και λίγο ψωμί, παρακαλώ.', speech: 'answer' },
      { kind: 'paragraph', text: 'Χθες έκανε κρύο, αλλά σήμερα ο καιρός είναι καλός.' },
      { kind: 'heading', text: 'Στην αγορά' },
      { kind: 'paragraph', text: 'Μετά το τσάι, ο άντρας και η γυναίκα πηγαίνουν στην αγορά με τα παιδιά. Η αγορά είναι μεγάλη. Αγοράζουν φρούτα, κρέας και ψωμί.' },
      { kind: 'quote', speaker: 'tom', text: 'Αυτά τα μήλα είναι πολύ κόκκινα!', speech: 'shout' },
      { kind: 'quote', speaker: 'mia', text: 'Ναι, αλλά μη παίρνεις πολλά.', speech: 'laugh' },
      { kind: 'paragraph', text: 'Ένας άντρας πουλάει ψωμί. Το μικρό παιδί παίρνει ένα ψωμί.' },
      { kind: 'heading', text: 'Το βράδυ' },
      { kind: 'paragraph', text: 'Το μεσημέρι τρώνε σε ένα μικρό εστιατόριο. Το βράδυ γυρίζουν στο σπίτι. Είναι οκτώ η ώρα. Το φαγητό είναι ζεστό στο τραπέζι. Η Mia διαβάζει και ο Tom γράφει.' },
      { kind: 'quote', speaker: 'mia', text: 'Τι ωραία μέρα!', speech: 'say' },
      { kind: 'quote', speaker: 'tom', text: 'Ναι, αλλά είμαι κουρασμένος. Αύριο δουλεύω πάλι.', speech: 'sigh' }
    ],
    questions: [
      { prompt: 'Τι πίνει η οικογένεια το πρωί;', options: ['Τσάι', 'Καφέ', 'Νερό'] },
      { prompt: 'Τι αγοράζουν στην αγορά;', options: ['Φρούτα, κρέας και ψωμί', 'Βιβλία και ρούχα', 'Γάλα και τσάι'] },
      { prompt: 'Τι κάνει η Mia το βράδυ;', options: ['Διαβάζει', 'Γράφει', 'Μαγειρεύει'] }
    ]
  }
];

/** The learner's texts out of the whole corpus; the app itself loads them per level (storyPacks.svelte.ts). */
export function readingTextsFor(language: Language, level: VocabularyLevel, includeLower: boolean): ReadingText[] {
  return selectReadingTexts(readingTexts, language, level, includeLower);
}
