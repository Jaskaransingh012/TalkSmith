// components/profile/DangerZone.tsx
import React from 'react';
import { Card, CardHeader, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/newButton';

interface DangerZoneProps {
  onExport: () => void;
  onDelete: () => void;
  isExporting?: boolean;
  isDeleting?: boolean;
}

export const DangerZone = ({ onExport, onDelete, isExporting, isDeleting }: DangerZoneProps) => {
  const [showDeleteConfirm, setShowDeleteConfirm] = React.useState(false);

  return (
    <Card className="border-pencil-red">
      <CardHeader>
        <div className="flex items-center">
          <div className="w-8 h-8 flex items-center justify-center bg-red-50 text-pencil-red mr-3">
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-graphite-900">Danger Zone</h3>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div>
            <Button
              variant="outline"
              fullWidth
              onClick={onExport}
              loading={isExporting}
              className="border-graphite-300 hover:border-graphite-600"
            >
              Export All Data
            </Button>
            <p className="mt-1 text-sm text-graphite-500">
              Get your complete interview history and feedback
            </p>
          </div>

          <div>
            {!showDeleteConfirm ? (
              <Button
                variant="danger"
                fullWidth
                onClick={() => setShowDeleteConfirm(true)}
              >
                Delete Account
              </Button>
            ) : (
              <div className="space-y-3">
                <p className="text-sm text-graphite-700">
                  Are you sure? This action is permanent and cannot be undone.
                </p>
                <div className="flex space-x-3">
                  <Button
                    variant="danger"
                    fullWidth
                    onClick={onDelete}
                    loading={isDeleting}
                  >
                    Yes, Delete Account
                  </Button>
                  <Button
                    variant="outline"
                    fullWidth
                    onClick={() => setShowDeleteConfirm(false)}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            )}
            <p className="mt-1 text-sm text-graphite-500">
              Permanent and irreversible action
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};