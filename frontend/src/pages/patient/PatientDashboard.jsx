import { Link } from 'react-router-dom';
import { useAuth } from '../../auth/AuthContext';
import { IconDoctors, IconCalendar, IconUser, IconClipboard } from '../../components/icons';

const ACTIONS = [
  {
    to: '/patient/book',
    icon: IconClipboard,
    title: 'Book an appointment',
    text: 'Use one of your referrals to book a visit.',
  },
  {
    to: '/patient/doctors',
    icon: IconDoctors,
    title: 'Find a doctor',
    text: 'Browse doctors and their specializations.',
  },
  {
    to: '/patient/appointments',
    icon: IconCalendar,
    title: 'My appointments',
    text: 'See your upcoming and past visits.',
  },
  {
    to: '/patient/profile',
    icon: IconUser,
    title: 'My profile',
    text: 'Update your personal and contact details.',
  },
];

export default function PatientDashboard() {
  const { user } = useAuth();
  return (
    <section>
      <div className="hero">
        <h2>Welcome back</h2>
        <p>{user.email}</p>
      </div>

      <h3 className="section-title">What would you like to do?</h3>
      <div className="card-grid">
        {ACTIONS.map(({ to, icon: Icon, title, text }) => (
          <Link key={to} className="tile" to={to}>
            <span className="tile__icon" aria-hidden="true">
              <Icon />
            </span>
            <h3>{title}</h3>
            <p>{text}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
