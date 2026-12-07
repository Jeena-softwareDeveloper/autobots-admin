'use client';

import React from 'react';

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  prefixNode?: React.ReactNode;
}

export function Input({
  label,
  error,
  helperText,
  prefixNode,
  className = '',
  id,
  ...rest
}: InputProps): React.JSX.Element {
  const inputId = id ?? label?.toLowerCase().replace(/\s+/g, '-');

  return (
    <div className="w-full">
      {label ? (
        <label
          htmlFor={inputId}
          className="mb-1.5 block text-sm font-medium text-ink"
        >
          {label}
        </label>
      ) : null}
      <div
        className={`flex h-10 items-center rounded-xl border bg-surface px-3 focus-within:ring-2 focus-within:ring-primary/20 ${
          error ? 'border-danger' : 'border-border focus-within:border-primary'
        }`}
      >
        {prefixNode ? <div className="mr-2.5 flex items-center">{prefixNode}</div> : null}
        <input
          id={inputId}
          className={`w-full bg-transparent text-sm text-ink placeholder:text-muted focus:outline-none disabled:cursor-not-allowed disabled:text-muted ${className}`}
          {...rest}
        />
      </div>
      {error ? (
        <p className="mt-1 text-xs text-danger">{error}</p>
      ) : helperText ? (
        <p className="mt-1 text-xs text-muted">{helperText}</p>
      ) : null}
    </div>
  );
}
