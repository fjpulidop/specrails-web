# The Learn films: how they are made and how to change them

For whoever has to change one, person or agent. Read it before touching `src/films/`.

## What a film is

There is no video. A film is a **script** that drives the real apps, Specrails Desktop and Companion, in their demo builds, inside two frames of the page. It finds real buttons and presses them while a line of text and a piano score go along. So a film always shows the product as it is, in the visitor's language, and can be paused and searched exactly.

It has two consequences:

- To change what is **said or done**, change the script here.
- To change what the **app shows** (its data, what the agent answers), change the scene in the app's own repository. Nothing of the apps is ever drawn or patched here.

| Piece | Where |
|---|---|
| The scripts, one per film | `src/films/episodes/epN.ts` |
| Their words, in eight languages | `src/films/episodes/epN-text.ts` |
| Targets that several films share | `src/films/episodes/places.ts` |
| The language of the scripts, and how long things take | `src/films/script.ts` |
| Who plays them: hand, camera, pencil | `src/films/director.ts` |
| Finding and pressing things in the apps | `src/films/hands.ts` |
| The time the apps live in, and the focus each one has | `src/films/clock.ts`, `src/films/focus.ts` |
| The player, its buttons and its sound | `src/films/FilmPlayer.tsx`, `src/films/FilmControls.tsx`, `src/films/sound.ts` |
| Full screen, or the whole window where there is none | `src/hooks/useFullscreen.ts` |
| The list of episodes in Learn, with title, summary, length and scenes | `src/lib/videos-copy.ts` |
| Scores | `public/scores/score-N.m4a` |
| The rehearsal | `scripts/rehearse-films.mjs` |

## The way to work

```sh
npm ci
npm run demos                                                    # the latest demos of both apps, into public/
npm run dev                                                      # http://localhost:8080/learn?ep=5
npm run test:films -- ep5 es --shots --site=http://localhost:8080
```

The last command plays the film in seconds. It names everything the script asked for and did not find, and `--shots` leaves a picture of each beat in `.cache/films/ep5-es/`. **Look at the pictures**: the rehearsal proves that each button was there, not that the picture is good or that the line matches it.

Before a pull request:

```sh
npx vitest run src/test/films src/test/VideosPage.test.tsx
npm run build && npm run test:films                              # all films, all languages, as CI does
```

