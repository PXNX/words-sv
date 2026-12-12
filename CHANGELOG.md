# Changelog

Kept by UTC day, not by release: add entries under "Unreleased" while working, and they move
under the `## YYYY-MM-DD` heading of the day (newest day first) when the work lands. The version
numbers that shipped that day are listed as a plain line at the end of the day, so SemVer tags
never decide the layout. Sections: New, Improved, Fixed, Migration (anything that needs action),
Known issues. Within a section, `#### scope` subheadings group entries by the area they touch
(taken from the Conventional Commit scope); entries without one stay directly under the section.
The first line under a day heading is its one-line summary and the highlight shown in the app.
The changelog is English throughout: entries, section names, scopes and summaries are never
translated.

## Unreleased

## 2026-12-12

A visual pass over the learning screens, sturdier desktop input, and a lighter first load

### Improved
#### app
- The first load is about a quarter lighter: overlays that are only needed on demand (toasts, changelog, group scoreboard, background jobs) load after the page is up
#### languages
- More words in every learning language: French, Italian, Spanish, Portuguese and Ukrainian now have A2 and B1 words, and the newer six got a few more
- Every learning language has a second reading text
- Japanese reads the small っ correctly (がっこう reads gakkou) and offers the voiced kana (が, ざ, だ, ば, ぱ) on its keyboard
- Definitions that gave their own word away were rewritten, and CJK or Arabic definitions ending in their own full stop count as complete
#### screens
- Shadowing, Speaking, Script, Grammar, Sentence, Alltag and the placement and mock tests each have a themed stage, richer cards and animated feedback for every state

### Fixed
#### app
- Keyboard and pointer use across the app: dialogs keep focus inside and give it back, the vocabulary quiz still continues with Enter after an answer, and answer tiles stay reachable after they are used
- One tab stop instead of hundreds where a grid or text is dense: the memory map, the reading words, the Japanese keyboard and the crossword definitions move with arrow keys
- Long pages scroll instead of clipping on short windows: the writing pages, the listening lab and Scribble
- Desktop layouts use their width: wider exercise cards, a compact activity heatmap, wrapping avatar tabs, a visible focus ring on the dictionary search and arrow keys in the language menus
#### games
- The crossword wheel works with a click as well as a drag, shows the selected letters in the grid with focus rings, and offers Check and Clear
- Tutorial and settings overlays pause the game behind them; the Hangman and Taboo stage props shrink to fit their column
- Wordle puts the board beside the keyboard on wide screens, follows the learning language's direction, and its Japanese keyboard is one tab stop with arrow keys instead of 162

## 2026-12-11

Thirteen languages in their own scripts, a richer look for the word games, and Chinese can play them

### New
#### languages
- The app can teach thirteen languages: German, English, French, Italian, Spanish, Portuguese, Ukrainian, Russian, Greek, Arabic, Persian, Japanese and Chinese, each with its own script, text direction and on-screen keyboard
- Greek, Japanese and Chinese can also be the interface language
- Russian, Persian, Arabic, Japanese, Chinese and Greek have their own words with definitions in the language itself, from A1 up to B1
- The script mode teaches the writing system of every non-Latin language, from Ukrainian to Chinese, and an approximate IPA hint sits next to words in those scripts
- Reading gets its first texts in the six new learning languages
- False friends has a set for every learning language, with English meanings where the interface language has none

### Improved
#### games
- Circle, Wordle, Hangman, Anagram, Pairs, Taboo and Scribble each have a themed stage, richer pieces, animated feedback and a fuller end-of-round card
- Chinese can play Wordle, Hangman, Anagram, Pairs and Definitions too: its keyboard offers the characters it is learning, and two-character words are a valid Wordle round

## 2026-12-10

Each page links a destination once

### Improved
#### app
- A page links each destination once: the repeated links on home, settings and the legal pages are gone; links that open different content (like a ready-made review round) stay separate

## 2026-12-09

Settings, profile, friends, legal pages and the AI page get their finished shape

### New
#### friends
- Tap a face at a Scribble table or a name on a group game's scoreboard to see that player's card: character, streak, level and finished achievements
- Add the people you play with as friends; they appear on your profile, where you can open their card or remove them
- A separate friend link on your profile: whoever opens it taps Add friend, and you both end up on each other's friends list
#### invite
- Invite links open a page that shows who invites you, with their character and name, and the welcome gift: friends who join get 3 days of Pro

