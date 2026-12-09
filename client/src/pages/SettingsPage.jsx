import SystemStatus from '../components/SystemStatus.jsx';

// Step 9 adds calm mode, text size and theme. Until then it shows the system status
// (moved here from the dashboard, which now shows the profiles).
export default function SettingsPage() {
  return (
    <>
      <h1>Settings</h1>
      <p className="muted">Calm mode, text size and theme are built in step 9.</p>
      <SystemStatus />
    </>
  );
}
