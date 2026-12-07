import React from 'react';

export function Loader({
  label,
  fullScreen = false
}: {
  label?: string;
  fullScreen?: boolean;
}): React.JSX.Element {
  return (
    <div
      className={
        fullScreen
          ? 'flex min-h-screen flex-col items-center justify-center bg-canvas px-6'
          : 'flex flex-col items-center justify-center py-12'
      }
    >
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary/20 border-t-primary" />
      {label ? (
        <p className="mt-3 text-sm font-medium text-secondary">{label}</p>
      ) : null}
    </div>
  );
}