### Improved
#### settings
- Settings are grouped plainly into Learning, Reminders, App behavior, Privacy and data, and About and support; nothing has to be unfolded any more
- Voices and AI models keep their own page, now linked from App behavior together with the date and number formats
- The Telegram channel and donating sit together under About and support
- One switch turns streak reminders on: in Telegram when you are signed in there, otherwise as a notification on the device
- Switching the level shows a smooth comet spinner and a soft glowing ring on the level you picked, then switches once its stories and texts are there; the language pickers spin too
- The GitHub link is gone
#### legal
- The legal pages are written in English, and the terms cover Pro, the other Stars purchases and donations; the payment screen states the waiver of the right of withdrawal
#### home
- The day card leads with your next step; the five-minute goal and the second "review due" row are gone, the tricky words sit next to "Surprise me"
- Only modes added after your first visit carry the "new" badge, and finished ones lose it
#### progress
- One Telegram sign-in under the freeze and Pro offers instead of one per card
- The memory map has smaller tiles, its legend on top and a word card that stays in view while you tap through a long level
- The exam coach gives its heading the full width on phones
- The memory map now lives on the Insights page, linked from the Levels and tests card
- The weekly recap can no longer be shared, and the one-time streak shield is no longer sold next to the streak
#### profile
- A Pro member's profile card is gold-trimmed with a shining Pro badge, on the profile and on the progress page
- The public profile page and the separate shop page are gone; a profile you shared earlier is unpublished on your next visit
- The invite page is gone; your invite link, your friends count and the reward progress stay on the profile page
#### store
- Prices in Stars show Telegram's star and the amount, without a second emoji star
- The Pro button shows the price and the period together: 75 Stars / 30 days
#### ai
- The AI page is a stack of cards - device check first, then stories' voices, your chat partner, an optional cloud AI and the space used - written for everyone
- The device card runs a quick benchmark and says plainly whether the bigger chat models are likely to run
- Edge voices now use your own Microsoft Azure Speech key and region instead of the free read-aloud endpoint, so they actually speak
- A note on the voice list explains that a download brings the voice model, while every line is still generated on the device
- Qwen4 35B is a suggested cloud model for OpenRouter, with a plain note that it is far too big for a phone or a browser
#### privacy
- The privacy policy describes the anonymous usage statistics, and a switch under "Share and more" turns them off; stored usage rows are deleted after 13 months
#### admin
- The usage dashboard moved to `/admin` and opens only for devices linked to a Telegram account with the admin role; the shared key is gone

### Fixed
#### app
- Opening or reloading the app shows the loading circle on the right background at once instead of a blank page
- After an update or newer progress from another device, the page no longer reloads while you are using it; the reload waits until the app is in the background
#### repeat
- Home, Repeat, the exam coach, the memory map and the due session now count the same due words
- Words marked while reading open the word quiz; grammar items show in their spelling, and the count no longer appears twice
#### dictionary
- Links to a word (from Repeat or the word of the day) open that word, also from the dictionary itself
- The word of the day is written in its spelling, and missed words come first
#### games
- Grammar topics and speaking prompts appear in the language you learn, with a gloss in yours
- Listening lab, speaking, shadowing and the mock test score each attempt once and grade near misses fairly
- Number keys answer what is shown in reading, the mock test and Scribble; timers and speech stop when you leave a game
- Conversation keeps listening after it filtered its own echo, and its settings button is back
#### settings
- The accepted terms stay ticked, and the consent sentence follows the interface language
#### friends
- A player's card opens from a group scoreboard for 30 days after the game was started, not only for 24 hours
- The local mock server answers the friends endpoint, with a demo friend to open
#### vocabulary
- Switching the learning language really loads that language's words; the warm-up no longer stays on the first language
#### audio
- The voice download screens say they download the voice model, and that the audio is generated on the device afterwards
#### stats
- Usage totals are sent once per day and never shrink on the server

## 2026-12-08

The profile page and the shop are trimmed to what is left

### Improved
#### settings
- The shop link and the "show the tutorials again" entry are gone
#### profile
- Your name and your look are changed on the profile page; the profile card on the progress page links there
- The profile page is just your name and your look now: the round previews, the hint, the duplicate name with its share button and the level badges are gone

## 2026-12-07

A profile page, timed mock exams and audio-to-audio conversations

### New
#### conversation
- Audio to audio: the partner's replies are spoken, the mic stays open, and speaking interrupts the reply like on a phone call; the audio mode is remembered
#### profile
- A dedicated profile page: your character with its look editor, your streak, friends and inviting, the Pro gift, and a way to your progress
- Share your profile with friends: publish it (opt-in) and send the /profile/<code> link – only name, character, languages and levels are shown, never your Telegram id
- Signing in now asks you to accept the terms, the privacy note and the withdrawal information first
- A Widerruf page: how to unlink your account, object to processing and get an accidental donation back
- Your language levels on your identity card – the level you reached in every language you practised – and a button to share the card
- An invite page with your shared profile, invite link, friends count and the reward progress
#### settings
- The legal links (imprint, privacy, terms, credits) moved into Settings → About
- Backup and restore: your settings, streak, progress and reviews as one file you can keep and load back
- "Show the tutorials again" reopens the guided first round of every game on your next visit
#### store
- A shop page gathers Pro, the streak shield, the Pro gift and the way to your character items
#### home
- Word of the day: one word you have not learned yet or keep getting wrong, with its article, type and pronunciation – tap the card to flip it and check the meaning
#### app
- More room on tablets and desktops: every page's sheet grows with the screen, the home cards flow in two columns on wide screens, and tablets pair the day card with the word of the day
- The mock exam intro shows your recent attempts and whether you are improving
#### grammar
- Two more German topics: Konjunktiv II for wishes and polite requests, and the passive with werden + Partizip II
- Three more English topics: present perfect vs past simple, conditionals type 1 and 2, and comparatives
- A German topic on the two-way prepositions (Akkusativ for direction, Dativ for place)
#### mock
- A quick version of the mock exam (about half the questions), chosen on the intro, for a short daily practice
#### dictionary
- Browse the dictionary by level when you are not searching, with a word list and "load more"

