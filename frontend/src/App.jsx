import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './auth/AuthContext';
import { ROLES, HOME_BY_ROLE } from './lib/roles';

import ProtectedRoute from './auth/ProtectedRoute';
import RoleRoute from './auth/RoleRoute';
import RootRedirect from './RootRedirect';

import AuthLayout from './layouts/AuthLayout';
import AppLayout from './layouts/AppLayout';

import LoginPage from './pages/auth/LoginPage';
import RegisterPatientPage from './pages/auth/RegisterPatientPage';
import VerifyEmailPage from './pages/auth/VerifyEmailPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';

import PatientDashboard from './pages/patient/PatientDashboard';
import DoctorsPage from './pages/patient/DoctorsPage';
import DoctorDetailPage from './pages/patient/DoctorDetailPage';
import BookingPage from './pages/patient/BookingPage';
import AppointmentsPage from './pages/patient/AppointmentsPage';
import VisitsPage from './pages/patient/VisitsPage';
import ProfilePage from './pages/patient/ProfilePage';
import RecordsPage from './pages/patient/RecordsPage';

import DoctorDashboard from './pages/doctor/DoctorDashboard';
import DoctorSchedulePage from './pages/doctor/DoctorSchedulePage';
import IssueReferralPage from './pages/doctor/IssueReferralPage';
import OrderLabsPage from './pages/doctor/OrderLabsPage';
import OnlineConsultationsPage from './pages/doctor/OnlineConsultationsPage';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsersPage from './pages/admin/AdminUsersPage';
import AdminServicesPage from './pages/admin/AdminServicesPage';
import AdminSpecializationsPage from './pages/admin/AdminSpecializationsPage';
import AdminPurchasesPage from './pages/admin/AdminPurchasesPage';
import AdminDoctorsPage from './pages/admin/AdminDoctorsPage';
import AdminStatisticsPage from './pages/admin/AdminStatisticsPage';
import MessagesPage from './pages/shared/MessagesPage';
import SecurityPage from './pages/shared/SecurityPage';
import ServicesPage from './pages/patient/ServicesPage';
import ClinicReviewsPage from './pages/patient/ClinicReviewsPage';
import PaymentResultPage from './pages/shared/PaymentResultPage';
import NotFoundPage from './pages/shared/NotFoundPage';

// Redirect away from auth pages when already logged in.
function PublicOnly({ children }) {
  const { user } = useAuth();
  if (user) return <Navigate to={HOME_BY_ROLE[user.role] || '/'} replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route element={<AuthLayout />}>
        <Route
          path="/login"
          element={
            <PublicOnly>
              <LoginPage />
            </PublicOnly>
          }
        />
        <Route
          path="/register"
          element={
            <PublicOnly>
              <RegisterPatientPage />
            </PublicOnly>
          }
        />
        <Route path="/verify" element={<VerifyEmailPage />} />
        <Route
          path="/forgot-password"
          element={
            <PublicOnly>
              <ForgotPasswordPage />
            </PublicOnly>
          }
        />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route element={<RoleRoute roles={[ROLES.PATIENT]} />}>
            <Route path="/patient" element={<PatientDashboard />} />
            <Route path="/patient/doctors" element={<DoctorsPage />} />
            <Route path="/patient/doctors/:id" element={<DoctorDetailPage />} />
            <Route path="/patient/book" element={<BookingPage />} />
            <Route path="/patient/appointments" element={<AppointmentsPage />} />
            <Route path="/patient/visits" element={<VisitsPage />} />
            <Route path="/patient/records" element={<RecordsPage />} />
            <Route path="/patient/services" element={<ServicesPage />} />
            <Route path="/patient/clinic-reviews" element={<ClinicReviewsPage />} />
            <Route path="/patient/messages" element={<MessagesPage />} />
            <Route path="/patient/profile" element={<ProfilePage />} />
          </Route>

          <Route element={<RoleRoute roles={[ROLES.DOCTOR]} />}>
            <Route path="/doctor" element={<DoctorDashboard />} />
            <Route path="/doctor/schedule" element={<DoctorSchedulePage />} />
            <Route path="/doctor/referrals" element={<IssueReferralPage />} />
            <Route path="/doctor/order-labs" element={<OrderLabsPage />} />
            <Route path="/doctor/online-consultations" element={<OnlineConsultationsPage />} />
            <Route path="/doctor/messages" element={<MessagesPage />} />
          </Route>

          <Route element={<RoleRoute roles={[ROLES.ADMIN]} />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/users" element={<AdminUsersPage />} />
            <Route path="/admin/doctors" element={<AdminDoctorsPage />} />
            <Route path="/admin/services" element={<AdminServicesPage />} />
            <Route path="/admin/specializations" element={<AdminSpecializationsPage />} />
            <Route path="/admin/purchases" element={<AdminPurchasesPage />} />
            <Route path="/admin/statistics" element={<AdminStatisticsPage />} />
          </Route>

          <Route path="/account/security" element={<SecurityPage />} />
          <Route path="/payment/success" element={<PaymentResultPage status="success" />} />
          <Route path="/payment/cancel" element={<PaymentResultPage status="cancel" />} />
        </Route>
      </Route>

      <Route path="/" element={<RootRedirect />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
