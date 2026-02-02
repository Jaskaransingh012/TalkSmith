// components/profile/ToggleSwitch.tsx
import React from 'react';

interface ToggleSwitchProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}

export const ToggleSwitch = ({ label, checked, onChange, disabled = false }: ToggleSwitchProps) => {
  return (
    <div className="flex items-center justify-between py-3">
      <span className="text-graphite-700">{label}</span>
      <button
        type="button"
        className={`
          relative inline-flex h-6 w-11 items-center rounded-full
          transition-colors duration-300 focus:outline-none
          ${disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}
          ${checked ? 'bg-graphite-800' : 'bg-graphite-300'}
        `}
        onClick={() => !disabled && onChange(!checked)}
        disabled={disabled}
      >
        {/* Eraser knob */}
        <span
          className={`
            inline-block h-5 w-5 transform rounded-full bg-white
            border border-graphite-300 transition-transform duration-300
            ${checked ? 'translate-x-6' : 'translate-x-0.5'}
          `}
        >
          {/* Eraser texture */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-3 h-0.5 bg-graphite-200 rounded-full" />
          </div>
        </span>
      </button>
    </div>
  );
};