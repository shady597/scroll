export interface StoryBeat {
  id: string;
  chapter: string;
  label: string;
  title: string;
  description: string;
  metaLabel: string;
  metaValue: string;
  /** Normalized scroll range within the walkthrough stage (0 to 1) */
  start: number;
  end: number;
  align: 'left' | 'right' | 'center';
}

export const STORY_BEATS: StoryBeat[] = [
  {
    id: 'threshold',
    chapter: '01',
    label: 'Arrival & Threshold',
    title: 'Stepping Across the Stone Axis',
    description:
      'Placeholder copy: The approach compresses light before opening inward, framing the main entrance with recessed timber soffits and raw travertine.',
    metaLabel: 'Elevation',
    metaValue: 'North Approach',
    start: 0.02,
    end: 0.18,
    align: 'left',
  },
  {
    id: 'foyer',
    chapter: '02',
    label: 'Entry Foyer',
    title: 'An Unbroken Sightline Through the Plan',
    description:
      'Placeholder copy: Floor-to-ceiling glazing pulls daylight deep into the vestibule, orienting movement along a single continuous circulation spine.',
    metaLabel: 'Volume',
    metaValue: '3.6m Clear Ceiling',
    start: 0.21,
    end: 0.39,
    align: 'right',
  },
  {
    id: 'living',
    chapter: '03',
    label: 'Living Pavilion',
    title: 'Warm Timber Meets Monolithic Concrete',
    description:
      'Placeholder copy: Acoustic oak paneling softens the expansive main hall, anchoring low-profile seating around natural cross-ventilation.',
    metaLabel: 'Materiality',
    metaValue: 'White Oak & Plaster',
    start: 0.42,
    end: 0.6,
    align: 'left',
  },
  {
    id: 'kitchen',
    chapter: '04',
    label: 'Kitchen & Dining Flow',
    title: 'Sculpted Stone as Social Anchor',
    description:
      'Placeholder copy: Concealed millwork keeps visual noise minimal while a monolithic island bridges culinary prep and informal gathering.',
    metaLabel: 'Span',
    metaValue: 'Open-Plan Gallery',
    start: 0.63,
    end: 0.81,
    align: 'right',
  },
  {
    id: 'sanctuary',
    chapter: '05',
    label: 'Inner Sanctuary',
    title: 'Transitioning Toward Quiet Corners',
    description:
      'Placeholder copy: As the camera glides into the deeper wing, indirect grazing light and warm shadows signal a calmer private zone.',
    metaLabel: 'Atmosphere',
    metaValue: 'Indirect Daylight',
    start: 0.84,
    end: 0.98,
    align: 'center',
  },
];
