import { useLocation, Link } from 'react-router-dom';
import { CalendarDays, Menu } from 'lucide-react';
import { navItems } from './navItems.js';
import { useFinance } from '../../hooks/useFinance.js';
import { formatLongDate } from '../../utils/dateUtils.js';

function getInitials(name) {
  const letters = name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase() || '');
  return letters.join('') || 'U';
}

export default function Header({ onOpenMenu }) {
  const { pathname } = useLocation();
  const { settings } = useFinance();
  const current = navItems.find((item) => item.path === pathname);
  const title = current ? current.label : 'Page not found';

  return (
    <header className="header">
      <button type="button" className="menu-button" onClick={onOpenMenu} aria-label="Open menu">
        <Menu size={22} />
      </button>
      <div className="header-title">
        <h1>{title}</h1>
        <p className="header-date"><CalendarDays size={14} aria-hidden="true" /> {formatLongDate()}</p>
      </div>
      <Link to="/settings" className="profile" aria-label="Open profile settings">
        <span className="profile-avatar">{getInitials(settings.profileName)}</span>
        <span className="profile-text">
          <span className="profile-name">{settings.profileName}</span>
          <span className="profile-email">{settings.profileEmail}</span>
        </span>
      </Link>
    </header>
  );
}
