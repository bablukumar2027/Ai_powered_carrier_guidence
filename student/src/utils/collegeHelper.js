import { getGovtColleges } from "../api/aiQuizApi";

export async function loadColleges({ studentLocation, selectedStream, language }) {
  try {
    const colleges = await getGovtColleges({
      location: studentLocation,
      stream: selectedStream,
      language: language || "hinglish",
    });

    console.log("Nearby Govt Colleges:", colleges);
    return colleges;
  } catch (err) {
    console.error("Error loading colleges:", err);
    return [];
  }
}
