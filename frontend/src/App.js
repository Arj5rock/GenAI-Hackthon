import React, { useState, useCallback } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { NotificationsProvider } from './context/NotificationsContext';
import Layout from './components/Layout';
import NavLink from './components/NavLink';
import { Home as HomeIcon, Briefcase, LayoutDashboard, TestTube, Trophy, Wrench } from 'lucide-react';
import ProfilePage from './pages/Profile';
import LeaderboardPage from './pages/Leaderboard';
import ToolsPage from './pages/Tools';
import DomainEnumerationTool from './pages/tools/DomainEnumerationTool';
import OSINTToolAdvanced from './pages/tools/OSINTToolNew';
import MobileTracker from './pages/tools/MobileTracker';
import PhoneLookupAdvanced from './pages/tools/PhoneLookupAdvanced';
import PortScannerTool from './pages/tools/PortScannerTool';
import EmailTrackerTool from './pages/tools/EmailTrackerTool';
import SecureFileCryptoTool from './pages/tools/SecureFileCryptoTool';
import WebInterceptor from './pages/tools/WebInterceptor';

// Pages
import LoginPage from './pages/Login';
import HomePage from './pages/Home';
import AboutPage from './pages/About';
import AdminDashboard from './pages/AdminDashboard';
import VulnerabilitiesPage from './pages/Vulnerabilities';
import XSSPage from './pages/XSSPage';
import SQLInjectionPage from './pages/SQLInjectionPage';
import BrokenAuthPage from './pages/BrokenAuthPage';
import SensitiveDataExposurePage from './pages/SensitiveDataExposurePage';
import XXEPage from './pages/XXEPage';
import BrokenAccessControlPage from './pages/BrokenAccessControlPage';
import SecurityMisconfigurationPage from './pages/SecurityMisconfigurationPage';
import InsecureDeserializationPage from './pages/InsecureDeserializationPage';
import KnownVulnerabilitiesPage from './pages/KnownVulnerabilitiesPage';
import LoggingMonitoringPage from './pages/LoggingMonitoringPage';
import ClientSideScriptingPage from './pages/ClientSideScriptingPage';

// Wrapper for Main Website Layout (Home, About, Labs)
const MainWebsiteLayout = ({ children, title }) => {
  const { isLoggedIn, userRole } = useAuth();

  const navLinks = (
    <>
      <NavLink to="/" icon={<HomeIcon size={18} />} text="Home" />
      <NavLink to="/website/vulnerabilities" icon={<TestTube size={18} />} text="Labs" />
      <NavLink to="/leaderboard" icon={<Trophy size={18} />} text="Leaderboard" />
      <NavLink to="/about" icon={<Briefcase size={18} />} text="Company" />
      {isLoggedIn && (
        <>
          <NavLink to="/tools" icon={<Wrench size={18} />} text="Tools" />
          {userRole === 'admin' && <NavLink to="/dashboard" icon={<LayoutDashboard size={18} />} text="Admin" />}
        </>
      )}
    </>
  );

  return (
    <Layout title={title} showSidebar={false} nav={navLinks}>
      {children}
    </Layout>
  );
};

// Wrapper for Admin Dashboard Layout
const DashboardWrapper = () => {
  const { logout } = useAuth();
  const [activePanel, setActivePanel] = useState('vulnerabilities');
  const [localMessage, setLocalMessage] = useState({ msg: '', type: '' });

  const showLocalMessage = useCallback((msg, type) => {
    setLocalMessage({ msg, type });
    setTimeout(() => setLocalMessage({ msg: '', type: '' }), 5000);
  }, []);

  return (
    <Layout
      title="Admin Dashboard"
      showSidebar={true}
      activePanel={activePanel}
      setActivePanel={setActivePanel}
      onLogout={logout}
    >
      {localMessage.msg && (
        <div className={`fixed top-24 right-4 p-4 rounded-lg shadow-lg z-50 text-white ${localMessage.type === 'error' ? 'bg-red-500' : 'bg-green-500'}`}>
          {localMessage.msg}
        </div>
      )}

      <AdminDashboard
        activePanel={activePanel}
        showLocalMessage={showLocalMessage}
      />
    </Layout>
  );
};

const ProtectedRoute = ({ children, requiredRole }) => {
  const { isLoggedIn, userRole } = useAuth();
  const location = useLocation();

  if (!isLoggedIn) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (requiredRole && userRole !== requiredRole) {
    return <Navigate to="/" replace />;
  }

  return children;
};

