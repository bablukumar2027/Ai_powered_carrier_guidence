import { getCareerRoadmap } from "../api/aiQuizApi";

export async function buildFinalRoadmap({
  studentClass,
  studentDream,
  studentLocation,
  scoreData,
  aiEvaluationData,
  streamAnalysisData,
  language
}) {
  try {
    const payload = {
      classLevel: studentClass,
      dream: studentDream,
      location: studentLocation,
      score: scoreData,
      aiEvaluation: aiEvaluationData,
      streamAnalysis: streamAnalysisData,
      language: language || "hinglish",
    };

    const roadmap = await getCareerRoadmap(payload);

    return {
      headline: roadmap.headline,
      summary: roadmap.summary,
      stream: {
        recommended: roadmap.recommended_stream,
        why: roadmap.why_this_stream,
      },
      shortTerm: roadmap.short_term_6_months,
      oneYear: roadmap.one_year_plan,
      threeYear: roadmap.three_year_plan,
      skills: roadmap.skills_to_learn,
      freeResources: roadmap.free_resources,
      certifications: roadmap.certifications,
      dailyRoutine: roadmap.daily_routine,
      motivation: roadmap.motivation_message,
    };
  } catch (error) {
    console.error("Roadmap generation failed:", error);
    return null;
  }
}
