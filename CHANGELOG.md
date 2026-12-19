# Changelog

What changed and when, newest first. This project does not have numbered releases, so the entries are grouped by month.

## 2026-12

- `npm run analyse` only found out that it could not write its `out/` folder after all three paid model calls, and the results were lost. It now checks first.
- `npm run analyse` had its own copy of the quote check. It crashed on a quote that was not text, turned down quotes copied with their file and line, and did not mark the ones that failed. It now uses the app's check and says how many it rejected.
- `npm run analyse` crashed after its three model calls if a reply wrapped its list in an object, such as {"findings": [...]}. The list inside is now used, as in the app.
- A model reply that wrapped its list in an object, such as {"findings": [...]}, made the server fail with an error, and made the local Gemma path fall back to the cloud. The list inside is now used.
- A quote that added invented words around a real line was marked verified, because the check also accepted the line being inside the quote. A quote must now be part of the line; one copied with its file and line prefix still counts.
- A citation whose line was not a whole number (such as 1.5) or that had no quote crashed the citation check, so the whole analysis failed. It is now marked unverified.
- esbuild updated to 0.28, and other packages within their current ranges.
- Dependabot now keeps the Docker base image on the chosen Node release.

## 2026-10

- Dependencies updated within their allowed ranges, except the Gemini client. The README now says Node 22 or later, not 18+.

## 2026-09

- The local Gemma path for the first pass now runs. It was tested on gemma3 4B and then on gemma3 12B, and the results are in the README.
- Tests for the verifier, which found and fixed two defects.
- A security fix for `qs` (through express) and a Docker base image moved off Node 20, which has reached end of life.
- The README points to HAZLOG, the successor build.

## 2026-08

- First version: finds contradictions between separately approved design documents and shows the exact lines.
- Provenance of the first pass is verified and finding IDs stay stable between runs. The README states what verification proves and what it does not.
- The app can be deployed to any host; a single-page-app fallback bug (Express 4 versus 5) was fixed.
