<script lang="ts">
  import LegalPage from '#lib/legal/LegalPage.svelte';
  import { operator } from '#lib/legal/operator.js';
</script>

<LegalPage title="Privacy policy" kicker="Privacy">
  <h2>1. Controller</h2>
  <p>
    The controller under the GDPR is {operator.name}, {operator.street}, {operator.city}, email:
    <a href={`mailto:${operator.email}`}>{operator.email}</a>. No data protection officer has been appointed, as there
    is no legal obligation to do so.
  </p>

  <h2>2. In short</h2>
  <p>
    WordCircle works without an account, without ads and without third-party tracking; our only own analysis is the
    anonymous usage statistics in section 5, which you can turn off. Your learning progress, your settings and
    downloaded voices stay in your browser's storage (Local Storage, IndexedDB); at most one cookie remembers your
    interface language. This storage is strictly necessary for the service you asked for (§ 25 (2) no. 2 TDDDG). You can
    delete it at any time in your browser settings.
  </p>

  <h2>3. Hosting and server logs</h2>
  <p>
    The web app is hosted by Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, USA. When you open it, Vercel
    processes technically necessary data such as your IP address, the time, the page requested and your browser
    identifier, to deliver the page and protect it from abuse. The legal basis is our legitimate interest in secure
    operation (Art. 6 (1) (f) GDPR). Vercel is certified under the EU-US Data Privacy Framework (Art. 45 GDPR); standard
    contractual clauses are also in place.
  </p>

  <h2>4. Streak and reminders</h2>
  <p>
    So that your daily streak stays stable across devices and reminders arrive at the right time, we store the following
    under a randomly generated device id: time zone, interface language, your daily exercise counters, streak, freeze
    and ember balance, and the time of the last sync. The device id contains no name and no contact details. The legal
    basis is providing the feature you use (Art. 6 (1) (b) GDPR). We delete this data on request at any time.
  </p>
  <p>
    You only get push notifications if you turn them on in the settings (Art. 6 (1) (a) GDPR). For this we store your
    browser's push address. Messages are delivered through your browser maker's push service (e.g. Google, Mozilla,
    Apple). You can withdraw your consent at any time by turning reminders off or revoking the permission in your
    browser.
  </p>

  <h2>5. Anonymous usage statistics</h2>
  <p>
    So that we can see which exercises are used and help, the app sends our server, under your random device id, the
    learning time in seconds and the number of rounds and of right and wrong answers per day and exercise mode. No
    words, texts, voice input, names or contact details are included. The figures are only evaluated in aggregate across
    all devices, and only the operators can access them. The legal basis is our legitimate interest in improving the
    service (Art. 6 (1) (f) GDPR); storing the counters in your browser is strictly necessary for this (§ 25 (2) no. 2
    TDDDG). We delete the entries no later than 13 months after the day they describe.
  </p>
  <p>
    You can object at any time (Art. 21 GDPR): turn off "Share usage statistics" under Settings → Privacy and data and
    data. Nothing more is sent, and counters not yet sent are deleted on your device. If you also want the entries
    already sent deleted, write to us.
  </p>

  <h2>6. Services you start yourself</h2>
  <p>
    Some features load content from third parties, and only when you use them. Your IP address is then sent to the
    provider (Art. 6 (1) (b) GDPR):
  </p>
  <ul>
    <li>
      <strong>Natural voices on your device:</strong> voice models and libraries are loaded from Hugging Face (Hugging Face
      Inc., USA) and jsDelivr (Prospect One, Poland). Speech is then generated on your device.
    </li>
    <li>
      <strong>Edge voices:</strong> if you choose these voices, the sentences to be read are sent to Microsoft (Microsoft
      Ireland Operations Ltd., Ireland) and returned as audio.
    </li>
    <li>
      <strong>OpenRouter (optional, with your own key):</strong> if you turn on OpenRouter in the settings and enter your
      own API key, your conversation messages and the texts to be assessed are sent to OpenRouter (OpenRouter Inc., USA) and
      from there to the provider of the model you chose. The key is stored only in your browser; billing is directly between
      you and OpenRouter (Art. 6 (1) (a) GDPR). Without this setting, the language model runs only on your device.
    </li>
    <li>
      <strong>Pronunciation training and speaking in the mock test:</strong> speech recognition uses your browser's speech
      recognition. Depending on the browser, the recording is sent to its maker (in Chrome, to Google). The microphone is
      only used after you allow it.
    </li>
    <li>
      <strong>Dictionary:</strong> word explanations are fetched from Wiktionary (Wikimedia Foundation Inc., USA).
    </li>
  </ul>

  <h2>7. Telegram bot, Mini App, purchases, invites and friends</h2>
  <p>
    Our bot <a href={operator.telegram} rel="noopener">@word_circle_bot</a> and its Mini App run on Telegram (Telegram FZ-LLC,
    Dubai, UAE). When you use the bot, we process your Telegram user id, first name, language setting and your messages to
    the bot in order to reply (Art. 6 (1) (b) GDPR). The Mini App receives signed sign-in data from Telegram (user id, name,
    language); that is how we recognise you without a password. If you open WordCircle as a Mini App, the app takes your first
    name and language from Telegram as long as you have not set your own, and we link your device id to your Telegram user
    id (and, if you allowed the bot to message you, to your chat) so that you can turn on Telegram reminders with one tap.
    You still only get reminders once you turn them on.
  </p>
  <p>
    If you sign in with Telegram, your learning progress is also saved in your account so that you can continue on other
    devices (Art. 6 (1) (b) GDPR). We keep this copy until you ask us to delete it.
  </p>
  <p>
    Purchases (Pro, streak freezes, looks, Pro gifts) are paid exclusively in Telegram Stars. Telegram and the app
    stores process the payment; we never receive payment data such as card or account numbers. We store the user id,
    product, amount, time and Telegram's transaction id, and for Pro its end date. We keep these records for up to 10
    years because of commercial and tax retention obligations (Art. 6 (1) (c) GDPR in conjunction with § 147 AO, § 257
    HGB). Telegram's processing is governed by the <a href="https://telegram.org/privacy" rel="noopener"
      >Telegram privacy policy</a
    >.
  </p>
  <p>
    If you turn on Telegram reminders in the settings, we link your device id to your Telegram user id and chat id in
    order to message you before your streak runs out (Art. 6 (1) (a) GDPR). You can turn them off in the settings or
    block the bot at any time.
  </p>
  <p>
    If someone starts the bot through your invite link, we store their Telegram user id together with your device id so
    that each invite is rewarded only once, and we add the welcome gift to their account (Art. 6 (1) (b) GDPR). When you
    copy or share your invite link, we store the first name and character look you set in the app, so that the invite
    page can show friends who is inviting them; anyone with your link can see them (Art. 6 (1) (b) GDPR). Clear your
    name and share the link again to remove it, or ask us to delete both.
  </p>
  <p>
    When you play a group game from Telegram (Scribble, or a game with a scoreboard in a group), we store a player card
    for your Telegram account: the first name and character look you set in the app, your current streak, your level in
    the language you are learning and the achievements you have finished. Only people who play at the same game table
    can open it, and people who added you as a friend; nobody can look it up otherwise. If you add someone as a friend,
    we store that link between your two Telegram user ids and show them on your friends list. The legal basis is
    providing the multiplayer feature you use (Art. 6 (1) (b) GDPR). You can remove friends on your profile at any time;
    ask us to delete your card and friends list, and we will.
  </p>

  <p>
    When you open or join a live room ("Play together"), our server receives the name you enter there, the character
    look you set in the app, and what you do in the match: your score, guesses, clues, drawing and reactions. The other
    players in the room see them. No account is needed, and nothing of it is written to a database: a room exists only
    in the server's memory and is deleted within an hour of the last activity in it. The legal basis is providing the
    multiplayer feature you use (Art. 6 (1) (b) GDPR).
  </p>

  <h2>8. Your rights</h2>
  <p>
    You have the right of access (Art. 15 GDPR), rectification (Art. 16), erasure (Art. 17), restriction of processing
    (Art. 18), data portability (Art. 20) and to object to processing based on legitimate interests (Art. 21). You can
    withdraw a consent at any time with effect for the future (Art. 7 (3)). To do so, write to <a
      href={`mailto:${operator.email}`}>{operator.email}</a
    >. You can also lodge a complaint with a data protection supervisory authority (Art. 77 GDPR), for example the one
    where you live.
  </p>
  <p>No automated decision-making or profiling takes place.</p>
</LegalPage>
