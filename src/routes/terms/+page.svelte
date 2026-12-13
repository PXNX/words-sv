<script lang="ts">
  import LegalPage from '#lib/legal/LegalPage.svelte';
  import { operator } from '#lib/legal/operator.js';
</script>

<LegalPage title="Terms of use and purchase" kicker="Terms">
  <h2>1. Scope</h2>
  <p>
    These terms apply to the WordCircle web app (words-sv.vercel.app), the Telegram bot @word_circle_bot and its Mini
    App. The provider is {operator.name} (see the legal notice).
  </p>

  <h2>2. Using WordCircle</h2>
  <p>
    WordCircle is free to use and needs no account. All learning content stays free. We try to keep the service running
    reliably but do not owe any particular availability, and we may change or discontinue features. Your progress is
    stored in your browser, and in your Telegram account if you sign in; if you delete your browser data without signing
    in, it is lost.
  </p>

  <h2>3. Optional purchases with Telegram Stars</h2>
  <ul>
    <li>
      <strong>WordCircle Pro</strong> is a subscription that renews every 30 days. While it runs, one missed day a week does
      not break your streak. You can cancel it at any time in Telegram; it then ends at the close of the current period.
    </li>
    <li>
      <strong>Streak freezes, looks for your character and Pro gifts</strong> are one-off purchases. A Pro gift is a link
      that gives one friend Pro once.
    </li>
    <li>
      Purchases are made through the Telegram bot and paid in Telegram Stars. You buy Stars from Telegram or your
      device's app store; their terms and prices apply to that purchase.
    </li>
    <li>
      <strong>Donations</strong> are voluntary gifts (§ 516 BGB) to support the app. They unlock nothing and are not refunded,
      except after a duplicate payment or one caused by a technical fault.
    </li>
    <li>What you buy is linked to your Telegram account and becomes available as soon as the payment is confirmed.</li>
  </ul>

  <h2>4. Withdrawal and refunds</h2>
  <p>
    Purchases are digital content and services that we provide immediately. The Telegram payment screen says so: by
    paying, you agree to immediate delivery and confirm that you know you thereby lose your right of withdrawal (§ 356
    (5) BGB). Details are in the withdrawal policy. Mandatory statutory rights are unaffected, for example after a
    duplicate payment or one caused by a technical fault. In that case, use the /paysupport command in the bot or email <a
      href={`mailto:${operator.email}`}>{operator.email}</a
    >.
  </p>

  <h2>5. Invites</h2>
  <p>
    If someone new to WordCircle starts the bot through your invite link, you get embers and, for every fifth friend, a
    week of Pro. Your friend gets a few days of Pro as a welcome gift. Rewards are given once per person; we may
    withhold rewards obtained through fake or automated accounts.
  </p>

  <h2>6. Liability</h2>
  <p>
    For services provided free of charge, we are liable only for intent and gross negligence (cf. §§ 521, 599 BGB). We
    are liable without limitation for injury to life, body or health and under the Product Liability Act. The learning
    content is prepared with care but is no substitute for a language course and may contain errors.
  </p>

  <h2>7. Final provisions</h2>
  <p>
    German law applies. If you are a consumer habitually resident in another country, you keep the protection of that
    country's mandatory provisions (Art. 6 (2) Rome I Regulation). If any provision is invalid, the rest remain valid.
  </p>
</LegalPage>
