/**
 * Reduction tip templates. Each tip declares:
 *   - a trigger predicate that decides whether it applies to this user
 *   - a savings formula computed from the user's actual inputs
 *
 * The reduction engine evaluates all templates, filters out non-applicable
 * ones, and ranks by potential savings.
 */

import type { AssessmentData, Category } from '@/types';
import { STREAMING_FACTORS, TRANSPORT_FACTORS, DIET_FACTORS, GRID_INTENSITY, CAMERA_OFF_REDUCTION } from './emissionFactors';

const WEEKS_PER_YEAR = 52;

export interface TipTemplate {
  id: string;
  category: Category;
  title: string;
  description: (data: AssessmentData) => string;
  difficulty: 'easy' | 'medium' | 'hard';
  icon: string;
  source?: string;
  applies: (data: AssessmentData) => boolean;
  savingsKgPerYear: (data: AssessmentData) => number;
}

export const TIP_TEMPLATES: TipTemplate[] = [
  // ---------------- Digital ----------------
  {
    id: 'stream-sd',
    category: 'digital',
    title: 'Stream in SD when quality does not matter',
    description: () => 'Dropping from HD to SD cuts streaming footprint substantially — and you usually will not notice on a phone.',
    difficulty: 'easy',
    icon: '📺',
    source: 'Obringer et al. 2021',
    applies: (d) => d.digital.streamingHoursPerWeek > 3 && d.digital.streamingResolution !== 'sd',
    savingsKgPerYear: (d) => {
      const current = STREAMING_FACTORS[d.digital.streamingResolution].value;
      const sd = STREAMING_FACTORS.sd.value;
      const gramsSaved = (current - sd) * d.digital.streamingHoursPerWeek * WEEKS_PER_YEAR;
      return Math.max(0, gramsSaved / 1000);
    },
  },
  {
    id: 'camera-off',
    category: 'digital',
    title: 'Turn your camera off when just listening',
    description: () => 'Audio-only calls reduce videoconference footprint by roughly 96% according to peer-reviewed research.',
    difficulty: 'easy',
    icon: '🎙️',
    source: 'Obringer et al. 2021',
    applies: (d) => d.digital.videoCallHoursPerWeek > 1 && d.digital.cameraOffShare < 0.5,
    savingsKgPerYear: (d) => {
      // Savings = bringing the camera-off share up to 0.7
      const additionalShare = Math.max(0, 0.7 - d.digital.cameraOffShare);
      const hoursMoved = d.digital.videoCallHoursPerWeek * additionalShare * WEEKS_PER_YEAR;
      const gramsSaved = hoursMoved * 150 * CAMERA_OFF_REDUCTION;
      return gramsSaved / 1000;
    },
  },

  // ---------------- Transport ----------------
  {
    id: 'transit-once',
    category: 'transport',
    title: 'Try public transit one day a week',
    description: () => 'Swapping one car commute a week for rail/bus is the single biggest easy win for most car users.',
    difficulty: 'medium',
    icon: '🚌',
    applies: (d) => d.transport.carType !== 'none' && d.transport.carKmPerWeek > 50,
    savingsKgPerYear: (d) => {
      if (d.transport.carType === 'none') return 0;
      const carFactor = TRANSPORT_FACTORS[d.transport.carType].value;
      const railFactor = TRANSPORT_FACTORS.rail.value;
      // Move ~1/5 of weekly car km to rail.
      const kmMoved = d.transport.carKmPerWeek * 0.2 * WEEKS_PER_YEAR;
      return Math.max(0, kmMoved * (carFactor - railFactor));
    },
  },
  {
    id: 'combine-trips',
    category: 'transport',
    title: 'Combine errands into one trip',
    description: () => 'Cold engines emit more per km. Chaining errands cuts ~10% of car driving for most people.',
    difficulty: 'easy',
    icon: '🛒',
    applies: (d) => d.transport.carType !== 'none' && d.transport.carKmPerWeek > 20,
    savingsKgPerYear: (d) => {
      if (d.transport.carType === 'none') return 0;
      const factor = TRANSPORT_FACTORS[d.transport.carType].value;
      const kmSaved = d.transport.carKmPerWeek * 0.1 * WEEKS_PER_YEAR;
      return kmSaved * factor;
    },
  },
  {
    id: 'flight-fewer',
    category: 'transport',
    title: 'Choose train over short-haul flight',
    description: () => 'Per km, flying emits ~6x more than rail. One fewer flight a year is a major reduction.',
    difficulty: 'hard',
    icon: '✈️',
    applies: (d) => d.transport.flightsPerYear >= 2,
    savingsKgPerYear: (d) => {
      const flightFactor = TRANSPORT_FACTORS.flight.value;
      return d.transport.avgFlightKm * flightFactor;
    },
  },

  // ---------------- Diet ----------------
  {
    id: 'meat-free-day',
    category: 'diet',
    title: 'Try one meat-free day per week',
    description: () => 'Moving from high meat to low meat for ~14% of meals (1 day a week) is achievable and adds up.',
    difficulty: 'easy',
    icon: '🥗',
    applies: (d) => d.diet.type === 'high_meat' || d.diet.type === 'medium_meat',
    savingsKgPerYear: (d) => {
      const current = DIET_FACTORS[d.diet.type].value;
      const target = DIET_FACTORS.low_meat.value;
      return Math.max(0, (current - target) / 7); // 1 day in 7
    },
  },
  {
    id: 'reduce-beef',
    category: 'diet',
    title: 'Swap beef for chicken or fish twice a week',
    description: () => 'Beef has roughly 5x the footprint of chicken per gram of protein. Two swaps a week is meaningful.',
    difficulty: 'medium',
    icon: '🍗',
    applies: (d) => d.diet.type === 'high_meat',
    savingsKgPerYear: (_d) => {
      const high = DIET_FACTORS.high_meat.value;
      const med = DIET_FACTORS.medium_meat.value;
      return Math.max(0, (high - med) * (2 / 7));
    },
  },

  // ---------------- Energy ----------------
  {
    id: 'led-bulbs',
    category: 'energy',
    title: 'Switch the most-used bulbs to LED',
    description: () => 'LEDs use ~75% less electricity than incandescent for the same light. A few bulbs is enough to matter.',
    difficulty: 'easy',
    icon: '💡',
    applies: (d) => d.energy.electricityKWhPerMonth > 100,
    savingsKgPerYear: (d) => {
      const factor = GRID_INTENSITY[d.energy.region].value;
      // Assume 5% of monthly kWh shifts to LEDs.
      const kWhSaved = d.energy.electricityKWhPerMonth * 0.05 * 12;
      return kWhSaved * factor;
    },
  },
  {
    id: 'standby',
    category: 'energy',
    title: 'Unplug devices left on standby',
    description: () => 'Standby/vampire load is typically 5–10% of household electricity. A power strip kills it instantly.',
    difficulty: 'easy',
    icon: '🔌',
    applies: (d) => d.energy.electricityKWhPerMonth > 50,
    savingsKgPerYear: (d) => {
      const factor = GRID_INTENSITY[d.energy.region].value;
      const kWhSaved = d.energy.electricityKWhPerMonth * 0.05 * 12;
      return kWhSaved * factor;
    },
  },
];
