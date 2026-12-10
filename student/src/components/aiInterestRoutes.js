async function detectInterest({ 
  classLevel, 
  dream, 
  scoreData, 
  aiEvalData, 
  language 
}) {
  const payload = {
    classLevel,
    dream,
    score: scoreData,
    aiEvaluation: aiEvalData,
    language: language || "english",
  };

  const result = await getInterestAndStream(payload);

  console.log("Stream Suggestion:", result);
  return result;  // ⭐ UI ke liye return bhi kar do
}