<script lang="ts">
  import LegalPage from '#lib/legal/LegalPage.svelte';
  import { operator } from '#lib/legal/operator.js';
</script>

<LegalPage title="Legal notice" kicker="Impressum">
  <h2>Information under § 5 DDG</h2>
  <address>
    {operator.name}<br />
    {operator.street}<br />
    {operator.city}<br />
    {operator.country}
  </address>

  <h2>Contact</h2>
  <p>
    Email: <a href={`mailto:${operator.email}`}>{operator.email}</a><br />Telegram:
    <a href={operator.telegram} rel="noopener">{operator.telegram.replace('https://', '')}</a>
  </p>

  <h2>Responsible for the content</h2>
  <p>{operator.name}, address as above.</p>

  <h2>Consumer dispute resolution</h2>
  <p>
    We are neither willing nor obliged to take part in dispute resolution proceedings before a consumer arbitration
    board (§ 36 VSBG).
  </p>

  <h2>Liability for links</h2>
  <p>
    WordCircle links to third-party sites such as Wiktionary or Telegram. Their providers alone are responsible for
    their content. No unlawful content was apparent when the links were set; if we learn of an infringement, we remove
    the link without delay.
  </p>
</LegalPage>
