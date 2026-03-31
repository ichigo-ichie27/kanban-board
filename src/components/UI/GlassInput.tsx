import { InputHTMLAttributes, forwardRef } from 'react';

interface GlassInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const GlassInput = forwardRef<HTMLInputElement, GlassInputProps>(
  ({ label, error, className = '', ...props }, ref) => {
    return (
      <div className="w-full">
        {label && (
          <label className="block text-white/80 text-sm mb-1.5">{label}</label>
        )}
        <input
          ref={ref}
          className={`glass-input ${error ? 'border-red-400/50' : ''} ${className}`}
          {...props}
        />
        {error && <p className="text-red-300 text-sm mt-1">{error}</p>}
      </div>
    );
  }
);

GlassInput.displayName = 'GlassInput';