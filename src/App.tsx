import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from '@/components/ui/sonner';
import routes from './routes';
import { SocketProvider } from '@/contexts/SocketContext';
import { AuthProvider } from '@/contexts/AuthContext';
import { ProjectProvider } from '@/contexts/ProjectContext';

const App: React.FC = () => {
  return (
    <Router>
      <SocketProvider>
        <AuthProvider>
          <ProjectProvider>
            <div className="flex flex-col min-h-screen">
              <main className="flex-grow">
                <Routes>
                  {routes.map((route, index) => (
                    <Route
                      key={index}
                      path={route.path}
                      element={route.element}
                    />
                  ))}
                </Routes>
              </main>
            </div>
            <Toaster />
          </ProjectProvider>
        </AuthProvider>
      </SocketProvider>
    </Router>
  );
};

export default App;
