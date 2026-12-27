import { Outlet } from 'react-router-dom';

export default function AuthLayout() {
  return (
    <div className="auth-layout">
      <div className="auth-card">
        <h1 className="brand">MedFast</h1>
        <p className="auth-card__tagline">Your clinic, one tap away</p>
        <Outlet />
      </div>
    </div>
  );
}
