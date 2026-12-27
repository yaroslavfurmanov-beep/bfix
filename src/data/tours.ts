import { asset } from '../lib/asset';

/**
 * Big projects get a scroll-driven video walkthrough.
 * Every chapter is a stretch of the video [from, to) in seconds;
 * `after` is the second the same room switches from "before" to "after"
 * (leave it out when the whole chapter is one state).
 */
export interface Chapter {
  id: string;
  title: string;
  text: string;
  from: number;
  to: number;
  after?: number;
  state?: 'before' | 'after';
  /** stills for the reduced-motion version and the recap grid */
  before?: string;
  afterImg?: string;
}

export interface Tour {
  slug: string;
  title: string;
  place: string;
  tags: string;
  lead: string;
  duration: number;
  video: { desktop: string; mobile: string; poster: string };
  facts: { value: string; label: string }[];
  chapters: Chapter[];
  projectHref: string;
}

const still = (n: string) => asset(`/img/boca-tour/${n}.webp`);

export const bocaTour: Tour = {
  slug: 'boca-raton',
  title: 'Full home remodel',
  place: 'Boca Raton',
  tags: 'full renovation / demolition / repairs / paint / exterior',
  lead: 'One house, every room. Scroll to walk through it the way it looked on day one, and the way I handed it back.',
  duration: 96,
  video: {
    desktop: asset('/video/boca-tour/tour-1280.mp4'),
    mobile: asset('/video/boca-tour/tour-m.mp4'),
    poster: asset('/video/boca-tour/poster.webp'),
  },
  facts: [
    { value: '9', label: 'rooms and spaces redone' },
    { value: '2', label: 'bathrooms rebuilt' },
    { value: '~11 weeks', label: 'from demolition to the last coat of paint' },
  ],
  projectHref: asset('/projects/boca-raton/'),
  chapters: [
    { id: 'arrival', title: 'Where it started', from: 0, to: 4, state: 'before', before: still('c01b'),
      text: 'The house on day one: faded stucco, worn garage doors and a front walk that had seen better days.' },
    { id: 'entry', title: 'Entry and hallway', from: 4, to: 9, state: 'before', before: still('c02b'),
      text: 'Dark tile and pink walls throughout. Both went: new floors across the whole house and fresh paint on every wall.' },
    { id: 'bath-1', title: 'Hall bathroom', from: 9, to: 18, after: 13.6, before: still('c03b'), afterImg: still('c03a'),
      text: 'Out: the old vanity, the bulb strip and the tub surround. In: a long floating vanity, a large mirror, a glass shower and new lighting.' },
    { id: 'living', title: 'Living room', from: 18, to: 30, after: 23.6, before: still('c04b'), afterImg: still('c04a'),
      text: 'Vertical blinds, pink walls and dark tile replaced with light floors, black-frame sliding doors, a slatted feature wall and a pendant light.' },
    { id: 'bedroom', title: 'Bedroom', from: 30, to: 40, after: 34.6, before: still('c05b'), afterImg: still('c05a'),
      text: 'The ceiling fan and heavy curtains came down. Wood-look floor, a new door to the yard, smooth walls and recessed lights.' },
    { id: 'bath-2', title: 'Second bathroom', from: 40, to: 50, after: 44.6, before: still('c06b'), afterImg: still('c06a'),
      text: 'Dark stone tile and the old vanity removed. Now a light tiled shower behind glass, a floating vanity, a modern toilet and a lit mirror.' },
    { id: 'family', title: 'Family room', from: 50, to: 61, after: 55.6, before: still('c07b'), afterImg: still('c07a'),
      text: 'Same room, same column, completely different light: new floors, smooth white walls and wide black-frame doors to the patio.' },
    { id: 'kitchen', title: 'Kitchen', from: 61, to: 72, after: 65.6, before: still('c08b'), afterImg: still('c08a'),
      text: 'Oak cabinets out. Two-tone cabinets, light countertops, a range hood and new stainless appliances in.' },
    { id: 'garage', title: 'Garage', from: 72, to: 80, after: 75.6, before: still('c09b'), afterImg: still('c09a'),
      text: 'From a stained concrete floor and a damaged ceiling to a finished garage: coated floor, hexagon LED lights, storage and a laundry corner.' },
    { id: 'walk', title: 'The finished house', from: 80, to: 90, state: 'after', afterImg: still('c10a'),
      text: 'One continuous walk from room to room: the same floors, the same palette and the same level of finish everywhere.' },
    { id: 'exterior', title: 'Outside', from: 90, to: 96, state: 'after', afterImg: still('c11a'),
      text: 'White stucco with a dark trim band, new garage doors, a glass entry door, a stone walkway, new planting and a refinished driveway.' },
  ],
};