### Improved
#### changelog
- The version history is kept by day, and a folded entry still shows its date and summary
#### rtl
- Right-to-left fixes for alignment and spacing in grammar topics, the listening lab and shadowing
#### reading
- Answer the questions from the keyboard on a desktop: 1–4 solve the next open question
- The text shelf shows how far you got in each text, with a check when every question is solved
- A right answer settles and a wrong one shakes in reading and in stories, like the other quizzes
#### app
- The cards on the store, profile and invite pages settle in one after another
- The voice engine registry loads only when a voice is really used, cutting about 11 KB from the first visit
#### settings
- The section with sharing and about links is called "Share and more", since the friends block lives on the profile page
- The sections rise in one after another
- The voice and conversation model lists work with the arrow keys (Enter or Space picks), with one card in the tab order
- Each voice engine now says what it can speak: "all languages" or the few it covers
#### speaking
- Shortcuts for the speaking prompts on a desktop: L hears the prompt, M starts or stops the mic, N moves on
#### listen
- Shortcuts in the listening lab on a desktop: Space plays, S slowly, N next, R shows the answer, Enter checks
#### story
- Play a story from the keyboard on a desktop: Enter continues, 1–3 answer a question
- Finishing a story for the first time is celebrated with a little confetti
#### conversation
- The voice model is prepared when the partner first speaks, not when the page opens
- Pick who you talk to from the cast instead of only drawing a random partner
- Keyboard on a desktop: Enter starts the conversation, Escape stops the partner's voice or the microphone
#### profile
- A newly reached language level is celebrated with a short confetti and a badge
- The invite page links to your shared profile and celebrates when the friend reward is reached
- The invite steps settle in one after another
- With no level yet, the profile offers the placement test instead of only saying so
- The achievements fill the whole width on a tablet or desktop instead of one half column
- Achievements now live on your profile, and the daily streak only on your progress page
- The profile is no longer published from the app, and the invite page no longer previews how others see you
#### script
- Walk the letter cards with the arrow keys on a desktop and hear the focused letter with Enter
- Learn the script from the keyboard on a desktop: Enter starts the quiz, 1–4 answer
- When your language has no script trainer yet, the page says so in a card with a way to the language settings
#### pronunciation
- Every label and status line speaks your interface language, not a hardcoded English
- Shortcuts on a desktop: L or Space hears the sample, M toggles the mic, N is the next word, D the meaning
#### placement
- Answer the placement exam from the keyboard on a desktop (1–5 to choose, Enter to move on)
#### mock
- The result tells you how ready you are: ready, almost, or worth more practice
- Take the mock exam from the keyboard on a desktop: Enter starts a section, 1–5 answer
- The mock exam intro shows your recent attempts and whether you are improving
- The result bars grow in one after another and the score badge pops in, with a reduced-motion fallback
- The level buttons behave like a real radio group: arrow keys move between them, one is in the tab order
- The Full/Quick choice is remembered for the next visit
#### store
- Pro shows how many days are left, not just the end date
- The shop cards lift under the pointer with a springy shadow, or a badge tilt, and settle on press
- The shop asks you to sign in once at the top instead of repeating the same prompt in every card
#### dictionary
- The word of the day prefers words that are due for review, and says when one is
- The word of the day can go straight into your review queue
- Walk the search results with the arrow keys and open one with Enter
- A dice button opens a random dictionary word; the Widerruf page is linked from the settings' legal links
- On a desktop the dictionary spreads out and shows its hits in two columns
- The word of the day steps aside while you search
- The level chips also move with the arrow keys
#### grammar
- Order sentence words from the keyboard on a desktop: a number picks a tile, Backspace takes it back
- The answer choices of a grammar topic come in a fresh order, so the right one is not always first
- Practise a grammar topic from the keyboard on a desktop: 1–3 answer, Enter continues
- The topic cards settle in one after another
#### alltag
- Play the everyday drill from the keyboard on a desktop: 1–4 answer, Enter moves on
- The drill's title, lead and prompts speak your interface language
#### circle
- Walk the board with the arrow keys in definitions mode and open a cell with Enter
#### pairs
- Walk the card board with the arrow keys on a desktop, following the reading direction
#### vocab
- Play the quiz from the keyboard on a desktop: 1–4 pick an answer, Enter rates or continues
- A right answer settles with a spring and a wrong one shakes, like the learning cards elsewhere
#### home
- Lilith still purrs when you tap or hold her, even with reduced motion – only the automatic motion stops
- The channel chips behave like a real radio group: arrow keys move between them, and only the chosen one is in the tab order
- The dictionary card left the home page: the bottom navigation opens it
#### repeat
- The due words show their article and gender colour, like everywhere else
- A due word opens in the dictionary with one tap, with its article and meaning
- The review groups settle in one after another
#### progress
- The achievement badges cascade in one after another
- The week's bars grow in one after another, with a reduced-motion fallback
#### insights
- On a desktop the panels sit in two columns instead of one long strip
- A flagged word opens in the dictionary, and the flags cascade in
#### scribble
- Guess from the keyboard on a desktop: 1–4 pick an answer
- The round length and speed choices work like a real radio group: arrow keys change them
- In a group round the time choices work like a radio group with the arrow keys, and 1–n picks a word on a desktop
- The colour and pen size rows of the drawing pad work with the arrow keys, one item in the tab order
#### sentence
- Submit a text with Ctrl/⌘ + Enter from the writing field, with a hint next to the word count
#### shadowing
- Shortcuts on a desktop: L or Space hears the sentence, M toggles the mic, N is the next sentence
#### legal
- The legal pages now live at English URLs (`/privacy`, `/imprint`, `/terms`, `/withdrawal`); old links redirect

