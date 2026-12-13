# WordCircle page link map

Where every page links to, and how often a link to the same page repeats on one page.

Measured on 2026-12-10 by walking every route of the running app (German UI, fresh local profile, no due reviews, not signed in to Telegram) and counting the rendered `<a href>` elements per page.

- **Counts are per page.** `3` next to `/privacy` means the page has three separate links that lead to `/privacy`.
- Query strings are folded into their page: `/vocab?due=1` counts as `/vocab`.
- Only visible anchors count. The hidden locale alternates in the layout are left out, and navigation done in code (the round home button on game pages) is not a link.
- Conditional links (due reviews, gifts, flags, an invite code in the URL) can add more than the counts below show.
- Redirects are listed separately; they have no page of their own any more.

## Pages with repeated links

Every target that a single page links to more than once:

| Page          | Target                | Links on that page |
| ------------- | --------------------- | -----------------: |
| `/`           | `/grammar`            |                  5 |
| `/`           | `/circle/definitions` |                  2 |
| `/`           | `/grammar/topics`     |                  2 |
| `/`           | `/progress`           |                  2 |
| `/`           | `/stories`            |                  2 |
| `/`           | `/vocab`              |                  2 |
| `/dictionary` | `/dictionary`         |                  2 |
| `/progress`   | `/grammar`            |                  2 |
| `/settings`   | `/privacy`            |                  3 |
| `/settings`   | `/terms`              |                  2 |
| `/settings`   | `/withdrawal`         |                  2 |
| `/terms`      | `/imprint`            |                  2 |
| `/terms`      | `/withdrawal`         |                  2 |
| `/withdrawal` | `/privacy`            |                  2 |

## Summary

| Page                  | Outgoing links | Distinct targets | Most linked target |
| --------------------- | -------------: | ---------------: | ------------------ |
| `/`                   |             37 |               28 | `/grammar` (5)     |
| `/admin`              |              0 |                0 | –                  |
| `/alltag`             |              0 |                0 | –                  |
| `/anagram`            |              0 |                0 | –                  |
| `/circle`             |              0 |                0 | –                  |
| `/circle/definitions` |              0 |                0 | –                  |
| `/credits`            |              4 |                4 | `/imprint` (1)     |
| `/dictionary`         |              6 |                5 | `/dictionary` (2)  |
| `/grammar`            |              0 |                0 | –                  |
| `/grammar/topics`     |              0 |                0 | –                  |
| `/hangman`            |              0 |                0 | –                  |
| `/imprint`            |              4 |                4 | `/imprint` (1)     |
| `/insights`           |              0 |                0 | –                  |
| `/join`               |              1 |                1 | `/` (1)            |
| `/listen`             |              0 |                0 | –                  |
| `/listening-lab`      |              0 |                0 | –                  |
| `/mock`               |              0 |                0 | –                  |
| `/pairs`              |              0 |                0 | –                  |
| `/placement`          |              0 |                0 | –                  |
| `/privacy`            |              4 |                4 | `/imprint` (1)     |
| `/profile`            |              5 |                5 | `/` (1)            |
| `/progress`           |             16 |               15 | `/grammar` (2)     |
| `/pronunciation`      |              0 |                0 | –                  |
| `/reading`            |              0 |                0 | –                  |
| `/repeat`             |              5 |                5 | `/` (1)            |
| `/scribble`           |              0 |                0 | –                  |
| `/script`             |              1 |                1 | `/settings` (1)    |
| `/sentence`           |              0 |                0 | –                  |
| `/sentence/full`      |              0 |                0 | –                  |
| `/settings`           |             17 |               13 | `/privacy` (3)     |
| `/settings/voices`    |              1 |                1 | `/settings` (1)    |
| `/shadowing`          |              0 |                0 | –                  |
| `/speaking`           |              0 |                0 | –                  |
| `/stories`            |              0 |                0 | –                  |
| `/taboo`              |              0 |                0 | –                  |
| `/terms`              |              6 |                4 | `/imprint` (2)     |
| `/vocab`              |              0 |                0 | –                  |
| `/withdrawal`         |              5 |                4 | `/privacy` (2)     |
| `/wordle`             |              0 |                0 | –                  |

## Hub pages

### `/`

37 links to 28 distinct pages.

The bottom dock is on this page; its five links are included in the counts.

