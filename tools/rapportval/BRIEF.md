# Rapportvalet 22 dec – gemensam brief för agenterna (våg 1)

Spelet: C:\GamesProjects\bubble-shooter-pixel-ducks (Canvas 2D, ES-moduler, ingen byggfas). Läs HANDOVER.md och BESLUT.md.
Rapporten med alla detaljer, mått och mockups: D:\GamesProjects\kontrolltorn\app\rapporter\bubble-shooter-pixel-ducks\index.html
(sök på förslagets id, t.ex. data-forslag="u3", och i listan <script id="rapport-forslag">). Bilderna i b/ visar felen.

## Regler
- Drömgården-stilen (C:\Users\palss\.claude\rules\pixelstil.md): 1 bildpunkt = spelets skala, inga nya pixelstorlekar,
  varm palett från px.js/ui.js (K, PAL), kontur sel-out, ingen svart. Rita i kod, inga bildfiler.
- Grundreglerna: C:\Users\palss\.claude\projects\C--Users-palss\memory\feedback_ios-appar-grundregler.md (tryckytor ≥ 44 pt,
  guiden går vidare på riktiga tryck, allt på 15 språk, inga dolda knappar).
- **Äg bara dina filer** (står i ditt uppdrag). Behöver du en ändring i en annan fil: gör den minimal och skriv den i din slutrapport.
- **Nya texter:** använd t('svensk text') i koden som vanligt (svenskan är nyckeln). Rör INTE js/lang/*.js. Skriv i stället
  tools/rapportval/strangar-<agent>.json = { "svensk nyckel": { "en": "...", "de": "...", "fr": "...", "es": "...", "it": "...",
  "pt": "...", "nl": "...", "da": "...", "nb": "...", "fi": "...", "pl": "...", "cs": "...", "tr": "...", "id": "..." } }.
  Plural: tn(n, 'en', 'flera') – se tools/OVERSATT.md för plural och längdgränser (pixeltypsnittet, knappar ~ 20 tecken).
  Typsnittet: kolla att varje nytt tecken finns i js/font.js (hasGlyph).
- **Fälla:** skriv aldrig en `// kommentar` sist på en rad med kod som fortsätter efter (det har brutit spelet två gånger).
  Kör `for f in js/*.js; do node --check $f; done` efter varje ändring.
- **Prov efter varje del:** `node tools/shot.mjs <scratchmapp> --scen rutor` (och --scen start) ska ge «✓ inga fel i konsolen»,
  och titta på bilderna (Read) i 390×844 och 430×932 (--w 430 --h 932). Tryck provas med riktiga pekhändelser via CDP
  (Input.dispatchTouchEvent, 100 ms) – se D:\GamesProjects\kontrolltorn\app\rapporter\_verktyg\bubble\knapptest.mjs.
  Spelets hook: window.__dk = { G, save, V, scene }. Sparfil localStorage 'ankor.save'.
- **Committa efter varje del som fungerar**: `git add <dina filer>` (aldrig -A), meddelande `feat(<modul>): <id> <vad>` eller
  `fix(...)`, och sist i meddelandet: Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
- Skriv en rad per del i tools/rapportval/logg-<agent>.md (id, vad som ändrades, hur det provades). Rör inte BESLUT.md
  (huvudsessionen samlar).
- Ingen deploy, inget bygge, ingen push, inga App Store-ändringar. Ändra aldrig priser på köp.