### Fixed
#### progress
- The memory map's little cells are big enough to hit on a phone
#### settings
- The sections rise in their real order again (the backup card no longer waits longer than the ones after it)
#### dark mode
- Kickers, speaker names, hints and status colors stay readable on the dark background
- The muted hints are a shade darker in light mode, so they read better on the paper

## 2026-12-06

Polish for home and streak.

### Improved
#### home
- Show today’s accuracy next to the daily goal on the home card
- Animate the accuracy badge and goal label with playful feedback
- Lift the Today card on hover for a snappier feel
- Add playful hover lift to mix cards
- Add gentle bob animation to the Today card icon
- Pulse high-accuracy badges for extra encouragement
- Add playful hover pop to tricky-word chips
- Gently pulse new mode badges
- Pop the Today card start button on hover
- Add tactile press feedback to mix cards
- Subtle hover highlight on the due review row
- Subtle hover highlight on tricky words row
- Springy hover on tricky word chips
- Celebrate completed daily mix with a playful count pop
- Add a playful tilt and lift to game cards on hover
- Playful hover lift on the profile avatar
- Add playful hover lift to channel filter chips
- Nudge continue arrows on hover
- Wiggle mix step icons on hover
- Gentle pulse on due badges
- Celebrate completing the daily mix with confetti
- Smooth color transitions on the accuracy badge
- Add performance hints for animated home elements
#### streak
- Wiggle the streak flame when hovering the streak link
- Scale the collect reward button on hover
- Add performance hint to the Today badge
- Lift the streak link on hover
- Playful hover scale on freeze badge
- Intensify flame glow and speed for longer streaks
#### home
- Smooth background transition on mix step icons
- Smooth hover color on legal links
- Lift game cards with shadow on hover
- Smooth mix step background transitions
- Pulse the Today card when you have not practiced yet
- Celebrate round milestones with confetti
- Lift the due review row on hover
- Heartbeat the Today icon when you have not practiced yet
- Playful wiggle on the Surprise icon hover
- Performance hint for the Surprise icon
- Ring pop animation on completed mix icons
- Stronger lift and shadow on mix step hover
- Performance hint for mix step cards
#### streak
- Add press feedback to the collect reward button
- Glow pulse on the today streak dot
- Icy glow on freeze badge hover
#### home
- Playful hover on the goal label
- Bounce the Start button when hovering the Today card
- Glow pulse on the goal done label
- Lilith wiggles playfully on hover
- Playful tilt on family characters hover
- Press feedback on game cards
- Press feedback on the Today card
- Pop-in animation when the due review badge appears
- Bouncier pop animation for the mix counter
- Playful hover effects on tricky chips and continue details
#### streak
- Playful hover effect on the best streak badge
- Performance hint for the streak link
- Playful hover on the week dots
#### home
- Gentle pulse on the selected channel chip
- Nudge continue rows on hover
- Playful hover on the accuracy badge
- Wiggle the streak milestone trophy on hover
- Performance hint for the Today card
- Wiggle new badges when hovering game cards
- Warm glow on Today card hover
- Playful hover on the mix counter
- Accent color on Surprise hover
- Animate channel chip dots on hover
- Accent color for continue labels on hover
- Scale the Today title on hover
- Performance hint for the continue detail

