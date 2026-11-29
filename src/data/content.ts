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
  { tags: 'house flip / outdoor', title: 'House Flip & Pool Deck in Jupiter', image: asset('/img/project-jupiter.webp'), href: asset('/portfolio/') },
  { tags: 'repairs / pre-sale prep', title: 'Pre-Sale Refresh in West Palm', image: asset('/img/project-westpalm.webp'), href: asset('/portfolio/') },
  { tags: 'rental turnover', title: 'Rental Turnover, Tenant-Ready', image: asset('/img/project-rental.webp'), href: asset('/portfolio/') },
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
  { tag: 'caulking', title: 'Why bathroom caulk turns black and peels in Florida', image: asset('/img/article-caulking.webp') },
  { tag: 'painting', title: "Peeling paint outside? Here's what usually causes it", image: asset('/img/article-painting.webp') },
  { tag: 'turnover', title: 'Getting a rental ready between tenants: a simple checklist', image: asset('/img/article-turnover.webp') },
];

/* ---------- portfolio page ---------- */
export const workTypes = [
  { id: 'caulking', label: 'Caulking' },
  { id: 'exterior', label: 'Exterior' },
  { id: 'turnover', label: 'Turnover' },
  { id: 'paint', label: 'Paint' },
  { id: 'demolition', label: 'Demolition' },
  { id: 'repairs', label: 'Repairs' },
] as const;

type WorkType = (typeof workTypes)[number]['id'];
interface PortfolioItem {
  title: string;
  place?: string;
  text: string;
  types: WorkType[];
  image: string;
  before?: string;
  wide?: boolean;
  href?: string;
}

export const portfolio: PortfolioItem[] = [
  {
    title: 'Full home remodel',
    place: 'Boca Raton',
    text: 'Selective demolition, new drywall and ceilings, large-format tile floors, fresh paint and finish work throughout — from a bare shell to move-in ready.',
    types: ['demolition', 'repairs', 'paint'],
    image: asset('/img/project-featured.webp'),
    wide: true,
    href: asset('/projects/boca-raton/'),
  },
  { title: 'House flip & pool deck', place: 'Jupiter', text: 'Interior tear-out, new travertine pool deck and a clean fence line for a full flip.', types: ['demolition', 'exterior'], image: asset('/img/project-jupiter.webp') },
  { title: 'Kitchen cabinets repainted', text: 'Oak cabinets sanded, primed and painted charcoal — a new kitchen without a new kitchen budget.', types: ['paint', 'turnover'], image: asset('/img/ba/kitchen-after.webp'), before: asset('/img/ba/kitchen-before.webp') },
  { title: 'Pre-sale refresh', place: 'West Palm Beach', text: 'Deck and balcony railings repaired and repainted before the listing photos.', types: ['exterior', 'paint', 'repairs'], image: asset('/img/project-westpalm.webp') },
  { title: 'New backyard deck', text: 'Old patio pavers covered with a raised deck and a new railing.', types: ['exterior', 'repairs'], image: asset('/img/ba/yarddeck-after.webp'), before: asset('/img/ba/yarddeck-before.webp') },
  { title: 'Rental turnover', text: 'Paint, wood-look tile and the full punch list between tenants.', types: ['turnover', 'paint', 'repairs'], image: asset('/img/project-rental.webp') },
  { title: 'Driveway pressure washing', text: 'Years of mildew and tire marks off the pavers in one visit.', types: ['exterior'], image: asset('/img/ba/wash-after.webp'), before: asset('/img/ba/wash-before.webp') },
  { title: 'Balcony deck restored', text: 'Rotten boards replaced, deck sanded and stained.', types: ['exterior', 'repairs', 'paint'], image: asset('/img/ba/balcony-after.webp'), before: asset('/img/ba/balcony-before.webp') },
  { title: 'Bathtub refinished & re-caulked', text: 'Stained anti-slip surface cleaned up, old bead out, fresh caulk line.', types: ['caulking', 'repairs'], image: asset('/img/ba/tub-after.webp'), before: asset('/img/ba/tub-before.webp') },
  { title: 'Drywall damage patched', text: 'Hole cut out, patched, textured and painted to match the wall.', types: ['repairs', 'paint'], image: asset('/img/ba/drywall-after.webp'), before: asset('/img/ba/drywall-before.webp') },
];