```mermaid
flowchart LR
  home["/ (home)"]
  home -->|5| p_grammar["/grammar"]
  home -->|2| p_circle_definitions["/circle/definitions"]
  home -->|2| p_grammar_topics["/grammar/topics"]
  home -->|2| p_progress["/progress"]
  home -->|2| p_stories["/stories"]
  home -->|2| p_vocab["/vocab"]
  home -->|1| home["/ (home)"]
  home -->|1| p_alltag["/alltag"]
  home -->|1| p_anagram["/anagram"]
  home -->|1| p_circle["/circle"]
  home -->|1| p_conversation["/conversation"]
  home -->|1| p_dictionary["/dictionary"]
  home -->|1| p_hangman["/hangman"]
  home -->|1| p_listen["/listen"]
  home -->|1| p_listening_lab["/listening-lab"]
  home -->|1| p_pairs["/pairs"]
  home -->|1| p_profile["/profile"]
  home -->|1| p_pronunciation["/pronunciation"]
  home -->|1| p_reading["/reading"]
  home -->|1| p_repeat["/repeat"]
  home -->|1| p_scribble["/scribble"]
  home -->|1| p_sentence["/sentence"]
  home -->|1| p_sentence_full["/sentence/full"]
  home -->|1| p_settings["/settings"]
  home -->|1| p_shadowing["/shadowing"]
  home -->|1| p_speaking["/speaking"]
  home -->|1| p_taboo["/taboo"]
  home -->|1| p_wordle["/wordle"]
```

| Links to                                     | Count |
| -------------------------------------------- | ----: |
| [`/grammar`](/grammar)                       |     5 |
| [`/circle/definitions`](/circle/definitions) |     2 |
| [`/grammar/topics`](/grammar/topics)         |     2 |
| [`/progress`](/progress)                     |     2 |
| [`/stories`](/stories)                       |     2 |
| [`/vocab`](/vocab)                           |     2 |
| [`/`](/)                                     |     1 |
| [`/alltag`](/alltag)                         |     1 |
| [`/anagram`](/anagram)                       |     1 |
| [`/circle`](/circle)                         |     1 |
| [`/conversation`](/conversation)             |     1 |
| [`/dictionary`](/dictionary)                 |     1 |
| [`/hangman`](/hangman)                       |     1 |
| [`/listen`](/listen)                         |     1 |
| [`/listening-lab`](/listening-lab)           |     1 |
| [`/pairs`](/pairs)                           |     1 |
| [`/profile`](/profile)                       |     1 |
| [`/pronunciation`](/pronunciation)           |     1 |
| [`/reading`](/reading)                       |     1 |
| [`/repeat`](/repeat)                         |     1 |
| [`/scribble`](/scribble)                     |     1 |
| [`/sentence`](/sentence)                     |     1 |
| [`/sentence/full`](/sentence/full)           |     1 |
| [`/settings`](/settings)                     |     1 |
| [`/shadowing`](/shadowing)                   |     1 |
| [`/speaking`](/speaking)                     |     1 |
| [`/taboo`](/taboo)                           |     1 |
| [`/wordle`](/wordle)                         |     1 |

### `/progress`

16 links to 15 distinct pages.

The bottom dock is on this page; its five links are included in the counts.

```mermaid
flowchart LR
  p_progress["/progress"]
  p_progress -->|2| p_grammar["/grammar"]
  p_progress -->|1| home["/ (home)"]
  p_progress -->|1| p_dictionary["/dictionary"]
  p_progress -->|1| p_insights["/insights"]
  p_progress -->|1| p_listen["/listen"]
  p_progress -->|1| p_mock["/mock"]
  p_progress -->|1| p_placement["/placement"]
  p_progress -->|1| p_profile["/profile"]
  p_progress -->|1| p_progress["/progress"]
  p_progress -->|1| p_pronunciation["/pronunciation"]
  p_progress -->|1| p_reading["/reading"]
  p_progress -->|1| p_repeat["/repeat"]
  p_progress -->|1| p_sentence["/sentence"]
  p_progress -->|1| p_settings["/settings"]
  p_progress -->|1| p_vocab["/vocab"]
```

| Links to                           | Count |
| ---------------------------------- | ----: |
| [`/grammar`](/grammar)             |     2 |
| [`/`](/)                           |     1 |
| [`/dictionary`](/dictionary)       |     1 |
| [`/insights`](/insights)           |     1 |
| [`/listen`](/listen)               |     1 |
| [`/mock`](/mock)                   |     1 |
| [`/placement`](/placement)         |     1 |
| [`/profile`](/profile)             |     1 |
| [`/progress`](/progress)           |     1 |
| [`/pronunciation`](/pronunciation) |     1 |
| [`/reading`](/reading)             |     1 |
| [`/repeat`](/repeat)               |     1 |
| [`/sentence`](/sentence)           |     1 |
| [`/settings`](/settings)           |     1 |
| [`/vocab`](/vocab)                 |     1 |

