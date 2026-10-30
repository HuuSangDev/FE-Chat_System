import { lazy, Suspense } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { ProtectedRoute } from '../components/common/ProtectedRoute';
import { GuestRoute } from '../components/common/GuestRoute';
import { LoadingSkeleton } from '../components/common/LoadingSkeleton';
import ErrorBoundaryPage from '../pages/errors/ErrorBoundaryPage';

// Lazy loaded page components
const LoginPage = lazy(() => import('../pages/auth/LoginPage'));
const RegisterPage = lazy(() => import('../pages/auth/RegisterPage'));
const ForgotPasswordPage = lazy(() => import('../pages/auth/ForgotPasswordPage'));

const ChatPage = lazy(() => import('../pages/chat/ChatPage'));
const EmptyChatState = lazy(() => import('../pages/chat/EmptyChatState'));
const ConversationRoute = lazy(() => import('../pages/chat/ConversationRoute'));

const CallsPage = lazy(() => import('../pages/calls/CallsPage'));
const UsersPage = lazy(() => import('../pages/users/UsersPage'));
const GroupsPage = lazy(() => import('../pages/groups/GroupsPage'));
const ProfilePage = lazy(() => import('../pages/settings/ProfilePage'));
const SettingsPage = lazy(() => import('../pages/settings/SettingsPage'));
const NotFoundPage = lazy(() => import('../pages/errors/NotFoundPage'));

const SuspenseFallback = (
  <div className="flex h-screen w-screen items-center justify-center p-8 bg-slate-50 dark:bg-slate-950">
    <LoadingSkeleton count={3} />
  </div>
);

export const router = createBrowserRouter([
  // Guest Routes (Public but redirect to /chats if already logged in)
  {
    element: <GuestRoute />,
    errorElement: <ErrorBoundaryPage />,
    children: [
      {
        path: '/login',
        element: (
          <Suspense fallback={SuspenseFallback}>
            <LoginPage />
          </Suspense>
        ),
      },
      {
        path: '/register',
        element: (
          <Suspense fallback={SuspenseFallback}>
            <RegisterPage />
          </Suspense>
        ),
      },
      {
        path: '/forgot-password',
        element: (
          <Suspense fallback={SuspenseFallback}>
            <ForgotPasswordPage />
          </Suspense>
        ),
      },
    ],
  },

  // Protected App Routes
  {
    element: <ProtectedRoute />,
    errorElement: <ErrorBoundaryPage />,
    children: [
      {
        path: '/',
        element: <Navigate to="/chats" replace />,
      },
      {
        path: '/chats',
        element: (
          <Suspense fallback={SuspenseFallback}>
            <ChatPage />
          </Suspense>
        ),
        children: [
          {
            index: true,
            element: <EmptyChatState />,
          },
          {
            path: ':conversationId',
            element: <ConversationRoute />,
          },
        ],
      },
      {
        path: '/calls',
        element: (
          <Suspense fallback={SuspenseFallback}>
            <CallsPage />
          </Suspense>
        ),
      },
      {
        path: '/users',
        element: (
          <Suspense fallback={SuspenseFallback}>
            <UsersPage />
          </Suspense>
        ),
      },
      {
        path: '/groups',
        element: (
          <Suspense fallback={SuspenseFallback}>
            <GroupsPage />
          </Suspense>
        ),
      },
      {
        path: '/profile',
        element: (
          <Suspense fallback={SuspenseFallback}>
            <ProfilePage />
          </Suspense>
        ),
      },
      {
        path: '/settings',
        element: (
          <Suspense fallback={SuspenseFallback}>
            <SettingsPage />
          </Suspense>
        ),
      },
    ],
  },

  // 404 Catch All
  {
    path: '*',
    element: (
      <Suspense fallback={SuspenseFallback}>
        <NotFoundPage />
      </Suspense>
    ),
  },
]);
