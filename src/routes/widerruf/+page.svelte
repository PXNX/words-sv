<script lang="ts">
  import LegalPage from '#lib/legal/LegalPage.svelte';
  import { operator } from '#lib/legal/operator.js';
</script>

<LegalPage title="Widerruf und Kündigung" kicker="Widerruf">
  <h2>1. Konto und Nutzung</h2>
  <p>Die Nutzung von WordCircle ist kostenlos. Wenn du dich mit Telegram anmeldest, kannst du dein Konto jederzeit wieder trennen: In der App unter Einstellungen → Dein Profil → Abmelden, im Bot mit <code>/start</code> und den dort angebotenen Schritten. Dein Fortschritt auf dem Gerät bleibt dabei erhalten, die Kopie im Konto kannst du löschen lassen.</p>

  <h2>2. Widerruf bei Spenden</h2>
  <p>Eine Spende über Telegram Stars ist eine freiwillige, unentgeltliche Zuwendung. Für sie besteht kein gesetzliches Widerrufsrecht, weil kein entgeltlicher Vertrag geschlossen wird (siehe <a href="/bedingungen">Bedingungen</a>, Abschnitt 4). Zwingende gesetzliche Rechte bleiben unberührt, etwa bei einer doppelten oder versehentlich ausgelösten Zahlung durch einen technischen Fehler.</p>
  <p>Wenn du eine Zahlung zurückholen möchtest, schreib uns mit Datum, Betrag und – falls vorhanden – der Zahlungsreferenz an <a href={`mailto:${operator.email}`}>{operator.email}</a> oder nutze <code>/paysupport</code> im Bot. Wir prüfen jeden Fall und erstatten berechtigte Beträge über Telegram Stars.</p>

  <h2>3. Widerspruch gegen Verarbeitung</h2>
  <p>Der Verarbeitung deiner Daten kannst du jederzeit widersprechen, soweit sie auf einem berechtigten Interesse beruht; wie du deine Einwilligung zurückziehst (z. B. für Benachrichtigungen), steht in der <a href="/datenschutz">Datenschutzerklärung</a>. Benachrichtigungen schaltest du in den Einstellungen oder in Telegram ab, dein Konto meldest du wie oben ab.</p>

  <h2>4. Kontakt</h2>
  <address>{operator.name}<br />{operator.street}<br />{operator.city}<br />{operator.country}<br />E-Mail: <a href={`mailto:${operator.email}`}>{operator.email}</a></address>
</LegalPage>
