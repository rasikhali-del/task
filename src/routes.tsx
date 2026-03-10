import React, { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import DashboardPage from './pages/Dashboard';
import MyTasksPage from './pages/MyTasks';
import TeamPage from './pages/Team';
import LoginPage from './pages/Login';
import RegisterPage from './pages/Register';
import NotFound from './pages/NotFound';

export interface RouteConfig {
  name: string;
  path: string;
  element: ReactNode;
}

const routes: RouteConfig[] = [
  {
    name: 'Dashboard',
    path: '/dashboard',
    element: <DashboardPage />,
  },
  {
    name: 'My Tasks',
    path: '/tasks',
    element: <MyTasksPage />,
  },
  {
    name: 'Team',
    path: '/team',
    element: <TeamPage />,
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
    element: <Navigate to="/login" replace />,
  },
  {
    name: 'NotFound',
    path: '*',
    element: <NotFound />,
  },
];

export default routes;
