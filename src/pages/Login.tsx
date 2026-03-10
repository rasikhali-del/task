import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Layout, Loader2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login, isAuthenticated } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  React.useEffect(() => {
    if (isAuthenticated) navigate('/dashboard', { replace: true });
  }, [isAuthenticated, navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await login(email, password);
      toast.success('Welcome back!');
      navigate('/dashboard');
    } catch (err: any) {
      toast.error(err.response?.data?.message || err.message || 'Login failed. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900 p-4">
      <div className="w-full max-w-md space-y-8">
        <div className="flex flex-col items-center gap-2 mb-8">
          <div className="p-3 bg-primary rounded-2xl text-primary-foreground shadow-lg shadow-primary/20">
            <Layout className="h-8 w-8" />
          </div>
          <h1 className="text-3xl font-black tracking-tighter">ProBoard</h1>
          <p className="text-sm text-muted-foreground">Collaborative Project Management</p>
        </div>

        <Card className="border-none shadow-xl bg-card">
          <CardHeader className="space-y-1 pb-4">
            <CardTitle className="text-2xl font-bold">Welcome back</CardTitle>
            <CardDescription>
              Enter your email to sign in to your project workspace
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email address</Label>
                <Input 
                  id="email" 
                  type="email" 
                  placeholder="alex@example.com" 
                  required 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-muted/50 border-muted-foreground/20 focus-visible:ring-primary h-11"
                  disabled={isLoading}
                />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Password</Label>
                </div>
                <Input 
                  id="password" 
                  type="password" 
                  placeholder="••••••••" 
                  required 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="bg-muted/50 border-muted-foreground/20 focus-visible:ring-primary h-11"
                  disabled={isLoading}
                />
              </div>
              <Button type="submit" className="w-full h-11 font-semibold text-base shadow-lg shadow-primary/20" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  'Sign in'
                )}
              </Button>
            </form>
          </CardContent>
          <CardFooter className="flex flex-col items-center gap-4 pt-0">
            <p className="text-sm text-center text-muted-foreground mt-2">
              Don't have an account?{' '}
              <Link to="/register" className="font-semibold text-primary hover:underline transition-colors">
                Create one for free
              </Link>
            </p>
            <div className="w-full rounded-lg bg-muted/50 p-3 mt-2 space-y-2">
              <p className="text-xs text-muted-foreground text-center font-medium">Demo credentials</p>
              <p className="text-xs text-center text-muted-foreground">
                <code className="bg-muted px-1 rounded">alex@example.com</code> / <code className="bg-muted px-1 rounded">password123</code>
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="w-full text-xs"
                disabled={isLoading}
                onClick={async () => {
                  setEmail('alex@example.com');
                  setPassword('password123');
                  setIsLoading(true);
                  try {
                    await login('alex@example.com', 'password123');
                    toast.success('Welcome back!');
                    navigate('/dashboard');
                  } catch (err: any) {
                    toast.error(err.response?.data?.message || err.message || 'Login failed');
                  } finally {
                    setIsLoading(false);
                  }
                }}
              >
                Quick Demo Login
              </Button>
              <p className="text-[10px] text-center text-muted-foreground/70">
                Works even without a backend server running
              </p>
            </div>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
};

export default LoginPage;
