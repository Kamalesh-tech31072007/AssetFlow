import React from 'react';
import { ChevronRight, Home } from 'lucide-react';
import { Link } from 'react-router-dom';

interface BreadcrumbItem {
  label: string;
  path?: string;
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];
}

export const Breadcrumb: React.FC<BreadcrumbProps> = ({ items }) => {
  return (
    <nav style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
      <Link
        to="/dashboard"
        style={{
          display: 'flex',
          alignItems: 'center',
          color: 'var(--text-secondary)',
          textDecoration: 'none',
          transition: 'var(--transition)',
        }}
        className="btn-ghost"
      >
        <Home size={14} style={{ marginRight: '4px' }} />
        <span>Home</span>
      </Link>

      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        return (
          <React.Fragment key={index}>
            <ChevronRight size={12} style={{ color: 'var(--text-muted)' }} />
            {isLast ? (
              <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{item.label}</span>
            ) : item.path ? (
              <Link
                to={item.path}
                style={{
                  color: 'var(--text-secondary)',
                  textDecoration: 'none',
                  transition: 'var(--transition)',
                }}
                className="btn-ghost"
              >
                {item.label}
              </Link>
            ) : (
              <span>{item.label}</span>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
};
export default Breadcrumb;
