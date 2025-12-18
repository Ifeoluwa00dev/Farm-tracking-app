import { BrowserRouter, Routes, Route } from "react-router-dom";
import LandingPage from "./pages/LandingPage";
import AuthPage from "./pages/AuthPage";
import Onboarding from "./pages/OnboardingPage";
import Dashboard from "./pages/DashboardPage";
import DailyLogs from "./pages/DailyLogs";
import LogsListPage from "./pages/LogsListPage";
import LogDetailsPage from "./pages/LogDetailsPage";
import UnitsPage from "./pages/UnitsPage";
import TeamPage from "./pages/TeamPage";
import AcceptInvitePage from "./pages/AcceptInvitePage";
import RoleRoute from "./components/RoleRoute";
import SettingsPage from "./pages/SettingsPage";


export default function App() {
  const Placeholder = ({ title }) => (
    <div className="pt-6">
      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <h2 className="text-xl font-bold">{title}</h2>
        <p className="text-gray-600 mt-2">Coming next.</p>
      </div>
    </div>
  );

  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/onboarding" element={<Onboarding />} />

        {/* App */}
        <Route path="/dashboard" element={<Dashboard />} />

        <Route path="/team" element={<TeamPage />} />
<Route path="/accept-invite" element={<AcceptInvitePage />} />

          <Route
  path="/dashboard"
  element={
    <RoleRoute allow={["owner", "manager"]}>
      <Dashboard />
    </RoleRoute>
  }
/>


<Route
  path="/logs/new"
  element={
    <RoleRoute allow={["owner", "manager", "worker"]}>
      <DailyLogs />
    </RoleRoute>
  }
/>



<Route
  path="/logs"
  element={
    <RoleRoute allow={["owner", "manager", "worker"]}>
      <LogsListPage />
    </RoleRoute>
  }
/>

<Route
  path="/settings"
  element={
    <RoleRoute allow={["owner", "manager", "worker"]}>
      <SettingsPage />
    </RoleRoute>
  }
/>

<Route
  path="/logs/new"
  element={
    <RoleRoute allow={["owner", "manager", "worker"]}>
      <DailyLogs />
    </RoleRoute>
  }
/>

<Route
  path="/logs/:id"
  element={
    <RoleRoute allow={["owner", "manager", "worker"]}>
      <LogDetailsPage />
    </RoleRoute>
  }
/>


<Route
  path="/team"
  element={
    <RoleRoute allow={["owner", "manager"]}>
      <TeamPage />
    </RoleRoute>
  }
/>


        {/* Sidebar links (temporary placeholders) */}
        <Route path="/logs" element={<LogsListPage/>} />
        <Route path="/logs/new" element={<DailyLogs/>} />
        <Route path="/logs/:id" element={<LogDetailsPage />} />
        <Route path="/units" element={<UnitsPage />} />


        <Route path="/reports" element={<Placeholder title="Reports" />} />
        <Route path="/team" element={<Placeholder title="Team" />} />
        <Route path="/settings" element={<Placeholder title="Settings" />} />
      </Routes>
    </BrowserRouter>
  );
}
