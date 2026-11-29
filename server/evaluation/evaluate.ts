import * as fs from "node:fs";
import * as path from "node:path";

interface TestCase {
  id: number;
  question: string;
  expectedAnswer: string;
  expectedSource: string;
}

interface EvaluationResult {
  id: number;
  question: string;
  status: "PASS" | "FAIL" | "ERROR";
  sourceHit: boolean;
  answerReturned: boolean;
  retrievedSources: string[];
  error?: string;
}

const goldSetPath = path.join(process.cwd(), "evaluation", "gold-set.json");

const testCases: TestCase[] = JSON.parse(fs.readFileSync(goldSetPath, "utf-8"));

const API_URL = "http://localhost:5000/api/rag/query";

const results: EvaluationResult[] = [];

const main = async () => {
  console.log("\nStarting RAG Evaluation...\n");

  for (const testCase of testCases) {
    console.log(`Test ${testCase.id}: ${testCase.question}`);

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          query: testCase.question,
        }),
      });

      const body = await response.json();

      if (!response.ok) {
        throw new Error(
          `HTTP ${response.status}: ${body.message || "API request failed"}`,
        );
      }

      const data = body.data ?? body;

      const answer = typeof data.answer === "string" ? data.answer : "";

      const sources = Array.isArray(data.sources) ? data.sources : [];

      const retrievedSources = sources
        .map((source: any) => source.source ?? source.title ?? "")
        .filter(Boolean);

      const sourceHit = retrievedSources.some(
        (source: string) =>
          source.toLowerCase() === testCase.expectedSource.toLowerCase(),
      );

      const answerReturned = answer.trim().length > 0;

      const passed = sourceHit && answerReturned;

      results.push({
        id: testCase.id,
        question: testCase.question,
        status: passed ? "PASS" : "FAIL",
        sourceHit,
        answerReturned,
        retrievedSources,
      });

      console.log(`Source Match: ${sourceHit ? "PASS" : "FAIL"}`);
      console.log(`Answer Returned: ${answerReturned ? "PASS" : "FAIL"}`);
      console.log(
        `Retrieved Sources: ${retrievedSources.join(", ") || "None"}`,
      );
      console.log(`Test Status: ${passed ? "PASS" : "FAIL"}`);
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error";

      results.push({
        id: testCase.id,
        question: testCase.question,
        status: "ERROR",
        sourceHit: false,
        answerReturned: false,
        retrievedSources: [],
        error: errorMessage,
      });

      console.error(`Test Error: ${errorMessage}`);
    }

    console.log("-----------------------------------");
  }

  const passed = results.filter((result) => result.status === "PASS").length;
  const failed = results.filter((result) => result.status === "FAIL").length;
  const errors = results.filter((result) => result.status === "ERROR").length;

  const sourceHits = results.filter((result) => result.sourceHit).length;
  const answered = results.filter((result) => result.answerReturned).length;

  const sourceHitRate = (sourceHits / testCases.length) * 100;
  const answerSuccessRate = (answered / testCases.length) * 100;
  const overallSuccessRate = (passed / testCases.length) * 100;

  console.log("\n========== EVALUATION SUMMARY ==========");
  console.log(`Total Test Cases: ${testCases.length}`);
  console.log(`Passed: ${passed}`);
  console.log(`Failed: ${failed}`);
  console.log(`Errors: ${errors}`);
  console.log(`Source Hit Rate: ${sourceHitRate.toFixed(2)}%`);
  console.log(`Answer Completion Rate: ${answerSuccessRate.toFixed(2)}%`);
  console.log(`Overall Success Rate: ${overallSuccessRate.toFixed(2)}%`);
  console.log("======================================\n");
};

main().catch((error) => {
  console.error("Evaluation failed:", error);
  process.exitCode = 1;
});
