import { Dataset, ColumnType, ColumnSummary } from '../types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

// Helper to handle API errors
const handleResponse = async (response: Response) => {
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || 'API Request Failed');
  }
  return response.json();
};

/**
 * Uploads a file to the Python Backend.
 * Backend parses CSV/Excel and returns the Dataset object with summary.
 */
export const uploadDataset = async (file: File): Promise<Dataset> => {
  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch(`${API_URL}/upload`, {
    method: 'POST',
    body: formData,
  });

  return handleResponse(response);
};

/**
 * Sends a request to the Python Backend to impute missing values.
 * Backend updates the dataset in memory and returns the updated view.
 */
export const imputeDataset = async (
  fileName: string,
  column: string,
  strategy: 'mean' | 'median' | 'mode' | 'knn'
): Promise<Dataset> => {
  const response = await fetch(`${API_URL}/impute`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ fileName, column, strategy }),
  });

  return handleResponse(response);
};

/**
 * Runs a hypothesis test on the Python Backend.
 */
export const runHypothesisTest = async (
  fileName: string,
  groupCol: string,
  valueCol: string,
  testType: string
): Promise<{ statistic: number; pValue: number; significant: boolean }> => {
  const response = await fetch(`${API_URL}/hypothesis`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ fileName, groupCol, valueCol, testType }),
  });

  return handleResponse(response);
};

/**
 * Calls Python backend for AI analysis to keep API keys secure on server.
 */
export const fetchAIAnalysis = async (summary: ColumnSummary[]) => {
    const response = await fetch(`${API_URL}/ai/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ summary }),
    });
    const data = await handleResponse(response);
    return data.text;
}