### Fixed
#### home
- Fixed conflicting hover and pulse animations on the home page and the streak strip

## 2026-12-05

Quick practice card for tricky words on the home screen.

### New
#### home
- Add a "Surprise me" button that starts a random mode, preferring ones not done today
#### wordle
- Add a win-combo badge that celebrates consecutive solved words
#### stats
- Show today's learning time and rounds on the home screen
- Track learning time per mode locally and sync aggregated telemetry to the server
- Add an admin usage dashboard with time, rounds, accuracy by mode, and learning-progress totals
#### home
- Add an animated daily 5-minute learning-goal progress bar
#### hangman
- Add a win-combo badge that celebrates consecutive solved words
#### home
- Show a review-due nudge when vocabulary reviews are waiting
- Celebrate reaching the daily learning goal with a confetti burst
#### anagram
- Add a win-combo badge that celebrates consecutive solved anagrams
#### home
- Celebrate streak milestones (3/7/14/21/30/50/75/100 days) with a banner and confetti
#### pairs
- Add a win-combo badge that celebrates consecutive solved rounds
#### taboo
- Add a win-combo badge that celebrates consecutive passed explanations
#### home
- Show small "New" badges on modes the learner has not opened yet
- Show a "Practice tricky words" card with recent missed words linking to stories

### Improved
#### feedback
- Make confetti bursts use gravity, drag, and spin for more joyful win celebrations
#### bot
- Port the Telegram bot from Python to Rust with CI and a container image

### Fixed
#### settings
- Let voice and conversation models be selected before download so the download flow is clearer
#### home
- Show due-review nudge reliably and include grammar due count

## 2026-12-04

Speaking prompts, deeper grammar topics, and adjustable listening noise

### New
#### pairs
- Add pairs memory match game
#### bot-api
- Add Rust REST service for bot logic
- Add Python client for Rust bot-api service
- Add lang and bridge payload parse endpoints
#### learning
- Add grammar topics, shadowing, and listening lab modes
#### grammar
- Deepen grammar topics with six more detailed drills
#### listening
- Add adjustable noise level to listening lab
#### oral
- Add speaking prompts mode with keyword feedback

## 2026-12-03

A new Anagram game and more joyful win celebrations.

### New
#### anagram
- Add Anagram: unscramble the letters of a word, with a definition hint, keyboard input, skip and a streak that counts toward the day

### Improved
#### wordle
- Bounce the winning row and burst confetti when a word is solved
#### games
- Burst confetti on Hangman, Circle and Taboo wins

## 2026-11-23

A steadier Scribble lobby, more forgiving word order, a Telegram login you can try without a bot, and a grouped version history.

### Improved
#### changelog
- Group a release's entries by type and scope in the version history, with the scope as a subheading, and keep the whole changelog in English

### Fixed
#### scribble
- Wait for a second player before a live game starts, list every guess for the drawer and the guessers, tidy the header and add a two-tap Leave
- Drop a closed page out of a live game the same way, so the other side never waits on an absent player; the last player leaving resets the table
#### grammar
- Accept more correct word orders, such as a dass/weil/because clause in front and the natural alternatives of hand-checked sentences; when an answer is rejected, show a correct sentence and a Continue button that always advances

## 2026-11-17

A Telegram login you can try without a bot or a database

### New
#### telegram
- Try the Telegram login without a bot, token or database: `TELEGRAM_MOCK=1 bun server/main.ts` answers the Telegram endpoints from an in-memory fake database and links the device straight away, and `VITE_TELEGRAM_MOCK=1 bun run dev` lets the app talk to that server

## 2026-11-16

More English B1 vocabulary, game feedback in the learner's language, and themed error pages.

### Improved
#### data
- Cover the TOEFL vocabulary of PrepScholar's 327-word list and the Magoosh decks at English B1, and add everyday words from Cambridge's B1 Preliminary list, each with a definition and word type; also correct adjectives that were tagged as nouns in A1–B1
#### i18n
- Announce game results and feedback in the language being learnt: Scribble, Hangman, Wordle and group scores now read in the learner's language, with wording added for French, Italian, Spanish, Portuguese and Ukrainian
#### design
- Give error pages their own themed card: 404, 500 and other statuses get their own localized title and text, Lilith's reaction, and a way home or to retry
#### scribble
- Let either player leave a live Scribble game: the leaver drops out of the standings, their turn passes at once and an unfinished drawing is closed, so the other side never waits on an absent player; the last player leaving resets the table

## 2026-11-15

Group games from the bot, a group page for Scribble, and fixes across the app.

