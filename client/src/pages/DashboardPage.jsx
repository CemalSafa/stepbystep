import { useAuth } from '../auth/useAuth.js';
import SystemStatus from '../components/SystemStatus.jsx';

// Step 2: a greeting and the system status. Step 6 fills the dashboard with
// the profiles and today's routine.
export default function DashboardPage() {
  const { user } = useAuth();
  return (
    <>
      <h1>Hello, {user.name}</h1>
      <p className="muted">Profiles and today&apos;s routine will appear here.</p>
      <SystemStatus />
    </>
  );
}
