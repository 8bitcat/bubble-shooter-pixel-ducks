# Translation brief – Bubble Shooter Pixel: Ducks

You translate a finished mobile game (iPhone, Canvas, pixel font) from Swedish into your assigned languages. Repo:
`C:\GamesProjects\bubble-shooter-pixel-ducks`. Touch ONLY the files named below for your languages. Do not commit,
do not edit any other file, do not run git.

## The game (context for word choice)
A cozy bubble shooter in warm pixel art. A storm blew soap bubbles over the pond "Vassviken"; ducklings are stuck
in the bubble ceiling. The player is the pond keeper with a bubble slingshot: aim with a finger (dotted line shows the
bounce off the walls), release to shoot, 3+ of the same color pop, loose bubbles fall, freed ducklings flap down into
the pond. Free all ducklings before the moves run out. 1–3 stars. Feathers (earned per level) build 12 things in the
pond. Coins buy boosters/hearts. 5 hearts (lives), one refills every 20 min. Daily gift grows with days in a row.
Tone: warm, simple, friendly, short. Address the player informally (du/tu/du/tú … ; German "du", French "tu",
Dutch "je", etc.). Sentences that say "jag" (I) are the game speaking ("Ska jag säga till …" = "Shall I tell you …").

## Glossary (keep consistent)
| Swedish | Meaning | English |
|---|---|---|
| Bana / Banor | level / levels | Level / Levels |
| Drag | moves (counter, HUD label, ≤6 chars) | Moves |
| Ankor (HUD label, ≤6 chars) | ducks left to free | Ducks |
| ankunge / ankungar | duckling(s) | duckling(s) |
| Fjädrar | feathers (currency for the pond) | feathers |
| Mynt | coins | coins |
| Hjärtan | hearts (lives) | hearts |
| Dammen | the pond (home screen) | the pond / Pond |
| dammvaktare | pond keeper | pond keeper |
| Bomb / Regnbåge / Sikte | boosters: bomb, rainbow bubble, aim (long aim line) | Bomb / Rainbow / Aim |
| Byt | swap the bubble (label under next bubble, ≤6 chars) | Swap |
| Is / Stenar / Maskrosor / Åska | obstacles: ice, stones, dandelions, thunder | Ice / Stones / Dandelions / Thunder |
| Vassviken, Isviken, Stenviken, Maskrosviken, Åskviken | the 5 bays (translate the meaning) | Reed Bay, Ice Bay, Stone Bay, Dandelion Bay, Thunder Bay |
| Bryggan, Näckrosorna, Vassen, Ankhuset, Blomrabatten, Bänken, Lyktan, Kliv-stenarna, Roddbåten, Bron, Båthuset, Fågeltornet | pond builds | The Jetty, Water Lilies, The Reeds, Duck House, Flower Bed, The Bench, The Lantern, Stepping Stones, Rowboat, The Bridge, Boathouse, Bird Tower |
| Rädda banan | IAP: save the level (+5 moves) | Save the Level |
| Ankpaketet | IAP bundle | Duck Pack |
| Hjärtverkstaden | IAP: heart workshop | Heart Workshop |
| Myntpung / Myntkista / Myntskatt | coin packs small/medium/large | Coin Pouch / Coin Chest / Coin Treasure |
| Dammkungen | IAP: everything in one | Pond King |
| Allt i ett / Bäst värde / Populärast | shop tags | All in one / Best value / Popular |
| Plums! | splash word when a duckling lands | Splash! |
| 8bitcat | studio name, never translate | 8bitcat |

## Length limits (the pixel font is wide: ~5–6 px per char)
- HUD/icon labels (Drag, Ankor, Paus, Bomb, Regnbåge, Sikte, Banor, Gåva, Butik, Meny, Byt, Bygg, Spela): ≤ 9 chars,
  ideally the length of the Swedish one. Drag/Ankor/Byt ≤ 6.
- Pond build names: ≤ 12 chars. Shop item names: ≤ 15 chars. Shop tags: ≤ 12 chars.
- Button texts (Försök igen, Till dammen, Nästa bana, Hoppa över, Återställ köp, …): ≤ 18 chars.
- Sentences may wrap, but keep them about as long as the Swedish.

## Rules for the strings
- The keys are in `tools/sprak-nycklar.json` (146 entries). Every key there must appear, byte-for-byte identical
  (en dash –, middle dot ·, minus −, non-breaking forms, punctuation). Do not retype keys by hand: generate the file
  with a small Node script that reads the JSON and your translations (keep the script in the scratchpad/temp, not
  in the repo), or copy-paste keys exactly.
- Keep placeholders `{0}` `{1}` exactly (same set as in the key). Keep "8bitcat", "$", numbers.
- Numbers like "1 200", "3 000", "10 000" in keys: write them the local way for the language (1,200 in English;
  1.200 in German/Danish/…; 1 200 in French/Polish/…).
- Plural entries (the JSON objects with `one` and `other`): the value must be an OBJECT keyed by the
  Intl.PluralRules categories of that language, each a full string with `{0}`:
  - en de fr es it pt nl da nb fi: `{ one: '…', other: '…' }` (fr: one covers 0 and 1)
  - pl and cs: `{ one: '…', few: '…', many: '…', other: '…' }`
  - tr: `{ one: '…', other: '…' }`; id: `{ other: '…' }`
  All other entries are plain strings.
- File format, `js/lang/<id>.js` (UTF-8, LF line endings):
  ```js
  // <Language name> – generated from tools/sprak-nycklar.json
  export default {
    'Swedish key': 'translation',
    '{0} dag i rad': { one: '…', other: '…' },
  };
  ```
  Escape `'` and `\` correctly (or use JSON.stringify for each value).
- Verify: `node tools/sprak.mjs --koll` (from the repo root). Your languages must show `saknas 0, över 0` and no
  `fel` lines. (Other languages may still be empty while the other translators work; ignore them.)

## Second file per language: App Store text `app/appstore-<id>.md`
Translate `app/appstore.md` (Swedish) into `app/appstore-<id>.md` with the SAME structure: the title line
(`# Bubble Shooter Pixel: Ducks – App Store texts (<locale>)`), the "Read by …" line, and every bold heading with a
code block under it.
- **Name**: keep exactly `Bubble Shooter Pixel: Ducks` (never translated).
- **Subtitle**: ≤ 30 characters (count them!). English: `Pop Bubbles, Rescue Ducklings`.
- **Promotional Text**: ≤ 170 characters.
- **Description**: ≤ 4000 characters, natural and appealing in the language, same sections (headings in CAPS).
- **Keywords**: comma-separated, no spaces after commas, ≤ 100 characters TOTAL (count!), no words already in the
  name ("bubble", "shooter", "pixel", "ducks" in English are in the name – for English pick other words like
  pop,puzzle,duckling,pond,match,arcade,shoot,aim,popper,classic,…; for other languages use the local search words
  people type for bubble shooter games, including the local word for bubble since the name is English).
- **Support URL**, **Marketing URL**, **Copyright**: copy unchanged.
- **Notes**: copy the English notes UNCHANGED (they are for Apple's reviewer).
Locales: en = en-US, de = de-DE, fr = fr-FR, es = es-ES, it = it, pt = pt-BR, nl = nl-NL, da = da, nb = no,
fi = fi, pl = pl, cs = cs, tr = tr, id = id.

## When done
Report: for each language the result line of `--koll`, the subtitle with its character count, the keyword line with
its character count, and anything you were unsure about. Keep the report short.