### New
#### scribble
- Play Scribble in a Telegram group: the group page shows faces, guess bubbles, underlined letter slots, a letter-reveal switch and a winner card, and the group only sees game messages so ordinary chat stays readable
- Let the drawer choose the group round's time (45 s to 3 min), remembered for the group
#### games
- Open Wordle, Hangman and vocabulary from the bot's `/games` inline results with real Play buttons and leaderboards; an unregistered game is skipped quietly, a game opened from Play has no home button, `/start` answers in groups and long emoji names can play

### Fixed
#### wordle
- Keep the round on a reload when the current row is a rejected guess
#### script
- Stop offering a letter that shares its Latin reading as a wrong answer
#### progress
- Keep finished achievements finished after the activity log rolls over
#### vocab
- Name the streak that can actually be restored in the repair screen, not the best one
#### audio
- Delete the word audio in the settings for real
#### reminders
- Let the deadline warning through and bring the weekly recap once
#### offline
- Keep a newer deployment's page out of this build's cache
#### listen
- Stop regenerating lower-level stories on every visit
#### conversation
- Keep retry and the switch to the device model from stranding the chat
#### sync
- Carry a live streak into a device that has not played today, count each answer once and keep streaks played offline

## 2026-11-14

Learn the Ukrainian script, navigate faster, and get more from OpenRouter.

### New
#### script
- Learn the Ukrainian script with an alphabet table and Latin transcription, words shown in their letters with a small transliteration, and a practice mode
#### conversation
- Explain a failed reply with a retry and a switch to the device model, so either action keeps the chat going
#### cloud
- Start with a free OpenRouter model and say so, and explain when the learner's own key has run out of usage
#### offline
- Show how fast an update is downloading in the update sheet

### Improved
#### data
- Finish definitions for English B2, C1 and C2 and add word types throughout A1 to B1
#### nav
- Show a progress bar while a tap's page is on its way, preload the likely next destinations, and fall back to the cached page after a short wait instead of a long one
#### home
- Make holding Lilith burst hearts above her head, and let her purr on every story page

### Fixed
#### grammar
- Stop treating a dropped letter as a plainly typed umlaut
#### offline
- Stop reading a downloaded model loading into memory as downloading
#### telegram
- Speak in Telegram's Mini App again: its webview lists no voices of its own, so the browser voice was silent; the app now hears that and speaks with its rendered voices instead

## 2026-11-13

Scribble drawing and Telegram groups, English definitions, and a wider layout.

### New
#### scribble
- Draw against the clock: Lilith draws in colour at three difficulties while a countdown runs, with invite links for a friend and champion achievements for the winners
- Add Scribble to a group with `?startgroup=scribble`, with turns, guesses by reply, points and time-outs
#### bot
- List the games as inline results with logo and description
#### store
- Add a small donate button in the settings with a custom Stars amount, and accept any donation from 500 Stars in the bot
#### data
- Put definitions on English A1, A2 and B1 words
#### profile
- Put more avatar items behind achievements as unlockable bundles

### Improved
#### layout
- Widen the pages on tablets and desktops: the framed sheet grows, the home screen shows its two columns earlier, and the progress panels and repeat groups sit side by side instead of trailing down one phone column (phones unchanged)
#### settings
- Put the learning language and the interface language together in one box in the settings, each with its own name, hint and dropdown, so it is clear which language is being learnt and which one the app speaks
- Show the version history in a sheet over the settings instead of its own page, without links out to GitHub; links to `/changelog` now open the sheet on the settings
#### onboarding
- Give the first run's introduction the sheet to itself: no dock under it, and an update waits until it is done
#### changelog
- Keep the version history English throughout

### Fixed
#### settings
- Keep Sign in with Telegram clickable when the status check fails

## 2026-11-12

Loads about half as much up front, shows insights from the learner's own activity, and leads the home screen with the streak.

### New
- Rebuild the home screen around the streak: a big flame and count, the week as marks, bars for today's goal and the next milestone, a daily mix with one step each for ear, eye and hand, cards coloured and filtered by skill, and a dock for the hub pages
- Add `/insights`: activity, return rates, modes compared, recall by presentation and flagged content, all on the device
- Add on-device experiments with a first one on animated explanations (`docs/experiments.md`)
- Add a credits page that names the typefaces, icons, voices, models and software the app builds on, with their licences
- Add afro, braids, headscarf and turban as hair, kippah and hearing aid as extras, and give Lilith a sitting rig with a flicking tail, twitching ears and a nod
- Draw the market, old town, corner shop, factory and classroom scenes
- Run a content QA script that walks vocabulary, stories, tense gaps and word-order sentences and fails CI on hard errors