### `/settings`

17 links to 13 distinct pages.

The bottom dock is on this page; its five links are included in the counts.

```mermaid
flowchart LR
  p_settings["/settings"]
  p_settings -->|3| p_privacy["/privacy"]
  p_settings -->|2| p_terms["/terms"]
  p_settings -->|2| p_withdrawal["/withdrawal"]
  p_settings -->|1| home["/ (home)"]
  p_settings -->|1| p_credits["/credits"]
  p_settings -->|1| p_dictionary["/dictionary"]
  p_settings -->|1| p_imprint["/imprint"]
  p_settings -->|1| p_placement["/placement"]
  p_settings -->|1| p_profile["/profile"]
  p_settings -->|1| p_progress["/progress"]
  p_settings -->|1| p_repeat["/repeat"]
  p_settings -->|1| p_settings["/settings"]
  p_settings -->|1| p_settings_voices["/settings/voices"]
```

| Links to                               | Count |
| -------------------------------------- | ----: |
| [`/privacy`](/privacy)                 |     3 |
| [`/terms`](/terms)                     |     2 |
| [`/withdrawal`](/withdrawal)           |     2 |
| [`/`](/)                               |     1 |
| [`/credits`](/credits)                 |     1 |
| [`/dictionary`](/dictionary)           |     1 |
| [`/imprint`](/imprint)                 |     1 |
| [`/placement`](/placement)             |     1 |
| [`/profile`](/profile)                 |     1 |
| [`/progress`](/progress)               |     1 |
| [`/repeat`](/repeat)                   |     1 |
| [`/settings`](/settings)               |     1 |
| [`/settings/voices`](/settings/voices) |     1 |

### `/profile`

5 links to 5 distinct pages.

The bottom dock is on this page; its five links are included in the counts.

```mermaid
flowchart LR
  p_profile["/profile"]
  p_profile -->|1| home["/ (home)"]
  p_profile -->|1| p_dictionary["/dictionary"]
  p_profile -->|1| p_progress["/progress"]
  p_profile -->|1| p_repeat["/repeat"]
  p_profile -->|1| p_settings["/settings"]
```

| Links to                     | Count |
| ---------------------------- | ----: |
| [`/`](/)                     |     1 |
| [`/dictionary`](/dictionary) |     1 |
| [`/progress`](/progress)     |     1 |
| [`/repeat`](/repeat)         |     1 |
| [`/settings`](/settings)     |     1 |

### `/repeat`

5 links to 5 distinct pages.

The bottom dock is on this page; its five links are included in the counts.

```mermaid
flowchart LR
  p_repeat["/repeat"]
  p_repeat -->|1| home["/ (home)"]
  p_repeat -->|1| p_dictionary["/dictionary"]
  p_repeat -->|1| p_progress["/progress"]
  p_repeat -->|1| p_repeat["/repeat"]
  p_repeat -->|1| p_settings["/settings"]
```

| Links to                     | Count |
| ---------------------------- | ----: |
| [`/`](/)                     |     1 |
| [`/dictionary`](/dictionary) |     1 |
| [`/progress`](/progress)     |     1 |
| [`/repeat`](/repeat)         |     1 |
| [`/settings`](/settings)     |     1 |

### `/dictionary`

6 links to 5 distinct pages.

The bottom dock is on this page; its five links are included in the counts.

```mermaid
flowchart LR
  p_dictionary["/dictionary"]
  p_dictionary -->|2| p_dictionary["/dictionary"]
  p_dictionary -->|1| home["/ (home)"]
  p_dictionary -->|1| p_progress["/progress"]
  p_dictionary -->|1| p_repeat["/repeat"]
  p_dictionary -->|1| p_settings["/settings"]
```

| Links to                     | Count |
| ---------------------------- | ----: |
| [`/dictionary`](/dictionary) |     2 |
| [`/`](/)                     |     1 |
| [`/progress`](/progress)     |     1 |
| [`/repeat`](/repeat)         |     1 |
| [`/settings`](/settings)     |     1 |

## Second-tier pages

### `/credits`

4 links to 4 distinct pages.

```mermaid
flowchart LR
  p_credits["/credits"]
  p_credits -->|1| p_imprint["/imprint"]
  p_credits -->|1| p_privacy["/privacy"]
  p_credits -->|1| p_terms["/terms"]
  p_credits -->|1| p_withdrawal["/withdrawal"]
```

