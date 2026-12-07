import React from 'react';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  padded?: boolean;
}

export function Card({
  children,
  padded = true,
  className = '',
  ...rest
}: CardProps): React.JSX.Element {
  return (
    <div
      className={`rounded-2xl border border-border bg-surface shadow-sm ${
        padded ? 'p-5' : ''
      } ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}