### Improved
- Load interface messages per language and stories per level (shell 316 → 158 KB gzip, story routes 563 → 226 KB gzip); lower the budgets and run Lighthouse in CI
- Keep quiz pages still: fixed card heights and reserved feedback slots, the verdict always a check on green or a cross on red with the answer sound
- Keep tutorial cards at one height across their steps and answered reading options in place, the right one green and wrong picks red
- Give the home screen more room at the top and between the blocks, fewer loose tiles, and the mix's hint only before the first step
- Add 119 tense gaps for Futur I and II, Konjunktiv I, Perfekt, Präteritum, Konjunktiv II, passive and genitive from A2, and fifty more word-order sentences weighted towards B2 and C2
- Rework the model cards in the settings: a radio, the name, size, memory and one line about it, and beneath them the model's state with the one action that fits it (its download with the size, in use, or delete)
- A voice or model that is not on the device yet stays chosen and says so on its card instead of falling back to "no language model"; downloading a model also chooses it

### Fixed
- Replace the duplicate library story with a film night; ask the learner for advice in the job application story
- Write the cast's names in Persian and Arabic script and Telegram in Latin throughout
- Keep words' own reading direction inside right-to-left interfaces, and let the German dock label fit
- Derive the flag button's state instead of copying it in an effect
- Make text readable in the dark theme on the dictionary, changelog, progress and writing pages

## 2026-11-11

Taboo, letter tiles and a home screen that asks words by ear, eye and hand.

### New
- Add a mock test per level with reading, listening, language, a rubric-scored writing task and a spoken task the browser transcribes
- Show a writing rubric per level (task, vocabulary, accuracy, coherence) under the full-text grade
- Add Formen: typed verb and adjective forms with partial credit for capitals, umlauts and typos
- Add hand-checked gap sentences for Perfekt, Präteritum, Konjunktiv II, passive and genitive in Lücken füllen from A2
- Add listening questions to placements and checkpoints: hear the word, pick its meaning
- Add L1 error priors, so a new learner's grammar focus starts where speakers of their first language usually struggle
- Offer OpenRouter as an opt-in with the learner's own key where WebGPU is missing, or always, and choose the chat model per learning language
- Give every mode that reads aloud or uses a model a voice and language-model chooser in its settings sheet
- Complete the Persian and Arabic interfaces
- Add Taboo: describe a word without saying it or any word built on the same base, rated against the definition's key words, with a tutorial, offline grading and the definition on skip; it counts as a streak mode
- Ask words in the quiz by meaning, sound, picture, typing, dictation or letter tiles; known words are recalled instead of recognised, and a learning style setting decides what comes first
- Add pictures for 480 everyday words and a coverage report (`bun run pictures`)
- Add letter tiles with physics on the home screen and after a finished round
- Show a memory map on the progress page: one tile per word of the level, filled by how well it is remembered
- Explain every case answer with a rule chain (cue, case, form) that builds itself
- Define design tokens in OKLCH for colours, skills, type and motion, and pair every gender colour with a shape
- Raise the type scale: no running text below 13 px
- Put a shimmering golden stage behind Pro subscribers, and sell the store colours in the editor with an animated star and the price in the information bar
- Show face and name on the progress page's profile card, with the look editor behind a button

### Improved
- Check bundle and pack budgets in CI, and load the reading catalogue on the home page only while a text is in progress (home 489 → 320 KB gzip)
- Move customising onto the progress page with the colour bundles; WordCircle Pro sits with the streak once signed in with Telegram

### Fixed
- Use logical start and end spacing, borders and mirrored arrows in the right-to-left interface, kept by a guard test
- Turn the extra word lists into real stories in every level and reply to whoever spoke last
- Restore the Persian, Arabic and story loader texts that were saved as question marks
- Build grammar sentences that fit their noun (people, things, everything else) and follow the interface language in the headings and task lines

## 2026-11-10

A store for Telegram Stars with WordCircle Pro, and speech models on the device.

