# House Memory

Explore a fictional Auckland home, check what supports each entry and print a buyer copy. The demo runs entirely in the browser.

![Interactive cutaway of Kōwhai Villa at dusk](docs/explore.jpg)

## Try the walkthrough

Open [dist/index.html](dist/index.html) from a local checkout in a modern browser with JavaScript enabled. No build, account or API key is required. The [hosted demo](https://house-memory.zhengfucheng0506.chatgpt.site/) may show an earlier release.

1. Drag across the villa to reveal the interior. You can also use the slider with the keyboard. Select a marker to inspect a source, then press Escape to return.
2. Choose **Take a tour** to see how a document, a memory and an unanswered question differ. Choose **View all records** at the end, or use **Explore records** on the home screen.
3. Choose **Owner recollection** in the source chart. Open **Garden plans** to see an owner-only example.
4. Search for `veranda` to find an owner note. Select the centre of the chart to clear filters.
5. Choose **Preview buyer copy**. Check that the roof date is still unknown and the garden note is absent. Choose **Print or save PDF** to use the browser’s print dialog.

![The record workspace with a source breakdown and six records](docs/live-demo.jpg)

## Scope

The villa uses two aligned illustrations. Its cutaway does not represent a surveyed floor plan. The interface respects the device’s reduced-motion preference.

All records, quotes, people and the AI-generated villa are fictional. Even the owner-only example is in the public JavaScript. The preview demonstrates which entries appear in a buyer copy. It provides no access control or private storage. Never add real records to this repository.

The source breakdown counts all six examples. Search narrows the list. The buyer copy uses its own explicit list of permitted fields and always includes the same five entries.

## Verify

Run `node --test` with Node.js 22 or later. The tests exercise source filtering, preservation of unknowns and buyer-copy field selection. To check printing, preview the copy with a filter active, then print again with the owner note open. Both outputs should include all five buyer entries and omit the owner note.

## Design reference

The spatial layout and layered motion were inspired by [Felvra’s Loto concept](https://www.instagram.com/felvrabr/reel/DfmfYh9BP4I/) in the [studio portfolio](https://felvra.com.br/portfolio). [React Bits](https://reactbits.dev/) and [MotionSites](https://motionsites.ai/) informed the entrance timing and composition. The interface uses original artwork, CSS and vanilla JavaScript with no remote scripts.
