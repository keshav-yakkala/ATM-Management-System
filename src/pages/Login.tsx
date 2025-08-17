
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { toast } from '@/components/ui/sonner';
import { AlertCircle, CheckCircle2 } from 'lucide-react';

const DEMO_ACCOUNTS = {
  admin: {
    email: 'admin@demo.com',
    password: 'demo123'
  },
  user: {
    email: 'user@demo.com',
    password: 'demo123'
  }
};

const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      await login(email, password);
      toast.success('Logged in successfully!', {
        icon: <CheckCircle2 className="h-4 w-4" />
      });
      navigate('/');
    } catch (error: any) {
      toast.error(error.message, {
        icon: <AlertCircle className="h-4 w-4" />
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDemoLogin = async (type: 'admin' | 'user') => {
    setIsSubmitting(true);
    const account = DEMO_ACCOUNTS[type];
    
    try {
      await login(account.email, account.password);
      toast.success(`Logged in as demo ${type}!`, {
        icon: <CheckCircle2 className="h-4 w-4" />
      });
      navigate('/');
    } catch (error: any) {
      toast.error(`Demo ${type} login failed: ${error.message}`, {
        icon: <AlertCircle className="h-4 w-4" />
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-finBlue-700">
            ATM Smart Manager
          </h1>
          <p className="text-muted-foreground mt-2">
            AI-powered ATM Management System
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Login</CardTitle>
            <CardDescription>
              Enter your credentials to access your account
            </CardDescription>
          </CardHeader>
          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Password</Label>
                  <a
                    href="#"
                    className="text-sm text-finBlue-600 hover:text-finBlue-800"
                    onClick={(e) => {
                      e.preventDefault();
                      toast.info("Password reset functionality would be implemented here");
                    }}
                  >
                    Forgot password?
                  </a>
                </div>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </CardContent>
            <CardFooter className="flex flex-col gap-4">
              <Button
                type="submit"
                className="w-full bg-finBlue-600 hover:bg-finBlue-700"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Logging in..." : "Login"}
              </Button>
              
              <div className="flex justify-between w-full gap-4">
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1"
                  onClick={() => handleDemoLogin('admin')}
                  disabled={isSubmitting}
                >
                  Demo Admin
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1"
                  onClick={() => handleDemoLogin('user')}
                  disabled={isSubmitting}
                >
                  Demo User
                </Button>
              </div>
              
              <p className="text-sm text-center text-muted-foreground">
                Don't have an account?{' '}
                <Link to="/register" className="text-finBlue-600 hover:text-finBlue-800 font-medium">
                  Register now
                </Link>
              </p>
            </CardFooter>
          </form>
        </Card>
      </div>
    </div>
  );
};

export default Login;
