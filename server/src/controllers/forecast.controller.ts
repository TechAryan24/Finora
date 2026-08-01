import { Request, Response } from 'express';
import { prisma } from '../prisma/client';
import { forecastEngineService } from '../services/forecastEngine.service';
import { geminiService } from '../services/gemini.service';

export class ForecastController {
  /**
   * GET /api/forecast
   * Serves complete structured forecast data with AI executive explanation
   */
  async getForecast(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ success: false, message: 'Unauthorized' });
      }

      // Check AI forecast preference
      const userPref = await prisma.userPreference.findUnique({ where: { userId } });
      if (userPref && userPref.enableForecast === false) {
        return res.json({
          success: true,
          disabled: true,
          message: 'Spending Forecast is disabled in your AI preferences. Enable it in Settings to view category forecasts & cash flow predictions.',
          overview: null,
          categoryForecasts: [],
          risks: [],
          recommendations: [],
          chartData: [],
          structuredAiSummary: null
        });
      }

      // 1. Run multi-stage deterministic forecasting engine
      const forecastData = await forecastEngineService.generateForecast(userId);

      // 2. AI Explanation Layer (Generative AI consumer financial coach summary)
      let aiExplanation = `You're likely to spend around ₹${forecastData.overview.predictedExpenses.toLocaleString()} next month. If you continue spending this way, you'll save approximately ₹${forecastData.overview.predictedSavings.toLocaleString()}.`;
      let structuredAiSummary: {
        headline?: string;
        summary?: string;
        doingWell?: string;
        toImprove?: string;
        recommendedAction?: string;
      } | null = null;

      try {
        const topCategories = forecastData.categoryForecasts
          .slice(0, 3)
          .map(c => `${c.category}: ₹${c.forecastAmount} (${c.changePercentage >= 0 ? '+' : ''}${c.changePercentage}%)`)
          .join(', ');

        const prompt = `
You are Finora's AI Personal Financial Coach.
Review the following calculated spending forecast for a user:
- Predicted Expenses Next Month: ₹${forecastData.overview.predictedExpenses}
- Estimated Monthly Income: ₹${forecastData.overview.predictedIncome}
- Projected Savings: ₹${forecastData.overview.predictedSavings}
- Available Discretionary Cushion: ₹${forecastData.overview.safeDiscretionarySpending}
- Confidence Score: ${forecastData.overview.confidenceScore}%
- Top Categories: ${topCategories}
- Risks Detected: ${forecastData.risks.map(r => r.title).join('; ') || 'None'}

Generate a JSON object with this exact schema (no markdown fences around JSON, or standard JSON code block):
{
  "headline": "Good News 🎉" (or "Monthly Outlook 🔮" or "Attention Needed ⚠️"),
  "summary": "1-2 sentences in plain English stating expected spending and savings in warm, encouraging language.",
  "doingWell": "One positive financial habit or reduced spending category.",
  "toImprove": "One key area to watch out for or growing spending category.",
  "recommendedAction": "One actionable step the user should take right now."
}

Rules:
- DO NOT use technical jargon (no deterministic, confidence bands, velocity, cash outflows, etc.).
- Use simple everyday money terms (spending, savings, available money, upcoming bills).
- Return ONLY valid JSON.
`;

        const rawText = await geminiService.generateText(prompt, 'SpendingForecastAIExplanation');
        if (rawText && rawText.trim()) {
          const parsed = geminiService.extractJSON(rawText) as any;
          if (parsed && typeof parsed === 'object') {
            structuredAiSummary = {
              headline: parsed.headline || 'Good News 🎉',
              summary: parsed.summary || rawText,
              doingWell: parsed.doingWell || 'Keeping essential expenses under control.',
              toImprove: parsed.toImprove || 'Watch out for unexpected discretionary purchases.',
              recommendedAction: parsed.recommendedAction || 'Transfer surplus funds to your savings reserve.'
            };
            aiExplanation = structuredAiSummary.summary || aiExplanation;
          } else {
            aiExplanation = rawText.trim();
          }
        }
      } catch (err: any) {
        console.warn('[ForecastController] Gemini AI explanation fallback:', err.message || err);
      }

      return res.json({
        success: true,
        data: {
          ...forecastData,
          aiExplanation,
          structuredAiSummary,
        },
      });
    } catch (err: any) {
      console.error('[ForecastController] Error generating spending forecast:', err);
      return res.status(500).json({
        success: false,
        message: err.message || 'Failed to generate spending forecast.',
      });
    }
  }

  /**
   * POST /api/forecast/recalculate
   * Forces real-time recalculation of spending forecast
   */
  async recalculateForecast(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ success: false, message: 'Unauthorized' });
      }

      const userPref = await prisma.userPreference.findUnique({ where: { userId } });
      if (userPref && userPref.enableForecast === false) {
        return res.json({
          success: true,
          disabled: true,
          message: 'Spending Forecast is disabled in your AI preferences. Enable it in Settings to recalculate predictions.',
        });
      }

      const forecastData = await forecastEngineService.generateForecast(userId);
      return res.json({
        success: true,
        message: 'Spending forecast recalculated successfully.',
        data: forecastData,
      });
    } catch (err: any) {
      return res.status(500).json({
        success: false,
        message: err.message || 'Failed to recalculate forecast.',
      });
    }
  }

  /**
   * GET /api/forecast/audit
   * Debug Mode Audit: Returns raw DB inputs, intermediate values, applied formulas, and trace
   */
  async getAuditTrace(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ success: false, message: 'Unauthorized' });
      }

      const auditData = await forecastEngineService.generateForecastAudit(userId);
      return res.json({
        success: true,
        auditMode: true,
        data: auditData,
      });
    } catch (err: any) {
      return res.status(500).json({
        success: false,
        message: err.message || 'Failed to generate forecast audit trace.',
      });
    }
  }
}

export const forecastController = new ForecastController();
