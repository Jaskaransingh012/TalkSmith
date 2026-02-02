// pages/ProfilePage.tsx
"use client";
import React from 'react';
import { useProfile } from '@/hooks/useProfile';
import { AvatarUploader } from '@/components/profile/AvatarUploader';
import { ProgressRing } from '@/components/profile/ProgressRing';
import { PencilInput } from '@/components/profile/PencilInput';
import { ToggleSwitch } from '@/components/profile/ToggleSwitch';
import { StatsCard } from '@/components/profile/StatsCard';
import { DangerZone } from '@/components/profile/DangerZone';
import { SaveBar } from '@/components/profile/SaveBar';
import { Card, CardHeader, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/newButton';

const ProfilePage = () => {
  const {
    profile,
    preferences,
    stats,
    subscription,
    formState,
    handleProfileChange,
    handlePreferencesChange,
    handleAvatarUpload,
    saveProfile,
  } = useProfile();

  const isDirty = formState === 'dirty';
  const isSaving = formState === 'saving';
  const isSaved = formState === 'saved';

  const handleExport = async () => {
    console.log('Exporting data...');
    // Implement export logic
  };

  const handleDelete = async () => {
    console.log('Deleting account...');
    // Implement delete logic
  };

  return (
    <div className="min-h-screen bg-graphite-50">
      {/* Header */}
      <div className="border-b border-graphite-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold text-graphite-900">Profile</h1>
              <p className="text-graphite-600 mt-1">Your interview identity</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - 2/3 width on desktop */}
          <div className="lg:col-span-2 space-y-8">
            {/* Progress Section */}
            <Card>
              <CardHeader>
                <h2 className="text-xl font-semibold text-graphite-900">Progress Snapshot</h2>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col md:flex-row items-center md:items-start space-y-8 md:space-y-0 md:space-x-12">
                  <div className="flex-shrink-0">
                    <ProgressRing progress={65} />
                  </div>
                  
                  <div className="flex-grow">
                    <div className="space-y-4">
                      <div>
                        <h3 className="text-lg font-medium text-graphite-800 mb-2">Current Streak</h3>
                        <div className="flex items-center space-x-2">
                          <div className="flex space-x-1">
                            {[...Array(7)].map((_, i) => (
                              <div
                                key={i}
                                className={`w-8 h-8 rounded-full border ${
                                  i < 5
                                    ? 'bg-graphite-800 border-graphite-800'
                                    : 'border-graphite-300'
                                }`}
                              />
                            ))}
                          </div>
                          <span className="text-graphite-600">5 days practicing</span>
                        </div>
                      </div>

                      <div className="pt-4 border-t border-graphite-100">
                        <h3 className="text-lg font-medium text-graphite-800 mb-2">Next Goal</h3>
                        <div className="flex items-start">
                          <div className="mr-3 mt-1">
                            <div className="w-3 h-3 border-2 border-graphite-800 rounded-full" />
                          </div>
                          <div>
                            <div className="text-graphite-900">Complete 3 system design interviews</div>
                            <div className="text-sm text-graphite-500">Target: Mar 30, 2024</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Personal Details Form */}
            <Card>
              <CardHeader>
                <h2 className="text-xl font-semibold text-graphite-900">Personal Details</h2>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col lg:flex-row space-y-8 lg:space-y-0 lg:space-x-12">
                  <div className="lg:w-1/3">
                    <AvatarUploader
                      avatarUrl={profile.avatarUrl}
                      fullName={profile.fullName}
                      onUpload={handleAvatarUpload}
                      isLoading={isSaving}
                    />
                  </div>
                  
                  <div className="lg:w-2/3 space-y-2">
                    <PencilInput
                      label="Full Name"
                      value={profile.fullName}
                      onChange={(e) => handleProfileChange('fullName', e.target.value)}
                    />
                    
                    <PencilInput
                      label="Email"
                      type="email"
                      value={profile.email}
                      onChange={(e) => handleProfileChange('email', e.target.value)}
                    />
                    
                    <PencilInput
                      label="Current Role"
                      value={profile.currentRole}
                      onChange={(e) => handleProfileChange('currentRole', e.target.value)}
                    />
                    
                    <PencilInput
                      label="Target Role"
                      value={profile.targetRole}
                      onChange={(e) => handleProfileChange('targetRole', e.target.value)}
                    />

                    {/* Experience Level */}
                    <div className="mt-6">
                      <label className="block text-sm font-medium text-graphite-700 mb-3">
                        Experience Level
                      </label>
                      <div className="flex space-x-4">
                        {(['junior', 'mid', 'senior'] as const).map((level) => (
                          <button
                            key={level}
                            type="button"
                            onClick={() => handleProfileChange('experienceLevel', level)}
                            className={`
                              flex-1 py-3 px-4 border text-center transition-all duration-300
                              ${profile.experienceLevel === level
                                ? 'border-graphite-800 bg-graphite-50 text-graphite-900'
                                : 'border-graphite-300 text-graphite-600 hover:border-graphite-400'
                              }
                            `}
                          >
                            {level.charAt(0).toUpperCase() + level.slice(1)}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Interview Preferences */}
            <Card>
              <CardHeader>
                <h2 className="text-xl font-semibold text-graphite-900">Interview Preferences</h2>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {/* Pressure Level */}
                  <div>
                    <label className="block text-sm font-medium text-graphite-700 mb-3">
                      Pressure Level
                    </label>
                    <div className="flex space-x-2">
                      {([
                        { id: 'relaxed', label: 'Relaxed' },
                        { id: 'realistic', label: 'Realistic' },
                        { id: 'stress', label: 'Stress Test' },
                      ] as const).map(({ id, label }) => (
                        <button
                          key={id}
                          type="button"
                          onClick={() => handlePreferencesChange('pressureLevel', id)}
                          className={`
                            flex-1 py-3 px-4 border text-center transition-all duration-300
                            ${preferences.pressureLevel === id
                              ? 'border-graphite-800 bg-graphite-800 text-white'
                              : 'border-graphite-300 text-graphite-600 hover:border-graphite-400'
                            }
                          `}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Interviewer Persona */}
                  <div>
                    <label className="block text-sm font-medium text-graphite-700 mb-2">
                      Interviewer Persona
                    </label>
                    <select
                      className="w-full px-0 py-3 bg-transparent border-0 border-b border-graphite-300 focus:outline-none focus:border-graphite-800 transition-colors duration-300"
                      value={preferences.interviewerPersona}
                      onChange={(e) => handlePreferencesChange('interviewerPersona', e.target.value as any)}
                    >
                      <option value="mentor">Supportive Mentor</option>
                      <option value="faang">FAANG Interviewer</option>
                      <option value="founder">Startup Founder</option>
                      <option value="lead">Technical Lead</option>
                    </select>
                  </div>

                  {/* Feedback Detail */}
                  <div>
                    <label className="block text-sm font-medium text-graphite-700 mb-3">
                      Feedback Detail Level
                    </label>
                    <div className="flex space-x-4">
                      {(['brief', 'detailed', 'granular'] as const).map((level) => (
                        <button
                          key={level}
                          type="button"
                          onClick={() => handlePreferencesChange('feedbackDetail', level)}
                          className={`
                            flex-1 py-3 px-4 border text-center transition-all duration-300
                            ${preferences.feedbackDetail === level
                              ? 'border-graphite-800 bg-graphite-50 text-graphite-900'
                              : 'border-graphite-300 text-graphite-600 hover:border-graphite-400'
                            }
                          `}
                        >
                          {level.charAt(0).toUpperCase() + level.slice(1)}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Default Interview Types */}
                  <div>
                    <label className="block text-sm font-medium text-graphite-700 mb-3">
                      Default Interview Types
                    </label>
                    <div className="space-y-2">
                      {([
                        { id: 'technical', label: 'Technical Interview' },
                        { id: 'behavioral', label: 'Behavioral Interview' },
                        { id: 'systemDesign', label: 'System Design' },
                      ] as const).map(({ id, label }) => (
                        <ToggleSwitch
                          key={id}
                          label={label}
                          checked={preferences.defaultInterviewTypes[id]}
                          onChange={(checked) =>
                            handlePreferencesChange('defaultInterviewTypes', {
                              ...preferences.defaultInterviewTypes,
                              [id]: checked,
                            })
                          }
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - 1/3 width on desktop */}
          <div className="space-y-8">
            {/* Quick Stats */}
            <StatsCard stats={stats} />

            {/* Account Status */}
            <Card>
              <CardHeader>
                <div className="flex items-center">
                  <div className="w-8 h-8 flex items-center justify-center bg-graphite-100 mr-3">
                    <svg className="w-5 h-5 text-graphite-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-medium text-graphite-900">Account Status</h3>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="text-sm text-graphite-600">Current Plan</div>
                    <div className="text-lg font-semibold text-graphite-900">
                      {subscription.plan.charAt(0).toUpperCase() + subscription.plan.slice(1)} Monthly
                    </div>
                  </div>

                  <div>
                    <div className="text-sm text-graphite-600">Next Billing</div>
                    <div className="text-graphite-900">
                      {new Date(subscription.nextBilling).toLocaleDateString('en-US', {
                        month: 'long',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-graphite-100">
                    <div className="text-sm font-medium text-graphite-700 mb-2">Usage This Month</div>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-graphite-600">Interviews</span>
                        <span className="font-medium text-graphite-900">
                          {subscription.usage.interviews}/{subscription.usage.maxInterviews}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-graphite-600">AI Feedback</span>
                        <span className="font-medium text-pencil-green">
                          {subscription.usage.aiFeedback ? 'Unlimited' : 'Limited'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <Button
                    variant="outline"
                    fullWidth
                    className="mt-4 border-graphite-300 hover:border-graphite-600"
                  >
                    Manage Subscription
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Danger Zone */}
            <DangerZone
              onExport={handleExport}
              onDelete={handleDelete}
            />
          </div>
        </div>
      </div>

      {/* Save Bar */}
      <SaveBar
        isDirty={isDirty}
        isSaving={isSaving}
        isSaved={isSaved}
        onSave={saveProfile}
      />
    </div>
  );
};

export default ProfilePage;