const ToolsProtectedRoute = ({ children }) => {
  const { isLoggedIn, userRole, profile, getProfile } = useAuth();
  const location = useLocation();
  const [loading, setLoading] = React.useState(false);
  const [triedRefresh, setTriedRefresh] = React.useState(false);

  React.useEffect(() => {
    let mounted = true;
    const ensureProfile = async () => {
      if (isLoggedIn) {
        setLoading(true);
        try {
          const p = await getProfile();
          console.debug('[ToolsProtectedRoute] profile after getProfile', p);
        } catch (err) {
          console.error('Failed to fetch profile in ToolsProtectedRoute', err);
        }
        if (mounted) setLoading(false);
      }
    };
    ensureProfile();
    return () => { mounted = false; };
  }, [isLoggedIn, getProfile]);

  if (!isLoggedIn) return <Navigate to="/login" state={{ from: location }} replace />;
  if (userRole === 'admin') return children;
  if (loading) return <div className="p-12 text-center">Checking permissions...</div>;

  // If profile exists and toolsEnabled, allow
  if (profile && profile.toolsEnabled) return children;

  // If we haven't tried a quick re-fetch yet, do it once to handle brief propagation delays
  if (!triedRefresh && !loading) {
    setTriedRefresh(true);
    getProfile().then((p) => {
      console.debug('[ToolsProtectedRoute] retry getProfile result', p);
    }).catch(err => console.warn('ToolsProtectedRoute refresh failed', err));
  }

  return (
    <div className="p-12 text-center text-lg text-red-600">
      <p className="text-2xl font-bold mb-2">Access Denied</p>
      <p className="text-sm text-gray-400 mb-4">Only users with Tools access can view this section. Contact an admin to enable Tools for your account.</p>
      <div className="flex items-center justify-center gap-3">
        <button
          className="px-4 py-2 bg-blue-600 text-white rounded-lg"
          onClick={async () => {
            try {
              await getProfile();
            } catch (err) {
              console.warn('Manual profile refresh failed', err);
            }
          }}
        >
          Refresh Profile
        </button>
        <button
          className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg"
          onClick={() => window.location.href = '/'}
        >
          Back to Home
        </button>
      </div>
    </div>
  );
};

