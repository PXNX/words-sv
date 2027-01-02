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

### New

#### voice

- TinyASR joins the speech recognizers: a small on-device model for all app languages (30–39 MB per language pack, chosen in the settings; the browser's recognizer stays the default)

#### stories

- Many more English stories across every level (at least sixteen per level), from everyday life and small mysteries to community projects and debates, plus 42 new German stories
- English reading texts for every level, from an everyday story at A1 to an essay at C2, each with questions and key words
- Six more English stories with varied genres and question counts, from a fable at A1 to a museum debate at C2
- Over a hundred new hand-checked German and English word-order sentences and a larger generated sentence pool, so the Satzbau rounds keep offering new material

#### app

- The version history page is back at `/changelog`, linked from the settings with a New badge when a release has not been opened yet; the What's New sheet stays brief with up to three shortened feature lines and a link to the full history
- The admin statistics page is auth gated: it shows no dashboard controls or data until the server confirms the device is linked to an admin Telegram account, with separate checking, denied and retry screens and a noindex tag

#### home

- The fixed Word of the Day card is back on the home page: one word per day with its article, pronunciation, explanation, review button and dictionary link

#### progress

- Exam readiness is back on the progress page: per-skill readiness, today's next steps, the level ladder with checkpoints and a goal date, now following language and level changes and counting skills without answers as not ready yet instead of assuming 50 %
- Invite rewards are back on the profile: invited friends, the progress bar toward the exclusive Telegram-blue top and the Pro reward hint for every five friends

#### learning

- Achievements are back on the progress page: all twenty badges with meters, the character item each one unlocks, and earned badges kept even after the activity log moves on
- The learning style picker is back in the settings: choose a bit of everything, listening, pictures and colours, reading and writing, or trying and building, and the daily mix and word quiz follow that choice
- Scribble only counts as language practice in single-player rounds with Lilith; guesses while a friend or the group draws are not logged as learning progress or missed words
- Grammar now works in every learning language: grammar topics cover French, Italian, Spanish, Portuguese, Russian, Ukrainian, Greek, Arabic, Persian, Japanese and Chinese with rules, examples and practice rounds, and the grammar fill mode has gap-fill items in every language (including Greek articles and hand-checked sentences)
- False friends is much deeper: every learning language and source set now has at least 20 pairs, with many new German–English, English–German, Portuguese, Russian, Ukrainian, Greek, Arabic, Persian, Japanese and Chinese traps and explanations
- The Everyday mode now works for every learning language, with colours, animals, numbers and prepositions in that language and meaning options in the interface language
- The German C2 vocabulary pack now has 79 words instead of 3
- More hand-checked English Satzbau sentences at A2–C2, including want to / would like to modal rounds and dative sentences with time phrases

### Improved

#### layout

- The whole app now follows one mobile-first layout system: hub pages share a consistent editorial header, content width and bottom dock (now also on insights, voices, legal and version history pages), settings has a profile sidebar on wide screens, the home page keeps the daily plan beside the exercise filters and cards, and all learning and game modes use consistent gutters, top clearance and centered controls
- Small-phone fixes: the home greeting and cast stack on the narrowest screens, the first-start welcome keeps its title, text, start button and cast inside the card at 320 px, long grammar topic words wrap instead of clipping, the bottom dock labels fit at 320 px, and the weekly recap and word list cards on the progress page keep their inner padding

#### app

- Every interface language now carries the complete message catalogue instead of falling back to German for missing keys
- Removed decorative and duplicate learner UI: the non-interactive home mix preview, the repeat card deck and week forecast, the dictionary random dice, the personal-best shelf, the profile gift, the insights content-flag console, and the developer docs pages
- Mode cards now hide when they have no content for the chosen learning language, with route guards; mock-test practice links point to the matching practice modes; Circle and Definitions keep separate saved rounds and tutorials; Scribble rounds count in the learning log; reading no longer mass-marks every key word
- Per-mode voice and model sheets stay only in conversation and writing, with a direct link to all voices and models

#### mobile

- Controls across the app are easier to reach on a phone: grammar answers sit at the bottom of the screen with the exercise card centered above them and stay still when the verdict appears, and buttons, chips, inputs, settings options, tutorial dots, conversation controls and game tools have larger touch targets with safe-area padding

#### learning

- Satzbau rounds are more balanced across sentence structures, use only hand-checked sentences at C1 and C2, and a new round no longer repeats the previous one's cards when there are enough others; on a keyboard, multi-digit tile numbers pick tiles past 9

#### voice

- The AI and voices page is simpler for beginners: the everyday voice choices come first, extra voices and online AI settings fold away, technical model names and numbers are hidden, and the device check is back with a plain-language result, a speed check, a retry button and optional technical details
- TinyASR now asks before its first model download even on Wi-Fi, shows the actual remaining download size, and displays recognition errors in the speaking modes instead of failing silently
- Choosing Bark for a language other than English uses the on-device TinyASR first when available, each new TinyASR language pack asks before downloading even after an earlier approval, and the speaking modes show TinyASR download progress while a pack loads
- The TinyASR card in the AI settings lists every cached language pack and deletes each one on its own

#### home

- The home page has a new editorial layout: a warm header with your language and level, a focused daily plan beside clearer exercise cards, and calmer skill filters
- Lilith and the cast are back on the home header, with petting by tap or a longer hold for hearts

#### play

- A new item for your character waits until the round, the test or the match is over instead of covering an open card, and several new items come one after the other
- The news about an update waits until you are on a menu page, so a link into a game or a lesson starts right away

#### learning

- In stories everybody stands bigger and closer on the stage, which leaves more room for the dialogue
- The waiting screen in Listen is a small card instead of a tall empty one
- Grammar, everyday phrases, pairs, taboo and the conversation lie on the same warm paper as every other page

### Fixed

#### layout

- Onboarding on small phones no longer clips the friend step's buttons or pushes the character picker's Continue button below the fold, and its headings no longer show a stray focus outline

#### stories

- English stories now call the character Grandma and use English animal sounds instead of the German Oma, Muh and Miau
- Fixed grammar, logic and narration errors in several German and English stories, including duplicate titles and a sentence that described the learner from outside the story
- Stories with Kumar no longer address the learner by a placeholder that collides with Kumar's name when the learner plays Kumar with their own character
- Removed the 29 short legacy base stories that consisted mainly of word-list filler; every remaining story has a full narrative and the shared base stories stay
- Replaced obviously absurd reply options in several stories with plausible wrong answers
- Story checks now cover the whole corpus: minimum length, unique German and English titles, story structure and filler lines, with the 29 legacy short base stories kept on an explicit list

#### learning

- Word-order exercises no longer drop an adjective after "weil" or build implausible modal and "happy because" sentences or awkward negation and dative orders, and accept more valid fronted word orders
- Corrected several unnatural hand-checked sentences in German and English word-order rounds
- Clarified 13 German vocabulary definitions that repeated the word they explain, and removed repeated question prompts across stories

#### voice

- A failed, aborted or stalled TinyASR attempt now cancels its queued work and resets cleanly, downloaded model files are verified against their pinned hashes before use, and a worker crash or timeout loads the next attempt from a clean state

#### home

- The compass icon in the Today card stays still instead of pulsing and bobbing
- The letters above the group picture are no longer cut off on wide screens

#### play

- Lilith's words in Hangman are no longer cut off at the edge of the stage on a phone

#### learning

- The title of a reading text keeps its distance from the top edge and the round buttons
- In the conversation the round buttons no longer lie on the card of the person you talk to
- The letters quiz no longer shows the answers beside it on wide screens
- The writing sheet and its goals use the full width of the screen again instead of a narrow strip
- Brown labels are readable in the dark: the word in the gap of a test question, "Today you meet" in the conversation, the small headings in reading and more

## 2026-12-23

Rounds across every learning mode, a grammar topic path, and live rooms with new voices

### New

#### play

- Play together: open a room, share the code or the link, and up to eight people play live, with no account. Race each other in Wordle, Hangman, Anagram, Pairs, Circle or the new Word duel, or take turns drawing in Scribble and describing in Taboo while the others guess
- Everybody's score, progress and reactions show live, a podium closes each match, and a rematch is one tap away
- Every game that can be played together has a button for it, next to its tutorial and settings
- The crossword keeps real words that fit the wheel but not the grid as bonus words, each worth points
- Pairs plays a warm-up and two bigger boards in a round, and a wrong turn right after a card was open counts as a slip, not as exploring

#### learning

- The listening lab plays rounds of eight sentences in noisy places: type what you hear and the hidden word tiles open one by one
- After a story in Listen, a few questions check what you understood
- Grammar has a topic path from the first articles to B1: every topic opens with its rule page and examples, then a round on the same exercise page
- The placement test shows the levels as a flight of stairs, with Lilith climbing to your step
- A mock test ends with a report: stars, the total against the pass mark and a line per part with its own minimum
- The repeat page shows the due words as a deck to leaf through and the coming week as small stacks
- Writing tasks show their goals while you type and a ruler that fills up with every word; a finished text can be improved and written again
- The progress page keeps your best round of every exercise on a record shelf, the top three with a medal

#### site

- Documentation in the app: a Documentation entry in the settings opens the project's technical pages (voice engines, offline use, experiments, right-to-left, TTS research) as readable pages

#### voices

- Woof joins the story voices for English: Conway Research's small two-voice model (Juno, Mira) runs on your device and reads numbers, dates and symbols the way people say them
- Bark speech recognition: the speaking exercises can now hear you with Conway Research's Underdog Bark 3.0, an English model that runs entirely on your device and works offline (chosen in the settings, ~685 MB once); the browser's own recognizer stays the default
- Kartoffel-TinyVoca joins the story voices for German: recorded German lines in three versions (v0.4, v0.5, v0.6, picked in the voice settings), with Piper speaking everything not recorded
- Recorded voices now play whole stories and every vocabulary word: English stories and words in Kokoro's voice, German words in Kartoffel's, so the word exercises need no generation for them
- A recorded story always plays the same version; its random details no longer change between playthroughs

#### data

- German vocabulary grows by more than 1300 words across all levels, taken from the GerVLPro CEFR lists, each with a definition, article and word type

#### ai

- Pack of Pups (Loyal AI's local model) is suggested in the cloud model settings, with a note and a link to its page

#### ui

- Listen buttons in the vocabulary quiz, the mock test and the placement test show dancing bars while their audio plays

### Improved

#### learning

- Vocabulary rounds count points: right answers in a row build a combo that pays more and sounds higher each time, and the round ends with up to three stars and your best result to beat
- Shadowing, speaking and pronunciation come in short rounds with points, too, and without a microphone you rate yourself
- Questions about reading texts and stories earn points, and each text ends with a result
- Listen shows the place of the story and its people while it plays
- While the voice records its words for the first time, Lilith takes a walk over the hills
- The script trainer teaches an alphabet in sheets of ten letters, each sheet with its own quiz
- A grammar round brings missed cards back a few cards later and ends with the missed ones solved

#### play

- Wordle's tiles grow with the screen instead of staying small on phones
- The scrambled word is a round now: five words, a hint, a shuffle and a result with stars
- Taboo is a round, and an explanation is judged while it is still being typed
- Hangman is a round with hints, points and a result at the end
- The everyday mode deals ten cards with pictures and scenes: animals and colours are answered by their picture
- Wordle shows a combo for words solved in a row and, at the result, how many tries earlier words of that length took
- Scribble shows a combo for drawings guessed in a row

#### voices

- Voice engines start faster: the ONNX runtime they run on is shaken down to the code the voice models actually use, about 60 % smaller to download and compile before the first line

#### app

- Story, reading and conversation screens load much less up front, and updates download only what changed
- Voices and the on-device chat model free their memory after a few idle minutes
- Smoother scrolling on phones and quicker answer sounds
- Answers sync in batches instead of one request per answer, so practising uses less data and battery
- The learning modes drop their hand-drawn scenery, so the exercise stays in focus
- The studios, exam hall and story scenes go too, leaving the characters and the text

### Fixed

#### learning

- A vocabulary round with many wrong answers no longer pushes the page wider than the phone
- The home button no longer covers the heading in shadowing, speaking and the listening lab
- The waiting screen of a story is readable again and shows the time left in whole seconds

#### app

- The dictionary, word of the day and mock test recover from a failed load instead of hanging
- The dictionary opens your own level from the start, and its level chips are easier to tap
- Wordle no longer swaps the word during the win celebration
- A paid streak freeze no longer marks the new day as already done
- A Stars-bought freeze stays used once it bridged a missed day instead of coming back at the next start
- Streak nudges speak of one day in the singular
- Pronunciation shows a clear message with a retry when the microphone is blocked
- The weekly recap names this week's hardest word instead of an old favourite
- Documentation lists show their markers again
- The join card is centred, and the admin page keeps clear of the home button
- The version history keeps its section headings in place while scrolling

#### audio

- Story and word audio now plays in webviews that start sound only inside a tap (Telegram's Mini App on iOS, for one): the audio context is unlocked on the first tap instead of staying suspended and silently dropping every line
- The Piper voice worker keeps speaking where the browser blocks its cache, and the webkit-prefixed audio context of older Safari is accepted

#### security

- Personal API keys stay on the device and are no longer synced
- Telegram sign-in links expire after 15 minutes and can't silently move a device to another account

#### languages

- The script trainer is no longer offered for Chinese

## 2026-12-12

A visual pass over the learning screens, sturdier desktop input, and a lighter first load

### New

#### ui

- Expand the visual experience of the learning screens

#### languages

- More words and reading texts for every language

### Improved

#### app

- Load on-demand overlays after the page is up

### Fixed

#### app

- Make desktop input work across the learning screens
- Wire the name field's Escape key and tidy the memory map counter
- Finish the desktop audit fixes

#### games

- Fix desktop input and layout in the word games

#### insights

- Give the hours unit a message and refresh the size budgets

## 2026-12-11

Thirteen languages in their own scripts, a richer look for the word games, and Chinese can play them

### New

#### games

- Give the word games a richer visual stage

#### languages

- Teach thirteen languages with their own scripts
- Round out the new languages with content and full coverage

### Fixed

#### hangman

- Let two-character Chinese words be played

## 2026-12-09

Settings, profile, friends, legal pages and the AI page get their finished shape

### New

#### home

- Lead the day card with the next step and drop the duplicate due row and time goal

#### admin

- Gate the stats dashboard on the admin role only and move it to /admin

#### privacy

- Disclose the usage statistics, let learners turn them off and delete rows after 13 months

#### invite

- Show friends who invites them and give them 3 days of Pro for joining

#### legal

- Write the legal pages in English and cover Pro and Stars purchases in the terms

#### settings

- Group the everyday settings plainly and move voices and AI models to their own page
- Tidy the settings, the Stars buttons and language loading
- Load a level before switching, with a spinner and ring on the target

#### friends

- Open the cards of the people you play with and add them as friends

#### progress

- Drop the recap share and the one-time streak shield

#### ai

- Plain AI page, Qwen4 in the cloud and visible level loading
- Card layout, a device benchmark and Edge voices with an Azure key

#### profile

- Give Pro members a gold profile card and show 75 / 30 days on the Pro button
- Share a friend link that adds both sides as friends

### Fixed

#### stats

- Send day totals once, keep the larger value on the server and lock the admin view to its own secret

#### profile

- Route shared profile links to the generated profile page on Vercel
- Return the stored share code after a racing first publish
- Name the invite page link after what it adds instead of repeating the card heading

#### home

- Offer only rounds with real progress to resume
- Mark only later modes as new, track grammar visits by mode, catch skipped round milestones and fill the tablet layout
- Clear Lilith's press and hearts timers when leaving

#### streak

- Show one sign-in in the missed-day sheet instead of one per offer
- Restore the dark flame disc and glow only on qualified days

#### grammar

- Show topic practice in the learned language, keep notes wrapping and let focused buttons take Enter

#### reading

- Answer number keys in the order the questions and options are shown

#### listening-lab

- Score once per sentence, count each word once and close the audio context

#### speaking

- Show prompts in the learned language and score one whole-word transcript per attempt

#### shadowing

- Grade near misses as close and stop speech when leaving

#### placement

- Cancel the reveal timer when Enter moves on first

#### mock

- Reset the time-up notice, skip the hidden option on keys, use the learned language for starters and stop double transcripts

#### conversation

- Compare echoes without punctuation, keep barge-in alive and restore the toolbar

#### scribble

- Number keys pick a word only while the choice card shows

#### pairs

- Clear the flip-back timer on a new round and on leaving

#### invite

- Label the copy button as copying

#### settings

- Keep the accepted terms ticked and translate the consent sentence on language switch
- Label the second profile row as the invite shortcut it is and jump to that section

#### dictionary

- Pick the word of the day from its best tier so missed words come first
- Open words linked from the same page, show the word of the day in its spelling and space the section headings

#### rtl

- Nudge the continue rows and profile links toward the reading direction

#### progress

- One store sign-in, room for the coach heading on phones and a memory-map detail that stays in view

#### repeat

- Count due words from one source so home, repeat, the coach and the due session agree

#### legal

- Cover donations in the terms again and point comments at the Rust bot

#### friends

- Keep sessions for scoreboard cards and answer friends in mock mode

#### audio

- Say that voice downloads bring the model and the audio is generated afterwards

#### app

- Paint a boot screen before the scripts and reload only when it can't interrupt

## 2026-12-08

The profile page and the shop are trimmed to what is left

### New

#### profile

- Change the name and look on the profile page only
- Drop the round character previews from the profile page
- Keep only the name and look editors on the profile page

#### settings

- Drop the shop link and the tutorials-again entry

## 2026-12-07

A profile page, timed mock exams and audio-to-audio conversations

### New

#### changelog

- Keep the changelog and version history by UTC day
- Show the day's date and summary on folded entries

#### settings

- Drop the friends block from settings now that the profile page owns it
- Stagger the sections in with the shared entrance utility
- Back up and restore the learner's data as one file
- Offer to show the game tutorials again
- Walk the model lists with the arrow keys
- Say which languages each voice engine speaks

#### conversation

- Add an audio-to-audio mode with barge-in and a saved audio preference
- Let the learner pick who to talk to
- Start with Enter and stop voice or mic with Escape

#### mock

- Time each exam section like the real test, report the time and celebrate a pass
- Draw comprehension questions and options in a fresh order
- Show recent attempts and the trend on the exam intro
- Take the exam from the keyboard on desktop
- Say how ready the result says you are
- Animate the result bars and the score badge in
- Make the level picker a real radio group
- Offer a quick version of the exam
- Remember the chosen exam length

#### reading

- Shuffle questions and options on every visit
- Show per-text progress in the shelf
- Answer the next open question from the keyboard
- Settle a right answer and shake a wrong one in reading and stories

#### app

- Word of the day, language levels and an invite page, with more room on larger screens
- Stagger the store, profile and invite cards in and rename the share section

#### home

- Flip the word of the day to reveal its meaning
- Keep Lilith's purr under reduced motion, stop only ambient motion
- Make the channel chips a real radio group

#### profile

- Share the identity card as text
- Keep the look editor open instead of toggling it
- Require accepting the terms before signing in and add a Widerruf page
- Publish and open shared profiles at /profile/<code>
- Celebrate a newly reached language level
- Achievements on the profile, streak on progress, no profile preview
- Let the achievements span the profile grid
- Offer the placement test when no level is known yet
- Settle the invite steps in

#### grammar

- Shuffle the practice choices so the right answer moves
- Order sentence words from the keyboard on desktop
- Add three English topics with practice
- Practise a topic from the keyboard
- Add two German topics and guard the topic content
- Settle the topic cards in
- Add the two-way prepositions topic

#### story

- Celebrate the first finish of a story
- Play stories from the keyboard

#### listen

- Add a 15-second rewind and translate the player controls

#### vocab

- Answer and continue from the keyboard on desktop
- Settle a right answer and shake a wrong one

#### dictionary

- Walk the results with the arrow keys and open one with Enter
- Move the word of the day onto the dictionary page
- Add the word of the day to the review queue
- Prefer due words for the word of the day
- Use the desktop width and hide the word of the day while searching
- Open a random word with one tap and link the Widerruf page
- Browse the dictionary by level
- Let the browsed words fly in like the search hits
- Move the level chips with the arrow keys

#### pairs

- Walk the card board with the arrow keys

#### circle

- Walk the board with the arrow keys in definitions mode

#### alltag

- Answer and continue from the keyboard on desktop
- Translate the drill's title, lead and prompts

#### server

- Opt-in public profiles under a random share code

#### store

- Show the Pro days left and link the shared profile from invites
- Add a shop page gathering every purchase
- Ask for sign-in once for the whole shop
- Lift and settle the shop cards under the pointer

#### placement

- Answer the exam from the keyboard

#### script

- Learn the script from the keyboard
- Walk the letter cards with the arrow keys
- Turn the empty state into a card with a way to the languages

#### pronunciation

- Translate every label and status line
- Add keyboard shortcuts for the sample, mic, next word and meaning

#### listening-lab

- Add keyboard shortcuts for playback and checking

#### speaking

- Add keyboard shortcuts for listening, the mic and the next prompt

#### scribble

- Make the timing choices a real arrow-key radio group
- Answer the guess options from the keyboard
- Arrow keys on the drawing colours and sizes
- Keyboard for the group round times and word choices

#### sentence

- Submit a text with Ctrl or Cmd and Enter

#### progress

- Grow the week's bars in
- Cascade the achievement badges in

#### repeat

- Settle the review groups in
- Open a due word in the dictionary
- Show the gender of due words

#### insights

- Lay the panels out in two columns on desktop
- Open a flagged word in the dictionary and cascade the flags

#### shadowing

- Add keyboard shortcuts for hearing, the mic and the next sentence

### Improved

#### app

- Load the voice engine registry only when needed

### Fixed

#### app

- Remove unused variables and type the story sound helpers
- Remove unused variables and type the mock database parameters

#### server

- A comma operator hid a streak merge; clear the remaining lint findings

#### release

- Curated changelog entries win over derived commit entries

#### profile

- Remember the shared profile code so it can be stopped after a reload

#### conversation

- Prepare the voice lazily and catch page failures in a boundary

#### settings

- Number the sections in their real order for the stagger

#### progress

- Make the memory map cells touchable

#### dark-mode

- Keep accents, hints and status colors readable on the dark background

#### a11y

- Darken the muted hint text and keep it readable in dark mode

## 2026-12-06

Polish for home and streak.

### New

#### home

- Show today accuracy on home
- Animate accuracy badge pop-in
- Bounce goal label when daily goal reached
- Add playful hover lift to today card
- Playful hover lift on mix cards
- Add gentle bob to today card icon
- Gentle pulse for high accuracy badge
- Playful hover pop on tricky word chips
- Gentle pulse on new mode badges
- Pop the today start pill on hover
- Tactile press feedback on mix cards
- Subtle hover on due review row
- Subtle hover highlight on tricky words row
- Springy hover on tricky word chips
- Celebrate completed daily mix count
- Playful tilt on game card hover
- Playful hover lift on profile avatar
- Playful hover lift on channel chips
- Nudge continue arrows on hover
- Playful wiggle on mix step icons hover
- Gentle pulse on due badges
- Celebrate completing daily mix
- Smooth accuracy badge color transition
- Smooth hover color on legal links
- Lift game cards with shadow on hover
- Pulse today card when no practice yet
- Celebrate round milestones with confetti
- Lift due review row on hover
- Heartbeat today icon when no practice yet
- Playful wiggle on surprise icon hover
- Ring pop on completed mix icons
- Lift mix steps with stronger shadow on hover
- Playful hover on goal label
- Bounce start button on today card hover
- Glow pulse on goal done label
- Lilith hover wiggle
- Playful tilt on family characters hover
- Press feedback on game cards
- Pop-in animation for due badge
- Bouncier mix count pop
- Playful hover on tricky chips and continue detail
- Pulse selected channel chip shadow
- Nudge continue rows on hover
- Playful hover on accuracy badge
- Wiggle milestone trophy on hover
- Wiggle new badges on card hover
- Warm glow on today card hover
- Hover polish for today card and mix count
- Accent color on surprise hover
- Animate channel chip dots on hover
- Accent continue label on hover
- Scale today title on hover

#### streak

- Playful wiggle on flame hover
- Playful hover scale on collect button
- Lift streak link on hover
- Playful hover scale on freeze badge
- Intensify flame animation for long streaks
- Press feedback on collect button
- Glow pulse on today streak dot
- Icy glow on freeze badge hover
- Playful hover on best streak badge
- Playful hover on week dots

#### settings

- Move the Pro gift card to the friends section
- Move the legal links into the about section

#### profile

- Add a dedicated profile page with streak, avatar editor and friends

### Fixed

#### home/streak

- Resolve animation conflicts and regressions from polish commits

#### seo

- Describe the profile and insights admin routes and rewrite them on Vercel

#### i18n

- Keep message keys snake_case so the lazy messages find them

#### rtl

- Use logical properties for text alignment and margins

## 2026-12-05

Quick practice card for tricky words on the home screen.

### New

#### assessment

- Add exam realism, weakness focus, and kind hints

#### bot

- Port telegram bot from python to rust

#### feedback

- Make confetti burst use gravity physics

#### home

- Add surprise me mode picker
- Add animated daily learning goal progress
- Show due review words nudge
- Celebrate daily goal with confetti burst
- Celebrate streak milestones with confetti
- Show new badges on unvisited modes
- Add tricky words quick practice card

#### wordle

- Add win combo streak badge

#### stats

- Add learning telemetry and admin usage dashboard

#### hangman

- Add win combo streak badge

#### anagram

- Add win combo streak badge

#### pairs

- Add win combo streak badge

#### taboo

- Add win combo streak badge

### Fixed

#### learning

- Repair type errors in oral and game modes

#### voices

- Show download speed for tts model progress

#### models

- Unify llm download progress details

#### settings

- Allow selecting models before download

#### wordle

- Use fluent-emoji icon for combo badge

#### home

- Show due review nudge when vocab pool not loaded

## 2026-12-04

Speaking prompts, deeper grammar topics, and adjustable listening noise

### New

#### pairs

- Add pairs memory match game
- Add subtle card entrance animation

#### bot-api

- Add Rust REST service for bot logic
- Add Python client for Rust bot-api service
- Add lang and bridge payload parse endpoints

#### learning

- Add grammar topics, shadowing, and listening lab modes

#### grammar

- Deepen grammar topics with six more detailed drills
- Add subtle progress bar to topic practice

#### listening

- Add adjustable noise level to listening lab
- Add slow playback to listening lab
- Add subtle playing equalizer animation

#### oral

- Add speaking prompts mode with keyword feedback
- Add subtle keyword highlight transition

#### ui

- Add subtle animations and button micro-interactions
- Soften panel transitions for subtle polish

## 2026-12-03

A new Anagram game and more joyful win celebrations.

### New

#### wordle

- Bounce winning row and burst confetti on win

#### hangman

- Burst confetti on a won word

#### games

- Burst confetti on circle and taboo wins

#### anagram

- Add anagram word scramble game
- Count anagram wins toward the daily streak
- Add skip button for stuck words

## 2026-11-28

A one-tap daily round, resumable games, a one-minute placement, and Pro for invites

### New

#### today

- One tap starts a ready-made daily round from the start card
- Resume crossword, Wordle, Hangman, speaking and listening rounds from home

#### settings

- A one-minute placement in onboarding sets the starting level

#### store

- One-tap Telegram sign-in instead of a dead-end web store
- Single-use streak freeze bought with Telegram Stars
- Gift WordCircle Pro to a friend with a Telegram link

#### telegram

- Every five invites earn a week of WordCircle Pro

## 2026-11-23

A steadier Scribble lobby, more forgiving word order, a Telegram login you can try without a bot, and a grouped version history.

### New

#### changelog

- Group entries by type and scope

## 2026-11-17

A Telegram login you can try without a bot or a database

### New

#### scribble

- Live game waits for a second player, lists every guess for drawer and guessers, tidier header and a two-tap Leave

#### telegram

- Mock mode for the Telegram login with an in-memory fake database

### Fixed

#### grammar

- Word order accepts more correct orders, e.g. a dass/weil/because clause in front and the natural alternatives of hand-checked sentences
- A rejected word order shows a correct sentence and offers Continue, and Continue always advances

#### scribble

- A closed page drops out of a live game like Leave, and rounds only start with two players there

## 2026-11-16

More English B1 vocabulary, game feedback in the learner's language, and themed error pages.

### New

#### i18n

- Announce games in the learning language, theme error pages and document deployment

#### data

- Cover a TOEFL core at English B1 and fix A1–B1 word types

### Fixed

- Add vocabs and mis fixes

#### scribble

- Either player can leave a live game without stalling the other side

## 2026-11-15

Group games from the bot, a group page for Scribble, and fixes across the app.

### New

#### scribble

- Group rounds live only on the page: guesses, bubbles, revealed letters and the winner, no chat messages, and games shared inline work too
- Group page with faces, guess bubbles, underlined letter slots, a letter reveal switch and a winner card; no other-words or back-to-chat buttons

#### games

- A game opened from Telegram's Play button has no home button

#### bot

- Groups get only game messages: /games posts the games directly, inline results are real games with Play and leaderboard (Scribble too), unregistered games are skipped quietly, and chat replies are no longer Scribble guesses

### Fixed

#### streak

- Count each answer once and keep a streak played offline

#### sync

- Carry a live streak into a device that has not played today

#### conversation

- Retry and the switch to the device model no longer strand the chat

#### listen

- Lower-level stories are no longer generated again on every visit

#### offline

- Keep a newer deployment's page out of this build's cache

#### reminders

- The deadline warning gets through, the weekly recap comes once

#### audio

- Deleting the word audio in the settings really deletes it

#### vocab

- The repair screen names the streak that can be restored, not the best one

#### progress

- Finished achievements stay finished once the activity log rolls over

#### bot

- /start answers in groups, and long emoji names can play

#### script

- A letter that shares its Latin reading is no longer offered as a wrong answer

#### grammar

- A dropped letter no longer passes as a plainly typed umlaut

#### wordle

- A reload keeps the round when the current row is a rejected guess

## 2026-11-14

Learn the Ukrainian script, navigate faster, and get more from OpenRouter.

### New

#### data

- More English B1 definitions
- More English B1 definitions (F to H)
- More English B1 definitions (I to M)
- More English B1 definitions (N to P)
- More English B1 definitions (P to S)
- Finish English B1 definitions
- Finish English A2 definitions
- English B2 to C2 reuse known definitions
- Finish English B2, C1 and C2 definitions
- Add word types to English A1 to B1 entries

#### nav

- Preload likely next destinations ahead of a tap
- Show a progress bar while a tap's page is on its way

#### cloud

- Start with a free OpenRouter model and say so
- Say when OpenRouter answers with a spent usage limit

#### story

- Lilith purrs on every page, not just home

#### home

- Holding Lilith bursts hearts above her head

#### offline

- The update sheet shows how fast the new version downloads

#### script

- Ukrainian alphabet table with Latin transliteration
- A mode to learn the Ukrainian script

#### ui

- Show script words in their letters with a small transliteration

#### conversation

- Explain a failed reply with retry and model-switch actions

### Fixed

#### data

- Avoid repeating the headword in English definitions
- Type English B1 'paid' as adjective

#### voice

- Speak with a rendered voice where the browser lists none

#### nav

- Fall back to the cached page after 1.2s instead of 3.5s

#### offline

- A downloaded model loading into memory no longer reads as downloading

## 2026-11-13

Scribble drawing and Telegram groups, English definitions, and a wider layout.

### New

#### profile

- Put more avatar items behind achievements as bundles

#### pwa

- Raise update popup z-index above all layers

#### settings

- Download voice engines side by side without switching
- Disable model selection when voices/models aren't downloaded
- Put both languages together and name them clearly

#### data

- English A1 words carry definitions
- English A2 words carry definitions
- English B1 words carry definitions (first batch)

#### bot

- Reach the API server directly through WORDS_API_URL
- /games lists the games as inline results with logo and description
- Donations of any amount from 500 Stars (/donate 750)
- Scribble in groups: turns, guesses by reply, points and time-outs
- Adding the bot to a group with ?startgroup=scribble starts Scribble there

#### scribble

- Rules for the drawing game: drawable words, guesses, Lilith's strokes
- Drawing game: Lilith draws and you guess, or draw for a friend
- API posts a group drawing to the chat and opens the round
- Small Invite button with a share menu: Telegram group, Telegram chat or elsewhere
- Lilith draws in colour at three difficulties against a countdown
- Live group rounds on the API server
- Watch the group's drawing live and guess in the app; champion achievements
- The drawer chooses the group round's time (45 s to 3 min), remembered for the group
- Settings for the round time and Lilith's drawing speed

#### store

- Small donate button in the settings with a custom Stars amount from 500

### Fixed

#### settings

- Keep Sign in with Telegram clickable when the status check failed

#### seo

- Link previews resolve icon aliases, so the build no longer fails on brush-rounded

## 2026-11-12

Loads about half as much up front, shows insights from the learner's own activity, and leads the home screen with the streak.

### New

#### app

- Load the interface messages one language at a time: the first visit fetches only the language in use, a switch waits for the next one (shell 316 → 158 KB gzip)
- A credits page names the typefaces, icons, voices, models and software the app builds on, with their licences

#### grammar

- 119 tense gaps with Futur and Konjunktiv I across A2 to C2, and fifty more word-order sentences weighted towards B2 to C2

#### experiments

- On-device A/B assignment, a first experiment on animated rule chains, and a report that compares recall by how a card was shown

#### insights

- A page with the learner's own activity, return rates, modes compared and what pictures and animations did for recall, plus flags for content that looks wrong

#### content

- A QA script walks vocabulary, stories, tense gaps and word-order sentences and fails CI on hard errors

#### streak

- The streak leads the home screen with a big flame and count, the week as marks, and bars for today's goal and the next milestone

#### home

- More room at the top and between the blocks, fewer loose tiles and the mix's hint only before the first step

#### story

- Load the stories and reading texts one level at a time: a story page fetches only the learner's level, lower levels only when they are included (story routes 563 → 226 KB gzip)
- Lilith flicks her tail, twitches an ear and nods when happy while she sits
- The market, the old town, the corner shop, the factory and the classroom get their own scenes

#### profile

- Afro, braids, headscarf and turban as hair choices, kippah and hearing aid as extras, free for everyone

#### settings

- Each model card states itself and offers its one action

### Fixed

#### app

- Quiz pages keep still when an answer lands, and right or wrong is always the sound plus a check on green or a cross on red
- A tutorial card keeps one height across its steps, so its buttons stay put
- Persian and Arabic write the cast's names in their own script and Telegram in Latin throughout, kept by a test
- Words keep their own reading direction inside right-to-left interfaces, and the German dock label fits
- The first run's introduction gets the sheet to itself

#### reading

- Answered questions keep their options in place, the right one green with a check and wrong picks red with a cross

#### stories

- A film night replaces the second library story, the job application asks the learner for advice, and tests guard duplicates and level names

#### insights

- The flag button derives its state instead of copying it in an effect

#### settings

- The segmented control wraps long labels instead of clipping them

#### messages

- Rename camelCase message keys so lazy messages find them again
- Update call sites for the snake_case message keys

## 2026-11-11

Taboo, letter tiles and a home screen that asks words by ear, eye and hand.

### New

#### sentence

- A writing rubric per language level (task, vocabulary, accuracy, coherence) under the full-text grade

#### placement

- A mock test per language level with reading, listening, language and a rubric-scored writing task
- A spoken task in the mock test where the browser transcribes speech, scored with a spoken level rubric
- Reading comprehension in the mock test, questions on one of the level's texts shown beside them

#### progress

- L1 error priors, so a new learner's grammar focus starts where speakers of their first language usually struggle
- Customising opens right on the progress page with the colour bundles as part of it, the store page is gone, and WordCircle Pro sits with the streak when signed in with Telegram
- The profile card shows face and name, the look editor opens on request, and the page reads properly in the dark theme
- A memory map with one tile per word of the level, filled by how well the word is remembered

#### grammar

- Formen, typed verb and adjective forms with partial credit for capitals, umlauts and typos
- Hand-checked gap sentences for Perfekt, Präteritum, Konjunktiv II, passive and genitive in Lücken füllen from A2
- After each case answer a small chain builds itself and shows why: the cue, the case, the form

#### app

- Complete the Persian interface translation
- Complete the Arabic interface translation
- A voice and language-model chooser in the settings sheet of every mode that reads aloud or uses a model
- Voice and model choice in the mode settings sheets as cards like in the settings page
- Design tokens in OKLCH for colours, skills, type and motion, and a shape beside every gender colour
- Letter tiles with a small physics step that can be grabbed and flicked

#### conversation

- Provider router with OpenRouter as an opt-in (own API key) where WebGPU is missing or always, and the chat model chosen per learning language

#### settings

- Device hardware and the GPU check together at the top of voices and models; Web Speech and no language model marked as the defaults

#### streak

- After a missed day a sheet on the start page offers the repair and WordCircle Pro to Telegram learners

#### wordle

- Word length as a row of choices like the language level instead of a dropdown

#### profile

- Colours for Telegram Stars carry an animated star with the price in the editor's information bar, bought right there, and a new Sets category replaces the separate bundles
- A shimmering golden stage with twinkling sparkles behind the character of Pro subscribers

#### taboo

- Rate explanations locally and count Taboo as a streak mode
- Add the Taboo game with a tutorial, offline grading and the definition on skip
- Put Taboo on the home screen and in the progress activity view

#### home

- A home screen with a daily mix for ear, eye and hand, cards coloured and filtered by skill, and a dock for the hub pages

#### vocab

- Pictures for 480 everyday words, and rules for asking a word by meaning, sound, picture, typing, dictation or letter tiles
- The word quiz asks through ear, eye and hand, recalls known words by typing or building them, and follows the learner's chosen style

### Fixed

#### story

- Turn the C1 extra word lists into real stories
- Turn the C2 extra word lists into real stories
- Restore the story loader texts that were saved as question marks in several languages
- Turn the A1 filler word lists into real stories and reply to whoever spoke last
- Turn the A2 filler word lists into real stories and reply to whoever spoke last
- Turn the B1 filler word lists into real stories and reply to whoever spoke last
- Turn the B2 filler word lists into real stories and reply to whoever spoke last
- Turn the C1 filler word lists into real stories
- Turn the C2 filler word lists into real stories

#### app

- Logical start/end spacing, borders and alignment for the right-to-left interface, mirrored arrows, and a guard test
- Replace the corrupted Persian and Arabic loader texts
- Readable text in the dark theme on the dictionary, changelog, progress and writing pages

#### progress

- The customising with bundles and the Pro card on the progress page, left out of the commit that removed the store page

#### grammar

- Generated sentences fit their noun (people, things, everything else), and the headings follow the interface language
- The rule chain's arrow uses a logical inset
- The rule chain's arrow head uses a logical border

## 2026-11-10

A store for Telegram Stars with WordCircle Pro, and speech models on the device.

### New

#### writing

- Grade with the on-device language model
- Always grade with the on-device model and ask for its download before the first grade
- Grade by rules without downloading the AI model, and switch between with and without AI once it is there

#### data

- Merge vocabulary catalogs for all languages

#### types

- Add branded domain ids, assertNever and the typed grammar-feature taxonomy

#### format

- Add learned-language formatters and German/English spoken forms
- Show download sizes and speeds in the learner's number format
- Show quiz counters, scores, recap minutes and ETAs in the learner's number format, and localise the listening progress line

#### settings

- Format dates and numbers like the learned language, with an app-language option
- Show the app version and a bundled What's new page with unseen-release badges
- Show changelog entries as bullets under separate feature and fix headings
- Choose a target exam for weighted readiness
- Show model and voice downloads and loading into memory with the shared progress bar
- Tell a downloaded model apart from one loaded into memory with distinct badges
- Redesign settings as folding, animated sections with one-line summaries, shared row and segmented controls, and a device card with the WebGPU check
- List the voice models like the chat models, with size class, number of voices, where they run and the download for this device

#### release

- Add CalVer versioning, a typed CHANGELOG.md parser and the release script
- Build release notes from feat and fix commits, leaving out docs and chore
- Pick the unseen releases' features and fixes for the what's new sheet
- Celebrate each update with a what's new sheet, confetti and a bouncing Lilith
- Add a fire to the what's new sheet's go button
- Link the full changelog in GitHub release notes

#### review

- Schedule reviews with FSRS-5 and migrate SM-2 entries without moving due dates

#### progress

- Add the append-only learning event log with daily compaction
- Log review answers, reading questions and mode completions as learning events
- Compute coverage, mastery, retained accuracy and readiness ranges per skill
- Build a level ladder and per-skill readiness overview from scheduler states and events
- Show readiness ranges, the level ladder, known words and frequent mistakes
- Tag activity with its learning language
- Focus the progress page on the selected learning language
- Log writing scores and every hangman round as learning events
- Save each placement as a checkpoint and show the trend and when the next is due
- Keep a weekly snapshot of level mastery for forecasts
- Forecast when 80 % of the current level will be known
- Name frequent mistakes by grammar feature, e.g. Kasus · Dativ
- Track accuracy per grammar feature from the event log
- Show when the next checkpoint is due for the chosen daily goal
- Add an exam coach with a readiness ring, next steps, skill tiles and the level ladder
- Rebuild the progress page around exam preparation in the learning language, without milestones
- Validate stored daily aggregates and the sync metadata with Valibot
- Explain step by step how readiness is calculated, with the learner's own numbers per skill
- Open the readiness explanation from a small question-mark button in a bottom sheet instead of a folding card
- Log circle words, wordle rounds and the words used in conversation as learning events
- Set a goal date for the level and see whether the forecast gets there in time

#### pwa

- Offer updates in a bottom sheet with a link to what's new
- Install updates automatically with a joyful Lilith instead of asking
- Report how far a new version's download is while it installs
- Show Lilith walking with the update's real progress, hopping once it is fetched

#### profile

- Draw three new face shapes, five eye styles and five noses
- Unlock the new faces, eyes and noses with eight long-road achievements and per-language practice
- Celebrate unlocks with a badge, rays, confetti and a one-tap way to wear the new item
- Reward ten friends joined through the invite link with an exclusive Telegram-blue top, announced in Telegram
- Add the store's six colours as character items that unlock once bought

#### app

- Add an animated welcome flow that introduces Mia, Tom and Lilith
- Greet first-time learners with the welcome flow instead of plain forms
- Let Lilith stroll between Mia and Tom on the welcome screen
- Open game tutorials over the running round and game settings in a bottom sheet
- Show a one-time "Updated to …" snackbar and always link the update sheet to its changelog entry
- Run a real WebGPU check (device plus a compute shader) once before the first on-device model, and gate the chat model on it
- Make the start page more joyful: drifting letter tiles, a waving title, a hopping cast, cards that pop in and icons that wiggle

#### assessment

- Add a yes/no vocabulary placement model with invented words
- Add the placement test page that sets the learner's level
- Link the placement test from Settings and the progress page
- Store placement results as four-weekly checkpoints with a trend
- Space checkpoints by the daily word goal
- Build real exam questions with guessing-corrected scoring and adaptive levels
- Run the placement test as an adaptive exam with meaning, article and grammar questions
- Listening questions in placements and checkpoints: hear the word, pick its meaning

#### grammar

- Name the grammar features each German prompt tests
- Log wrong grammar answers against the features they test
- Label every grammar feature in German and English
- Record every tested feature, not only the wrong ones
- False friends for learning German and English from Russian, Ukrainian, Portuguese, English and German, with meanings in the learner's language
- Build correct German and English word-order sentences from a checked lexicon
- Run the word-order mode on the sentence builder for German and English

#### today

- Plan a session for the weakest grammar feature
- Suggest practising the weakest grammar feature on the home screen

#### story

- Give Lilith a walk cycle with stepping legs, a bobbing body and a swishing tail
- Move the dialect setting into the stories' and listening's settings sheet

#### offline

- Add one download progress component for downloads, loading into memory and updates
- Ask before large downloads on mobile data or with data saver on
- Warn on mobile data before downloading language models and voice packs
- An offline pill, network-only buttons disabled while offline, and an audit of what works without a connection

#### audio

- Let Lilith really walk around the word and story loaders, with the shared progress bar
- Prepare story audio as a background job that outlives the page, and offer to do something else meanwhile from the story and listening loaders

#### bot

- Add /version with the app version and a link to its changelog entry
- Post WordCircle games in groups with /games, open them from Play with a server session, and show the group's scoreboards with /top
- Check and record WordCircle store payments (items, sets, Pro renewals) through the server

#### workers

- Add a typed request/reply protocol shared by worker clients and workers

#### sync

- Validate every api/ reply with Valibot schemas through one typed fetch client
- Validate the LLM grade JSON and Telegram's initData user with Valibot
- Sign a device in to its Telegram account through a one-time bot link, and sign it out again
- Sign in with Telegram from settings and the save-your-progress hint, and sign out again

#### reminders

- Format the numbers in PWA reminders with the learner's digit choice
- Format the numbers in Telegram and push reminders with the learner's digit choice

#### groups

- Group leagues on the server, with weekly points scored from the streak state
- A /groups page with weekly rankings, invites by link or code, and a home entry

#### games

- Telegram group games on the server: Play sessions for the bot and scores onto the group's scoreboard
- Report Wordle, Hangman and vocabulary rounds to the group's Telegram scoreboard when opened from a group game, with the board after each round

#### conversation

- Add a scripted dialogue engine with topics per partner, word questions and rule-checked answers in all seven languages
- Talk without AI through the scripted dialogue when no model is available, with reply suggestions and a with/without AI switch once it is

#### store

- Sell character items, sets and a Pro subscription for Telegram Stars: catalog, invoice links and payment records on the server
- A /store page with the character editor, Pro and colours to try on and buy with Telegram Stars, linked from the progress page (or the save-progress offer while not signed in)

#### streak

- WordCircle Pro forgives one missed day a week before a freeze is used, on the device and on the server

#### voice

- Supertonic 3 voices on the device for every language the app teaches, ten named voices, WebGPU or WebAssembly
- Kokoro (28 English voices) and Kitten TTS (8 voices, 25 MB) on the device through one StyleTTS 2 worker
- Let the app's WebGPU check decide whether speech models run on WebGPU or WebAssembly

#### dictionary

- An offline dictionary of the learning language: search words, forms and meanings across all levels, German cases and compound parts, listen and add to review
- Open a word from the reading sheet straight in the dictionary

#### alltag

- Drills for clock times, dates, numbers and prices in German and English, every other card

#### listen

- Read clock times and euro prices in German texts the way people say them

### Fixed

#### data

- Restore the directory listing in the catalog presence test
- Define every German word and correct mistyped, misspelled and inflected headwords

#### story

- Correct the spelling of entstehen in a B2 story
- Turn the A2 extra word lists into real stories
- Turn the B1 extra word lists into real stories
- Turn the B2 extra word lists into real stories

#### app

- Translate the empty Telegram share text in four locales
- Move the game toolbar to a thumb-reachable rail clear of Telegram's header
- Close the in-game tutorial from the bottom, away from Telegram's header
- Put the game toolbar back at the top next to the home button, keeping a header strip free in Telegram fullscreen
- Keep space for late lines and answer buttons, centre the audio loaders when alone, and show the store notice as an overlay, so nothing jumps

#### reading

- Show wrong answers in red instead of greyed out, in texts, stories and quizzes

#### sentence

- Accept and store sentence_completed in the streak endpoint, so writing keeps the day after a sync
- Suggest sich anziehen instead of the unidiomatic sich wecken in the morning-routine hint

#### streak

- Keep best_streak a number when an event leaves it unset, instead of storing NaN

#### bot

- Forward the app's sign-in, reminder and invite /start links to the server and reply with the result

#### grammar

- Decline weak masculine nouns, drop doubled adjective endings and keep verb examples right for every person

#### vocab

- Keep the speech status line's space in audio prompts

#### voice

- Remove VoxCPM, which never loaded in a stock browser runtime; its setting falls back to Piper and its 1.6 GB cache is freed

#### push

- Serve the push key and the subscription from one serverless function

## 2026-11-09

A sentence mode, a two-mode writing screen and a spoken word explainer

### New

#### types

- Add the sentence composition mode with a self-graded scorer and prompt pool

#### reading

- Read the tapped word aloud in the word explainer

#### writing

- Split composition into a short-sentence and a full-text mode

### Fixed

#### types

- Finish the strict-mode cleanup and warm the vocabulary cache in the data tests

#### seo

- List the sentence mode in the page metadata and Vercel rewrites

## 2026-11-08

Settings speak German, and every story voice says what it is

### Fixed

#### settings

- Speak German in the settings and describe every story voice

## 2026-11-07

Changes across the app

### Fixed

#### types

- Type the story casts, API endpoints and the Telegram test

## 2026-11-06

Tablet layouts, a guided tutorial, and sturdier voices and downloads

### New

#### home

- Lay the home page out in two columns on landscape tablets, with the cast and daily card in a sticky left column beside the game groups, more cards per row, and a wider sheet on large screens; phones and portrait stay as they were

#### settings

- Unify story voices and conversation models in one Downloads list of identical cards, picking and downloading a voice from its card instead of a separate engine row, with the Recorded and Edge texts translated
- Fill the whole tablet screen instead of a narrow framed sheet with its own scroll box, and flow the setting cards into up to three columns

#### hangman

- Drop the header with level, game name and description, the 'tries left' text the dots already show, and the backspace key that did nothing

#### wordle

- Drop the level, game name and description above the board, keeping Lilith

#### circle

- Drop the install-app button from the game area; the home page already offers it

#### profile

- Unlock character items through every achievement and three high scores (Wordle in two tries, five Hangman wins in a row, forty first-try words), with new hats, shirts and colours drawn for them and hints on how to earn each

#### progress

- Derive minutes per day for the last week, lifetime totals (minutes, days practised, sessions) and the modes played from the activity log, with tests
- Refine the stats with lifetime totals, a minutes-per-day chart for the week, the most played modes, and achievement cards that show the character wearing each badge's reward with a progress bar

#### tutorial

- Add a step-by-step tutorial view with an animated example per step, Back/Next, progress dots, arrow keys and a skip link
- Walk through Wordle, Hangman and the word circle one step at a time with animated examples (tiles turning orange and green, letters filling the slots, a word traced across the wheel and dropping into the grid) before the guided first round

#### bot

- Keep the donation ledger in PostgreSQL instead of a SQLite file, and describe deploying the bot without naming hosts

### Fixed

#### wordle

- Keep the space between the article and the noun in the round's reveal, which Svelte dropped as trailing whitespace inside the article's span

#### vocab

- Keep the space between the coloured article and its noun with an explicit space instead of whitespace before the block end

#### story

- Draw the nearest scene for places without a drawing of their own (market, town, shop, factory, school) instead of crashing the story picture with an undefined sky

#### conversation

- Recover when the GPU device is lost: drop the disposed WebLLM engine, load the model again from the cache and retry the reply once, instead of failing every later reply

#### voice

- Show why a voice download failed on its card and in the console instead of swallowing the error, and fail a VoxCPM load the browser killed (out of memory) instead of leaving it hanging
- Fall back from VoxCPM to Piper where the browser offers no WebGPU adapter instead of downloading 1.6 GB to run on the CPU, and re-download a VoxCPM graph that the cache holds damaged instead of failing with a protobuf error on every try

## 2026-11-05

Physical keyboards in every word game, a merged review ledger, Telegram sync and quieter streaks

### New

#### conversation

- Trim the conversation models to four current ones: Qwen 3.5 at 2B, 4B and 9B and Gemma 4 E2B, recommended per language and size
- Download several conversation models at once: fetch a model's files straight into WebLLM's cache without loading it onto the GPU, with per-model progress, speed, cancel and retry, resuming from shards already fetched

#### settings

- Unify all on-device models in one settings section: story voices (engine, quality, test, dialects) and the conversation model now sit together under Models & storage

#### streak

- Derive a seven-day streak strip and a single gentle nudge line from the streak state, with milestones and a late-day urgency threshold
- Make the daily streak quieter and more rewarding: a slim strip with the count, the last seven days and one gentle line replaces the streak and ember rows; game cards drop the 'counts today' pills and only show a small check once done; a short toast celebrates keeping the streak, brighter on milestones

#### circle

- Keep a revealed circle hint on screen while the player works on it: the idle hint and a tapped definition no longer vanish on the first letter, show as a small line under the current input, and clear once their word is solved
- Slide back onto the previous wheel letter to undo the last one while tracing
- Play with a physical keyboard: letters type in definitions mode and pick wheel bubbles in circle mode, Enter submits a traced word, Backspace takes a letter back and Escape clears; Enter on a focused wheel letter can now submit and Space no longer scrolls the page

#### hangman

- Add pure Hangman rules: playable words limited to letters the keyboard can type (no unwinnable CAFÉ on the German keys), win/loss and wrong-letter counting, physical key mapping and a validated saved-round format, with tests
- Resume an unfinished word after reload, play with the physical keyboard, reveal the word with article and meaning, and give per-letter feedback

#### sync

- Save progress snapshots per Telegram account on the server, pulled and pushed compare-and-set by linked devices, and report whether a device is linked
- Collect the learner's progress from storage and merge it with the account's without losing anything (newest review entries, joined timelines and rewards, newer streak day, higher counters, this device's settings)
- Keep a Telegram-linked device's progress in step with the account: merge the account's progress in at startup and right after linking (reloading once when it brings something new), then save every change, carrying offline progress over on the first save
- Invite unlinked learners to save their progress with Telegram on the progress page and in the settings, and show when it was last saved once linked

#### wordle

- Play with a physical keyboard (letters incl. umlauts, Backspace, Enter for the next word) and keep a rejected guess on the board with a shake, a short buzz and a reason (not in this level, already tried, not enough letters) announced to screen readers, instead of wiping the row
- Turn a checked row tile by tile so its colours appear one letter at a time, and pop each typed letter into its tile; both stay still with reduced motion
- End each round with the answer, its article and meaning and the score once the last row has turned, read each checked row and used key out for screen readers, and name the chosen word length in the subtitle instead of always 'five letters'

### Fixed

#### circle

- Treat a word found again as 'already found' instead of a miss: a gentle note, a short highlight of the word in the grid and a light tick replace the red shake, and retyping a solved word in definitions mode no longer leaves the input stuck on it
- Keep words the on-screen keyboard cannot type (like CAFÉ on the German keys) out of definitions rounds, and don't resume a saved round that contains one
- Import the keyboard layouts with their .js extension like every other #lib import, so the module resolves
- Localize the crossword's screen-reader labels, announce found-word progress, and stop the grid shake and cell pop under reduced motion

#### wordle

- Show green, orange and grey tiles and keys in dark mode, where the neutral dark background used to win over the marks; drop the German ẞ key that could never be part of a word and only pick words the keyboard can type, with tests for scoring, keys and saved rounds
- Add the 'already tried' and 'not enough letters' messages the rejected-guess feedback uses

## 2026-11-04

A model manager, a smarter review scheduler and stories that target weak words

### New

#### voice

- Add VoxCPM2 as an experimental on-device engine (WebGPU worker following the model card's generation loop) with a resumable, chunk-cached downloader for bad connections
- Remove the non-working OmniVoice and NeuTTS sketches and their unused files (see docs/voice-engines.md for why they are not wired in)

#### conversation

- Measure live download speed, starting with the conversation model download
- Rework the conversation mode: random story characters with their own background and story memory, the level from the settings, level vocabulary in the prompt, a playful stage-and-stickers UI, and a place in the stories section
- Let learners pick the conversation model in the settings, from small to large with per-language recommendations, and show what each takes (download, GPU memory, fit warning) and what is in use (GPU, app memory, tokens per second)

#### app

- Add a Models & storage section to the settings: download the selected voices and the conversation model in one place with progress and live speed, see what is stored and how big it is, delete it, and ask the browser to keep downloads
- Make the app usable on bad connections: navigations fall back to the cached page after 3.5 s, and on-demand model workers and the ONNX runtime are kept once fetched
- Make vocabulary and grammar practice stick better: grade answers by speed, re-grade from the rating buttons, colour noun genders, reveal the word and meaning after audio prompts, space missed grammar items, and add subtle card motion and round progress dots

#### review

- Replace the fixed review ladder with an ease-based spaced-repetition scheduler: misses return within minutes, quick answers space further out, slow ones stay close, with stable per-item jitter

#### story

- Target generated stories at the learner's weak spots: weight words by recent misses, lapses, low ease and overdue reviews from every mode, draw them at random by weight for variety, ask articles more when they are a weakness, recall the weakest word at the end, and vary the weather

## 2026-11-03

Talk out loud with an on-device partner, plus rewards, background audio and haptics

### New

#### conversation

- Add conversation mode logic: target word picking, prompt building and word usage tracking
- Add on-device conversation model: WebLLM (Qwen 2.5 1.5B) running in a web worker over WebGPU
- Keep WebLLM inside the conversation worker and out of the offline precache

#### app

- Add conversation mode: talk out loud with an on-device partner around five random words of a chosen level, with a transcript and replay buttons
- Standardize voice engines behind one registry and add Supertonic 2 as an on-device engine in its own worker, with Piper fallback for languages it does not speak and a shared foreground-first queue
- Add haptic feedback across the app (taps, right and wrong answers, wins, rewards) through one haptics module, with Telegram and iOS fallbacks, behind the existing settings switch

#### profile

- Add cosmetic rewards: one avatar item per mode, unlocked by playing that mode really well, with locked tiles in the editor and an unlock pop-up

#### audio

- Keep audio rendering and model downloads running in the background across modes, with a priority queue so foreground speech never waits, WAV encoding in a worker and a corner badge showing background progress

## 2026-10-29

Ninety new German stories, five per level from A1 to C2

### New

#### story

- Add 5 new a1 German vocabulary stories using unused de.a1 words
- Add 5 new a2 German vocabulary stories using unused de.a2 words
- Add 5 new b1 German vocabulary stories using unused de.b1 words
- Add 5 new b2 German vocabulary stories using unused de.b2 words
- Add 5 new c1 German vocabulary stories using unused de.c1 words
- Add 5 new c2 German vocabulary stories using unused de.c2 words
- Add 5 a1 Germany stories using unused vocabulary
- Add 5 a2 Germany stories using unused vocabulary
- Add 5 b1 Germany stories using unused vocabulary
- Add 5 b2 Germany stories using unused vocabulary
- Add 5 c1 Germany stories using unused vocabulary
- Add 5 German stories for level a1 using unused vocabulary
- Add 5 c2 Germany stories using unused vocabulary
- Add 5 German stories for level a2 using unused vocabulary
- Add 5 German stories for level b1 using unused vocabulary
- Add 5 German stories for level b2 using unused vocabulary
- Add 5 German stories for level c1 using unused vocabulary
- Add 5 German stories for level c2 using unused vocabulary

#### app

- Add helper scripts and snippet files for story generation

### Fixed

#### story

- Fix a1-extra3 to include one more unused word
- Fix TypeScript 6.0.3, missing commas in germanStories, build passes

## 2026-10-28

A tiny splash icon and a Telegram-safe layout

### New

#### brand

- Make the splash icon just the logo's circles in one 612-byte path

### Fixed

#### telegram

- Keep the page below Telegram's fullscreen status bar and buttons

## 2026-10-27

Profile and achievements, legal pages, a fullscreen PWA and a smoother listen mode

### New

- Play a bing when audio generation finishes
- Let birds chirp under a blue sky

#### app

- Add two German test messages from local qwen3:8b and document TTS findings
- Add ptb-words: WordCircle bot with Telegram Stars donations and a Serverless donation Mini App

#### listen

- Start a history clip right away when it is tapped
- Chime between audios and carry on with the next clip
- Keep the animated scene in step with the playing audio
- Keep the audio playlist in a stable order
- Describe the new hand-over between audios

#### voice

- Add recorded and Edge voices, shared word bank and loading ETA

#### profile

- Avatar, editable name and achievements on the progress page
- Pick your look in the intro and see yourself in the settings

#### streak

- Daily challenge card with ember rewards on the home screen

#### legal

- Add imprint, privacy and terms pages

#### pwa

- Run the installed app fullscreen without a URL bar

#### bot

- Add /set_cmd to set the bot's profile photo, name, description and short description
- Show /set_cmd in the admin's command menu and open the donation tiers from a start=donate deep link

#### telegram

- Streak reminders from @word_circle_bot and embers for inviting friends
- Take the player's profile from the Mini App launch

#### brand

- Render Mia, Tom and Lilith as a 512px loading icon and the Telegram description picture
- Add a 512px splash icon with Mia, Tom and Lilith inside the splash-safe circle
- Navy background with rings and letter tiles for the Telegram description picture
- Trace the splash icon into a single one-colour path
- Add a light splash icon for the navy background

### Fixed

#### home

- Drop the Wiederholen card and keep the daily card from being overlapped

#### brand

- Merge the splash icon's 45 subpaths into one outline that fills the same under any fill rule
- Shrink the splash icon from 20 KB to 2.2 KB in the shape of Telegram's sample loading icon

## 2026-10-26

A habit loop with a Today coach, recaps and milestones, plus far better story voices

### New

- Let reading, stories, grammar, listening and pronunciation feed the streak
- Add a Today coach to the home screen
- Give every practice session a recap and an undo
- Unify review state in one ledger and add a Repeat hub
- Add learning milestones and a weekly recap
- Add smarter reminders, streak repair and freeze UI
- Finish the habit loop with quick fixes and Lilith moods
- Let every game mode feed the daily streak
- Share naturally spoken words between Learn and Listen
- Move Sonnenuntergang story to A2 and simplify
- Show birds when sky is blue
- In listen mode read only correct answer for questions
- Run the PWA edge-to-edge without a URL bar
- Show voice-download ETA on the story loading screen
- Show an ETA while the story's clips are generated

#### app

- Lazy-load vocabulary per language and auto-track wrong story words

#### story

- Use MLS audiobook model for German cast: 236 distinct clear speakers
- Add pre-recorded character voice playback (Piper-generated MP3s)

#### state

- Add free Microsoft Edge TTS provider (no API key)

#### voice

- Add free TTS providers: Edge TTS, Supertonic 2/3, VoxCPM2, OmniVoice, NeuTTS Air

#### deps

- Add Edge TTS voice build script for character recordings

### Fixed

#### story

- Fix mumbly character voices: use Thorsten Emotional model instead of old Piper 0.2.0 voices

## 2026-10-25

Reading mode, a reworked listen mode and thirty more stories

### New

- Move story voice and dialect controls into a Stories settings section
- Add twelve long-form German stories for listening, politics and science
- Add a reading mode that shows the whole story and all questions at once
- Keep the current story when coming back to stories
- Show more detail and an estimate while story audio loads
- Resume story audio loading where it stopped
- Drop percentage, bar and countdown from the story audio loader
- Add a dedicated reading mode with one written text per level
- Restyle the story audio loader after the listen loading card
- Mark reading words and show their meaning in a bottom sheet
- Explain genitive, number and current case in reading words
- Open character and article sheets while reading
- Show a progress bar and percentage while a story loads
- Hint that marked reading words repeat more often
- Explain every German A1 word

#### story

- Add simple A1 and A2 stories
- Add B1 banker and Tagesschau stories with banker character
- Rework listen mode around one story per session
- Add regional dialect voices and a setting to turn them off
- Read German numbers and Röschen correctly
- Show story scenes in listen history and player
- Show one card per listen story with its level
- Keep story speech in sync with sound effects
- Use high quality Piper narrators where available
- Generate all listen audios for a level at once
- Prepare full natural story audio when a story opens
- Add Hessian innkeeper character and story audio loading state
- Restore story mode questions and add six new German stories (A1-C2)
- Update stories, listen mode, settings and sounds

#### i18n

- Add missing home group and grammar message keys

#### app

- Fetch uncached navigations instead of serving the app shell
- Update installed apps to new builds before play
- Use unicode middle dot instead of 'dot' in listen audio text
- Remove audio progress text from listen player

#### settings

- Explain the standard and natural voice options
- Add share icon to the share button
- Add on-device voice model quality and download sizes
- Move dialects toggle from behavior to voice settings

#### stories

- Show title, level and progress in audio loading state
- Add a1-restaurant with A1 vocabulary
- Add a2-haircut with A2 vocabulary
- Add a2-library with A2 vocabulary
- Add a2-post-office with A2 vocabulary
- Add b1-job-interview with B1 vocabulary
- Add b1-car-repair with B1 vocabulary
- Add b2-conference with B2 vocabulary
- Add b2-job-application with B2 vocabulary

#### listen

- Auto-start playback when selecting an audio from the history list

### Fixed

- Make story voices clearer and keep Enzo's Italian accent subtle
- Keep listen mode audio in the current learning language
- Read saved story progress on every visit to the page
- Keep the story loading card compact in short viewports
- Rewrite the stories, reading and listen routes on Vercel
- Read stories as one continuous text without placeholders

#### story

- Fix listen mode runtime and lengthen single-word question pauses

## 2026-10-24

Natural story voices, custom dropdowns and a shareable app

### New

- Add help tooltips for wordle length and reverse spelling settings
- Offer PWA installation from the app
- Send streak reminders without a server
- Improve natural story narration, pacing and highlights
- Add custom dropdowns
- Show natural voice download progress and ETA
- Use natural voices for pronunciation samples
- Add a full-story listening mode
- Save listen-mode audio so sessions can be resumed

#### story

- Highlight each word as stories are read aloud, add natural on-device story voices, ask for meanings in practice stories and vary story details between playthroughs
- Cast German story characters from 236 measured MLS speakers and keep the voice worker from stalling in long stories
- Increase pause after questions in story mode
- Add longer break after single word questions
- Update listen mode: add sfx support, longer sessions, single-audio story flow, new track controls
- Auto-generate next story on end, add chime, sync animation
- Normalize number separators for speech

#### voice

- Keep tuning the story voices to sound more natural

#### settings

- Add share button and OG metadata; adjust settings labels

#### sounds

- Add wind sound effect

#### home

- Localize home page labels

### Fixed

- Resolve Svelte event handler syntax error for settings tooltips
- Map Piper phonemes per model and steady the voice rhythm
- Give spoken dashes a short thinking break

#### story

- Fix syntax error in ListenMode

## 2026-10-21

More than twenty German stories and their scenes, from A1 to C2

### New

#### story

- Add Ali, Robert, Bauer Fritz, Tobias, Selma, Kumar and Simon as German-only story characters
- Stage story characters, add station announcements, more moods, held props, and speak German abbreviations with German letter names
- Add an A1 German story about Lilith's third birthday with a fish cake, candles, colors and times
- Add an A2 German Christmas Eve story at Oma's with the tree's colors, a delayed train, presents and lots of numbers and times
- Add an A2 German New Year's Eve story where Mia, Tom and Kumar share their resolutions, count down and watch colorful fireworks
- Let household events change the German word evening with Lilith
- Add a B1 German story where Tobias coaches Leo in the park on setting concrete, measurable fitness goals
- Add a B1 German story about saying goodbye to Opa at home with nurse Selma and remembering him with Oma afterwards
- Add the German A2 story Kumar lernt Deutsch
- Add numbers, times and colours to the German A2 stories at the zoo, the butcher's and the boutique
- Add B1 German discussion stories about beer styles, which pets suit whom, and Jana's dubstep versus Leo's metal versus Oma's Schlager
- Add times and colours to the German A1 farm story
- Add B2 German discussion stories about Germany's favourite food, pairing wine with a birthday dinner, and Kumar's appointment at the Ausländerbehörde
- Add C1 German discussion stories weighing the harm and benefits of social media and rescuing a late software project
- Add C2 German stories about a civil court hearing over a botched bathroom and designing a language learning app
- Describe the new German stories and discussions in the germanStories header and drop the outdated note about the German-only cast
- Let story beats change the room's lights (a single harsh lamp for an interrogation, a blackout for a power cut) and add a fuse-tripping sound effect
- Add a B2 German story where Sabine questions the learner about a tangled crossing accident, grows suspicious under a single lamp, and Tom clears it up as an eyewitness
- Add a B1 German story where the fuse trips in the dark flat, Kumar trips it again, and Robert the handyman explains the overloaded circuit
- Add the German A2 story Psst! Ein Morgen im Wald, with a forest scene, a deer and a fox
- Let morning mist drift through the forest scene
- Add the German A2 story Auf der Alm, with an Alps scene and an eagle circling overhead
- Add the German B1 story Beim Märchenkönig, with a Neuschwanstein scene and König Ludwig
- Add two German A2 stories at Lake Constance, at Lindau harbour and on the flower island of Mainau, each with its own scene
- Add the German B1 story Kreidefelsen und Fischbrötchen, with a Rügen cliffs scene and a seagull
- Add the German B1 story Berlin mit Albert, with a Berlin scene
- Add the German A2 story Ein Tag in Hamburg, with a Hamburg harbour scene
- Let Simon talk like a true Hamburger in Ein Tag in Hamburg
- Add the German A2 story München mit Hans, with a Marienplatz scene
- Add the German B1 story Ein Tag in Köln, with a Cologne scene and a crow
- Add the German B2 story Mainhattan, with a Frankfurt scene
- Draw the farm, zoo and shop scenes and the farm and zoo animals, give them sounds, add more questions and include the German-only stories
- Pick a random unread story of the nearest level instead of always the first one, so Story mode no longer opens the zoo story every time at A2

#### vocab

- Show color emoji with the German word in the emoji quiz and always include the correct number answer
- Add simple animals to the emoji quiz

#### app

- Serve every page from the service worker cache so the installed app opens offline and on flaky connections - Precache each page route's own HTML instead of only the home shell, deriving the list from $app/manifest routes because prerendered is empty when the worker is built. - Answer navigations cache-first, falling back to the shell, so the browser's offline page never appears while a request hangs or fails. - Cache pages individually so a route without a page of its own (e.g. /stats, which only redirects) cannot fail the whole install

## 2026-10-20

Story mode with Lilith and friends, a progress page, and a tablet layout

### New

#### seo

- Add per-page Open Graph tags and generated preview images

#### story

- Add story mode with SVG characters and first-name onboarding
- Add Lilith, character voices, lip sync, sound effects and generated stories
- Read story narration in a deep, calm male voice
- Read story narration aloud, give each character a distinct voice and replay sound effects
- Add the Companion component that shows a story character reacting alongside a game mode
- Add theatre lighting, weather, Lilith's hearts and Bello's ball to stories, and continue after a right answer
- Pause between story sentences, strengthen intonation and show the question above the answers

#### app

- Upgrade to SvelteKit 3 and add a responsive tablet/desktop layout
- Rework the stats page into a playful progress page at /progress
- Add Lilith, Tom and Mia as companions in the game modes and force LF line endings

#### home

- Make the UI more playful, with Lilith sitting on the home screen

#### vocab

- Simplify pronunciation UI, add word meaning and spoken correction

#### grammar

- Split progress per language into vocabulary and grammar and calm down the page

#### progress

- Show top and tricky words when opening a language card and let Lilith mirror the streak

#### stories

- Refine the stories, their scenes, voices and generated content
- Add German stories

### Fixed

#### vocab

- Fix pronunciation voice input: match by sound instead of loose spelling, stop stale results leaking into the next word
- Fix pronunciation voice input on phones

#### app

- Fix 404s from the missing service worker and extend the playful styling
- Turn home entries into links with directional view transitions, tidy the home header and fix quiz casing

## 2026-09-11

Crossword input settles, grids shrink, home cards show the streak

### New

#### circle

- Restore circle wheel input, shrink grids, color home cards by streak status
- Restore full-height crossword container after shrink overcorrected it

### Fixed

#### circle

- Keep pronunciation self-healing after errors; fix Kreuzwort routing through tutorial

#### app

- Replace crossword wheel with keyboard input, fix stale definitions round, polish UI

## 2026-09-10

Fixes across Hangman, pronunciation and the crossword, with a 2×2 home grid

### New

#### home

- Make home screen cards fully clickable, rename crossword+definitions tile

### Fixed

#### app

- Fix hangman keyboard, pronunciation feedback, pull-to-refresh; add crossword definitions mode
- Fix pronunciation verification stall, crossword definitions on verticals; soften UI, 2x2 home grid

## 2026-09-02

False friends, cleaner German vocabulary and better pronunciation feedback

### New

#### vocab

- Add false friends and IPA with speech matching, and fix the root page and the grammar highlights

#### pronunciation

- Enhance pronunciation feedback with speech matching, a Hangman tutorial and a reworked pronunciation mode

### Fixed

#### app

- Polish the UI across the home, grammar, vocabulary and Wordle screens

#### data

- Clean up the German vocabulary lists

## 2026-09-01

Hangman joins, Wordle gets lengths and explanations, and grammar grows

### New

#### circle

- Add round loading feedback and grammar error mark

#### grammar

- Keep grammar answer feedback visible
- Expand grammar exercises with property prompts
- Refine grammar determination highlights

#### wordle

- Gray out unmatched used Wordle letters
- Allow configurable Wordle word lengths
- Add Hangman mode and Wordle explanations

#### app

- Expand grammar paths and add pronunciation practice

#### vocab

- Add realtime pronunciation waveform
- Add Alltag vocabulary mode
- Add sentence ordering grammar mode
- Focus Alltag number practice on seven

### Fixed

#### wordle

- Fix gray styling for unmatched Wordle keys

## 2026-08-31

A grammar mode, intro stats and more German words

### New

#### home

- Add the intro and learning stats, with better spaced repetition

#### grammar

- Add a negative sound, fix Wordle issues, add the grammar mode and more words
- Add the grammar mode with adjective, case and verb exercises

### Fixed

#### vocab

- Fix UI issues and add more German A2 and B1 words

## 2026-08-30

A stats page, the final typefaces and one vocabulary structure

### New

#### progress

- Add a stats page with learning statistics and a slimmer Wordle tutorial

#### design

- Add the DM Sans and DM Serif Display typefaces and tidy the styles

#### data

- Restructure the languages into one vocabulary structure, with spaced repetition, Wiktionary links and a reworked stats and vocabulary page

## 2026-08-29

A code cleanup and a settings/stats layout that scales

### New

#### app

- Split the Wordle tutorial into its own page and tidy up the codebase
- Move the settings into their own page and add a stats page

## 2026-08-28

One vocabulary catalog for every language

### New

- Merge vocabulary catalogs

## 2026-08-27

Saved Wordle rounds and marked keys

### New

- Persist active Wordle games locally

### Fixed

- Lock Bun deployment and mark used Wordle keys

## 2026-08-26

Wordle and learning modes, a settings page, co-op rooms and a branded 404

### New

- Add Vercel serverless co-op rooms
- Add idle definition hints and refine settings
- Add level-based learning and wordle modes
- Route game modes and refine wordle input
- Refine mobile wordle and learning interactions
- Refine learning entry and review flow
- Move settings to a dedicated page
- Add streak reminders and multilingual vocabulary metadata

#### app

- Tighten bubble selection sizing
- Widen wheel and completion rail
- Clarify vocabulary answer feedback

### Fixed

- Allow Vercel to detect SvelteKit
- Restore static WordCircle release
- Submit vocabulary definition answers reliably
- Add static route fallback and branded 404
- Serve branded static 404 page
- Refine game navigation and wordle input
- Restore Bun deployment commands

## 2026-08-25

CEFR vocabulary, interface locales, a first-play tutorial and an installable PWA

### New

- Add commonality-based word puzzle and PWA
- Restore level controls and dark mode
- Add install prompt and repair PWA delivery
- Expand German vocabulary and add Wiktionary help
- Add first-play tutorial
- Align vocabulary with CEFR sources
- Add Persian interface sharing link
- Add Paraglide interface locales

#### home

- Refine input and settings controls

### Fixed

- Restore minimal game UI and settings icons
- Restore words-sv to CEFR version
- Replace input with unblurred completion state
- Clear idle input preview branding
- Remove dark completion confetti
- Simplify completion and preserve German characters
- Title-case German Wiktionary links
- Register PWA assets for Android Chrome

## 2026-08-22

WordCircle is born: the circle game, a crossword, levels and an offline app

### New

- Add offline PWA and repeat-letter puzzles
- Generate spaced random crossword rounds
- Restore active crossword after refresh
- Relocate controls and persist round totals
- Randomize distinct reversed crossword rounds
- Expand word lists and compact game layout
- Add backward word setting
- Expand German noun pool
- Add solve time and scrollable grid
- Lock viewport and refine game chrome
- Add CEFR vocabulary levels

#### app

- Start the WordCircle project as a SvelteKit app managed with Bun
- Build the first WordCircle with DaisyUI, Unplugin Icons, separate German and English word lists, a crossword grid and a swipeable letter wheel
- Add separate JSON word lists, language and dark-mode settings, haptic feedback, bubbly letters, success animations and confetti for solved rounds

### Fixed

- Configure Vercel static build output
- Remove stray puzzle artifacts
- Keep settings close control accessible
