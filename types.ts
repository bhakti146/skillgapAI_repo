
export interface StudentProfile {
  id?: string;
  fullName: string;
  location: string;
  college: string;
  collegeTier: 'Tier 1' | 'Tier 2' | 'Tier 3';
  degree: string;
  department: string;
  attendance: number;
  cgpa: number;
  skills: string; // mastered languages/technologies
  hackathons: string; // descriptive text
  certifications: string; // descriptive text (updated)
  projects: string; // descriptive text
  internshipDetails: string; // company and duration
  resumeScore: number;
  dsaFrequency: 'daily' | 'weekly' | 'rarely' | 'never';
  mockInterviewScore: number;
  email: string;
  lastAnalyzedAt?: string;
}

export interface ImprovementTask {
  day: number;
  focus: string;
  action: string;
}

export interface AnalysisResult {
  score: number;
  readinessLevel: 'Low' | 'Medium' | 'High';
  reasoning: string;
  riskFactors: string[];
  weakAreas: string[];
  strongAreas: string[];
  roadmap: ImprovementTask[];
  timestamp: string;
}

export interface User {
  uid: string;
  email: string;
  displayName?: string;
}
