# House Memory

**Can you tell when the roof was installed?** In this sample home record, a service invoice confirms the heat pump was checked. The owner remembers clearing the gutters. The roof date is still unknown.

**[Explore the fictional record](https://house-memory.zhengfucheng0506.chatgpt.site/#sample)** · [View the landing page](https://house-memory.zhengfucheng0506.chatgpt.site/) · [Read the filter logic](dist/demo.js)

**My role** · [Fucheng Zheng](https://github.com/fredddnz) · Browser prototype  
I designed the record around the source of each claim. A reader can inspect a document, read the owner’s own words or see which evidence to look for next. I used AI-assisted development for the static HTML and JavaScript demo.

<a href="https://house-memory.zhengfucheng0506.chatgpt.site/#sample"><img src="docs/live-demo.jpg" width="800" alt="House Memory demo landing page with the Explore the sample record button"></a>

## Try the sample record

1. Select **Explore the sample record** and choose **Document**. Open the heat pump invoice and check the excerpt.
2. Switch to **Owner recollection**. The gutter maintenance note describes a habit without assigning an exact service date.
3. Choose **Unknown** to see what could establish the roof date. Select **All entries** to restore all three records.

The [record markup](dist/index.html) keeps each entry beside its source. The [filter](dist/demo.js) updates the visible count and the selected button’s `aria-pressed` state together. All examples are fictional and the demo runs in the browser.

## Run locally

Open [`dist/index.html`](dist/index.html) in a browser. No build or account is required.
