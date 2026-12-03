/**
 * Single source of truth for the listing shown in the walkthrough.
 *
 * Every value here is editable demo data — replace it with the real property
 * before pitching a client. `rooms[].id` must match an id in `storyBeats.ts`
 * so the static details section can link each room back to its film moment.
 */

export interface RoomDetail {
  /** Matches StoryBeat.id */
  id: string;
  name: string;
  dimensions: string;
  orientation: string;
  materials: string;
  summary: string;
}

export interface Agent {
  name: string;
  role: string;
  phone: string;
  email: string;
  responseTime: string;
  initials: string;
}

export interface Listing {
  reference: string;
  title: string;
  tagline: string;
  location: string;
  neighborhood: string;
  price: string;
  priceNote: string;
  beds: number;
  baths: number;
  areaSqm: number;
  plotSqm: number;
  yearBuilt: number;
  tenure: string;
  description: string;
  amenities: string[];
  rooms: RoomDetail[];
  agent: Agent;
}

export const LISTING: Listing = {
  reference: 'RES-01',
  title: 'Ridgeview Residence',
  tagline: 'A continuous scroll walkthrough from approach to inner sanctuary.',
  location: 'Ridgeview, Nairobi',
  neighborhood: 'Westlands',
  price: 'KES 148,000,000',
  priceNote: 'Guide price · viewing by appointment',
  beds: 4,
  baths: 5,
  areaSqm: 420,
  plotSqm: 1200,
  yearBuilt: 2022,
  tenure: 'Freehold',
  description:
    'A four-bedroom residence arranged around a single continuous circulation spine. Timber soffits and travertine frame the approach, while floor-to-ceiling glazing pulls daylight through the entry, living pavilion and kitchen gallery before the plan settles into a quieter private wing.',
  amenities: [
    'Backup power',
    'Borehole & filtration',
    '24/7 manned security',
    'Fibre internet',
    'Solar water heating',
    'Staff quarters',
    'Double garage',
    'Mature garden',
  ],
  rooms: [
    {
      id: 'threshold',
      name: 'Arrival Court',
      dimensions: '7.2 × 5.4 m',
      orientation: 'North approach',
      materials: 'Travertine, timber soffit',
      summary:
        'A compressed stone threshold that opens inward, framing the main entrance before the plan releases into the foyer.',
    },
    {
      id: 'foyer',
      name: 'Entry Foyer',
      dimensions: '4.8 × 3.6 m',
      orientation: 'South-east',
      materials: 'Plaster, white oak',
      summary:
        'An unbroken sightline through the plan, with daylight carried deep into the vestibule along a single circulation spine.',
    },
    {
      id: 'living',
      name: 'Living Pavilion',
      dimensions: '6.4 × 5.2 m',
      orientation: 'South-facing',
      materials: 'White oak, fair-faced concrete',
      summary:
        'Acoustic oak paneling softens the main hall, anchoring low-profile seating around natural cross-ventilation.',
    },
    {
      id: 'kitchen',
      name: 'Kitchen & Dining',
      dimensions: '5.6 × 4.4 m',
      orientation: 'East-facing',
      materials: 'Sculpted stone, concealed millwork',
      summary:
        'Concealed millwork keeps visual noise minimal while a monolithic island bridges culinary prep and informal gathering.',
    },
    {
      id: 'sanctuary',
      name: 'Master Suite',
      dimensions: '5.8 × 4.6 m',
      orientation: 'West-facing',
      materials: 'Warm plaster, oak joinery',
      summary:
        'Indirect grazing light and warm shadows settle the plan into a calmer private zone at the end of the film.',
    },
  ],
  agent: {
    name: 'Amina Wanjiru',
    role: 'Listing agent',
    phone: '+254 700 000 000',
    email: 'viewings@ridgeview.example',
    responseTime: 'within 2 hours',
    initials: 'AW',
  },
};
