import Icon from './Icon';
import React, { useEffect, useState } from 'react';
import { NavLink, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { strings } from '../strings';
import Logo from './Logo';
import KatingMark from './KatingMark';
import CollapsibleNavGroup from './CollapsibleNavGroup';

export default function Navbar({ sidebarCollapsed = false, onToggleSidebar = () => {} }) {
  const { user, extra, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchTerm, setSearchTerm] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 760px)').matches : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 760px)');
    const onChange = (event) => setIsMobile(event.matches);
    setIsMobile(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileOpen]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleSearch = (event) => {
    event.preventDefault();
    const query = searchTerm.trim();
    if (!query) return;
    navigate(`/party?search=${encodeURIComponent(query)}`);
    setSearchTerm('');
    setMobileOpen(false);
  };

  const primaryOrg = extra?.ownedOrgs?.[0];
  const katingIcon = <KatingMark size={20} className="sidebar-link-icon" />;
  const isPublicPage = ['/login', '/register'].includes(location.pathname);
  if (isPublicPage || (!user && location.pathname === '/')) return null;

  const collapsed = sidebarCollapsed && !isMobile;
  const closeMenu = () => setMobileOpen(false);
  const navLink = (to, label, icon, end = false) => (
    <NavLink
      key={to}
      to={to}
      end={end}
      className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
      onClick={closeMenu}
      title={collapsed ? label : undefined}
    >
      {typeof icon === 'string' ? (
        <Icon name={icon} className="sidebar-link-icon" aria-hidden="true" />
      ) : icon}
      <span className="sidebar-link-label">{label}</span>
    </NavLink>
  );

  return (
    <>
      <aside
        className={`app-sidebar${mobileOpen ? ' is-open' : ''}${collapsed ? ' is-collapsed' : ''}`}
        aria-label="Navigasi dashboard"
        data-collapsed={collapsed}
      >
        <div className="app-sidebar-header">
          <Link to="/" className="nav-brand" onClick={closeMenu} aria-label="SIMPUL">
            {collapsed ? (
              <Logo height={28} variant="mark" className="nav-brand-logo-mark" />
            ) : (
              <Logo height={40} variant="horizontal" className="nav-brand-logo" />
            )}
          </Link>
          <button
            type="button"
            className="sidebar-toggle desktop-sidebar-toggle"
            aria-label={collapsed ? 'Buka sidebar' : 'Ciutkan sidebar'}
            aria-expanded={!collapsed}
            aria-controls="app-sidebar-menu"
            onClick={onToggleSidebar}
            title={collapsed ? 'Buka sidebar' : 'Ciutkan sidebar'}
          >
            <Icon name={collapsed ? 'left_panel_open' : 'left_panel_close'} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="sidebar-toggle mobile-sidebar-toggle"
            aria-label={mobileOpen ? 'Tutup navigasi' : 'Buka navigasi'}
            aria-expanded={mobileOpen}
            aria-controls="app-sidebar-menu"
            onClick={() => setMobileOpen((open) => !open)}
            title={mobileOpen ? 'Tutup navigasi' : 'Buka navigasi'}
          >
            <Icon name={mobileOpen ? 'close' : 'menu'} aria-hidden="true" />
          </button>
        </div>

        <div className="app-sidebar-menu" id="app-sidebar-menu">
          <div className="mobile-drawer-header">
            <Link to="/" className="nav-brand" onClick={closeMenu} aria-label="SIMPUL">
              <Logo height={34} variant="horizontal" className="nav-brand-logo" />
            </Link>
            <button
              type="button"
              className="sidebar-toggle mobile-drawer-close"
              aria-label="Tutup navigasi"
              onClick={closeMenu}
              title="Tutup navigasi"
            >
              <Icon name="close" aria-hidden="true" />
            </button>
          </div>
          <nav className="sidebar-links" aria-label="Menu utama">
            {user?.role === 'student' && (
              <>
                <CollapsibleNavGroup label="Utama" icon="home" defaultOpen={true} collapsed={collapsed}>
                  {navLink('/', strings.nav.home, 'home', true)}
                  {navLink('/kating', 'Asisten Kating', katingIcon)}
                  {navLink('/map', strings.nav.map, 'radar')}
                  {navLink('/leaderboard', strings.nav.leaderboard, 'leaderboard')}
                </CollapsibleNavGroup>
                <CollapsibleNavGroup label="Kolaborasi" icon="groups" defaultOpen={true} collapsed={collapsed}>
                  {navLink('/party', strings.nav.party, 'group_add')}
                  {navLink('/communities', strings.nav.communities, 'forum')}
                  {navLink('/events', strings.nav.events, 'event')}
                </CollapsibleNavGroup>
              </>
            )}
            {user?.role === 'organization' && (
              <>
                <CollapsibleNavGroup label="Workspace" icon="home" defaultOpen={true} collapsed={collapsed}>
                  {navLink('/', strings.nav.home, 'home', true)}
                  {navLink('/kating', 'Asisten Kating', katingIcon)}
                </CollapsibleNavGroup>
                <CollapsibleNavGroup label="Organisasi" icon="domain" defaultOpen={true} collapsed={collapsed}>
                  {primaryOrg ? (
                    <>
                      {navLink(`/orgs/${primaryOrg.id}/events`, 'Event & Workshop', 'event')}
                      {navLink(`/orgs/${primaryOrg.id}/recruitment`, 'Rekrutmen', 'group_add')}
                      {navLink(`/orgs/${primaryOrg.id}/live-spot`, 'Ruang & Venue', 'meeting_room')}
                      {navLink(`/orgs/${primaryOrg.id}/settings`, 'Pengaturan Organisasi', 'settings')}
                    </>
                  ) : (
                    <>
                      {navLink('/orgs/new', 'Daftarkan Organisasi', 'domain_add')}
                      {navLink('/map', strings.nav.map, 'radar')}
                    </>
                  )}
                </CollapsibleNavGroup>
              </>
            )}
            {user?.role === 'admin' && (
              <CollapsibleNavGroup label="Platform" icon="admin_panel_settings" defaultOpen={true} collapsed={collapsed}>
                {navLink('/', strings.nav.home, 'home', true)}
                {navLink('/map', strings.nav.map, 'radar')}
                {navLink('/admin', strings.nav.admin, 'admin_panel_settings')}
              </CollapsibleNavGroup>
            )}
          </nav>

          <div className="app-sidebar-footer">
            {user?.role === 'student' && (
              <>
                <form className="nav-search" role="search" onSubmit={handleSearch}>
                  <Icon name="search" aria-hidden="true" />
                  <input
                    id="nav-search-group"
                    name="q"
                    type="search"
                    aria-label="Cari study group"
                    placeholder="Cari grup"
                    value={searchTerm}
                    onChange={(event) => setSearchTerm(event.target.value)}
                  />
                </form>
                <div className="points-pill" title={`${user.total_points ?? 0} poin`}>
                  <Icon name="stars" className="sidebar-link-icon" aria-hidden="true" />
                  <span className="sidebar-link-label">{user.total_points ?? 0} pts</span>
                </div>
              </>
            )}
            <div className="sidebar-footer-account">
              <Link
                to="/profile"
                className="profile-link"
                onClick={closeMenu}
                title={collapsed ? user?.name : undefined}
              >
                <span className="nav-avatar" aria-hidden="true">
                  {user?.avatar_data ? <img src={user.avatar_data} alt="" width="36" height="36" /> : user?.name?.trim().charAt(0).toUpperCase() || '?'}
                </span>
                <span className="nav-profile-copy">
                  <strong>{user?.name}</strong>
                  <small>{user?.email || user?.faculty || user?.role}</small>
                </span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="btn-logout"
                aria-label={strings.nav.logout}
                title={collapsed ? strings.nav.logout : undefined}
              >
                <Icon name="logout" className="sidebar-link-icon" aria-hidden="true" />
                <span className="sidebar-link-label">{strings.nav.logout}</span>
              </button>
            </div>
          </div>
        </div>
      </aside>
      {mobileOpen && (
        <button
          type="button"
          className="app-sidebar-scrim"
          aria-label="Tutup navigasi"
          onClick={closeMenu}
        />
      )}
    </>
  );
}
