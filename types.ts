export enum ColumnType {
  NUMERICAL = 'Numerical',
  CATEGORICAL = 'Categorical',
  DATETIME = 'Datetime',
  BOOLEAN = 'Boolean',
  UNKNOWN = 'Unknown',
}

export interface DataRow {
  [key: string]: string | number | boolean | null;
}

export interface ColumnSummary {
  name: string;
  type: ColumnType;
  missingCount: number;
  missingPercentage: number;
  uniqueCount: number;
  uniqueValues: any[]; // Top 5 for preview
  mean?: number;
  median?: number;
  min?: number;
  max?: number;
  std?: number;
}

export interface Dataset {
  fileName: string;
  totalRows: number;
  columns: string[];
  data: DataRow[]; // First 1000 rows max for memory safety in this demo
  columnSummaries: ColumnSummary[];
}

export interface HypothesisResult {
  testName: string;
  statistic: number;
  pValue: number;
  interpretation: string;
  significant: boolean;
}
