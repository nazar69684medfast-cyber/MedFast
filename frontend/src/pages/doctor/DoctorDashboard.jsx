import { Link } from 'react-router-dom';
import { useAuth } from '../../auth/AuthContext';
import { IconClipboard, IconCalendar } from '../../components/icons';

export default function DoctorDashboard() {
  const { user } = useAuth();
  return (
    <section>
      <div className="hero">
        <h2>Doctor workspace</h2>
        <p>{user.email}</p>
      </div>

      <h3 className="section-title">Actions</h3>
      <div className="card-grid">
        <Link className="tile" to="/doctor/referrals">
          <span className="tile__icon" aria-hidden="true">
            <IconClipboard />
          </span>
          <h3>Issue a referral</h3>
          <p>Let a patient book an appointment with you.</p>
        </Link>

        <Link className="tile" to="/doctor/schedule">
          <span className="tile__icon" aria-hidden="true">
            <IconCalendar />
          </span>
          <h3>My schedule</h3>
          <p>See appointments patients booked with your referrals.</p>
        </Link>
      </div>
    </section>
  );
}
