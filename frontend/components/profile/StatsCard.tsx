// components/profile/StatsCard.tsx
import React from 'react';
import { Card, CardHeader, CardContent } from '@/components/ui/Card';

interface StatsCardProps {
  stats: {
    interviewsCompleted: number;
    averageConfidence: number;
    averageResponseTime: number;
    commonFeedback: string;
  };
}

export const StatsCard = ({ stats }: StatsCardProps) => {
  return (
    <Card hover={true}>
      <CardHeader className="border-b border-graphite-200">
        <div className="flex items-center">
          <div className="w-8 h-8 flex items-center justify-center bg-graphite-100 mr-3">
            <svg className="w-5 h-5 text-graphite-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-graphite-900">Quick Stats</h3>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div>
            <div className="flex justify-between items-baseline">
              <span className="text-sm text-graphite-600">Interviews Completed</span>
              <span className="text-2xl font-bold text-graphite-900">{stats.interviewsCompleted}</span>
            </div>
          </div>

          <div>
            <div className="flex justify-between items-baseline mb-1">
              <span className="text-sm text-graphite-600">Average Confidence</span>
              <span className="text-lg font-semibold text-graphite-900">{stats.averageConfidence}%</span>
            </div>
            <div className="h-2 bg-graphite-100 overflow-hidden">
              <div
                className="h-full bg-graphite-800 transition-all duration-1000"
                style={{ width: `${stats.averageConfidence}%` }}
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-baseline">
              <span className="text-sm text-graphite-600">Response Time</span>
              <span className="text-lg font-semibold text-graphite-900">{stats.averageResponseTime}s</span>
            </div>
            <div className="text-xs text-graphite-500">average</div>
          </div>

          <div className="pt-4 border-t border-graphite-100">
            <div className="text-sm text-graphite-600 mb-1">Common Feedback</div>
            <div className="text-graphite-800 italic">
              "{stats.commonFeedback}"
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};