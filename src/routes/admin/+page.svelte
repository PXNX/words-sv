<script lang="ts">
  import { onMount } from 'svelte';
  import { settings } from '#lib/state/settings.svelte.js';
  import { num } from '#lib/format/num.svelte.js';
  import { deviceId } from '#lib/streak/clientStreak.js';

  type ModeRow = { mode: string; seconds: number; rounds: number; correct: number; wrong: number; devices: number };
  type DayRow = { day: string; seconds: number; rounds: number; devices: number };
  type Summary = {
    ok: true;
    since: string;
    days: number;
    totals: { seconds: number; rounds: number; correct: number; wrong: number; devices: number };
    byMode: ModeRow[];
    byDay: DayRow[];
    users?: { linked_users: number; admins: number };
    streaks?: { devices: number; avg_streak: number; max_streak: number; embers: number };
    progress?: { snapshots: number; avg_revision: number };
  };

  let days = $state(30);
  let loading = $state(false);
  let error = $state('');
  let data = $state<Summary | null>(null);

  function fmtDuration(sec: number) {
    const m = Math.floor(sec / 60);
    if (m < 60) return `${m} min`;
    const h = Math.floor(m / 60);
    return `${h} h ${m % 60} min`;
  }

  async function load() {
    loading = true;
    error = '';
    try {
      const res = await fetch('/api/stats/summary', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        // Access follows the admin flag of the Telegram account linked to this device.
        body: JSON.stringify({ days, deviceId: deviceId() }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.ok) {
        error =
          res.status === 403
            ? settings.interfaceLocale === 'de'
              ? 'Kein Zugriff: Verknüpfe dieses Gerät mit einem Telegram-Konto, das Admin ist.'
              : 'No access: link this device to a Telegram account that is an admin.'
            : json?.error || `HTTP ${res.status}`;
        data = null;
      } else {
        data = json as Summary;
      }
    } catch (e) {
      error = e instanceof Error ? e.message : 'request_failed';
      data = null;
    } finally {
      loading = false;
    }
  }

  onMount(() => {
    // Drop the admin key that older versions kept in the browser.
    try {
      localStorage.removeItem('wordcircle-admin-stats-key');
      sessionStorage.removeItem('wordcircle-admin-stats-key');
    } catch {}
    void load();
  });
</script>

<main class="admin-stats">
  <header>
    <p class="kicker">Admin</p>
    <h1>{settings.interfaceLocale === 'de' ? 'Nutzungsstatistik' : 'Usage statistics'}</h1>
    <p class="lead">
      {settings.interfaceLocale === 'de'
        ? 'Aggregierte Telemetrie über alle Geräte: Zeit, Runden und Treffer pro Modus.'
        : 'Aggregated telemetry across all devices: time, rounds, and accuracy by mode.'}
    </p>
  </header>

  <section class="panel-play admin-block">
    <label class="field">
      <span>{settings.interfaceLocale === 'de' ? 'Tage' : 'Days'}</span>
      <input type="number" min="1" max="365" bind:value={days} />
    </label>
    <button class="btn-play btn-play-ink" onclick={load} disabled={loading}
      >{loading ? '...' : settings.interfaceLocale === 'de' ? 'Laden' : 'Load'}</button
    >
    {#if error}<p class="error">{error}</p>{/if}
  </section>

  {#if data}
    <section class="panel-play admin-block">
      <h2>{settings.interfaceLocale === 'de' ? 'Gesamt' : 'Totals'} ({data.since} → today)</h2>
      <div class="totals">
        <div>
          <strong>{fmtDuration(data.totals.seconds)}</strong><span
            >{settings.interfaceLocale === 'de' ? 'Zeit' : 'Time'}</span
          >
        </div>
        <div>
          <strong>{num(data.totals.rounds)}</strong><span
            >{settings.interfaceLocale === 'de' ? 'Runden' : 'Rounds'}</span
          >
        </div>
        <div>
          <strong>{num(data.totals.devices)}</strong><span
            >{settings.interfaceLocale === 'de' ? 'Geräte' : 'Devices'}</span
          >
        </div>
        <div>
          <strong
            >{data.totals.rounds
              ? Math.round((data.totals.correct / Math.max(1, data.totals.correct + data.totals.wrong)) * 100)
              : 0}%</strong
          ><span>{settings.interfaceLocale === 'de' ? 'Trefferquote' : 'Accuracy'}</span>
        </div>
      </div>
    </section>

    {#if data.users || data.streaks || data.progress}
      <section class="panel-play admin-block">
        <h2>{settings.interfaceLocale === 'de' ? 'Lernfortschritt' : 'Learning progress'}</h2>
        <div class="totals">
          {#if data.users}<div>
              <strong>{num(data.users.linked_users)}</strong><span
                >{settings.interfaceLocale === 'de' ? 'Verknüpfte Nutzer' : 'Linked users'}</span
              >
            </div>{/if}
          {#if data.users}<div><strong>{num(data.users.admins)}</strong><span>Admins</span></div>{/if}
          {#if data.streaks}<div>
              <strong>{num(data.streaks.devices)}</strong><span
                >{settings.interfaceLocale === 'de' ? 'Streak-Geräte' : 'Streak devices'}</span
              >
            </div>{/if}
          {#if data.streaks}<div>
              <strong>{num(Math.round(data.streaks.avg_streak * 10) / 10)}</strong><span
                >{settings.interfaceLocale === 'de' ? 'Ø Streak' : 'Avg streak'}</span
              >
            </div>{/if}
          {#if data.streaks}<div>
              <strong>{num(data.streaks.max_streak)}</strong><span
                >{settings.interfaceLocale === 'de' ? 'Max Streak' : 'Max streak'}</span
              >
            </div>{/if}
          {#if data.progress}<div>
              <strong>{num(data.progress.snapshots)}</strong><span
                >{settings.interfaceLocale === 'de' ? 'Sync-Snapshots' : 'Sync snapshots'}</span
              >
            </div>{/if}
        </div>
      </section>
    {/if}

    <section class="panel-play admin-block">
      <h2>{settings.interfaceLocale === 'de' ? 'Pro Modus' : 'By mode'}</h2>
      <div class="table-wrap">
        <table>
          <thead
            ><tr
              ><th>Mode</th><th>{settings.interfaceLocale === 'de' ? 'Zeit' : 'Time'}</th><th
                >{settings.interfaceLocale === 'de' ? 'Runden' : 'Rounds'}</th
              ><th>{settings.interfaceLocale === 'de' ? 'Richtig' : 'Correct'}</th><th
                >{settings.interfaceLocale === 'de' ? 'Falsch' : 'Wrong'}</th
              ><th>{settings.interfaceLocale === 'de' ? 'Geräte' : 'Devices'}</th></tr
            ></thead
          >
          <tbody>
            {#each data.byMode as row (row.mode)}
              <tr>
                <th scope="row">{row.mode}</th>
                <td>{fmtDuration(row.seconds)}</td>
                <td>{num(row.rounds)}</td>
                <td>{num(row.correct)}</td>
                <td>{num(row.wrong)}</td>
                <td>{num(row.devices)}</td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    </section>

    <section class="panel-play admin-block">
      <h2>{settings.interfaceLocale === 'de' ? 'Pro Tag' : 'By day'}</h2>
      <div class="table-wrap">
        <table>
          <thead
            ><tr
              ><th>{settings.interfaceLocale === 'de' ? 'Tag' : 'Day'}</th><th
                >{settings.interfaceLocale === 'de' ? 'Zeit' : 'Time'}</th
              ><th>{settings.interfaceLocale === 'de' ? 'Runden' : 'Rounds'}</th><th
                >{settings.interfaceLocale === 'de' ? 'Geräte' : 'Devices'}</th
              ></tr
            ></thead
          >
          <tbody>
            {#each data.byDay as row (row.day)}
              <tr>
                <th scope="row">{row.day}</th>
                <td>{fmtDuration(row.seconds)}</td>
                <td>{num(row.rounds)}</td>
                <td>{num(row.devices)}</td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    </section>
  {/if}
</main>

<style>
  .admin-stats {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    display: grid;
    align-content: start;
    gap: 1rem;
    /* The home button sits in the top corner: the heading starts below it. */
    padding: clamp(2.9rem, 10vw, 3.6rem) clamp(1rem, 5vw, 2rem) 2rem;
    color: var(--text);
    font-family: var(--font-body);
  }
  .kicker,
  h2 {
    margin: 0;
    color: var(--color-accent);
    font-size: var(--text-xs);
    font-weight: 900;
    letter-spacing: 0.12em;
    text-transform: uppercase;
  }
  h1 {
    margin: 0;
    font-family: var(--font-display);
    font-size: clamp(1.6rem, 7vw, 2.2rem);
    font-weight: 400;
  }
  .lead {
    margin: 0;
    color: var(--text-soft);
    font-size: var(--text-xs);
    font-weight: 600;
    line-height: 1.5;
  }
  .admin-block {
    display: grid;
    gap: 0.75rem;
    padding: 1rem;
  }
  .field {
    display: grid;
    gap: 0.25rem;
    font-size: var(--text-xs);
    font-weight: 800;
  }
  input {
    padding: 0.65rem 0.8rem;
    border: 2px solid var(--line-soft);
    border-radius: 10px;
    background: var(--surface);
    color: var(--text);
    font: inherit;
  }
  .error {
    margin: 0;
    color: var(--no);
    font-weight: 700;
  }
  .totals {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
    gap: 0.75rem;
  }
  .totals div {
    display: grid;
    gap: 0.15rem;
    padding: 0.75rem;
    border: 2px solid var(--line-soft);
    border-radius: 12px;
  }
  .totals strong {
    font-size: 1.3rem;
  }
  .totals span {
    color: var(--text-soft);
    font-size: var(--text-xs);
    font-weight: 700;
  }
  .table-wrap {
    overflow-x: auto;
  }
  table {
    width: 100%;
    border-collapse: collapse;
    font-size: var(--text-xs);
    font-variant-numeric: tabular-nums;
  }
  th,
  td {
    padding: 0.45rem 0.35rem;
    border-bottom: 1.5px solid var(--line-soft);
    text-align: start;
  }
</style>
