// All entries, including the example marked owner-only, are fictional and public demo data.
const entries = [
  {
    id: 'heat-pump-service',
    title: 'Heat pump service', kind: 'document', audience: 'buyer', icon: 'fan',
    summary: 'The May 2024 service invoice lists a filter clean and an operating check.',
    quote: 'Cleaned indoor filters and completed the operating check.',
    source: 'Service invoice HM-DEMO-01, page 1 · 14 May 2024'
  },
  {
    id: 'gutter-maintenance',
    title: 'Gutter maintenance', kind: 'recollection', audience: 'buyer', icon: 'rain',
    summary: 'Mia remembers clearing the gutters each autumn.',
    quote: 'I usually cleared the gutters after the leaves fell.',
    source: 'Mia, owner · Recorded 2 June 2024'
  },
  {
    id: 'roof-installation-date',
    title: 'Roof installation date', kind: 'unknown', audience: 'buyer', icon: 'roof',
    summary: 'The year the roof was installed is still unknown.',
    source: 'No dated installation record in this sample. A roofer’s invoice or warranty could establish the date.'
  },
  {
    id: 'hot-water-cylinder',
    title: 'Hot water cylinder', kind: 'document', audience: 'buyer', icon: 'water',
    summary: 'A plumber recorded a replacement cylinder in March 2022.',
    quote: 'Removed old cylinder and fitted a new 180 L hot water cylinder.',
    source: 'Plumbing invoice HM-DEMO-02, page 2 · 8 March 2022'
  },
  {
    id: 'exterior-paint',
    title: 'Exterior paint', kind: 'recollection', audience: 'buyer', icon: 'paint',
    summary: 'Mia recalls repainting the front veranda in summer.',
    quote: 'We painted the veranda over the summer break. I don’t remember the year.',
    source: 'Mia, owner · Recorded 4 June 2024'
  },
  {
    id: 'garden-plans',
    title: 'Garden plans', kind: 'recollection', audience: 'owner', icon: 'leaf',
    summary: 'Mia kept a personal note about the back garden.',
    quote: 'I wanted to plant a lemon tree near the kitchen.',
    source: 'Mia, owner · Recorded 9 June 2024'
  }
];

function filterEntries(records, kind) {
  return records.filter(entry => kind === 'all' || entry.kind === kind);
}

function buyerCopy(records) {
  return records.filter(entry => entry.audience === 'buyer')
    .map(({ title, kind, summary, quote, source }) => ({ title, kind, summary, quote, source }));
}

if (typeof module !== 'undefined') module.exports = { entries, filterEntries, buyerCopy };
