export enum CalculatorMode {
  STANDARD = 'STANDARD',
  AI = 'AI'
}

export interface HistoryItem {
  id: string;
  expression: string;
  result: string;
  timestamp: number;
  isAi?: boolean;
}

export interface ButtonConfig {
  label: string;
  value: string;
  type: 'number' | 'operator' | 'action' | 'scientific';
  className?: string;
  colSpan?: number;
}