And play the film once in the browser at its own pace, with sound. It is seen in three shapes (see [the player](#the-player)): look at it on a phone too, upright and on its side.

## A script

```ts
export const film: Film = {
  id: "ep5",
  episode: 5,
  scene: "launch",                 // the scene of the Desktop demo it happens in
  from: "2026-12-17T12:10",        // the day and hour of the story: the apps show it too
  music: { src: "/scores/score-5.m4a", seconds: 129.4 },
  beats: [
    { say: "launch", time: "12:14", acts: [{ do: "press", at: test("chain-launch") }, { do: "wait", seconds: 1.2 }, { do: "press", at: test("chain-launch-confirm") }] },
    { say: "one", acts: [{ do: "look", at: test("spec-chain"), zoom: 1.35 }, { do: "pass", app: 14, seconds: 5 }] },
  ],
};
```

A **beat** is one line in the margin (`say`, a name in the texts) and what the person does meanwhile (`acts`). `time` moves the clock of the story, always forward. `rest` adds seconds at the end.

| Act | What it does |
|---|---|
| `press`, `point` | Goes to a target and presses it, or only rests on it |
| `write` | Writes a line of the film's texts, or that very text, in a field, in `seconds` |
| `key` | Presses a key where the focus is |
| `scroll` | Brings a target into view |
| `look` | The camera goes to a target, or back to `"all"`. On the phone, to what is used of it where it does not fit whole |
| `mark` | A pencil ring, or a line under each row of a sentence, with an optional `note` from the texts. The camera goes to what is out of the picture, and steps back from what does not fit in it. An earlier mark that would be left half out is rubbed out |
| `wait` | The film and the app go on |
| `pass` | The app lives `app` seconds in `seconds` of film: for work that takes long |
| `hold` | The app stands still until the next line |
| `show` | `"desktop"`, `"both"` (with the phone) or `"terminal"` (another agent, through MCP) |
| `ask`, `answer`, `settle` | At the terminal: writes what the agent suggests, answers what it asks, waits for it to finish |

`on: "phone"` makes an act happen in Companion. The phone has to be in the picture: `view: "both"`, or a `show` before.

### Timing

You do not time the beats. Each lasts what its acts take, or what its line takes to be read in the slowest of the eight languages, so the film is the same in all of them. What the score leaves free is shared out as breathing room, up to 20 %. A film must fit in its score: a test fails when it does not. If a film becomes too long, shorten lines first.

What the app does by itself does not wait for the line. When a line speaks of what is on the screen and the app is about to write more under it, put a `hold` before the `mark`: otherwise the page moves and the pencil ends up through a sentence.

A mark goes away with the next line, when the hand presses something and when the app scrolls. The hand goes away too when it has nothing to press for a while: nobody leaves the pointer over what there is to read.

Never add a `wait` to give the app time to get ready: the director makes the app live until the target is there and enabled, and gives a screen that is still downloading up to nine real seconds. A `wait` is for the viewer's eye.

### Targets

By order of preference:

1. `test("chain-launch")`: a `data-testid` of Desktop. It is the same in every language and the least likely to change.
2. `{ key: "specPanel:merge.action" }`: a label, by its key in Desktop's locales. Never write the label itself: it would work in one language.
3. `{ css: "…" }`: only when neither exists.

`in` looks inside another target, and `nth` picks one of several (`-1` is the last). A label that is a common word needs its `in`: in Japanese and Chinese, for one, something else on the screen says "repository" too, and the rehearsal cannot tell that the pencil went there. Put what two films use in `places.ts`.

In **Companion** there is no CSS: `key` is the `ValueKey` of a widget (`spec-build-alone`) or a key of its translations.

If what you need has no name, add a `data-testid` (or a `ValueKey`) in the app's repository. The film can use it once that app has released it.

## The words

`epN-text.ts` holds the same names in the eight languages: `title`, `about`, `close`, and each one the script uses. A test fails if one is missing or left over in any language.

- Short sentences about the person and what happens, not about the button. The picture already shows the button.
- Translate the meaning, not the words. The names of things in the app are written as that language's app writes them.
- `close` may have two lines (`\n`): then it has two in every language.
- French and Japanese have spaces that do not break: before `:`, `;` and `?` in one, between a Latin word and its particle in the other (`Spec を`). Look at how the lines of a new text break.
- The apostrophe is the curly one (`l’agent`), as on the pages. A test finds the others.
- `title` and `about` are repeated in `src/lib/videos-copy.ts`, and so are the length of the film, its `scene` and its `since`. The test says what they should be.
- No names of third-party products beyond the providers and tools the app itself connects to. Sample data is generic.

## The player

The page puts one sheet on the screen and makes it as big as it fits. It has three shapes, in `SHEETS` (`FilmPlayer.tsx`):

| Shape | When | Where the line is |
|---|---|---|
| `wide` | A computer, a tablet on its side | In the margin |
| `low` | A phone on its side | In the margin, with everything closer |
| `tall` | Whatever is held upright | Under the window, and the buttons under the picture |

On a small screen the camera comes closer than the script says, so that the words of the app can still be read. A script does not know about any of this: frame what the line speaks of, and the player does the rest.

- **Keys:** space, `←` and `→` from line to line, `↑` and `↓` on the bar, `Home`, `End`, `m` for the sound, `f` for the full screen.
- **Another moment:** a later one is reached with the apps that are open; for an earlier one they open again. Its picture is known at once (`momentAt`), and the apps get there behind a curtain.
- **The sound** has to begin in the very press that asks for a film, or Safari holds it back: whoever starts one calls `wakeSound()` there.
- **The focus:** the browser has only one, and it goes with the visitor. Each app of a film has its own (`focus.ts`), so that a pause in the middle of a sentence does not finish it. A visitor who goes by keyboard keeps their place. On a touch screen it brings no keyboard, and the apps do not know there is one: the hand of the film writes.

## What the app shows

A scene is the project, the missions and the Specs a demo opens with, and what the agent answers in it. The app and its rules are the real ones.

- **Desktop:** `client/src/demo-mode/world/scenes/` in [specrails-desktop](https://github.com/fjpulidop/specrails-desktop). Each scene has its texts in the eight languages beside it. `launch` serves two films and other scenes also open in the landing page: look at who uses one before changing it (`scene:` in `src/films/episodes/` and in `src/components/`).
- **Companion:** `lib/main_demo.dart` and `lib/demo_page/` in [specrails-companion](https://github.com/fjpulidop/specrails-companion). It has no data of its own: it is paired with the Desktop demo on the same page and shows what that one has.

To work on an app and a film at once, build the app's demo and copy it here. A demo put by hand is left alone by `npm run build` and `npm run demos`:

```sh
# In specrails-desktop
npm run build:demo --prefix client        # → client/dist-demo       copy to public/desktop-demo
# In specrails-companion
node scripts/build-web.mjs --channel demo --out build/companion-demo   # copy to public/companion-demo
```

Delete the folder afterwards to go back to the released one. Neither is ever committed. Order matters: the change in the app has to be merged **and released** before the film that needs it can pass here, because CI always takes the latest release.

A **new scene** is the exception: its film can be here first. The Desktop demo lists its scenes in `scenes.json`, the site knows them when it is built (`scripts/demo-scenes.mjs`), and a film whose `scene` is not in the list is left out of Learn, of the landing on a phone and of the rehearsal, which says so. It appears by itself with the release that brings the scene.

The same goes for a film that shows something new **on a scene that was there before**: it says in `since` the name of a scene that comes to the demo in the same release, and waits for that one too. To try it before, put the demo of that app here by hand.

## When the rehearsal fails in CI

```text
✗ ep5 in es: beat 2 "name": desktop: {"css":"[data-testid=ticket-modal-close]"}
```

It says the film, the language, the beat and the target that was not on the screen. The usual reason is that a release of an app renamed or moved it. Look only at the **first** line of each film: what follows usually fails because of it.

1. Rehearse that film with `--shots`, and look at the picture of the beat before: it shows where the app really was.
2. Find the new name in the app's code, and correct the script, or `places.ts`.
3. If it fails in one language only, the film is looking for a label: is its key still in that locale?
4. If the way of doing it changed, rewrite the beat and its line. Do not remove a beat, or a film from the rehearsal, to make it pass: the film would be telling something the app no longer does.

Nothing is published meanwhile, and the site stays as it was.

## A new film

1. Choose its scene, or write one in Desktop.
2. Write `epN.ts` and `epN-text.ts`. Start from the one most like it: `ep5` for the board, `ep6` for the phone, `ep8` for the terminal.
3. Add it to `src/films/episodes/index.ts`, and to `VIDEO_IDS`, `SERIES` (with its `scene`, and its `since` if it has one) and `VIDEOS_COPY` in `src/lib/videos-copy.ts`.
4. Give it a score in `public/scores/`, with its real length in `music.seconds`. Those in use are recorded-piano pieces made outside this repository, so ask the owner for a new one, or reuse one that is long enough.
5. Tests and the rehearsal find it by themselves. If its scene is new, add it to the scenes the tests know, in `vitest.config.ts`.

## Do not break

- **The page never moves and never loses the keyboard** because of a film: Desktop's demo (`stay-inside.ts`, `quiet-focus.ts`) and `focus.ts` take care of it.
- **What the visitor does never changes the story:** pause, search, turn the phone or go to another program in the middle of anything, and the film goes on the same.
- **Smooth in Chrome and Safari, full screen too**: the player animates only `transform` and `opacity`.
- **Sound is optional**: with it blocked or muted, the film goes on.
- **Film time and app time are apart** (`clock.ts`): both apps take their timers and dates from the page. Never use `Date.now()` or `setTimeout` to wait for an app.
- **What does not come from the clock does not hurry with it**: an answer from one app to the other, a file, or how big something is, which the browser tells with its frames. A jump gives each of them its time: it walks in short steps, and lets the page draw before the hand touches anything.
- `window.specrailsFilm` exists only in development and in an automated browser. Its `director.missing` is what the rehearsal reads.
