import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { ROLES } from '../lib/roles';
import { initials } from '../lib/ui';
import { useNotifications } from '../hooks/useNotifications';
import NotificationBell from '../components/NotificationBell';
import AssistantWidget from '../components/AssistantWidget';
import {
  IconDashboard,
  IconDoctors,
  IconCalendar,
  IconClipboard,
  IconInbox,
  IconChat,
  IconUser,
  IconShield,
  IconStethoscope,
  IconLogout,
} from '../components/icons';

// Navigation items per role.
const NAV = {
  [ROLES.PATIENT]: [
    { to: '/patient', label: 'Dashboard', end: true, icon: IconDashboard },
    { to: '/patient/doctors', label: 'Doctors', icon: IconDoctors },
    { to: '/patient/book', label: 'Book', icon: IconClipboard },
    { to: '/patient/appointments', label: 'Appointments', icon: IconCalendar },
    { to: '/patient/visits', label: 'Visits', icon: IconStethoscope },
    { to: '/patient/records', label: 'Records', icon: IconInbox },
    { to: '/patient/services', label: 'Services', icon: IconClipboard },
    { to: '/patient/clinic-reviews', label: 'Clinic reviews', icon: IconStethoscope },
    { to: '/patient/messages', label: 'Messages', icon: IconChat },
    { to: '/patient/profile', label: 'Profile', icon: IconUser },
    { to: '/account/security', label: 'Security', icon: IconShield },
  ],
  [ROLES.DOCTOR]: [
    { to: '/doctor', label: 'Dashboard', end: true, icon: IconDashboard },
    { to: '/doctor/schedule', label: 'Schedule', icon: IconCalendar },
    { to: '/doctor/referrals', label: 'Issue referral', icon: IconClipboard },
    { to: '/doctor/order-labs', label: 'Order labs', icon: IconInbox },
    { to: '/doctor/online-consultations', label: 'Online consults', icon: IconChat },
    { to: '/doctor/messages', label: 'Messages', icon: IconChat },
    { to: '/account/security', label: 'Security', icon: IconShield },
  ],
  [ROLES.ADMIN]: [
    { to: '/admin', label: 'Dashboard', end: true, icon: IconDashboard },
    { to: '/admin/users', label: 'Users', icon: IconUser },
    { to: '/admin/doctors', label: 'Doctors', icon: IconDoctors },
    { to: '/admin/services', label: 'Services', icon: IconClipboard },
    { to: '/admin/specializations', label: 'Specializations', icon: IconInbox },
    { to: '/admin/purchases', label: 'Purchases', icon: IconCalendar },
    { to: '/admin/statistics', label: 'Statistics', icon: IconDashboard },
    { to: '/account/security', label: 'Security', icon: IconShield },
  ],
};

export default function AppLayout() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const items = NAV[user.role] || [];

  // Unread chat-message notifications light up a badge on the Messages item.
  const notifEnabled = user.role === ROLES.PATIENT || user.role === ROLES.DOCTOR;
  const { data: notif } = useNotifications(notifEnabled);
  const unreadMessages = ((notif && notif.content) || []).filter(
    (n) => n.type === 'NEW_MESSAGE' && n.status === 'UNREAD',
  ).length;

  const current = items.find((i) =>
    i.end ? location.pathname === i.to : location.pathname.startsWith(i.to),
  );
  const title = current ? current.label : 'MedFast';

  const handleLogout = async () => {
    await signOut();
    navigate('/login', { replace: true });
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar__brand">
          <span className="sidebar__logo" aria-hidden="true">
            +
          </span>
          MedFast
        </div>

        <nav className="sidebar__nav">
          {items.map(({ to, label, end, icon: Icon }) => {
            const showBadge = to.endsWith('/messages') && unreadMessages > 0;
            return (
              <NavLink key={to} to={to} end={end} className="sidebar__link">
                <Icon aria-hidden="true" />
                <span>{label}</span>
                {showBadge && <span className="sidebar__badge">{unreadMessages}</span>}
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar__user">
          <span className="avatar" aria-hidden="true">
            {initials(user.email)}
          </span>
          <div className="sidebar__user-meta">
            <div className="sidebar__user-email">{user.email}</div>
            <div className="sidebar__user-role">{String(user.role).toLowerCase()}</div>
          </div>
        </div>
      </aside>

      <div className="content">
        <header className="topbar">
          <span className="topbar__title">{title}</span>
          <div className="topbar__actions">
            {(user.role === ROLES.PATIENT || user.role === ROLES.DOCTOR) && <NotificationBell />}
            <button type="button" className="btn btn--ghost" onClick={handleLogout}>
              <IconLogout aria-hidden="true" style={{ width: 16, height: 16 }} />
              Log out
            </button>
          </div>
        </header>
        <main className="page">
          <Outlet />
        </main>
      </div>

      <AssistantWidget />
    </div>
  );
}
