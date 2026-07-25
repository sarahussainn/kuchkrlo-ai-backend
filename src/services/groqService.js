// =============================================
// GROQ AI SERVICE - Free and Fast!
// =============================================

const Groq = require('groq-sdk');

// Initialize Groq client
const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY,
});

const analyzeResume = async (resumeText) => {
    try {
        const response = await groq.chat.completions.create({
            model: 'llama-3.1-8b-instant', // Free and fast!
            messages: [
                {
                    role: 'system',
                    content: 'You are an expert resume reviewer. Return ONLY valid JSON.'
                },
                {
                    role: 'user',
                    content: `
                    Analyze this resume and return ONLY a JSON response.

                    Return this exact JSON structure:
                    {
                        "resume_score": number from 0-100,
                        "strengths": ["strength1", "strength2", "strength3"],
                        "missing_skills": ["skill1", "skill2"],
                        "missing_sections": ["section1", "section2"],
                        "recommendations": ["recommendation1", "recommendation2"],
                        "career_suggestions": ["career1", "career2"]
                    }

                    Resume text:
                    ${resumeText}
                    `
                }
            ],
            temperature: 0.7,
            max_tokens: 1024,
        });

        const text = response.choices[0].message.content;

        // Parse JSON
        try {
            const jsonMatch = text.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                return JSON.parse(jsonMatch[0]);
            }
        } catch (e) {
            console.log('Could not parse JSON');
        }

        return { raw_response: text };

    } catch (error) {
        console.error('Groq error:', error);
        throw error;
    }
};

module.exports = { analyzeResume };