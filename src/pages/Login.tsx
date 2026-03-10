import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Layout } from 'lucide-react';

const LoginPage: React.FC = () => {
  const navigate = useNavigate();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // Simulate login
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900 p-4">
      <div className="w-full max-w-md space-y-8">
        <div className="flex flex-col items-center gap-2 mb-8">
          <div className="p-3 bg-primary rounded-2xl text-primary-foreground shadow-lg shadow-primary/20">
            <Layout className="h-8 w-8" />
          </div>
          <h1 className="text-3xl font-black tracking-tighter">ProBoard</h1>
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
                  placeholder="name@example.com" 
                  required 
                  className="bg-muted/50 border-muted-foreground/20 focus-visible:ring-primary h-11"
                />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Password</Label>
                  <Link to="#" className="text-sm font-medium text-primary hover:underline">
                    Forgot password?
                  </Link>
                </div>
                <Input 
                  id="password" 
                  type="password" 
                  placeholder="••••••••" 
                  required 
                  className="bg-muted/50 border-muted-foreground/20 focus-visible:ring-primary h-11"
                />
              </div>
              <Button type="submit" className="w-full h-11 font-semibold text-base shadow-lg shadow-primary/20">
                Sign in
              </Button>
            </form>
          </CardContent>
          <CardFooter className="flex flex-col items-center gap-4 pt-0">
            <div className="relative w-full">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-border" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-card px-2 text-muted-foreground">Or continue with</span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 w-full">
              <Button variant="outline" className="h-11 font-medium" onClick={() => navigate('/dashboard')}>
                Google
              </Button>
              <Button variant="outline" className="h-11 font-medium" onClick={() => navigate('/dashboard')}>
                GitHub
              </Button>
            </div>
            <p className="text-sm text-center text-muted-foreground mt-2">
              Don't have an account?{' '}
              <Link to="/register" className="font-semibold text-primary hover:underline transition-colors">
                Create one for free
              </Link>
            </p>
          </CardFooter>
        </Card>
        
        <p className="text-center text-xs text-muted-foreground leading-relaxed">
          By clicking continue, you agree to our <br />
          <Link to="#" className="underline underline-offset-4 hover:text-primary">Terms of Service</Link> and <Link to="#" className="underline underline-offset-4 hover:text-primary">Privacy Policy</Link>.
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
