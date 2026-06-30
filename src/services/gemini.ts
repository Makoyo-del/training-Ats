import { GoogleGenerativeAI } from '@google/generative-ai';

export interface GeminiAnalysisResult {
  atsScore: number;
  matchPercentage: number;
  missingKeywords: string[];
  strengths: string[];
  weaknesses: string[];
  bulletPointsFeedback: {
    original: string;
    rewritten: string;
    explanation: string;
  }[];
  generalRecommendations: string[];
}

/**
 * Retrieves the API Key, checking local storage first (user-entered in settings),
 * then falling back to the Vite environment variable.
 */
export function getGeminiApiKey(): string | null {
  const localStorageKey = localStorage.getItem('gemini_api_key');
  if (localStorageKey && localStorageKey.trim() !== '') {
    return localStorageKey.trim();
  }

  const envKey = import.meta.env.VITE_GEMINI_API_KEY;
  if (envKey && envKey !== 'YOUR_GEMINI_API_KEY_HERE' && envKey.trim() !== '') {
    return envKey.trim();
  }

  return null;
}

/**
 * Saves the user's custom API key to localStorage.
 */
export function saveGeminiApiKey(key: string): void {
  localStorage.setItem('gemini_api_key', key.trim());
}

/**
 * Clears the user's custom API key from localStorage.
 */
export function clearGeminiApiKey(): void {
  localStorage.removeItem('gemini_api_key');
}

/**
 * Analyzes CV text against a Job Description using Gemini 1.5 Flash.
 */
export async function analyzeCvWithGemini(
  cvText: string,
  jobDescription: string
): Promise<GeminiAnalysisResult> {
  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    throw new Error(
      'Gemini API Key is not configured. Please configure it in your .env file or input it in the API Settings tab.'
    );
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: 'gemini-1.5-flash',
      generationConfig: {
        responseMimeType: 'application/json',
      },
    });

    const prompt = `
You are an expert Applicant Tracking System (ATS) and professional resume parser.
Analyze the following resume text against the provided job description and evaluate how well the candidate matches.

Resume Text:
"""
${cvText}
"""

Job Description:
"""
${jobDescription}
"""

Analyze the candidate's alignment and return a JSON object with the exact structure below. Do not output any markdown formatting other than the JSON itself. Do not use emojis in your response.

Required JSON format:
{
  "atsScore": 85, // Integer 0-100 indicating general ATS formatting/content readiness
  "matchPercentage": 78, // Integer 0-100 indicating relevance to this specific job description
  "missingKeywords": ["Docker", "TypeScript", "CI/CD"], // Specific skills/keywords found in the job description but absent or weak in the resume
  "strengths": [
    "Detailed descriptions of frontend accomplishments",
    "Strong education credentials aligned with the role"
  ], // List of matching strengths
  "weaknesses": [
    "Lack of metric-driven descriptions",
    "No visible cloud deployment experience"
  ], // List of misalignments or weaknesses
  "bulletPointsFeedback": [
    {
      "original": "Worked on the frontend of a react application.",
      "rewritten": "Designed and implemented responsive frontend features using React, improving page load speeds by 20% and user retention by 5%.",
      "explanation": "Added metrics and action verbs to demonstrate impact rather than listing tasks."
    }
  ], // Specific suggestions for bullet-point rewrites using the action-verb + metrics structure
  "generalRecommendations": [
    "Add certification list if you have AWS or GCP certifications.",
    "Tailor the summary section to highlight your backend architecture skills."
  ] // Global recommendations for improvement
}
`;

    const result = await model.generateContent(prompt);
    const textResponse = result.response.text();
    
    // Parse response
    const parsedData: GeminiAnalysisResult = JSON.parse(textResponse);
    
    // Validate fields exist and sanitize
    return {
      atsScore: typeof parsedData.atsScore === 'number' ? parsedData.atsScore : 70,
      matchPercentage: typeof parsedData.matchPercentage === 'number' ? parsedData.matchPercentage : 50,
      missingKeywords: Array.isArray(parsedData.missingKeywords) ? parsedData.missingKeywords : [],
      strengths: Array.isArray(parsedData.strengths) ? parsedData.strengths : [],
      weaknesses: Array.isArray(parsedData.weaknesses) ? parsedData.weaknesses : [],
      bulletPointsFeedback: Array.isArray(parsedData.bulletPointsFeedback) ? parsedData.bulletPointsFeedback : [],
      generalRecommendations: Array.isArray(parsedData.generalRecommendations) ? parsedData.generalRecommendations : [],
    };
  } catch (error: any) {
    console.error('Gemini API Error:', error);
    // Give user-friendly errors
    if (error?.status === 403 || error?.message?.includes('API key not valid')) {
      throw new Error('Invalid Gemini API Key. Please check your credentials and try again.');
    }
    throw new Error(error?.message || 'Failed to communicate with Gemini API. Please try again.');
  }
}
