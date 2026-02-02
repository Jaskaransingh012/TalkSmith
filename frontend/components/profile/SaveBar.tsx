// components/profile/SaveBar.tsx
import React from 'react';
import { Button } from '@/components/ui/newButton';

interface SaveBarProps {
  isDirty: boolean;
  isSaving: boolean;
  isSaved: boolean;
  onSave: () => void;
  onCancel?: () => void;
}

export const SaveBar = ({ isDirty, isSaving, isSaved, onSave, onCancel }: SaveBarProps) => {
  if (!isDirty && !isSaving && !isSaved) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-graphite-200 shadow-lg p-4 z-50">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center">
          {isSaving && (
            <>
              <div className="w-6 h-6 mr-3 relative">
                <div className="absolute inset-0 border-2 border-graphite-300 border-t-graphite-700 rounded-full animate-spin" />
              </div>
              <span className="text-graphite-700 animate-pulse">Saving your changes...</span>
            </>
          )}
          
          {isSaved && (
            <>
              <div className="w-6 h-6 mr-3 flex items-center justify-center">
                <svg className="w-5 h-5 text-pencil-green" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <span className="text-pencil-green">Profile saved successfully!</span>
            </>
          )}

          {isDirty && !isSaving && !isSaved && (
            <span className="text-graphite-600">You have unsaved changes</span>
          )}
        </div>

        <div className="flex space-x-3">
          {onCancel && (
            <Button
              variant="outline"
              onClick={onCancel}
              disabled={isSaving}
            >
              Cancel
            </Button>
          )}
          
          {isDirty && !isSaving && !isSaved && (
            <Button
              onClick={onSave}
              loading={isSaving}
            >
              Save Changes
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};