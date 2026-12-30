import React from 'react';

const EmptyState = ({ icon: Icon, title, children, action }) => (
  <div className="mx-auto flex max-w-md flex-col items-center py-20 text-center">
    {Icon && (
      <span className="mb-5 grid h-16 w-16 place-items-center rounded-full bg-surface text-muted">
        <Icon className="h-8 w-8" aria-hidden="true" />
      </span>
    )}
    <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
    {children && <p className="mt-3 leading-relaxed text-muted">{children}</p>}
    {action && <div className="mt-7">{action}</div>}
  </div>
);

export default EmptyState;
