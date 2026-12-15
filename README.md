# House Memory

**Can you tell when the roof was installed?** In this sample home record, a service invoice confirms the heat pump was checked. The owner remembers clearing the gutters. The roof date is still unknown.

**[Explore the fictional record](https://house-memory.zhengfucheng0506.chatgpt.site/#sample)** · [View the landing page](https://house-memory.zhengfucheng0506.chatgpt.site/) · [Read the filter logic](dist/demo.js)

**My role** · [Fucheng Zheng](https://github.com/fredddnz) · Browser prototype
I designed the record around the source of each claim. A reader can inspect a document, read the owner’s own words or see which evidence to look for next. I used AI-assisted development for the static HTML and JavaScript demo.



## Try the walkthrough

Open [dist/index.html](dist/index.html) from a local checkout in a modern browser with JavaScript enabled. No build, account or API key is required. The [hosted demo](https://house-memory.zhengfucheng0506.chatgpt.site/) may show an earlier release.

1. Drag across the villa to reveal the interior. You can also use the slider with the keyboard. Select a marker to inspect a source, then press Escape to return.
2. Choose **Take a tour** to see how a document, a memory and an unanswered question differ. Choose **View all records** at the end, or use **Records** on the home screen.
3. Choose **Owner recollection** in the source chart. Open **Garden plans** to see an owner-only example.
4. Search for `veranda` to find an owner note. Select the centre of the chart to clear filters.
5. Choose **Review buyer copy**. This view displays five fixed buyer entries independent of any active filters, presenting invoice facsimiles and Mia's original words. Each entry includes a **Matches source** indicator or a **Flag mismatch** option. The roof date remains explicitly marked as **Keep as unknown**. Generating the buyer copy requires explicit consent. Changing any decision revokes the current preview. Owner-only records are never included in the output. The final result is a printable snapshot. Choose **Print or save PDF** to use the browser’s print dialog.

![The record workspace with a source breakdown and six records](docs/live-demo.jpg)

## Scope

The villa uses two aligned illustrations. Its cutaway does not represent a surveyed floor plan. The interface respects the device’s reduced-motion preference.

All records, quotes, people and the AI-generated villa are fictional. Even the owner-only example is in the public JavaScript. The preview demonstrates which entries appear in a buyer copy. It provides no access control or private storage. Never add real records to this repository.

The source breakdown counts all six examples. Search narrows the list. The buyer copy uses its own explicit list of permitted fields and always includes the same five entries.

## Verify

Run `node --test` with Node.js 22 or later. The tests exercise source filtering, preservation of unknowns and buyer-copy field selection. To check printing, preview the copy with a filter active, then print again with the owner note open. Both outputs should include all five buyer entries and omit the owner note.

## Design reference

The spatial layout and layered motion were inspired by [Felvra’s Loto concept](https://www.instagram.com/felvrabr/reel/DfmfYh9BP4I/) in the [studio portfolio](https://felvra.com.br/portfolio). [React Bits](https://reactbits.dev/) and [MotionSites](https://motionsites.ai/) informed the entrance timing and composition. The interface uses original artwork, CSS and vanilla JavaScript with no remote scripts.
