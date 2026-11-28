import { asset } from '../lib/asset';

// Page content taken from the Figma layout (d_mainpage / block_services).

export const compareSlides = [
  { key: 'kitchen', title: 'Kitchen cabinets repainted' },
  { key: 'yarddeck', title: 'New backyard deck with railing' },
  { key: 'wash', title: 'Driveway pressure washing' },
  { key: 'balcony', title: 'Balcony deck restored and stained' },
  { key: 'tub', title: 'Bathtub refinished' },
  { key: 'drywall', title: 'Drywall damage patched and painted' },
].map((s) => ({
  title: s.title,
  before: asset(`/img/ba/${s.key}-before.webp`),
  after: asset(`/img/ba/${s.key}-after.webp`),
}));

export const services = [
  { title: 'Paint', icon: { side: 'r', dx: -19, dy: -3, w: 77, h: 85 }, text: 'Walls, ceilings, trim and doors. Floors covered, clean lines, site cleaned after' },
  { title: 'Repairs', icon: { side: 'l', dx: -69, dy: 2, w: 80, h: 74 }, text: 'Drywall holes and dents, sticking doors, loose hardware, trim and the other small fixes on your list' },
  { title: 'Caulking', icon: { side: 'r', dx: -37, dy: 9, w: 99, h: 72 }, text: 'The old bead comes out completely before the new one goes on' },
  { title: 'Turnover', icon: { side: 'l', dx: -49, dy: -2, w: 86, h: 75 }, text: 'Getting a home ready to sell or rent:\nthe whole small-fix list, one person, one plan' },
  { title: 'Exterior', icon: { side: 'r', dx: -20, dy: 0, w: 89, h: 73 }, text: 'Fence and deck boards replaced, decks repainted, pressure washing for decks, patios and pool areas' },
  { title: 'Demolition', icon: { side: 'r', dx: -56, dy: 0, w: 93, h: 76 }, text: 'Carpet, floor tile, baseboards and old shelving taken out, so the room is ready for what comes next.' },
].map((s) => ({
  ...s,
  before: asset(`/img/svc-${s.title.toLowerCase()}-before.webp`),
  after: asset(`/img/svc-${s.title.toLowerCase()}-after.webp`),
}));

export const projects = [
  { tags: 'house flip / outdoor', title: 'House Flip & Pool Deck in Jupiter', image: asset('/img/project-jupiter.webp'), href: '#works' },
  { tags: 'repairs / pre-sale prep', title: 'Pre-Sale Refresh in West Palm', image: asset('/img/project-westpalm.webp'), href: '#works' },
  { tags: 'rental turnover', title: 'Rental Turnover, Tenant-Ready', image: asset('/img/project-rental.webp'), href: '#works' },
];

const dianeText =
  'Furman Bogdan did an excellent job.\nHe worked diligently for almost 6 hours straight.\nEverything he put together was done with expertise and care.\n\nHe put together a full outdoor sitting set, 4 metal chairs and 2 nightstands that were a nightmare . We will use him again!';

export const reviews = [
  { name: 'Diane D.', text: dianeText, date: 'Aug 13,2025' },
  { name: 'Diane G.', text: dianeText, date: 'Oct 18,2025' },
  {
    name: 'Jeff S.',
    text: 'Bogdan was punctual, skilled, has a positive attitude and pays meticulous attention to detail.\n\nHe works igently, moves swiftly, and is relentless in ensur quality over mere completion. He delivered on time and on budget, as promised. Highly recommended.',
    date: 'Nov 4,2025',
  },
];

export const articles = [
  { tag: 'caulking', title: 'Why bathroom caulk turns black and peels in Florida', image: asset('/img/article.webp') },
  { tag: 'painting', title: "Peeling paint outside? Here's what usually causes it", image: asset('/img/article.webp') },
  { tag: 'turnover', title: 'Getting a rental ready between tenants: a simple checklist', image: asset('/img/article.webp') },
];
