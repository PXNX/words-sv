<script lang="ts">
  import { m } from '#lib/paraglide/messages.js';
  import { getTextDirection } from '#lib/paraglide/runtime.js';
  import { settings, interfaceLocales } from '#lib/state/settings.svelte.js';
  import {
    playableLanguages,
    vocabularyLevels,
    isLanguage,
    warmLanguage,
    type VocabularyLevel,
  } from '#lib/data/vocabulary.js';
  import { disablePush, enablePush, pushEnabled, pushSupported } from './pushClient';
  import { openTelegramLink, telegramDevice, type TelegramStatus } from './telegramClient';
  import { cloudSync, noteLinked } from '#lib/sync/cloudSync.svelte.js';
  import TelegramAccount from './TelegramAccount.svelte';
  import DonateButton from '#lib/store/DonateButton.svelte';
  import SettingsGroup from './ui/SettingsGroup.svelte';
  import SettingRow from './ui/SettingRow.svelte';
  import Segmented from './ui/Segmented.svelte';
  import SelectMenu from './SelectMenu.svelte';
  import BackupSettings from './BackupSettings.svelte';
  import LearningStylePicker from '#lib/learn/LearningStylePicker.svelte';
  import { onMount } from 'svelte';
  import { unseenReleases } from '#lib/app/changelog.js';
  import { lastSeenVersion } from '#lib/app/changelogSeen.js';
  import { releases } from '#lib/app/releases.js';
  import {
    nativeDigitsFor,
    offersCalendarChoice,
    type FormatCalendar,
    type FormatDigits,
    type FormatSource,
  } from '#lib/format/format.js';
  import { setTelemetryEnabled, telemetryEnabled } from '#lib/stats/telemetry.js';
  import StoryCharacter from '#lib/story/StoryCharacter.svelte';
  import { ensureStoryPacks } from '#lib/story/storyPacks.svelte.js';
  import { defaultAvatar } from '#lib/profile/avatar.js';
  import IconSchool from '~icons/material-symbols/school-rounded';
  import IconBell from '~icons/material-symbols/notifications-rounded';
  import IconPalette from '~icons/material-symbols/palette-rounded';
  import IconPrivacy from '~icons/material-symbols/shield-person-rounded';
  import IconInfo from '~icons/material-symbols/info-rounded';
  import IconVoices from '~icons/material-symbols/graphic-eq-rounded';
  import IconUpdate from '~icons/material-symbols/update-rounded';
  import IconDocs from '~icons/material-symbols/description-rounded';
  import IconChevronRight from '~icons/material-symbols/chevron-right-rounded';
  import IconDark from '~icons/material-symbols/dark-mode-rounded';
  import IconLight from '~icons/material-symbols/light-mode-rounded';
  import IconLanguage from '~icons/material-symbols/language-rounded';
  import IconShare from '~icons/material-symbols/share-rounded';
  import IconTelegram from '~icons/fa6-brands/telegram';
  import IconStats from '~icons/material-symbols/query-stats-rounded';
  import IconVibrate from '~icons/material-symbols/vibration-rounded';
  import IconVolume from '~icons/material-symbols/volume-up-rounded';
  import IconVolumeOff from '~icons/material-symbols/volume-off-rounded';

  const locale = $derived({ locale: settings.interfaceLocale });
  const interfaceDirection = $derived(getTextDirection(settings.interfaceLocale));

  const languageOptions = playableLanguages.map((language) => ({
    value: language.code as string,
    label: language.label,
  }));
  const interfaceOptions = interfaceLocales.map((option) => ({ value: option.code as string, label: option.label }));
  const levelOptions = vocabularyLevels.map((level) => ({ value: level, label: level.toUpperCase() }));
  const themeOptions = $derived([
    { value: 'light' as const, label: m.light({}, locale) },
    { value: 'dark' as const, label: m.dark({}, locale) },
  ]);
  const formatSourceOptions = $derived([
    { value: 'learning', label: m.format_learning({}, locale) },
    { value: 'interface', label: m.format_interface({}, locale) },
  ]);
  const calendarOptions = $derived([
    { value: 'gregory', label: m.format_calendar_gregory({}, locale) },
    { value: 'persian', label: m.format_calendar_persian({}, locale) },
  ]);
  const digitOptions = $derived([
    { value: 'latn', label: m.format_digits_latn({}, locale) },
    { value: 'native', label: m.format_digits_native({}, locale) },
  ]);
  // A teacher's channel that recommends the app, for the interface languages it speaks.
  const telegramHref = $derived(
    settings.interfaceLocale === 'fa'
      ? 'https://t.me/yasamanabedin'
      : settings.interfaceLocale === 'de' || settings.interfaceLocale === 'en'
        ? 'https://t.me/deutschstunde1'
        : null,
  );

  // Both language switches load a chunk before they can apply; the trigger shows a small spinner.
  let languageBusy = $state(false);
  let interfaceBusy = $state(false);
  async function selectLanguage(value: string) {
    if (!isLanguage(value) || value === settings.lang) return;
    languageBusy = true;
    settings.setLang(value);
    try {
      await warmLanguage(value);
    } catch {
      /* offline: the words load when a mode needs them */
    } finally {
      languageBusy = false;
    }
  }
  async function selectInterfaceLocale(value: string) {
    if (!interfaceLocales.some((option) => option.code === value) || value === settings.interfaceLocale) return;
    interfaceBusy = true;
    try {
      await settings.setInterfaceLocale(value as typeof settings.interfaceLocale);
    } finally {
      interfaceBusy = false;
    }
  }
  // A level change loads that level's stories and reading texts first: the target shows a spinner
  // and a turning ring, and the setting only moves once they are there (or the load gave up).
  let pendingLevel = $state<VocabularyLevel | null>(null);
  let levelRequest = 0;
  async function selectVocabularyLevel(level: VocabularyLevel) {
    if (level === settings.vocabularyLevel && pendingLevel === null) return;
    const request = ++levelRequest;
    pendingLevel = level;
    const started = Date.now();
    try {
      await ensureStoryPacks(settings.lang, level, settings.includeLowerVocabulary);
    } catch {
      /* offline: the story pages load the level when they open */
    }
    // A level already in memory resolves at once; keep the state visible for a moment.
    const left = 350 - (Date.now() - started);
    if (left > 0) await new Promise((resolve) => setTimeout(resolve, left));
    if (request !== levelRequest) return;
    settings.setVocabularyLevel(level);
    pendingLevel = null;
  }
  function toggleIncludeLower(next: boolean) {
    settings.setIncludeLowerVocabulary(next);
    void ensureStoryPacks(settings.lang, settings.vocabularyLevel, next).catch(() => undefined);
  }

  // One switch for streak reminders: sent in Telegram when this device is linked to a Telegram
  // account, otherwise as a notification on this device.
  let notificationsEnabled = $state(false);
  let notificationMessage = $state('');
  let remindersBusy = $state(false);
  let telegram = $state<TelegramStatus | null>(null);
  // Between opening the bot and pressing Start there; coming back to the app checks again.
  let telegramWaiting = $state(false);
  const telegramLinked = $derived(telegram?.linked === true);
  const remindersOn = $derived((telegram?.reminders ?? false) || notificationsEnabled);
  const remindersHint = $derived(
    notificationMessage ||
      (telegramWaiting
        ? m.telegram_reminders_waiting({}, locale)
        : (telegram?.reminders ?? false) || (!notificationsEnabled && telegramLinked)
          ? m.reminders_via_telegram({}, locale)
          : m.reminders_via_push({}, locale)),
  );

  function refreshTelegram() {
    void telegramDevice('status')
      .then((status) => {
        telegram = status;
        noteLinked(status.linked);
        if (status.reminders) telegramWaiting = false;
      })
      .catch(() => undefined);
  }
  async function toggleReminders(toggle: HTMLInputElement) {
    if (remindersBusy) return;
    const next = toggle.checked;
    remindersBusy = true;
    notificationMessage = '';
    try {
      if (!next) {
        if (notificationsEnabled) await disablePush();
        notificationsEnabled = false;
        if (telegram?.reminders) telegram = await telegramDevice('disconnect');
        telegramWaiting = false;
      } else if (telegramLinked) {
        const status = await telegramDevice('connect');
        telegram = status;
        noteLinked(status.linked);
        telegramWaiting = !status.reminders;
        if (status.reminders) {
          // One channel only, so a reminder never arrives twice.
          if (notificationsEnabled) await disablePush();
          notificationsEnabled = false;
          notificationMessage = m.notifications_enabled({}, locale);
        } else if (status.connectUrl) {
          openTelegramLink(status.connectUrl);
        }
      } else {
        if (!pushSupported()) throw new Error('unsupported');
        await enablePush();
        notificationsEnabled = true;
        if (telegram?.reminders) telegram = await telegramDevice('disconnect');
        notificationMessage = m.notifications_enabled({}, locale);
      }
    } catch (error) {
      notificationMessage =
        error instanceof Error && error.message === 'permission_denied'
          ? m.notifications_denied({}, locale)
          : m.notifications_unavailable({}, locale);
    } finally {
      remindersBusy = false;
      // The switch follows what is really on, also when the bot was only opened.
      toggle.checked = (telegram?.reminders ?? false) || notificationsEnabled;
    }
  }
  // Signing in changes where reminders can go; the card notices it.
  $effect(() => {
    if (cloudSync.linked) refreshTelegram();
  });

  let usageStats = $state(true);
  function toggleUsageStats(enabled: boolean) {
    usageStats = enabled;
    setTelemetryEnabled(enabled);
  }

  function shareApp() {
    const url = typeof location !== 'undefined' ? location.origin + '/' : 'https://words-sv.vercel.app/';
    const title = m.home_title({}, locale);
    const text = m.share_app_text({}, locale);
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      navigator.share({ title, text, url }).catch(() => {});
      return;
    }
    if (typeof navigator !== 'undefined' && navigator.clipboard) navigator.clipboard.writeText(url).catch(() => {});
  }

  // A dot on the version row until the learner has opened the version history for the newest release.
  let hasUnseenRelease = $state(false);

  onMount(() => {
    hasUnseenRelease = unseenReleases(releases, lastSeenVersion()).length > 0;
    void pushEnabled().then((enabled) => (notificationsEnabled = enabled));
    usageStats = telemetryEnabled();
    refreshTelegram();
  });
