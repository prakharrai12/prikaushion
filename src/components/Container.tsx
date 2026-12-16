import React from 'react';

interface ContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  as?: React.ElementType;
  className?: string;
  children: React.ReactNode;
}

export const Container: React.FC<ContainerProps> = ({
  as: Component = 'div',
  className = '',
  children,
  ...props
}) => {
  return (
    <Component
      className={`w-full max-w-[var(--container-max)] mx-auto px-[var(--gutter)] ${className}`}
      {...props}
    >
      {children}
    </Component>
  );
};
