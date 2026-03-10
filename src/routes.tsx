import { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import DashboardPage from './pages/Dashboard';
import MyTasksPage from './pages/MyTasks';
import TeamPage from './pages/Team';
import LoginPage from './pages/Login';
import RegisterPage from './pages/Register';
import NotFound from './pages/NotFound';
import { ProtectedRoute } from './components/ProtectedRoute';

export interface RouteConfig {
  name: string;
  path: string;
  element: ReactNode;
}

const routes: RouteConfig[] = [
  {
    name: 'Dashboard',
    path: '/dashboard',
    element: (
      <ProtectedRoute>
        <DashboardPage />
      </ProtectedRoute>
    ),
  },
  {
    name: 'My Tasks',
    path: '/tasks',
    element: (
      <ProtectedRoute>
        <MyTasksPage />
      </ProtectedRoute>
    ),
  },
  {
    name: 'Team',
    path: '/team',
    element: (
      <ProtectedRoute>
        <TeamPage />
      </ProtectedRoute>
    ),
  },
  {
    name: 'Login',
    path: '/login',
    element: <LoginPage />,
  },
  {
    name: 'Register',
    path: '/register',
    element: <RegisterPage />,
  },
  {
    name: 'Home',
    path: '/',
    element: <Navigate to="/dashboard" replace />,
  },
  {
    name: 'NotFound',
    path: '*',
    element: <NotFound />,
  },
];

export default routes;
