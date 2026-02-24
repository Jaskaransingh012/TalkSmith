export type ExperienceLevel = "junior" | "mid" | "senior";

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  currentRole: string;
  targetRole: string;
  experienceLevel: ExperienceLevel;
  avatarUrl?: string;
}

export interface InterviewPreferences {
  pressureLevel: "relaxed" | "realistic" | "stress";
  interviewerPersona: "mentor" | "faang" | "founder" | "lead";
  feedbackDetail: "brief" | "detailed" | "granular";
  defaultInterviewTypes: {
    technical: boolean;
    behavioral: boolean;
    systemDesign: boolean;
  };
}

export interface ProfileStats {
  interviewsCompleted: number;
  averageConfidence: number;
  averageResponseTime: number;
  commonFeedback: string;
}

export interface Subscription {
  plan: "free" | "pro" | "enterprise";
  nextBilling: string;
  usage: {
    interviews: number;
    maxInterviews: number;
    aiFeedback: boolean;
  };
}

export type ProfileFormState =
  | "pristine"
  | "dirty"
  | "saving"
  | "saved"
  | "error";