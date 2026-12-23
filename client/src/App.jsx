import React, { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AuthProvider } from './auth/AuthContext';

gsap.registerPlugin(ScrollTrigger);
import ProtectedRoute, { StudentRoute, VerifiedOrgRoute } from './auth/ProtectedRoute';
import Navbar from './components/Navbar';
import { useAuth } from './auth/AuthContext';
import { PageSkeleton } from './components/LoadingSkeleton';

const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const Landing = lazy(() => import('./pages/Landing'));
const Home = lazy(() => import('./pages/Home'));
const Profile = lazy(() => import('./pages/Profile'));
const PublicProfile = lazy(() => import('./pages/PublicProfile'));
const OrganizationProfile = lazy(() => import('./pages/OrganizationProfile'));
const MapPage = lazy(() => import('./pages/MapPage'));
const Party = lazy(() => import('./pages/Party'));
const NewGroup = lazy(() => import('./pages/NewGroup'));
const GroupDetail = lazy(() => import('./pages/GroupDetail'));
const Events = lazy(() => import('./pages/Events'));
const EventDetail = lazy(() => import('./pages/EventDetail'));
const OrgNew = lazy(() => import('./pages/OrgNew'));
const OrgDetail = lazy(() => import('./pages/OrgDetail'));
const OrgManage = lazy(() => import('./pages/OrgManage'));
const OrgEventWorkspace = lazy(() => import('./pages/OrgEventWorkspace'));
const Communities = lazy(() => import('./pages/Communities'));
const CommunityRoom = lazy(() => import('./pages/CommunityRoom'));
const Leaderboard = lazy(() => import('./pages/Leaderboard'));
const Collab = lazy(() => import('./pages/Collab'));
const Admin = lazy(() => import('./pages/Admin'));
const OrgLiveSpot = lazy(() => import('./pages/OrgLiveSpot'));
const AIChat = lazy(() => import('./pages/AIChat'));
const DirectChat = lazy(() => import('./pages/DirectChat'));

function LandingOrHome() {
  const { user, loading } = useAuth();
  if (loading) return <PageSkeleton />;
  if (!user) return <Landing />;
  return <Home />;
}

function SmoothScrollManager() {
  const location = useLocation();
  const lenisRef = useRef(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isCompact = window.matchMedia('(max-width: 767px)').matches;
    if (prefersReducedMotion || isCompact) return undefined;

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - 2 ** (-10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;
    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const handleAnchorClick = (e) => {
      const link = e.target.closest('a[href^="#"]');
      if (!link) return;
      const hash = link.getAttribute('href');
      if (!hash || hash === '#') return;
      const target = document.querySelector(hash);
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target, { offset: -72 });
    };

    document.addEventListener('click', handleAnchorClick);

    return () => {
      document.removeEventListener('click', handleAnchorClick);
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (location.hash) {
      const target = document.querySelector(location.hash);
      if (target) {
        if (lenisRef.current) {
          lenisRef.current.scrollTo(target, { offset: -72 });
        } else {
          target.scrollIntoView({ behavior: 'smooth' });
        }
        return;
      }
    }

    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: false });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [location.pathname, location.hash]);

  return null;
}

