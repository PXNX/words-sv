<script lang="ts">
  import LegalPage from '#lib/legal/LegalPage.svelte';
  import { operator } from '#lib/legal/operator.js';
</script>

<LegalPage title="Withdrawal and cancellation" kicker="Withdrawal">
  <h2>1. Your account</h2>
  <p>
    WordCircle is free to use. If you sign in with Telegram, you can unlink your account at any time: in the app under
    Settings → Account → Sign out. The progress on your device stays; we delete the copy in your account on request.
  </p>

  <h2>2. Cancelling Pro</h2>
  <p>
    You can cancel your Pro subscription at any time in Telegram (Settings → My Stars → Subscriptions). Pro then runs
    until the end of the period you already paid for and does not renew.
  </p>

  <h2>3. Right of withdrawal for purchases</h2>
  <p>
    As a consumer, you generally have a 14-day right of withdrawal for contracts concluded at a distance. For digital
    content and services that we provide immediately (Pro, streak freezes, looks, Pro gifts), it expires once we have
    started, because by paying on the Telegram payment screen you expressly agree to immediate delivery and confirm that
    you know you thereby lose your right of withdrawal (§ 356 (5) BGB).
  </p>
  <p>
    Mandatory statutory rights are unaffected, for example after a duplicate payment or one triggered by a technical
    fault. To have a payment checked, write to <a href={`mailto:${operator.email}`}>{operator.email}</a> with the date,
    amount and, if you have it, the payment reference, or use <code>/paysupport</code> in the bot. We review every case and
    refund justified amounts in Telegram Stars.
  </p>

  <h2>4. Objecting to data processing</h2>
  <p>
    You can object at any time to processing based on our legitimate interest, for example the anonymous usage
    statistics, which you turn off in the settings. How to withdraw a consent (for notifications, for example) is
    described in the privacy policy.
  </p>

  <h2>5. Contact</h2>
  <address>
    {operator.name}<br />{operator.street}<br />{operator.city}<br />{operator.country}<br />Email:
    <a href={`mailto:${operator.email}`}>{operator.email}</a>
  </address>
</LegalPage>
