import ollama from 'ollama';

class LocalAIAnalyzer {
  constructor() {
    this.isAvailable = false;
    this.checkAvailability();
  }

  async checkAvailability() {
    try {
      // Check if Ollama is available
      const models = await ollama.list();
      this.isAvailable = models && models.models && models.models.length > 0;
      console.log('🤖 Ollama available:', this.isAvailable);
      if (this.isAvailable) {
        console.log('Available models:', models.models.map(m => m.name));
      }
    } catch (error) {
      console.log('🤖 Ollama not available:', error.message);
      this.isAvailable = false;
    }
  }

  async analyzeWithOllama(resumeText, targetRole) {
    if (!this.isAvailable) {
      throw new Error('Ollama not available');
    }

    const prompt = `You are an expert HR analyst. Analyze this resume for role: "${targetRole}"

Resume:
"""
${resumeText}
"""

Provide analysis in JSON format with these fields:
- resumeQuality (excellent/good/average/poor)
- overallScore (0-100)
- strengths (array of strings)
- improvements (array of strings)
- missingSections (array)
- suggestions (array)
- extractedFields (name, email, phone, education, skills, experience)

Focus on accuracy and actionable feedback.`;

    try {
      const response = await ollama.chat({
        model: 'llama2', // or 'mistral', 'codellama' if available
        messages: [{ role: 'user', content: prompt }],
        format: 'json'
      });

      return response.message;
    } catch (error) {
      console.error('Ollama analysis failed:', error);
      throw error;
    }
  }
}

export default new LocalAIAnalyzer();