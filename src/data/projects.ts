import { asset } from '../lib/asset';

/** Project page: Boca Raton full remodel (/projects/boca-raton/) */
export const bocaProject = {
  title: 'Full home remodel',
  place: 'Boca Raton',
  tags: 'full renovation / demolition / repairs / paint',
  lead: 'A dated single-family home taken down to the studs inside and brought back bright, open and move-in ready — one handyman from the first wall that came down to the last coat of paint.',
  time: 'Oct – Dec 2025',
  timeNote: 'About 11 weeks on site, from the first wall coming down to the last coat of paint.',
  doneShort: 'Full interior remodel',
  doneNote: 'Demolition, framing, drywall and ceilings, floors, paint and an exterior refresh.',
  cost: 'On request',
  costNote: 'Every job gets a written price up front. Ask me about a project like this one.',
  steps: [
    {
      title: 'Where|we started',
      images: ['b-ext', 'b-kit'],
      text: 'Dark tile, oak cabinets, closed-off rooms and an exterior that had seen better days. The goal was simple: a bright, open home the owners would be proud to walk into.',
    },
    {
      title: 'Demolition',
      images: ['demo'],
      text: 'Old flooring, damaged drywall and ceilings came out first, room by room. Taking everything back to the frame showed exactly what had to be fixed before anything new went in.',
    },
    {
      title: 'Framing|and openings',
      images: ['frame'],
      text: 'With the walls open, damaged framing was repaired and the openings between rooms were reframed, so the living area could read as one space.',
    },
    {
      title: 'Drywall|and ceilings',
      images: ['ceil'],
      text: 'New drywall on walls and ceilings, taped, finished and sanded smooth, with cut-outs ready for recessed lighting.',
    },
    {
      title: 'Floors|and paint',
      images: ['floor', 'paint'],
      text: 'The floor was leveled before the large-format tile went down, then every wall, ceiling and door got primer and fresh paint. Floors and fixtures stayed covered the whole time.',
    },
    {
      title: 'The result',
      images: ['living', 'kit', 'ext'],
      text: 'White walls, large-format tile, a new kitchen and black-frame doors out to the yard — and a clean new face from the street. We walked through every room together before the job was called done.',
    },
  ],
  /** popup gallery: the whole job in order, photos + short clips from site */
  gallery: [
    { src: 'b-ext', alt: 'The house before the remodel' },
    { src: 'b-kit', alt: 'The old kitchen' },
    { src: 's1', alt: 'Living room before' },
    { src: 'demo', alt: 'Demolition' },
    { src: 's2', alt: 'Living room in process — openings reframed' },
    { video: 'v1', alt: 'On site: opening up the living room' },
    { video: 'v2', alt: 'On site: framing the openings' },
    { src: 'frame', alt: 'Framing and openings' },
    { src: 'ceil', alt: 'New drywall ceilings' },
    { video: 'v3', alt: 'On site: ceilings finished' },
    { src: 'floor', alt: 'Floor leveling and tile' },
    { src: 'paint', alt: 'Paint' },
    { src: 'kit', alt: 'The new kitchen' },
    { src: 'living', alt: 'The finished living area' },
    { src: 's3', alt: 'Living room after' },
    { src: 'ext', alt: 'The house after — new exterior' },
    { src: 'hero', alt: 'The finished house' },
  ] as { src?: string; video?: string; alt: string }[],
  next: {
    title: 'House flip & pool deck in Jupiter',
    tags: 'house flip / exterior',
    image: asset('/img/project-jupiter.webp'),
    href: asset('/portfolio/?type=exterior'),
  },
};
