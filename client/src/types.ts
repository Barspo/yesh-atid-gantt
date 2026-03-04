export interface Department {
  id: number;
  name: string;
  name_en: string;
  color: string;
  sort_order: number;
}

export interface GanttEvent {
  id: number;
  title: string;
  description: string;
  department_id: number;
  start_date: string;
  end_date: string;
  progress: number;
  department_name: string;
  department_color: string;
  created_at: string;
  updated_at: string;
}

export interface EventFormData {
  title: string;
  description: string;
  department_id: number;
  start_date: string;
  end_date: string;
  progress: number;
}

export type ViewModeType = 'Day' | 'Week' | 'Month' | 'Year';
