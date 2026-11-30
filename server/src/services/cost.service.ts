// Token usage and estimated cost

interface TokenUsage {
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
}

// e.g configurable rates per 1 million tokens.
// Verify the current model pricing before using these for billing.
const INPUT_PRICE_PER_MILLION = Number(
  process.env.GEMINI_INPUT_PRICE_PER_MILLION ?? 0,
);

const OUTPUT_PRICE_PER_MILLION = Number(
  process.env.GEMINI_OUTPUT_PRICE_PER_MILLION ?? 0,
);

export const calculateEstimatedCost = (usage: TokenUsage) => {
  const inputCost = (usage.promptTokens / 1_000_000) * INPUT_PRICE_PER_MILLION;

  const outputCost =
    (usage.completionTokens / 1_000_000) * OUTPUT_PRICE_PER_MILLION;

  return {
    inputCostUsd: Number(inputCost.toFixed(8)),
    outputCostUsd: Number(outputCost.toFixed(8)),
    totalCostUsd: Number((inputCost + outputCost).toFixed(8)),
    currency: "USD",
    estimated: true,
  };
};