| Links to                     | Count |
| ---------------------------- | ----: |
| [`/imprint`](/imprint)       |     1 |
| [`/privacy`](/privacy)       |     1 |
| [`/terms`](/terms)           |     1 |
| [`/withdrawal`](/withdrawal) |     1 |

### `/imprint`

4 links to 4 distinct pages.

```mermaid
flowchart LR
  p_imprint["/imprint"]
  p_imprint -->|1| p_imprint["/imprint"]
  p_imprint -->|1| p_privacy["/privacy"]
  p_imprint -->|1| p_terms["/terms"]
  p_imprint -->|1| p_withdrawal["/withdrawal"]
```

| Links to                     | Count |
| ---------------------------- | ----: |
| [`/imprint`](/imprint)       |     1 |
| [`/privacy`](/privacy)       |     1 |
| [`/terms`](/terms)           |     1 |
| [`/withdrawal`](/withdrawal) |     1 |

### `/privacy`

4 links to 4 distinct pages.

```mermaid
flowchart LR
  p_privacy["/privacy"]
  p_privacy -->|1| p_imprint["/imprint"]
  p_privacy -->|1| p_privacy["/privacy"]
  p_privacy -->|1| p_terms["/terms"]
  p_privacy -->|1| p_withdrawal["/withdrawal"]
```

| Links to                     | Count |
| ---------------------------- | ----: |
| [`/imprint`](/imprint)       |     1 |
| [`/privacy`](/privacy)       |     1 |
| [`/terms`](/terms)           |     1 |
| [`/withdrawal`](/withdrawal) |     1 |

### `/terms`

6 links to 4 distinct pages.

```mermaid
flowchart LR
  p_terms["/terms"]
  p_terms -->|2| p_imprint["/imprint"]
  p_terms -->|2| p_withdrawal["/withdrawal"]
  p_terms -->|1| p_privacy["/privacy"]
  p_terms -->|1| p_terms["/terms"]
```

| Links to                     | Count |
| ---------------------------- | ----: |
| [`/imprint`](/imprint)       |     2 |
| [`/withdrawal`](/withdrawal) |     2 |
| [`/privacy`](/privacy)       |     1 |
| [`/terms`](/terms)           |     1 |

### `/withdrawal`

5 links to 4 distinct pages.

```mermaid
flowchart LR
  p_withdrawal["/withdrawal"]
  p_withdrawal -->|2| p_privacy["/privacy"]
  p_withdrawal -->|1| p_imprint["/imprint"]
  p_withdrawal -->|1| p_terms["/terms"]
  p_withdrawal -->|1| p_withdrawal["/withdrawal"]
```

| Links to                     | Count |
| ---------------------------- | ----: |
| [`/privacy`](/privacy)       |     2 |
| [`/imprint`](/imprint)       |     1 |
| [`/terms`](/terms)           |     1 |
| [`/withdrawal`](/withdrawal) |     1 |

### `/join`

1 link to 1 distinct page.

```mermaid
flowchart LR
  p_join["/join"]
  p_join -->|1| home["/ (home)"]
```

| Links to | Count |
| -------- | ----: |
| [`/`](/) |     1 |

### `/script`

1 link to 1 distinct page.

```mermaid
flowchart LR
  p_script["/script"]
  p_script -->|1| p_settings["/settings"]
```

| Links to                 | Count |
| ------------------------ | ----: |
| [`/settings`](/settings) |     1 |

### `/settings/voices`

1 link to 1 distinct page.

```mermaid
flowchart LR
  p_settings_voices["/settings/voices"]
  p_settings_voices -->|1| p_settings["/settings"]
```

| Links to                 | Count |
| ------------------------ | ----: |
| [`/settings`](/settings) |     1 |

## Pages without outgoing links

These pages navigate only through buttons (the home button, the dock is absent) or do not leave the page at all:

`/admin`, `/alltag`, `/anagram`, `/circle`, `/circle/definitions`, `/grammar`, `/grammar/topics`, `/hangman`, `/insights`, `/listen`, `/listening-lab`, `/mock`, `/pairs`, `/placement`, `/pronunciation`, `/reading`, `/scribble`, `/sentence`, `/sentence/full`, `/shadowing`, `/speaking`, `/stories`, `/taboo`, `/vocab`, `/wordle`

## Redirects

| URL            | Now goes to   |
| -------------- | ------------- |
| `/changelog`   | `/settings`   |
| `/stats`       | `/progress`   |
| `/impressum`   | `/imprint`    |
| `/datenschutz` | `/privacy`    |
| `/bedingungen` | `/terms`      |
| `/widerruf`    | `/withdrawal` |