### New
- Streaks across every mode, a selectable daily goal and progress ring.
- Today coach card, session recaps and continue cards.
- Unified review ledger with a Repeat hub.
- Milestones, weekly recap and ten achievements.
- Reminders capped at one per day, with streak freezes and repair.
- Shared word audio for Learn and Listen; learner avatar in the stories.
- Short-sentence and full-text writing with on-device grading.
- Dates, times and numbers follow the learned language; Settings → "Format like" switches back to the app language, with calendar and digit choices for Persian and Arabic.
- Spoken forms for German and English numbers, ordinals and clock times.
- Typed grammar-feature taxonomy and branded domain ids as the base for per-feature progress.
- Version row in Settings and a "What's new" page listing every release offline.
- Schedule reviews with FSRS-5; older entries keep their due dates
- Record every answer in an on-device learning event log
- Offer updates in a bottom sheet with a link to what's new
- Build release notes from feat and fix commits, leaving out docs and chore
- Show changelog entries as bullets under separate feature and fix headings
- Build a level ladder and per-skill readiness overview from scheduler states and events
- Choose a target exam for weighted readiness
- Show readiness ranges, the level ladder, known words and frequent mistakes
- Draw three new face shapes, five eye styles and five noses
- Unlock the new faces, eyes and noses with eight long-road achievements and per-language practice
- Tag activity with its learning language
- Focus the progress page on the selected learning language
- Install updates automatically with a joyful Lilith instead of asking
- Pick the unseen releases' features and fixes for the what's new sheet
- Celebrate each update with a what's new sheet, confetti and a bouncing Lilith
- Introduce Mia, Tom and Lilith with an animated welcome flow, and let Lilith stroll between them on a walk cycle
- Add a yes/no vocabulary placement model with invented words, then an adaptive placement exam with meaning, article and grammar questions and guessing-corrected scoring
- Store placements as four-weekly checkpoints spaced by the daily word goal, with a trend and the next due date
- Keep a weekly snapshot of level mastery and forecast when 80 % of the level will be known
- Rebuild the progress page around exam preparation: a readiness ring, next steps, skill tiles, the level ladder and a step-by-step readiness explanation with the learner's own numbers
- Name the grammar features each German prompt tests, label them in German and English, log tested and wrong answers, track accuracy per feature, and plan a session for the weakest feature from the home screen
- Distinguish a downloaded model from one loaded into memory with badges, and always grade writing with the on-device model, asking for its download before the first grade
- Add one progress component for downloads, loading into memory and updates, with Lilith walking around the word and story loaders
- Add a fire to the what's new sheet's go button
- Add a scripted dialogue engine with topics per partner, word questions and rule-checked answers in all seven languages, with reply suggestions and a with-or-without-AI switch once a model is there
- Grade writing by rules without downloading the AI model
- Play Telegram group games: open Wordle, Hangman and vocabulary rounds from a group session, post every round to the group's scoreboard and ask for the boards with `/top`
- Sign a device in to its Telegram account through a one-time bot link, from settings or the save-your-progress hint, and out again
- Add `/version` to the bot, with the app version and a link to its changelog entry
- Redesign settings as four folding cards with one-line summaries, shared row and segmented controls, and a device card with a real WebGPU check (device plus a compute shader) before the first on-device model
- Add false friends for learners coming from Russian, Ukrainian, Portuguese, English and German, with meanings in the learner's language
- Run the word-order mode on a sentence builder that builds correct German and English sentences from a checked lexicon
- Celebrate unlocks with a badge, rays, confetti and a one-tap way to wear the new item, and open game tutorials over the running round with game settings in a bottom sheet
- Show quiz counters, scores, recap minutes and ETAs in the learner's number format
- Sell character items, sets and a Pro subscription for Telegram Stars, with invoice links and payment records on the server, checked and booked by the bot
- Let WordCircle Pro forgive one missed day a week before a freeze is used, on the device and on the server
- Add the store's six colours as character items, with a page to try them on
- Run Supertonic 3 voices on the device for every language the app teaches, with ten named voices on WebGPU or WebAssembly
- Add Kokoro's 28 English voices and Kitten TTS's 8 voices (25 MB) through one StyleTTS 2 worker
- Describe every engine fully in the registry (name, tier, footprint, licence, named voices) and list voice models like the chat models
- Add an offline dictionary of the learning language: search words, forms and meanings across all levels, German cases and compound parts, listen and add to review
- Drill clock times, dates, numbers and prices in German and English every other card, and read clock times and euro prices in German texts the way people say them
- Set a goal date for the level and see whether the forecast gets there in time
- Show an offline pill, disable network-only buttons while offline and audit what works without a connection
- Prepare story audio as a background job that outlives the page
- Format reminders and Telegram numbers with the learner's digit choice
- Reward ten friends joined through the invite link with an exclusive Telegram-blue top, announced in Telegram

### Improved
- Ask before large downloads on mobile data or with data saver on
- Check that every locale matches the German keys and placeholders
- Run every worker (WAV encoder, voices, on-device LLM) on one typed request/reply protocol
- Validate every `api/` reply with Valibot through one typed fetch client, and port the server functions to TypeScript
- Snapshot a v1.0.0 learner's local data and test that the current readers keep it
- Make the start page more joyful: drifting letter tiles, a waving title, a hopping cast, cards that pop in and wiggly icons
- Link the update sheet to its changelog entry
- Log writing scores, hangman rounds, circle words, Wordle rounds and the words used in conversation as learning events

### Fixed
- Define every German word and correct mistyped, misspelled and inflected headwords
- Correct the spelling of entstehen in a B2 story
- Show wrong answers in red instead of greyed out, in texts, stories and quizzes
- Translate the empty Telegram share text in four locales
- Decline weak masculine nouns, drop doubled adjective endings and keep verb examples right for every person
- Keep the day after a sync by accepting `sentence_completed` in the streak endpoint, and keep `best_streak` a number when an event leaves it unset
- Keep the game toolbar clear of Telegram's header
- Remove VoxCPM, which never loaded in a stock browser runtime; its setting falls back to Piper and its 1.6 GB cache is freed
- Serve Web Push from one serverless function so a deployment stays within the plan's function limit
