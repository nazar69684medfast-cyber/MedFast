import ChangePasswordForm from '../../components/ChangePasswordForm';

export default function SecurityPage() {
  return (
    <section>
      <div className="page-head">
        <h2>Security</h2>
        <p>Update your account password.</p>
      </div>
      <ChangePasswordForm />
    </section>
  );
}
