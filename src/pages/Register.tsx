import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Layout } from 'lucide-react';

const RegisterPage: React.FC = () => {
  const navigate = useNavigate();

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    // Simulate registration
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
            <CardTitle className="text-2xl font-bold">Create an account</CardTitle>
            <CardDescription>
              Start managing your projects and teams effectively today
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <form onSubmit={handleRegister} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="fullname">Full Name</Label>
                <Input 
                  id="fullname" 
                  type="text" 
                  placeholder="John Doe" 
                  required 
                  className="bg-muted/50 border-muted-foreground/20 focus-visible:ring-primary h-11"
                />
              </div>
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
                <Label htmlFor="password">Password</Label>
                <Input 
                  id="password" 
                  type="password" 
                  placeholder="••••••••" 
                  required 
                  className="bg-muted/50 border-muted-foreground/20 focus-visible:ring-primary h-11"
                />
              </div>
              <Button type="submit" className="w-full h-11 font-semibold text-base shadow-lg shadow-primary/20">
                Create Account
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
              Already have an account?{' '}
              <Link to="/login" className="font-semibold text-primary hover:underline transition-colors">
                Sign in instead
              </Link>
            </p>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
};

export default RegisterPage;
