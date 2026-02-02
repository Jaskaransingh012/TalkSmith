// components/profile/PencilInput.tsx
"use client";
import React, { useState } from 'react';

interface PencilInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  success?: boolean;
}

export const PencilInput = React.forwardRef<HTMLInputElement, PencilInputProps>(
  ({ label, error, success, className = '', ...props }, ref) => {
    const [isFocused, setIsFocused] = useState(false);

    return (
      <div className="relative mb-6">
        <input
          ref={ref}
          className={`
            w-full px-0 py-3 bg-transparent
            border-0 border-b focus:outline-none
            placeholder-transparent
            peer
            ${error ? 'border-pencil-red' : 'border-graphite-300'}
            ${success ? 'border-pencil-green' : ''}
            ${className}
          `}
          placeholder={label}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          {...props}
        />
        
        <label
          className={`
            absolute left-0 -top-3.5 text-sm
            transition-all duration-300
            peer-placeholder-shown:text-base
            peer-placeholder-shown:text-graphite-400
            peer-placeholder-shown:top-3
            peer-focus:-top-3.5
            peer-focus:text-sm
            ${isFocused || props.value ? '-top-3.5 text-sm' : ''}
            ${error ? 'text-pencil-red' : 'text-graphite-600'}
          `}
        >
          {label}
        </label>

        {/* Animated pencil line */}
        <div
          className={`
            absolute bottom-0 left-0 w-full h-0.5
            transform origin-left scale-x-0
            transition-transform duration-300
            ${isFocused ? 'scale-x-100' : ''}
            ${error ? 'bg-pencil-red' : success ? 'bg-pencil-green' : 'bg-graphite-800'}
          `}
        />

        {error && (
          <div className="mt-1 text-sm text-pencil-red flex items-center">
            <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            {error}
          </div>
        )}
      </div>
    );
  }
);

PencilInput.displayName = 'PencilInput';