const App = () => {
  return (
    <Router>
      <NotificationsProvider>
        <AuthProvider>
          <ThemeProvider>
            <Routes>
              {/* Public Routes */}
              <Route path="/login" element={<LoginPage />} />

              <Route path="/" element={
                <MainWebsiteLayout title="CyberGuard Solutions">
                  <HomePage />
                </MainWebsiteLayout>
              } />

              <Route path="/about" element={
                <MainWebsiteLayout title="About Us">
                  <AboutPage />
                </MainWebsiteLayout>
              } />

              <Route path="/website/vulnerabilities" element={
                <ProtectedRoute>
                  <MainWebsiteLayout title="Vulnerability Labs">
                    <VulnerabilitiesPage />
                  </MainWebsiteLayout>
                </ProtectedRoute>
              } />

              <Route path="/website/vulnerabilities/xss" element={
                <ProtectedRoute>
                  <MainWebsiteLayout title="XSS Lab">
                    <XSSPage />
                  </MainWebsiteLayout>
                </ProtectedRoute>
              } />

              <Route path="/website/vulnerabilities/sqli" element={
                <ProtectedRoute>
                  <MainWebsiteLayout title="SQL Injection Lab">
                    <SQLInjectionPage />
                  </MainWebsiteLayout>
                </ProtectedRoute>
              } />

              <Route path="/website/vulnerabilities/broken-auth" element={
                <ProtectedRoute>
                  <MainWebsiteLayout title="Broken Authentication Lab">
                    <BrokenAuthPage />
                  </MainWebsiteLayout>
                </ProtectedRoute>
              } />

              <Route path="/website/vulnerabilities/sensitive-data-exposure" element={
                <ProtectedRoute>
                  <MainWebsiteLayout title="Sensitive Data Exposure Lab">
                    <SensitiveDataExposurePage />
                  </MainWebsiteLayout>
                </ProtectedRoute>
              } />

              <Route path="/website/vulnerabilities/xxe" element={
                <ProtectedRoute>
                  <MainWebsiteLayout title="XXE Lab">
                    <XXEPage />
                  </MainWebsiteLayout>
                </ProtectedRoute>
              } />

              <Route path="/website/vulnerabilities/broken-access-control" element={
                <ProtectedRoute>
                  <MainWebsiteLayout title="Broken Access Control Lab">
                    <BrokenAccessControlPage />
                  </MainWebsiteLayout>
                </ProtectedRoute>
              } />

              <Route path="/website/vulnerabilities/security-misconfiguration" element={
                <ProtectedRoute>
                  <MainWebsiteLayout title="Security Misconfiguration Lab">
                    <SecurityMisconfigurationPage />
                  </MainWebsiteLayout>
                </ProtectedRoute>
              } />

              <Route path="/website/vulnerabilities/insecure-deserialization" element={
                <ProtectedRoute>
                  <MainWebsiteLayout title="Insecure Deserialization Lab">
                    <InsecureDeserializationPage />
                  </MainWebsiteLayout>
                </ProtectedRoute>
              } />

              <Route path="/website/vulnerabilities/known-vulnerabilities" element={
                <ProtectedRoute>
                  <MainWebsiteLayout title="Known Vulnerabilities Lab">
                    <KnownVulnerabilitiesPage />
                  </MainWebsiteLayout>
                </ProtectedRoute>
              } />

              <Route path="/website/vulnerabilities/logging-monitoring" element={
                <ProtectedRoute>
                  <MainWebsiteLayout title="Logging & Monitoring Lab">
                    <LoggingMonitoringPage />
                  </MainWebsiteLayout>
                </ProtectedRoute>
              } />

              <Route path="/website/vulnerabilities/client-side-scripting" element={
                <ProtectedRoute>
                  <MainWebsiteLayout title="Client-Side Scripting Lab">
                    <ClientSideScriptingPage />
                  </MainWebsiteLayout>
                </ProtectedRoute>
              } />

              <Route path="/profile" element={
                <MainWebsiteLayout title="Your Profile">
                  <ProfilePage />
                </MainWebsiteLayout>
              } />

              <Route path="/leaderboard" element={
                <MainWebsiteLayout title="Leaderboard">
                  <LeaderboardPage />
                </MainWebsiteLayout>
              } />

              {/* Tools Routes - Admin Only */}
              <Route path="/tools" element={
                <ToolsProtectedRoute>
                  <MainWebsiteLayout title="Tools">
                    <ToolsPage />
                  </MainWebsiteLayout>
                </ToolsProtectedRoute>
              } />

              <Route path="/tools/domain-enumeration" element={
                <ToolsProtectedRoute>
                  <MainWebsiteLayout title="Domain Enumeration">
                    <DomainEnumerationTool />
                  </MainWebsiteLayout>
                </ToolsProtectedRoute>
              } />

              <Route path="/tools/osint" element={
                <ToolsProtectedRoute>
                  <MainWebsiteLayout title="OSINT Tool">
                    <OSINTToolAdvanced />
                  </MainWebsiteLayout>
                </ToolsProtectedRoute>
              } />

              <Route path="/tools/mobile-tracker" element={
                <ToolsProtectedRoute>
                  <MainWebsiteLayout title="Mobile Tracker">
                    <MobileTracker />
                  </MainWebsiteLayout>
                </ToolsProtectedRoute>
              } />

              <Route path="/tools/phone-lookup" element={
                <ToolsProtectedRoute>
                  <MainWebsiteLayout title="Phone Lookup">
                    <PhoneLookupAdvanced />
                  </MainWebsiteLayout>
                </ToolsProtectedRoute>
              } />

              <Route path="/tools/port-scanner" element={
                <ToolsProtectedRoute>
                  <MainWebsiteLayout title="Port Scanner">
                    <PortScannerTool />
                  </MainWebsiteLayout>
                </ToolsProtectedRoute>
              } />

              <Route path="/tools/email-tracker" element={
                <ToolsProtectedRoute>
                  <MainWebsiteLayout title="Email Tracker">
                    <EmailTrackerTool />
                  </MainWebsiteLayout>
                </ToolsProtectedRoute>
              } />

              <Route path="/tools/secure-crypto" element={
                <ToolsProtectedRoute>
                  <MainWebsiteLayout title="Secure File Crypto">
                    <SecureFileCryptoTool />
                  </MainWebsiteLayout>
                </ToolsProtectedRoute>
              } />

              <Route path="/tools/web-interceptor" element={
                <ToolsProtectedRoute>
                  <MainWebsiteLayout title="Web Interceptor">
                    <WebInterceptor />
                  </MainWebsiteLayout>
                </ToolsProtectedRoute>
              } />

              {/* Admin Routes */}
              <Route path="/dashboard" element={
                <ProtectedRoute requiredRole="admin">
                  <DashboardWrapper />
                </ProtectedRoute>
              } />

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </ThemeProvider>
        </AuthProvider>
      </NotificationsProvider>
    </Router>
  );
};

export default App;
