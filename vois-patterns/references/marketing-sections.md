# Marketing Page Sections `[PATH-G]` extension

Extends `marketing-pages.md`. That file holds the page-wide rules. This file says how each section is usually built, from real websites on Mobbin. Use the sections the page needs, in the order below. None is required except the hero.

**Basis.** `observed` means seen in several shipped sites (links given). `judgment` means Claude's call, so challenge it. Where a site pattern conflicts with a `PATH-G` rule, the `PATH-G` rule wins and the entry says so.

**Limits.** The examples are desktop screenshots, so nothing here about narrow screens was observed. Seeing a pattern on many sites does not show that it converts better.

## Hero `[PATH-G-SEC-HERO]`
**When:** The first section of a marketing page.
**Do:**
- One headline of one or two lines, one supporting sentence or two, one primary action, one visual.
- Split by default: text left, visual right. Use this for a tall phone screenshot, so the visual is in the first view.
- A centered stack (text, then a wide product shot) is common too. Use it only when VARIANCE is 4 or less and the top of the visual shows in the first view.
- An app page shows the store badges with or under the primary action. A short trust strip may sit directly below the hero.
**Builds on:** PATH-G-ALIGN, PATH-G-CTA, DS-SLOP-001
**Basis:** The content stack and the two layouts are observed. Choosing split as the default is judgment.
**Seen:** [Headspace](https://mobbin.com/sites/sections/5b44d3ff-891d-4add-9f5f-53b903bb1800), [Partiful](https://mobbin.com/sites/sections/5472e9d8-de81-40dc-ba9e-a2d6f4e71fe1), [ClickUp](https://mobbin.com/sites/sections/8327bdfc-5c9d-4240-b4af-9431eebd0f9e), [Jeton](https://mobbin.com/sites/sections/091299d9-899c-4a1b-9759-4892aadd2a99), [Aave](https://mobbin.com/sites/sections/fb1684ae-9a5f-473d-9c3c-961aa6d0e46d), [Cake Equity](https://mobbin.com/sites/sections/5c8d3951-0864-4fdd-976c-090d9adc5fee), [Craft](https://mobbin.com/sites/sections/58c31ff2-407c-4d33-933f-3b0a08528728), [Railway](https://mobbin.com/sites/sections/728406ff-5b9b-434f-a4b9-33ceed69789e), [Lightdash](https://mobbin.com/sites/sections/fb121d37-b062-44a3-9966-b97475b4b124), [VanMoof](https://mobbin.com/sites/sections/b003bc5f-09ea-4283-995e-cda59e517009).

## Feature blocks `[PATH-G-SEC-FEATURES]`
**When:** Explaining what the product does.
**Do:**
- Each block: visual, short title, one to three lines, one link.
- Three equal things: three columns. One thing that needs proof: a split row, and alternate sides down the page.
- Long feature lists go behind a link. Where the list itself is the point, a list that swaps one preview beside it keeps one block in view.
**Builds on:** PATH-G-TILE, PATH-G-BLOCKS, PATH-M
**Basis:** Observed. Large icon grids also ship (Fibery); PATH-G-BLOCKS wins, so group them or link out.
**Seen:** [Mailchimp](https://mobbin.com/sites/sections/38effbe7-4f20-4a40-9df7-cd070bba875b), [Cohere](https://mobbin.com/sites/sections/34577db3-2a65-4847-9f63-07b6a95d5d31), [Lightship](https://mobbin.com/sites/sections/da6aa79b-d5cc-4efc-9966-8b3c5ec86051), [Spade](https://mobbin.com/sites/sections/e29da92d-89da-48de-a7d2-a58ec93155ec), [Coda](https://mobbin.com/sites/sections/b519327c-fbb5-43a2-9516-1755e4083b5f), [Ease](https://mobbin.com/sites/sections/5a0b10db-4029-4d40-9eec-d3f3a58d9aa5), [Intercom](https://mobbin.com/sites/sections/fe15fe44-d336-4234-9780-e70800155eb1), [Fibery](https://mobbin.com/sites/sections/3f148051-6eff-401c-bc33-113cc1d2e964).

## Social proof `[PATH-G-SEC-PROOF]`
**When:** Showing that others use the product.
**Do:**
- Logos: one quiet row or grid with one line that says what they are ("Trusted by ..."). One logo color treatment for the whole set.
- Quotes: the words, the person, their role and company. A linked story is a good extra.
- A logo set counts as one block. Show at most three quotes.
- Use only real customers, real quotes and real numbers. If there are none, leave the section out.
**Builds on:** PATH-G-BLOCKS, PATH-G-DETAIL
**Basis:** Logo line and attributed quotes are observed. Counting a logo set as one block and the real-only rule are judgment. Six-card quote grids ship (Hex); PATH-G-BLOCKS wins.
**Seen:** [Customer.io](https://mobbin.com/sites/sections/a955e8a5-d50f-4855-ada2-0e2be7c077bd), [Speakeasy](https://mobbin.com/sites/sections/25d159f6-77aa-42c3-93ff-a0a313aefdc2), [OpenPhone](https://mobbin.com/sites/sections/5dfdbde3-fe7f-4e93-aa9e-c5de8e3f7c22), [Udemy](https://mobbin.com/sites/sections/f38d7486-b738-429e-ac88-a2a091801c0f), [Airtable](https://mobbin.com/sites/sections/4fd7bfb5-8be4-4c01-ab33-1e913e34c87e), [Dovetail](https://mobbin.com/sites/sections/51e81462-3c36-44e5-bca8-9e783be234f8), [ClassPass](https://mobbin.com/sites/sections/58b584c6-c23d-4256-bb23-dc3b55c22289), [Hex](https://mobbin.com/sites/sections/0c701f65-ae73-4165-9dbf-610613a2d986).

## How it works `[PATH-G-SEC-STEPS]`
**When:** The visitor needs to know the order of things before they sign up.
**Do:**
- Three steps in a row, each with a number, a short title that starts with a verb, and one or two lines.
- Stack them in order on a narrow screen.
- When each step needs its own screenshot, give each step its own split row.
- If there are more than three steps, merge them.
**Builds on:** PATH-G-BLOCKS, righter
**Basis:** Three numbered steps are observed. Clay ships four cards; PATH-G-BLOCKS wins. Verb-first titles and stacking are judgment.
**Seen:** [Exa](https://mobbin.com/sites/sections/35287268-22f6-4d01-97c2-6ece3dbaaa3e), [Beside](https://mobbin.com/sites/sections/2cfd3169-f61f-4ca5-bd2a-67627febbc84), [Blue Apron](https://mobbin.com/sites/sections/c5d415e9-e207-41bf-a3d4-52463474336e), [FLORA](https://mobbin.com/sites/sections/35657c50-f894-4f9e-9a02-7ec46c414587), [Titan](https://mobbin.com/sites/sections/0d103afa-c85e-4568-a98a-0a1e7cbd5e8f), [Function](https://mobbin.com/sites/sections/7c72acdf-c8a3-425c-b7a6-2e0c487bb17c), [Clay](https://mobbin.com/sites/sections/28c16d19-1b1c-4c38-b06e-660c77901cbc).

## Pricing teaser `[PATH-G-SEC-PRICING]`
**When:** A marketing page shows price but is not the pricing page.
**Do:**
- State one starting price or the two or three plan prices, in plain text, with the billing period.
- Add at most three or four facts and one link to the full pricing page.
- A full plan comparison belongs on the pricing page (PATH-F).
**Builds on:** PATH-F, PATH-G-DETAIL
**Basis:** Short price statements are observed. The limit on facts is judgment.
**Seen:** [Remote](https://mobbin.com/sites/sections/aaf59c96-8770-4877-8663-acba67544bff), [baked.design](https://mobbin.com/sites/sections/06e45e84-fa45-415d-acea-62b66a3460b3), [AngelList](https://mobbin.com/sites/sections/370a227d-3a6b-4449-a5d0-dc9464b8dfdd), [Fey](https://mobbin.com/sites/sections/59d91801-9504-48ee-8ce2-11d196ba5ea7), [1Password](https://mobbin.com/sites/sections/96873cd2-c234-4327-8fcc-073fcb5121c5), [Shopify](https://mobbin.com/sites/sections/81666126-ccec-4727-9fb2-2c65ae94cf0a).

## FAQ `[PATH-G-SEC-FAQ]`
**When:** Answering the questions that stop a visitor.
**Do:**
- A single column of collapsed questions. Heading above, or heading left and list right on wide screens.
- Show 3 questions on a homepage, or up to 6 when it sells a paid product (PATH-G-DETAIL), and link to the rest. End with a way to ask a person.
- Thin lines between questions are fine. PATH-G-DIVIDERS is about lines between sections.
**Builds on:** PATH-G-DETAIL, PATH-G-DIVIDERS
**Basis:** Collapsed single column and both heading positions are observed, usually with 5 to 7 questions. The cap of 3, or 6 for paid products, is judgment (PATH-G-DETAIL).
**Seen:** [Notion](https://mobbin.com/sites/sections/6c304a17-56d1-4f33-9818-d6cd696d2d1d), [Frontify](https://mobbin.com/sites/sections/d6c24906-086c-425a-812e-40978ca0f4a2), [metic.](https://mobbin.com/sites/sections/fbb7602b-90b2-48a3-ab3f-6e9fccacb100), [illoca](https://mobbin.com/sites/sections/5ad2eb0a-5b35-4e4b-8116-264da3499b3a), [Readymag](https://mobbin.com/sites/sections/c9d4e91b-98a6-4405-b0a6-ab4c41b9fe5c), [mymind](https://mobbin.com/sites/sections/4531c6c8-f12c-418b-ae56-3c972f8d4552).

## Closing call to action `[PATH-G-SEC-CLOSE]`
**When:** The last section before the footer.
**Do:**
- A short headline, at most one line under it, and the same primary action and label as the hero.
- Center it. Give it its own background so it reads as the end of the page.
- A second option is a plain link, not a second button.
**Builds on:** PATH-G-CTA, PATH-G-ALIGN
**Basis:** Short headline, centering and own background are observed. Some ship two buttons (OpenTable, Claude); PATH-G-CTA wins.
**Seen:** [OpenTable](https://mobbin.com/sites/sections/d4302d2c-e0d9-4848-8b2b-87c7d1fe056f), [The Leap](https://mobbin.com/sites/sections/5a5e734d-0b06-4545-8131-5e421c4560be), [Wise](https://mobbin.com/sites/sections/83be77f7-4581-49bd-894e-bf9048e51b22), [Acquired](https://mobbin.com/sites/sections/dec9a609-8f10-4ee0-9868-d6e0277b9f0d), [Notion](https://mobbin.com/sites/sections/8abed1a3-73c3-46af-a057-9e45bf8840bf), [Grammarly](https://mobbin.com/sites/sections/42f2a4f4-e368-4243-9f2e-61234cfbcc91), [Claude](https://mobbin.com/sites/sections/3ad59aee-0e6a-47e2-a84a-f6bda99a6702), [fal](https://mobbin.com/sites/sections/f51c042f-1fc6-4b62-a9ef-06ad11187090).

## Footer `[PATH-G-SEC-FOOTER]`
**When:** The footer of a marketing page.
**Do:**
- Wordmark, link groups with short headings, then a small bottom row for legal links, copyright, language and social icons.
- Link size follows PATH-G-FOOTER.
**Builds on:** PATH-G-FOOTER
**Basis:** The structure is observed. Almost every example uses small links, which PATH-G-FOOTER now requires.
**Seen:** [Notion](https://mobbin.com/sites/sections/4b14cc89-6240-4a45-af6f-db815b1e72e2), [Dovetail](https://mobbin.com/sites/sections/bc5302dd-40da-4974-9ca8-8ee93fccf2fb), [Squarespace](https://mobbin.com/sites/sections/10f3b92c-1829-4e60-8f75-265bf7919ec1), [Lovart](https://mobbin.com/sites/sections/44d05bc1-e20b-4c1d-b8fe-bbe60e730a3a), [Calendly](https://mobbin.com/sites/sections/b78f17db-eeb0-4276-bbfa-31d7c0812601), [Mixpanel](https://mobbin.com/sites/sections/1d050a7d-840b-4110-bb1b-303ae9fd76e8), [Quicken](https://mobbin.com/sites/sections/73651ab8-9f28-4023-ba08-c0a4dcbcf689), [Fiasco](https://mobbin.com/sites/sections/af0c1930-9ed3-4ed4-9af0-dfbc96b3a625).
