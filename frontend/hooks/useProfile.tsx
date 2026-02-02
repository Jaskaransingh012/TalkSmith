// hooks/useProfile.ts
"use client";
import { useState, useEffect } from 'react';
import { UserProfile, InterviewPreferences, ProfileStats, Subscription, ProfileFormState } from '@/.next/types/Profile';

export const useProfile = () => {
  const [profile, setProfile] = useState<UserProfile>({
    id: 'user-123',
    fullName: 'Alex Johnson',
    email: 'alex@example.com',
    currentRole: 'Frontend Developer',
    targetRole: 'Senior Frontend Engineer',
    experienceLevel: 'mid',
  });

  const [preferences, setPreferences] = useState<InterviewPreferences>({
    pressureLevel: 'realistic',
    interviewerPersona: 'mentor',
    feedbackDetail: 'detailed',
    defaultInterviewTypes: {
      technical: true,
      behavioral: true,
      systemDesign: false,
    },
  });

  const [stats, setStats] = useState<ProfileStats>({
    interviewsCompleted: 24,
    averageConfidence: 72,
    averageResponseTime: 3.2,
    commonFeedback: 'Consider edge cases',
  });

  const [subscription, setSubscription] = useState<Subscription>({
    plan: 'pro',
    nextBilling: '2024-03-15',
    usage: {
      interviews: 8,
      maxInterviews: 20,
      aiFeedback: true,
    },
  });

  const [formState, setFormState] = useState<ProfileFormState>('pristine');
  const [avatarFile, setAvatarFile] = useState<File | null>(null);

  const handleProfileChange = (field: keyof UserProfile, value: string) => {
    setProfile(prev => ({ ...prev, [field]: value }));
    setFormState('dirty');
  };

  const handlePreferencesChange = <K extends keyof InterviewPreferences>(
    field: K,
    value: InterviewPreferences[K]
  ) => {
    setPreferences(prev => ({ ...prev, [field]: value }));
    setFormState('dirty');
  };

  const handleAvatarUpload = (file: File) => {
    setAvatarFile(file);
    // Create preview URL
    const previewUrl = URL.createObjectURL(file);
    setProfile(prev => ({ ...prev, avatarUrl: previewUrl }));
    setFormState('dirty');
  };

  const saveProfile = async () => {
    setFormState('saving');
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      setFormState('saved');
      setTimeout(() => setFormState('pristine'), 2000);
    } catch (error) {
      setFormState('error');
    }
  };

  return {
    profile,
    preferences,
    stats,
    subscription,
    formState,
    avatarFile,
    handleProfileChange,
    handlePreferencesChange,
    handleAvatarUpload,
    saveProfile,
  };
};