</script>

<svelte:window
  onfocus={() => {
    if (telegramWaiting) refreshTelegram();
  }}
/>

<aside
  class="settings"
  aria-label={m.settings_hint({}, locale)}
  dir={interfaceDirection}
  lang={settings.interfaceLocale}
>
  <div class="settings-shell">
    <header class="settings-brand">
      <span class="settings-logo" aria-hidden="true"><i></i><b></b></span>
      <div class="settings-brand-text">
        <span class="settings-brand-kicker">WordCircle</span>
        <h1>{m.settings({}, locale)}</h1>
      </div>
    </header>

    <div class="settings-layout">
      <div class="settings-side">
        <!-- Who is learning, and whether their progress is saved to an account -->
        <section class="settings-me-card panel-play" aria-label={m.profile_title({}, locale)}>
          <a class="settings-me" href="/profile">
            <span class="settings-me-avatar" aria-hidden="true"
              ><StoryCharacter id="kumar" avatar={settings.avatar ?? defaultAvatar} mood="happy" /></span
            >
            <span class="settings-me-text">
              <span class="settings-kicker">{m.profile_title({}, locale)}</span>
              <strong>{settings.firstName || m.profile_name_empty({}, locale)}</strong>
              <small>{m.profile_edit({}, locale)}</small>
            </span>
            <IconChevronRight aria-hidden="true" class="settings-me-arrow rtl:rotate-180" />
          </a>
          <div class="settings-me-account"><TelegramAccount /></div>
        </section>
      </div>

      <div class="settings-groups stagger-in">
        <SettingsGroup id="learning" index={1} accent="#34824d" title={m.settings_section_learning({}, locale)}>
          {#snippet icon()}<IconSchool />{/snippet}
          <div class="settings-language-pair">
            <SettingRow
              label={m.onboarding_learning_language({}, locale)}
              hint={m.learning_language_hint({}, locale)}
              stacked
              >{#snippet icon()}<IconSchool />{/snippet}<SelectMenu
                class="w-full"
                value={settings.lang}
                options={languageOptions}
                label={m.onboarding_learning_language({}, locale)}
                busy={languageBusy}
                onchange={selectLanguage}
              /></SettingRow
            >
            <SettingRow label={m.interface_language({}, locale)} hint={m.interface_language_hint({}, locale)} stacked
              >{#snippet icon()}<IconLanguage />{/snippet}<SelectMenu
                class="w-full"
                value={settings.interfaceLocale}
                options={interfaceOptions}
                label={m.interface_language({}, locale)}
                busy={interfaceBusy}
                onchange={selectInterfaceLocale}
              /></SettingRow
            >
          </div>
          <SettingRow label={m.vocabulary({}, locale)} stacked>
            <Segmented
              value={settings.vocabularyLevel}
              options={levelOptions}
              label={m.vocabulary({}, locale)}
              pending={pendingLevel}
              onchange={selectVocabularyLevel}
            />
            {#if pendingLevel}<span class="sr-only" role="status">{m.loading({}, locale)}</span>{/if}
            <a class="settings-link" href="/placement"
              >{m.placement_link({}, locale)}<IconChevronRight aria-hidden="true" class="rtl:rotate-180" /></a
            >
          </SettingRow>
          {#if settings.vocabularyLevel !== 'a1'}
            <SettingRow label={m.include_lower({}, locale)} labelFor="setting-include-lower"
              ><label class="toggle-hit"
                ><input
                  id="setting-include-lower"
                  type="checkbox"
                  class="toggle toggle-sm toggle-primary"
                  checked={settings.includeLowerVocabulary}
                  onchange={(event) => toggleIncludeLower((event.currentTarget as HTMLInputElement).checked)}
                /></label
              ></SettingRow
            >
          {/if}
          <SettingRow label={m.style_title({}, locale)} stacked><LearningStylePicker /></SettingRow>
        </SettingsGroup>

        <SettingsGroup id="reminders" index={2} accent="#d9546a" title={m.settings_section_reminders({}, locale)}>
          {#snippet icon()}<IconBell />{/snippet}
          <SettingRow label={m.notifications({}, locale)} hint={remindersHint} labelFor="setting-reminders"
            >{#snippet icon()}<IconBell />{/snippet}<label class="toggle-hit"
              ><input
                id="setting-reminders"
                type="checkbox"
                class="toggle toggle-sm toggle-primary"
                checked={remindersOn}
                disabled={remindersBusy}
                onchange={(event) => void toggleReminders(event.currentTarget as HTMLInputElement)}
              /></label
            ></SettingRow
          >
        </SettingsGroup>

        <SettingsGroup id="behavior" index={3} accent="#4b78c2" title={m.settings_section_look({}, locale)}>
          {#snippet icon()}<IconPalette />{/snippet}
          <SettingRow label={m.appearance({}, locale)}>
            <Segmented
              value={settings.theme}
              options={themeOptions}
              label={m.appearance({}, locale)}
              onchange={(value) => settings.setTheme(value)}
            >
              {#snippet optionIcon(value)}{#if value === 'light'}<IconLight />{:else}<IconDark />{/if}{/snippet}
            </Segmented>
          </SettingRow>
          <SettingRow label={m.sound({}, locale)} labelFor="setting-sound"
            >{#snippet icon()}{#if settings.sound}<IconVolume />{:else}<IconVolumeOff />{/if}{/snippet}<label
              class="toggle-hit"
              ><input
                id="setting-sound"
                type="checkbox"
                class="toggle toggle-sm toggle-primary"
                checked={settings.sound}
                onchange={(event) => settings.setSound((event.currentTarget as HTMLInputElement).checked)}
              /></label
            ></SettingRow
          >
          <SettingRow label={m.vibration({}, locale)} labelFor="setting-vibration"
            >{#snippet icon()}<IconVibrate />{/snippet}<label class="toggle-hit"
              ><input
                id="setting-vibration"
                type="checkbox"
                class="toggle toggle-sm toggle-primary"
                checked={settings.vibration}
                onchange={(event) => settings.setVibration((event.currentTarget as HTMLInputElement).checked)}
              /></label
            ></SettingRow
          >
          <h3 class="settings-sub">{m.settings_section_formats({}, locale)}</h3>
          <SettingRow label={m.format_as({}, locale)} hint={m.format_hint({}, locale)}
            ><SelectMenu
              class="w-[9.6rem]"
              value={settings.formatSource}
              options={formatSourceOptions}
              label={m.format_as({}, locale)}
              onchange={(value) => settings.setFormatSource(value as FormatSource)}
            /></SettingRow
          >
          {#if settings.formatSource === 'interface' && offersCalendarChoice(settings.interfaceLocale)}
            <SettingRow label={m.format_calendar({}, locale)}
              ><SelectMenu
                class="w-[9.6rem]"
                value={settings.interfaceCalendar}
                options={calendarOptions}
                label={m.format_calendar({}, locale)}
                onchange={(value) => settings.setInterfaceCalendar(value as FormatCalendar)}
              /></SettingRow
            >
          {/if}
          {#if settings.formatSource === 'interface' && nativeDigitsFor(settings.interfaceLocale)}
            <SettingRow label={m.format_digits({}, locale)}
              ><SelectMenu
                class="w-[9.6rem]"
                value={settings.interfaceDigits}
                options={digitOptions}
                label={m.format_digits({}, locale)}
                onchange={(value) => settings.setInterfaceDigits(value as FormatDigits)}
              /></SettingRow
            >
          {/if}
          <a class="settings-nav" href="/settings/voices"
            ><IconVoices aria-hidden="true" /><span
              >{m.settings_voices_link({}, locale)}<small>{m.settings_voices_hint({}, locale)}</small></span
            ><IconChevronRight aria-hidden="true" class="rtl:rotate-180" /></a
          >
        </SettingsGroup>

        <SettingsGroup id="privacy" index={4} accent="#7a5cc2" title={m.settings_section_privacy({}, locale)}>
          {#snippet icon()}<IconPrivacy />{/snippet}
          <SettingRow
            label={m.settings_usage_stats({}, locale)}
            hint={m.settings_usage_stats_hint({}, locale)}
            labelFor="setting-usage-stats"
            >{#snippet icon()}<IconStats />{/snippet}<label class="toggle-hit"
              ><input
                id="setting-usage-stats"
                type="checkbox"
                class="toggle toggle-sm toggle-primary"
                checked={usageStats}
                onchange={(event) => toggleUsageStats((event.currentTarget as HTMLInputElement).checked)}
              /></label
            ></SettingRow
          >
          <h3 class="settings-sub">{m.settings_section_backup({}, locale)}</h3>
          <BackupSettings />
        </SettingsGroup>

        <SettingsGroup id="about" index={5} accent="#e86a9a" title={m.settings_section_support({}, locale)}>
          {#snippet icon()}<IconInfo />{/snippet}
          <button type="button" class="settings-nav" onclick={shareApp}
            ><IconShare aria-hidden="true" /><span>{m.share_app({}, locale)}</span><IconChevronRight
              aria-hidden="true"
              class="rtl:rotate-180"
            /></button
          >
          {#if telegramHref}<a class="settings-nav" href={telegramHref} target="_blank" rel="noreferrer"
              ><IconTelegram aria-hidden="true" /><span>{m.telegram_share({}, locale)}</span><IconChevronRight
                aria-hidden="true"
                class="rtl:rotate-180"
              /></a
            >{/if}
          <a class="settings-nav" href="/changelog">
            <IconUpdate aria-hidden="true" />
            <span
              >{m.changelog_settings({}, locale)}{#if hasUnseenRelease}<i
                  class="settings-dot"
                  aria-label={m.changelog_unseen({}, locale)}
                ></i>{/if}<small dir="ltr">{m.changelog_version({ date: __APP_VERSION__ }, locale)}</small></span
            >
            <IconChevronRight aria-hidden="true" class="rtl:rotate-180" />
          </a>
          <a class="settings-nav" href="/docs"
            ><IconDocs aria-hidden="true" /><span>{m.settings_docs({}, locale)}</span><IconChevronRight
              aria-hidden="true"
              class="rtl:rotate-180"
            /></a
          >
          <div class="settings-donate"><DonateButton /></div>
          <nav class="settings-legal" aria-label={m.legal_nav({}, locale)}>
            <a href="/imprint">{m.legal_imprint({}, locale)}</a><a href="/privacy">{m.legal_privacy({}, locale)}</a><a
              href="/terms">{m.legal_terms({}, locale)}</a
            ><a href="/withdrawal">{m.account_terms_withdrawal({}, locale)}</a><a href="/credits"
              >{m.legal_credits({}, locale)}</a
            >
          </nav>
        </SettingsGroup>
      </div>
    </div>
  </div>
</aside>

<style>
  .settings {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    margin: 0;
    padding: var(--layout-top) max(var(--layout-gutter), calc((100% - 72rem) / 2)) var(--layout-bottom);
    color: var(--color-base-content, #172a45);
    font-family: 'DM Sans', sans-serif;
  }
  .settings-shell {
    display: grid;
    align-content: start;
    gap: var(--layout-gap);
    width: 100%;
    max-width: 72rem;
    margin-inline: auto;
  }
  .settings-brand {
    display: flex;
    align-items: center;
    justify-content: flex-start;
    gap: 0.85rem;
    animation: settings-brand-in 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) both;
  }
  .settings-brand-text {
    display: grid;
    gap: 0.12rem;
    min-width: 0;
  }
  .settings-brand-kicker {
    color: var(--clay-text);
    font-size: 0.75rem;
    font-weight: 900;
    letter-spacing: 0.14em;
    text-transform: uppercase;
  }
  :global(html.dark) .settings-brand-kicker {
    color: #e6a527;
  }
  .settings-brand h1 {
    margin: 0;
    font-family: 'DM Serif Display', serif;
    font-size: var(--layout-title);
    font-weight: 400;
    letter-spacing: -0.03em;
    line-height: 1;
  }
  .settings-logo {
    position: relative;
    display: block;
    flex: none;
    width: 34px;
    height: 34px;
  }
  .settings-logo i,
  .settings-logo b {
    position: absolute;
    display: block;
    width: 21px;
    height: 21px;
    border: 2px solid;
    border-radius: 50%;
  }
  .settings-logo i {
    top: 1px;
    left: 1px;
    border-color: var(--color-neutral, #172a45);
    animation: settings-orbit 6s ease-in-out infinite;
  }
  .settings-logo b {
    right: 1px;
    bottom: 1px;
    border-color: var(--color-primary, #e6a527);
    animation: settings-orbit 6s ease-in-out infinite reverse;
  }
  .settings-layout {
    display: grid;
    align-items: start;
    gap: var(--layout-gap);
  }
  .settings-side,
  .settings-groups {
    display: grid;
    align-content: start;
    gap: 0.85rem;
    min-width: 0;
  }
  @media (min-width: 900px) {
    .settings-layout {
      grid-template-columns: minmax(17rem, 20rem) minmax(0, 1fr);
      gap: clamp(1.25rem, 2.6vw, 2rem);
    }
    .settings-side {
      position: sticky;
      top: 0.25rem;
    }
  }
  .settings-me-card {
    display: grid;
    gap: 0.7rem;
    padding: 0.7rem 0.85rem 0.85rem;
    animation: settings-me-in 0.45s cubic-bezier(0.2, 0.9, 0.3, 1.15) both;
  }
  .settings-me {
    display: flex;
    align-items: center;
    gap: 0.8rem;
    color: inherit;
    text-decoration: none;
    transition: transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);
  }
  .settings-me:hover {
    transform: translateY(-2px) rotate(-0.4deg);
  }
  .settings-me:active {
    transform: scale(0.98);
  }
  .settings-me-avatar {
    display: block;
    flex: none;
    width: 3.6rem;
    height: 4.5rem;
    margin-block: -0.2rem -0.6rem;
  }
  .settings-me:hover .settings-me-avatar {
    animation: settings-wave 0.6s ease-in-out;
  }
  .settings-me-text {
    display: grid;
    flex: 1;
    min-width: 0;
  }
  .settings-me-text strong {
    overflow: hidden;
    font-family: 'DM Serif Display', serif;
    font-size: 1.35rem;
    font-weight: 400;
    letter-spacing: -0.02em;
    line-height: 1.1;
    white-space: nowrap;
    text-overflow: ellipsis;
  }
  .settings-me-text small {
    font-size: 0.8125rem;
    font-weight: 700;
    opacity: 0.6;
  }
  .settings-kicker {
    color: #a45e38;
    font-size: 0.8125rem;
    font-weight: 900;
    letter-spacing: 0.12em;
    text-transform: uppercase;
  }
  :global(html.dark) .settings-kicker {
    color: #e6a527;
  }
  :global(.settings-me-arrow) {
    flex: none;
    width: 1.2rem;
    height: 1.2rem;
  }
  .settings-me-account {
    padding-top: 0.7rem;
    border-top: 1.5px dashed color-mix(in srgb, currentColor 18%, transparent);
  }
  .settings-sub {
    margin: 0.6rem 0 0.1rem;
    padding-top: 0.6rem;
    border-top: 1.5px dashed color-mix(in srgb, currentColor 18%, transparent);
    color: #a45e38;
    font-size: 0.8125rem;
    font-weight: 900;
    letter-spacing: 0.12em;
    text-transform: uppercase;
  }
  :global(html.dark) .settings-sub {
    color: #e6a527;
  }
  .settings-language-pair {
    display: grid;
    gap: 0.7rem;
    margin-top: 0.2rem;
    padding: 0.75rem 0.9rem 0.85rem;
    border: 1.5px solid color-mix(in srgb, currentColor 16%, transparent);
    border-radius: 0.9rem;
    background: color-mix(in srgb, #34824d 6%, transparent);
  }
  .toggle-hit {
    display: grid;
    place-items: center;
    min-width: 2.75rem;
    min-height: 2.75rem;
    cursor: pointer;
  }
  .settings-language-pair :global(.setting-row) {
    padding: 0;
  }
  .settings-language-pair :global(.setting-row + .setting-row) {
    border-top: 0;
  }
  .settings-link {
    display: inline-flex;
    align-items: center;
    justify-content: flex-end;
    gap: 0.2rem;
    align-self: flex-end;
    color: #a45e38;
    font-size: 0.84rem;
    font-weight: 900;
    text-decoration: none;
  }
  :global(html.dark) .settings-link {
    color: #e6a527;
  }
  .settings-link :global(svg) {
    width: 0.9rem;
    height: 0.9rem;
  }
  .settings-nav {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    width: 100%;
    padding: 0.65rem 0;
    border: 0;
    border-top: 1px solid color-mix(in srgb, currentColor 12%, transparent);
    background: none;
    color: inherit;
    font: inherit;
    font-size: 0.9rem;
    font-weight: 800;
    text-align: start;
    text-decoration: none;
    cursor: pointer;
    transition: padding 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);
  }
  .settings-nav:first-child {
    border-top: 0;
  }
  .settings-nav:hover {
    padding-inline-start: 0.25rem;
  }
  .settings-nav > :global(svg) {
    flex: none;
    width: 1rem;
    height: 1rem;
    opacity: 0.75;
  }
  .settings-nav > span {
    display: grid;
    flex: 1;
    gap: 0.1rem;
  }
  .settings-nav small {
    font-size: 0.8125rem;
    font-weight: 700;
    opacity: 0.6;
  }
  .settings-dot {
    display: inline-block;
    width: 0.45rem;
    height: 0.45rem;
    margin-inline-start: 0.35rem;
    border-radius: 50%;
    background: var(--color-primary, #e6a527);
    vertical-align: middle;
    animation: settings-pulse 1.6s ease-in-out infinite;
  }
  .settings-donate {
    padding: 0.6rem 0;
    border-top: 1px solid color-mix(in srgb, currentColor 12%, transparent);
  }
  .settings-legal {
    display: flex;
    flex-wrap: wrap;
    gap: 0.3rem 1rem;
    padding-top: 0.55rem;
    border-top: 1px solid color-mix(in srgb, currentColor 12%, transparent);
  }
  .settings-legal a {
    color: inherit;
    font-size: 0.8125rem;
    font-weight: 700;
    opacity: 0.7;
    text-decoration: none;
    transition: opacity 0.2s ease;
  }
  .settings-legal a:hover {
    opacity: 1;
    text-decoration: underline;
  }
  @keyframes settings-brand-in {
    from {
      opacity: 0;
      scale: 0.8;
    }
  }
  @keyframes settings-me-in {
    from {
      opacity: 0;
      translate: 0 14px;
    }
  }
  @keyframes settings-orbit {
    0%,
    100% {
      translate: 0 0;
    }
    50% {
      translate: 2px -2px;
    }
  }
  @keyframes settings-wave {
    0%,
    100% {
      rotate: 0deg;
    }
    30% {
      rotate: -6deg;
    }
    60% {
      rotate: 5deg;
    }
  }
  @keyframes settings-pulse {
    50% {
      scale: 1.35;
      opacity: 0.6;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .settings-brand,
    .settings-me-card,
    .settings-logo i,
    .settings-logo b,
    .settings-dot,
    .settings-me:hover .settings-me-avatar {
      animation: none;
    }
    .settings-me,
    .settings-nav {
      transition: none;
    }
  }
  @media (pointer: coarse), (max-width: 720px), (max-height: 520px) {
    .settings-link,
    .settings-nav,
    .settings-legal a {
      min-height: 2.75rem;
    }
    .settings-legal a {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 2.75rem;
    }
  }
</style>
