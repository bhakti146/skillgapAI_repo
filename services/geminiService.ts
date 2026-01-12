
import { GoogleGenAI, Type } from "@google/genai";
import { StudentProfile, AnalysisResult } from "../types";

export const analyzeReadiness = async (profile: StudentProfile): Promise<AnalysisResult> => {
  const ai = new GoogleGenAI({ apiKey:"AIzaSyCAfmEvNjlwepjRlzhzFabwrk_pJX75NY4"});

  const prompt = `Analyze this comprehensive student profile for placement readiness:
    - Name: ${profile.fullName}
    - Location: ${profile.location}
    - College: ${profile.college} (Tier: ${profile.collegeTier})
    - Degree: ${profile.degree} in ${profile.department}
    - CGPA: ${profile.cgpa}
    - Attendance: ${profile.attendance}%
    - Mastered Technologies: ${profile.skills}
    - Hackathons & Competitive Events: ${profile.hackathons}
    - Certifications & Credentials: ${profile.certifications}
    - Projects & Portfolios: ${profile.projects}
    - Internship Details: ${profile.internshipDetails}
    - DSA Practice Frequency: ${profile.dsaFrequency}
    - Mock Interview Performance: ${profile.mockInterviewScore}/100
    - Resume Quality Score: ${profile.resumeScore}/100
    
    CRITICAL EVALUATION: 
    1. Assess the quality of 'Certifications' - distinguish between simple course completions and industry-recognized credentials.
    2. Analyze if the college tier requires more aggressive LinkedIn networking or portfolio building.
    3. Evaluate technical depth in 'Projects' and 'Hackathons'.
    4. Provide specific 30-day actions that move the 'Readiness Level' up.

    Classify readiness as Low / Medium / High. Provide a numeric score (0-100), reasoning, risk factors, weak/strong areas, and a personalized 30-day roadmap.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          score: { type: Type.NUMBER },
          readinessLevel: { type: Type.STRING, description: "Low, Medium, or High" },
          reasoning: { type: Type.STRING },
          riskFactors: { type: Type.ARRAY, items: { type: Type.STRING } },
          weakAreas: { type: Type.ARRAY, items: { type: Type.STRING } },
          strongAreas: { type: Type.ARRAY, items: { type: Type.STRING } },
          roadmap: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                day: { type: Type.NUMBER },
                focus: { type: Type.STRING },
                action: { type: Type.STRING }
              },
              required: ["day", "focus", "action"]
            }
          }
        },
        required: ["score", "readinessLevel", "reasoning", "riskFactors", "weakAreas", "strongAreas", "roadmap"]
      }
    }
  });

  const text = response.text;
  if (!text) throw new Error("Empty response from AI");
  
  const result = JSON.parse(text);
  return {
    ...result,
    timestamp: new Date().toISOString()
  };
};
