import { ColumnSummary } from '../types';
import { fetchAIAnalysis } from '../utils/stats';

// This service now acts as a bridge to the backend AI endpoint
// This prevents exposing API keys in the frontend code.

export const analyzeSummary = async (summary: ColumnSummary[]) => {
  try {
    const text = await fetchAIAnalysis(summary);
    return text;
  } catch (error) {
    console.error("AI Service Error:", error);
    return "Unable to generate AI insights. Ensure the Python backend is running and the API Key is set.";
  }
};

export const explainHypothesis = async (testType: string, col1: string, col2: string, result: { statistic: number, pValue: number }) => {
    // For the demo, we can construct a simple explanation locally or add another endpoint
    // To keep it simple and fast, we'll generate a template string here, 
    // but in a full version, this would also hit an endpoint like /ai/explain-test
    
    const significant = result.pValue < 0.05;
    return `
      **Test:** ${testType} between '${col1}' and '${col2}'
      **Result:** ${significant ? "Statistically Significant" : "Not Significant"} (p=${result.pValue.toFixed(4)})
      
      **Interpretation:**
      The p-value is ${significant ? "less" : "greater"} than 0.05. 
      This suggests that there ${significant ? "IS" : "is NO"} significant statistical difference between the groups in '${col1}' regarding their '${col2}' values.
    `;
}
