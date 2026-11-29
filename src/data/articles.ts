import { asset } from '../lib/asset';

/**
 * Blog articles ("Tips for Florida homes").
 * Body is a list of blocks so every article uses the same page template:
 *   h2 — section title (also listed in "In this article")
 *   p  — paragraph (may contain <b>/<i>)
 *   list — bullet list, steps — numbered list
 *   tip — dark callout "From the job site"
 *   ba — before / after photo pair, img — single photo
 */
export type Block =
  | { h2: string; id: string }
  | { p: string }
  | { list: string[] }
  | { steps: { title: string; text: string }[] }
  | { tip: string }
  | { ba: { before: string; after: string; caption: string } }
  | { img: { src: string; caption: string } };

export interface Article {
  slug: string;
  tag: string;
  /** title as one line (cards, <title>) */
  title: string;
  /** H1: light part + bold part */
  h1: [string, string];
  lead: string;
  description: string;
  cover: string;
  card: string;
  /** portfolio work types to suggest at the end, most relevant first */
  related: string[];
  body: Block[];
}

const img = (p: string) => asset(`/img/${p}`);

export const articles: Article[] = [
  /* ---------------------------------------------------------------- caulking */
  {
    slug: 'bathroom-caulk-black-peeling',
    tag: 'caulking',
    title: 'Why bathroom caulk turns black and peels in Florida',
    h1: ['Why bathroom caulk', 'turns black and peels'],
    lead: 'Black spots in the corners of the tub, a bead that lifts at the edge, a gap you can slide a fingernail into. In a Florida bathroom this happens faster than anywhere else — and it almost always comes down to the same few reasons.',
    description: 'Why caulk around the tub and shower turns black and peels in humid Florida bathrooms, when cleaning is enough, and how to re-caulk so it lasts.',
    cover: img('ba/tub-before.webp'),
    card: img('article-caulking.webp'),
    related: ['caulking', 'turnover'],
    body: [
      { h2: 'Black caulk is mold, not dirt', id: 'mold' },
      { p: 'Those black dots are mildew. A bathroom gives it everything it needs: warm air, water on every surface after a shower and a little soap scum to feed on. Florida humidity means the room never fully dries out, so the mildew keeps growing.' },
      { p: 'Caulk is soft and slightly porous, so mildew doesn’t just sit on top of it — it roots into the bead and, worse, gets <b>behind</b> it, between the caulk and the tile or tub. That is why scrubbing helps for a week and then the stain comes back in the same place.' },
      { h2: 'Why it peels and cracks', id: 'peeling' },
      { p: 'A caulk line fails for a handful of reasons, and in most bathrooms it’s more than one at once:' },
      { list: [
        '<b>New caulk over old caulk.</b> Fresh silicone doesn’t bond to old silicone or to soap film. It looks fine for a month, then the edge lifts.',
        '<b>The joint wasn’t dry.</b> Water trapped under the bead keeps it from sticking and gives mildew a head start.',
        '<b>The wrong product.</b> Painter’s acrylic caulk is made for trim, not for a joint that sits in water every day.',
        '<b>The tub moves.</b> A tub flexes a little under the weight of water and a person. If it was caulked empty, the bead gets stretched every time it’s filled and tears away.',
        '<b>Showering too soon.</b> Most silicone needs about a day to cure. Water before that weakens it from the start.',
      ] },
      { ba: { before: img('ba/tub-before.webp'), after: img('ba/tub-after.webp'), caption: 'Old bead with mildew underneath — cut out completely and replaced' } },
      { h2: 'Can you just clean it?', id: 'clean' },
      { p: 'If the spots are only on the surface and the bead is still tight everywhere, yes. Spray a mildew cleaner, let it sit for the time on the label, rinse and dry the joint well. Never mix bleach-based cleaners with ammonia or acids, and keep the fan running.' },
      { p: 'If the black is <b>under</b> the caulk, the edge is lifting, or there are gaps, cleaning won’t fix it. The only real fix is to take the old bead out and start again.' },
      { tip: 'Press on the bead with a fingernail along the whole line. If it moves, lifts or feels hollow anywhere, water is already getting behind it — that line needs to be replaced, not cleaned.' },
      { h2: 'How I re-caulk a tub so it lasts', id: 'how' },
      { steps: [
        { title: 'All of the old caulk comes out', text: 'Every bit of it, with a blade and a caulk remover where it’s stubborn. Nothing new goes over old material.' },
        { title: 'Clean and kill the mildew', text: 'The joint is cleaned and treated for mildew, then wiped with alcohol so there’s no soap film left for the new bead to sit on.' },
        { title: 'Let it dry', text: 'The joint has to be completely dry. In a Florida bathroom that can mean a few hours with the fan on — this step is not worth rushing.' },
        { title: 'Fill the tub with water', text: 'The tub is caulked while it’s weighted down, so the bead isn’t stretched later when it’s used.' },
        { title: '100% silicone, one clean line', text: 'Kitchen & bath silicone with mildew protection, taped edges and one smooth pass. The tape comes off right away for a sharp line.' },
        { title: 'Hands off for a day', text: 'No showers until the silicone has cured — usually about 24 hours. Then the water in the tub can go.' },
      ] },
      { h2: 'Keep it clean longer', id: 'care' },
      { list: [
        'Run the bathroom fan during the shower and for 20–30 minutes after.',
        'Squeegee or towel the corners of the tub and the bottom row of tile.',
        'Leave the shower curtain or door open so the tub can dry.',
        'Wipe the line with a mildew cleaner every couple of weeks, before spots appear.',
      ] },
      { p: 'Even a good caulk line is a maintenance item. In a busy bathroom it’s normal to redo it every few years — the goal is that it stays clean and tight until then.' },
    ],
  },

  /* ---------------------------------------------------------------- painting */
  {
    slug: 'exterior-paint-peeling-causes',
    tag: 'painting',
    title: "Peeling paint outside? Here's what usually causes it",
    h1: ['Peeling paint outside?', 'Here’s what causes it'],
    lead: 'Paint that blisters, curls and falls off in flakes is not just old paint. Something made it let go — and if that something isn’t fixed, a new coat will peel in exactly the same place.',
    description: 'The real reasons exterior paint peels on Florida homes, decks and stucco — moisture, prep, sun and the wrong paint — and how to repaint so it holds.',
    cover: img('ba/balcony-before.webp'),
    card: img('article-painting.webp'),
    related: ['paint', 'exterior'],
    body: [
      { h2: 'Moisture is reason number one', id: 'moisture' },
      { p: 'Most peeling starts with water getting behind the paint. It comes from a leaking gutter or roof edge, a sprinkler that hits the wall every morning, a deck board that holds water, or a crack in stucco that lets rain in. When the sun heats the wall, that moisture tries to escape and pushes the paint off from behind — first as blisters, then as flakes.' },
      { p: 'Look at where it peels. Paint that fails near the ground, under windows, around a hose bib or under a gutter is almost always a water problem, not a paint problem.' },
      { h2: 'Prep that was skipped', id: 'prep' },
      { p: 'Paint is only as good as the surface under it. The usual shortcuts that show up a year or two later:' },
      { list: [
        '<b>Painting over chalky or dirty paint.</b> Old exterior paint turns powdery in the sun. New paint sticks to the chalk, not to the wall.',
        '<b>Painting over loose paint.</b> Anything that isn’t scraped off will take the new coat with it.',
        '<b>No primer on bare spots.</b> Bare wood, patched stucco and fresh concrete need the right primer first.',
        '<b>Painting a wet surface.</b> After pressure washing, wood and stucco need time to dry out — often a couple of days in good weather.',
      ] },
      { ba: { before: img('ba/balcony-before.webp'), after: img('ba/balcony-after.webp'), caption: 'Balcony deck: flaking finish, rotten boards — repaired, sanded and refinished' } },
      { h2: 'Florida sun and heat', id: 'sun' },
      { p: 'Strong UV breaks paint down faster, especially dark colors on the south and west sides. Heat matters on painting day too: paint put on a wall in direct midday sun dries too fast to bond properly, and paint that gets an afternoon storm before it sets can wash or blister.' },
      { tip: 'I plan exterior painting around the sun and the forecast: shady side of the house in the morning, sunny side later, and no painting if rain is likely before the coat has had a few hours to set.' },
      { h2: 'The wrong paint for the job', id: 'paint' },
      { list: [
        'Interior paint used outside — it isn’t made to flex and hold up to UV and rain.',
        'Latex paint straight over old oil-based paint without a bonding primer.',
        'Regular wall paint on a deck floor that gets walked on and sits in water.',
      ] },
      { img: { src: img('ba/wash-before.webp'), caption: 'Pressure washing comes first — and then the surface needs time to dry before any paint goes on' } },
      { h2: 'How to repaint so it holds', id: 'how' },
      { steps: [
        { title: 'Fix the water first', text: 'Gutter, sprinkler, cracked stucco or a bad board — whatever is feeding the moisture gets fixed before any paint.' },
        { title: 'Wash and let it dry', text: 'Pressure wash to remove dirt, mildew and chalk, then give the surface time to dry out completely.' },
        { title: 'Scrape and sand', text: 'All loose and curling paint comes off. The edges get sanded smooth so they don’t show through.' },
        { title: 'Prime the bare spots', text: 'The right primer for wood, masonry or old glossy paint.' },
        { title: 'Two coats of good exterior paint', text: 'A quality exterior acrylic, applied in the right weather — not in full midday sun and not before rain.' },
      ] },
      { p: 'Done this way, the new paint has a clean, dry, sound surface to grip — and the reason the old paint failed is gone.' },
    ],
  },

  /* ---------------------------------------------------------------- turnover */
  {
    slug: 'rental-turnover-checklist',
    tag: 'turnover',
    title: 'Getting a rental ready between tenants: a simple checklist',
    h1: ['Getting a rental ready', 'between tenants'],
    lead: 'Every day a unit sits empty costs money, and every small thing a new tenant finds on move-in day turns into a call later. A simple checklist and one person working through it is the fastest way from keys back to keys.',
    description: 'A practical rental turnover checklist for Florida landlords: walls and paint, kitchen and bath, doors and locks, AC, safety and the outside.',
    cover: img('project-rental.webp'),
    card: img('article-turnover.webp'),
    related: ['turnover', 'paint', 'repairs'],
    body: [
      { h2: 'Start with a walk-through', id: 'walk' },
      { p: 'Walk the unit the day the old tenant leaves, with the move-in photos open on your phone. Go room by room and write down everything — every nail hole, chip, drip and missing bulb. That list becomes the plan, and the photos help with the deposit too.' },
      { h2: 'Walls and paint', id: 'walls' },
      { list: [
        'Patch nail and anchor holes, dents and scuffs.',
        'Touch up or repaint — a full repaint is often faster than chasing touch-ups that don’t match.',
        'Keep the paint name and color code for every room in one note. It makes the next turnover much easier.',
        'Check ceilings for water stains — they point to a leak that needs fixing first.',
      ] },
      { ba: { before: img('turnover-before.webp'), after: img('turnover-after.webp'), caption: 'Between tenants: patched, painted, ready for photos' } },
      { h2: 'Kitchen and bathrooms', id: 'kitchen' },
      { list: [
        'Re-caulk the tub, shower and around the sink if the line is dark or lifting.',
        'Fix dripping faucets and running toilets.',
        'Check under the sinks for leaks and soft cabinet bottoms.',
        'Test the disposal, the dishwasher and every burner on the stove.',
        'Tighten loose cabinet doors, hinges and pulls.',
      ] },
      { h2: 'Doors, locks and hardware', id: 'doors' },
      { list: [
        'Rekey or change the locks for the new tenant.',
        'Make sure every door opens, closes and latches without sticking.',
        'Check window locks and screens — torn screens are a quick fix and a common complaint.',
        'Replace missing door stops, switch plates and outlet covers.',
      ] },
      { tip: 'Do the punch list in one visit with one person. Five trades for five small jobs means five schedules to wait for — one handyman with the full list usually finishes in a day or two.' },
      { h2: 'Safety and AC', id: 'safety' },
      { list: [
        'Test every smoke alarm and replace batteries or units that fail.',
        'Change the AC filter and make sure the condensate drain is clear.',
        'Replace burned-out bulbs inside and outside.',
        'Check GFCI outlets in the kitchen, bathrooms and outside.',
      ] },
      { h2: 'Outside and the last steps', id: 'outside' },
      { list: [
        'Pressure wash the entry, walkway and patio — it’s the first thing a new tenant sees.',
        'Check exterior lights, the mailbox and house numbers.',
        'Deep clean after all the repairs are done, not before.',
        'Take new photos of every room — they’re the move-in record for the next tenant.',
      ] },
      { img: { src: img('ba/kitchen-after.webp'), caption: 'A tired kitchen refreshed with paint — cabinets sanded, primed and repainted' } },
      { p: 'A turnover doesn’t need to be a renovation. It needs a complete list, someone who works through it without waiting for anyone else, and a final walk-through before the keys go out.' },
    ],
  },
];

export const readTime = (a: Article) => {
  const text = a.lead + ' ' + a.body.map((b) => JSON.stringify(b)).join(' ');
  const words = text.replace(/<[^>]+>/g, ' ').split(/\s+/).length;
  return Math.max(3, Math.round(words / 200));
};
