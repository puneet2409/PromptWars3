/**
 * Pure reducer for the app state machine. No React imports — testable as
 * a plain function. The provider in context/AppContext.tsx wires this up
 * with React's useReducer.
 */

import type {
  AssessmentData,
  Category,
  EmissionResult,
  Insight,
  ReductionTip,
  UserPreferences,
  WeeklySnapshot,
} from '@/types';
import { calculate } from '@/utils/emissionsCalculator';
import { generateInsights } from '@/utils/insightEngine';
import { generateTips } from '@/utils/reductionEngine';
import { appendSnapshot, makeSnapshot } from '@/utils/tracking';

export interface AppState {
  assessment: AssessmentData;
  result: EmissionResult | null;
  insights: Insight[];
  tips: ReductionTip[];
  history: WeeklySnapshot[];
  preferences: UserPreferences;
}

export type AppAction =
  | { type: 'SET_CATEGORY_INPUT'; category: Category; data: Partial<AssessmentData[Category]> }
  | { type: 'CALCULATE_RESULT' }
  | { type: 'SAVE_SNAPSHOT'; id: string; iso?: string }
  | { type: 'LOAD_HISTORY'; history: WeeklySnapshot[] }
  | { type: 'SET_PREFERENCES'; prefs: Partial<UserPreferences> }
  | { type: 'RESET_ASSESSMENT' };

export const INITIAL_ASSESSMENT: AssessmentData = {
  digital: {
    streamingHoursPerWeek: 7,
    streamingResolution: 'hd',
    videoCallHoursPerWeek: 3,
    cameraOffShare: 0.2,
    cloudStorageGB: 15,
  },
  transport: {
    carType: 'petrol',
    carKmPerWeek: 100,
    busKmPerWeek: 0,
    railKmPerWeek: 0,
    flightsPerYear: 1,
    avgFlightKm: 1500,
  },
  diet: { type: 'medium_meat' },
  energy: {
    region: 'IN',
    electricityKWhPerMonth: 200,
    cookingFuel: 'lpg',
    cookingFuelKgPerMonth: 12,
  },
};

export const INITIAL_STATE: AppState = {
  assessment: INITIAL_ASSESSMENT,
  result: null,
  insights: [],
  tips: [],
  history: [],
  preferences: { region: 'IN', units: 'metric' },
};

export function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_CATEGORY_INPUT': {
      // Merge per-category input shallowly. Typed as Partial<...> at the
      // action level; we trust the dispatcher to supply matching keys.
      const current = state.assessment[action.category];
      return {
        ...state,
        assessment: {
          ...state.assessment,
          [action.category]: { ...current, ...action.data },
        },
      };
    }

    case 'CALCULATE_RESULT': {
      const result = calculate(state.assessment);
      const insights = generateInsights(result);
      const tips = generateTips(state.assessment);
      return { ...state, result, insights, tips };
    }

    case 'SAVE_SNAPSHOT': {
      if (!state.result) return state;
      const snap = makeSnapshot(state.result, action.id, action.iso);
      return { ...state, history: appendSnapshot(state.history, snap) };
    }

    case 'LOAD_HISTORY':
      return { ...state, history: action.history };

    case 'SET_PREFERENCES':
      return { ...state, preferences: { ...state.preferences, ...action.prefs } };

    case 'RESET_ASSESSMENT':
      return { ...state, assessment: INITIAL_ASSESSMENT, result: null, insights: [], tips: [] };

    default:
      return state;
  }
}