function AppContent() {
  const { user } = useAuth();
  const location = useLocation();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const isOrganizationProfile = location.pathname === '/organization-profile';
  const isPublicLanding = location.pathname === '/' && !user;
  const hasSidebar = Boolean(user) && !['/login', '/register', '/organization-profile'].includes(location.pathname);

  return (
    <div className={`app-layout${hasSidebar ? ' has-sidebar' : ''}${sidebarCollapsed ? ' sidebar-collapsed' : ''}`}>
      <SmoothScrollManager />
      {user && !isOrganizationProfile && !isPublicLanding && (
        <Navbar
          sidebarCollapsed={sidebarCollapsed}
          onToggleSidebar={() => setSidebarCollapsed((collapsed) => !collapsed)}
        />
      )}
      <div className="app-content">
        <Suspense fallback={<PageSkeleton />}>
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/organization-profile" element={<OrganizationProfile />} />

          {/* Protected routes */}
          <Route path="/" element={<LandingOrHome />} />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile/:id"
            element={
              <ProtectedRoute>
                <PublicProfile />
              </ProtectedRoute>
            }
          />
            <Route
              path="/kating"
              element={
                <ProtectedRoute allowedRoles={['student', 'organization']}>
                  <AIChat />
                </ProtectedRoute>
              }
            />
          <Route
            path="/messages"
            element={
              <ProtectedRoute allowedRoles={['student', 'organization']}>
                <DirectChat />
              </ProtectedRoute>
            }
          />
          <Route
            path="/messages/:userId"
            element={
              <ProtectedRoute allowedRoles={['student', 'organization']}>
                <DirectChat />
              </ProtectedRoute>
            }
          />

          {/* M3 Map & Study Groups */}
          <Route
            path="/map"
            element={
              <ProtectedRoute>
                <MapPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/party"
            element={
              <StudentRoute>
                <Party />
              </StudentRoute>
            }
          />
          <Route
            path="/groups/new"
            element={
              <StudentRoute>
                <NewGroup />
              </StudentRoute>
            }
          />
          <Route
            path="/groups/:id"
            element={
              <ProtectedRoute allowedRoles={['student', 'organization']}>
                <GroupDetail />
              </ProtectedRoute>
            }
          />

          {/* M4 Organizations & Events */}
          <Route
            path="/events"
            element={
              <ProtectedRoute allowedRoles={['student', 'organization']}>
                <Events />
              </ProtectedRoute>
            }
          />
          <Route
            path="/events/:id"
            element={<EventDetail />}
          />
          <Route
            path="/orgs/new"
            element={
              <ProtectedRoute>
                <OrgNew />
              </ProtectedRoute>
            }
          />
          <Route
            path="/orgs/:id"
            element={
              <ProtectedRoute>
                <OrgDetail />
              </ProtectedRoute>
            }
          />
          <Route
            path="/orgs/:id/manage"
            element={
              <ProtectedRoute>
                <OrgManage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/orgs/:id/settings"
            element={
              <ProtectedRoute allowedRoles={['organization']}>
                <OrgManage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/orgs/:id/events"
            element={
              <ProtectedRoute allowedRoles={['organization']}>
                <OrgEventWorkspace />
              </ProtectedRoute>
            }
          />
          <Route
            path="/orgs/:id/recruitment"
            element={
              <ProtectedRoute allowedRoles={['organization']}>
                <OrgEventWorkspace mode="recruitment" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/orgs/:id/live-spot"
            element={
              <ProtectedRoute allowedRoles={['organization']}>
                <OrgLiveSpot />
              </ProtectedRoute>
            }
          />

          {/* M5 Community Hub & Chat */}
          <Route
            path="/communities"
            element={
              <ProtectedRoute allowedRoles={['student', 'organization']}>
                <Communities />
              </ProtectedRoute>
            }
          />
          <Route
            path="/communities/:id"
            element={
              <ProtectedRoute allowedRoles={['student', 'organization']}>
                <CommunityRoom />
              </ProtectedRoute>
            }
          />

          {/* M6 Leaderboard */}
          <Route
            path="/leaderboard"
            element={
              <StudentRoute>
                <Leaderboard />
              </StudentRoute>
            }
          />

          {/* M7 Collaboration (P2) */}
          <Route
            path="/collab"
            element={
              <VerifiedOrgRoute>
                <Collab />
              </VerifiedOrgRoute>
            }
          />

          {/* M4 Admin Panel (Admin role only) */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <Admin />
              </ProtectedRoute>
            }
          />

          {/* Catch-all redirect */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </Suspense>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </AuthProvider>
  );
}
