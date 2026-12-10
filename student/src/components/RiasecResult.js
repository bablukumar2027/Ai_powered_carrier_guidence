import "./RiasecResult.css";

function RiasecResult({ result }) {
  if (!result) return <h2>No result available</h2>;

  console.log("Rendering RiasecResult:", result);

  return (
    <div className="riasec-result">
      
      <h1>Your Personality: {result.personality_code}</h1>

      <h3>Primary Type:</h3>
      <p><strong>{result.primary_type}</strong></p>

      <h3>Secondary Type:</h3>
      <p>{result.secondary_type}</p>

      <h3>Tertiary Type:</h3>
      <p>{result.tertiary_type}</p>

      <h3>Summary:</h3>
      <p>{result.personality_summary}</p>

      <h3>Strengths:</h3>
      <ul>
        {result.strengths?.map((s, i) => <li key={i}>{s}</li>)}
      </ul>

      <h3>Weaknesses:</h3>
      <ul>
        {result.weaknesses?.map((w, i) => <li key={i}>{w}</li>)}
      </ul>

      <h3>Recommended Stream:</h3>
      <p><strong>{result.recommended_stream}</strong></p>
      <p>{result.why_this_stream}</p>

      <h3>Suggested Careers:</h3>
      <ul>
        {result.recommended_careers?.map((c, i) => <li key={i}>{c}</li>)}
      </ul>

      <h3>Notes:</h3>
      <p>{result.notes_for_student}</p>
    </div>
  );
}

export default RiasecResult;