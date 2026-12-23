import React, { useState } from 'react';
import Icon from './Icon';

export default function CollapsibleNavGroup({
  label,
  icon,
  defaultOpen = true,
  collapsed = false,
  children,
}) {
  const [open, setOpen] = useState(defaultOpen);
  const isOpen = collapsed || open;

  return (
    <section
      className="sidebar-section collapsible-nav-group"
      role="group"
      aria-label={label}
      data-open={isOpen ? 'true' : 'false'}
    >
      {!collapsed && (
        <button
          type="button"
          className="collapsible-nav-trigger"
          aria-expanded={open}
          onClick={() => setOpen((prev) => !prev)}
        >
          <Icon name={icon} className="collapsible-nav-icon" aria-hidden="true" />
          <span className="collapsible-nav-label">{label}</span>
          <Icon
            name="chevron_right"
            className={`collapsible-nav-chevron${open ? ' is-open' : ''}`}
            aria-hidden="true"
          />
        </button>
      )}
      <div className={`collapsible-nav-content${isOpen ? ' is-open' : ''}`}>
        <div className="collapsible-nav-inner">
          <div className="collapsible-nav-list">{children}</div>
        </div>
      </div>
    </section>
  );
}
