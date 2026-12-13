// Donation Mini App. Telegram signs the init data; the tgcloud endpoints verify it before running,
// so `me` doubles as the login and `donate` can trust the caller's user id.
// Built to app.js (next to this file) by `bun run build`; index.html loads the build output.

type InvoiceStatus = 'paid' | 'cancelled' | 'failed' | 'pending';

type TelegramWebApp = {
  initData: string;
  initDataUnsafe?: { user?: { language_code?: string } };
  Serverless: {
    call(name: string, input: object, callback: (error: Error | null, result: unknown) => void): void;
  };
  HapticFeedback?: { notificationOccurred(type: 'error' | 'success' | 'warning'): void };
  ready(): void;
  expand(): void;
  openInvoice(url: string, callback: (status: InvoiceStatus) => void): void;
  openLink?: (url: string) => void;
};

const app = (window as unknown as { Telegram: { WebApp: TelegramWebApp } }).Telegram.WebApp;
const WORDS_URL = 'https://words-sv.vercel.app';
const TIERS = [25, 50, 100, 250, 500];

type Language = 'de' | 'en';
type Copy = {
  title: string;
  hello: (name: string) => string;
  intro: string;
  note: string;
  openApp: string;
  terms: string;
  privacy: string;
  imprint: string;
  paid: string;
  cancelled: string;
  failed: string;
  offline: string;
};

const TEXT: Record<Language, Copy> = {
  de: {
    title: 'WordCircle unterstützen',
    hello: (name) => `Hallo ${name}, danke, dass du vorbeischaust!`,
    intro: 'WordCircle bleibt kostenlos und ohne Werbung. Wenn dir die App hilft, kannst du ihre Entwicklung freiwillig mit Telegram Stars unterstützen.',
    note: 'Freiwillige Spende, keine Gegenleistung, keine Erstattung.',
    openApp: '📚 WordCircle öffnen',
    terms: 'Bedingungen', privacy: 'Datenschutz', imprint: 'Impressum',
    paid: '💛 Danke für deine Spende!',
    cancelled: 'Spende abgebrochen.',
    failed: 'Die Zahlung hat nicht geklappt. Bitte versuche es noch einmal.',
    offline: 'Bitte öffne diese Seite über den Bot @word_circle_bot in Telegram.'
  },
  en: {
    title: 'Support WordCircle',
    hello: (name) => `Hi ${name}, thanks for stopping by!`,
    intro: 'WordCircle stays free and ad-free. If the app helps you, you can voluntarily support its development with Telegram Stars.',
    note: 'Voluntary donation, nothing in return, no refunds.',
    openApp: '📚 Open WordCircle',
    terms: 'Terms', privacy: 'Privacy', imprint: 'Legal notice',
    paid: '💛 Thank you for your donation!',
    cancelled: 'Donation cancelled.',
    failed: 'The payment did not go through. Please try again.',
    offline: 'Please open this page through @word_circle_bot in Telegram.'
  }
};

function byId<T extends HTMLElement>(id: string): T {
  const element = document.getElementById(id);
  if (!element) throw new Error(`Missing #${id} in index.html`);
  return element as T;
}

const lang: Language = (app.initDataUnsafe?.user?.language_code ?? navigator.language ?? '').startsWith('de') ? 'de' : 'en';
const text = TEXT[lang];
const statusLine = byId<HTMLParagraphElement>('status');

document.documentElement.lang = lang;
for (const element of document.querySelectorAll<HTMLElement>('[data-i18n]')) {
  const key = element.dataset.i18n as keyof Copy | undefined;
  const value = key ? text[key] : undefined;
  if (typeof value === 'string') element.textContent = value;
}

function call<T>(name: string, input: object): Promise<T> {
  return new Promise((resolve, reject) => {
    app.Serverless.call(name, input, (error, result) => (error ? reject(error) : resolve(result as T)));
  });
}

function setBusy(busy: boolean): void {
  for (const button of document.querySelectorAll<HTMLButtonElement>('#tiers button')) button.disabled = busy;
}

async function donate(amount: number): Promise<void> {
  setBusy(true);
  statusLine.textContent = '';
  try {
    const { link } = await call<{ link: string }>('donate', { amount });
    app.openInvoice(link, (result) => {
      setBusy(false);
      if (result === 'paid') {
        statusLine.textContent = text.paid;
        app.HapticFeedback?.notificationOccurred('success');
      } else {
        statusLine.textContent = result === 'cancelled' ? text.cancelled : text.failed;
      }
    });
  } catch (error) {
    setBusy(false);
    statusLine.textContent = text.failed;
    console.error(error);
  }
}

const tiers = byId('tiers');
for (const amount of TIERS) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = `⭐ ${amount}`;
  button.addEventListener('click', () => void donate(amount));
  tiers.append(button);
}

byId('open-app').addEventListener('click', () => app.openLink ? app.openLink(WORDS_URL) : window.open(WORDS_URL));
for (const link of document.querySelectorAll<HTMLAnchorElement>('footer a')) {
  link.addEventListener('click', (event) => { event.preventDefault(); app.openLink?.(link.href); });
}

app.ready();
app.expand();

if (!app.initData) {
  statusLine.textContent = text.offline;
  setBusy(true);
} else {
  call<{ firstName: string }>('me', {})
    .then((me) => { byId('greeting').textContent = text.hello(me.firstName); })
    .catch((error) => console.error(error));
}