## Not captured

- `/conversation`: the preview tab crashed while the page loaded in this environment.

## Who links to each page

Incoming links, summed over every page (a page linking to itself is listed as `self`):

| Target                | Incoming links | From                                                                                                                        |
| --------------------- | -------------: | --------------------------------------------------------------------------------------------------------------------------- |
| `/privacy`            |              9 | `/settings` (3), `/withdrawal` (2), `/credits` (1), `/imprint` (1), self (1), `/terms` (1)                                  |
| `/settings`           |              8 | `/` (1), `/dictionary` (1), `/profile` (1), `/progress` (1), `/repeat` (1), `/script` (1), self (1), `/settings/voices` (1) |
| `/withdrawal`         |              8 | `/settings` (2), `/terms` (2), `/credits` (1), `/imprint` (1), `/privacy` (1), self (1)                                     |
| `/`                   |              7 | self (1), `/dictionary` (1), `/join` (1), `/profile` (1), `/progress` (1), `/repeat` (1), `/settings` (1)                   |
| `/dictionary`         |              7 | self (2), `/` (1), `/profile` (1), `/progress` (1), `/repeat` (1), `/settings` (1)                                          |
| `/grammar`            |              7 | `/` (5), `/progress` (2)                                                                                                    |
| `/imprint`            |              7 | `/terms` (2), `/credits` (1), self (1), `/privacy` (1), `/settings` (1), `/withdrawal` (1)                                  |
| `/progress`           |              7 | `/` (2), `/dictionary` (1), `/profile` (1), self (1), `/repeat` (1), `/settings` (1)                                        |
| `/terms`              |              7 | `/settings` (2), `/credits` (1), `/imprint` (1), `/privacy` (1), self (1), `/withdrawal` (1)                                |
| `/repeat`             |              6 | `/` (1), `/dictionary` (1), `/profile` (1), `/progress` (1), self (1), `/settings` (1)                                      |
| `/profile`            |              3 | `/` (1), `/progress` (1), `/settings` (1)                                                                                   |
| `/vocab`              |              3 | `/` (2), `/progress` (1)                                                                                                    |
| `/circle/definitions` |              2 | `/` (2)                                                                                                                     |
| `/grammar/topics`     |              2 | `/` (2)                                                                                                                     |
| `/listen`             |              2 | `/` (1), `/progress` (1)                                                                                                    |
| `/placement`          |              2 | `/progress` (1), `/settings` (1)                                                                                            |
| `/pronunciation`      |              2 | `/` (1), `/progress` (1)                                                                                                    |
| `/reading`            |              2 | `/` (1), `/progress` (1)                                                                                                    |
| `/sentence`           |              2 | `/` (1), `/progress` (1)                                                                                                    |
| `/stories`            |              2 | `/` (2)                                                                                                                     |
| `/alltag`             |              1 | `/` (1)                                                                                                                     |
| `/anagram`            |              1 | `/` (1)                                                                                                                     |
| `/circle`             |              1 | `/` (1)                                                                                                                     |
| `/conversation`       |              1 | `/` (1)                                                                                                                     |
| `/credits`            |              1 | `/settings` (1)                                                                                                             |
| `/hangman`            |              1 | `/` (1)                                                                                                                     |
| `/insights`           |              1 | `/progress` (1)                                                                                                             |
| `/listening-lab`      |              1 | `/` (1)                                                                                                                     |
| `/mock`               |              1 | `/progress` (1)                                                                                                             |
| `/pairs`              |              1 | `/` (1)                                                                                                                     |
| `/scribble`           |              1 | `/` (1)                                                                                                                     |
| `/sentence/full`      |              1 | `/` (1)                                                                                                                     |
| `/settings/voices`    |              1 | `/settings` (1)                                                                                                             |
| `/shadowing`          |              1 | `/` (1)                                                                                                                     |
| `/speaking`           |              1 | `/` (1)                                                                                                                     |
| `/taboo`              |              1 | `/` (1)                                                                                                                     |
| `/wordle`             |              1 | `/` (1)                                                                                                                     |

## Update

Later on the same day the app was changed to link each destination once per page: the home mix and the streak strip are displays instead of links, the unfinished story shows on its mode card instead of a second row, and the repeated links on the settings and legal pages are gone. The dock still links every tab, including the current one. The counts above are the snapshot from before that change, so the repeated-link table no longer matches the app.
