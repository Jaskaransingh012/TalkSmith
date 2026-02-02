// components/profile/AvatarUploader.tsx
"use client";
import React, { useRef, useState } from 'react';
import { Button } from '@/components/ui/newButton';

interface AvatarUploaderProps {
  avatarUrl?: string;
  fullName: string;
  onUpload: (file: File) => void;
  isLoading?: boolean;
}

export const AvatarUploader = ({ avatarUrl, fullName, onUpload, isLoading }: AvatarUploaderProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isHovering, setIsHovering] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onUpload(file);
    }
  };

  const initials = fullName
    .split(' ')
    .map(name => name[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="flex flex-col items-center space-y-4">
      <div
        className="relative group cursor-pointer"
        onMouseEnter={() => setIsHovering(true)}
        onMouseLeave={() => setIsHovering(false)}
        onClick={() => fileInputRef.current?.click()}
      >
        <div className="w-32 h-32 rounded-full border-2 border-graphite-300 overflow-hidden">
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt={fullName}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-graphite-100 flex items-center justify-center">
              <span className="text-3xl font-bold text-graphite-700">{initials}</span>
            </div>
          )}
        </div>
        
        {/* Edit pencil overlay */}
        {isHovering && (
          <div className="absolute inset-0 bg-black bg-opacity-30 rounded-full flex items-center justify-center">
            <div className="bg-white p-2 rounded-full">
              <svg className="w-6 h-6 text-graphite-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
              </svg>
            </div>
          </div>
        )}

        {/* Circular pencil border animation */}
        <div className="absolute inset-0 rounded-full border-2 border-transparent">
          <svg className="w-full h-full" viewBox="0 0 100 100">
            <circle
              cx="50"
              cy="50"
              r="49"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="text-graphite-300"
              strokeDasharray="0 100"
              style={{
                strokeDasharray: isLoading ? '50, 100' : '0, 100',
                transition: 'stroke-dasharray 0.5s ease',
              }}
            />
          </svg>
        </div>
      </div>

      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/*"
        className="hidden"
      />

      <Button
        variant="outline"
        size="sm"
        onClick={() => fileInputRef.current?.click()}
        className="border-graphite-300 hover:border-graphite-600"
      >
        Change Photo
      </Button>

      {isLoading && (
        <div className="text-sm text-graphite-500 animate-pulse">
          Uploading...
        </div>
      )}
    </div>
  );
};