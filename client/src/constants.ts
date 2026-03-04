import { ViewModeType } from './types';

export const PARTY_COLORS = {
  orange: '#ff522e',
  blue: '#2038f0',
} as const;

export const VIEW_MODE_LABELS: Record<ViewModeType, string> = {
  Day: 'יומי',
  Week: 'שבועי',
  Month: 'חודשי',
  Year: 'שנתי',
};

export const VIEW_MODES: ViewModeType[] = ['Day', 'Week', 'Month', 'Year'];

export const COLUMN_WIDTH: Record<ViewModeType, number> = {
  Day: 65,
  Week: 250,
  Month: 350,
  Year: 350,
};
