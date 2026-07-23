import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import { Boxes, Mail, Lock, Eye, EyeOff, Moon, Sun, LogIn } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/lib/auth';
import { useTheme } from '@/lib/theme';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';

const schema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(1, 'Password is required'),
  remember: z.boolean().optional(),
});

type FormData = z.infer<typeof schema>;

export function LoginPage() {
  const { login } = useAuth();
  const { theme, toggle } = useTheme();
  const navigate = useNavigate();
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { remember: true },
  });

  const onSubmit = (data: FormData) => {
    setLoading(true);
    setTimeout(() => {
      const res = login(data.email, data.password, !!data.remember);
      setLoading(false);
      if (!res.ok) {
        toast.error(res.error || 'Login failed');
        return;
      }
      toast.success('Welcome back!');
      navigate('/');
    }, 600);
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-slate-50 via-blue-50 to-cyan-50 dark:from-slate-950 dark:via-slate-900 dark:to-blue-950">
      {/* Animated blobs */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-96 h-96 rounded-full bg-blue-400/30 dark:bg-blue-600/20 blur-3xl animate-blob" />
        <div className="absolute top-[40%] right-[-5%] w-96 h-96 rounded-full bg-cyan-400/30 dark:bg-cyan-600/20 blur-3xl animate-blob animation-delay-2000" />
        <div className="absolute bottom-[-10%] left-[30%] w-96 h-96 rounded-full bg-indigo-400/20 dark:bg-indigo-600/20 blur-3xl animate-blob animation-delay-4000" />
      </div>

      <button
        onClick={toggle}
        className="absolute top-5 right-5 z-10 w-10 h-10 rounded-full bg-white/60 dark:bg-slate-800/60 backdrop-blur grid place-items-center hover:scale-110 transition"
      >
        {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
      </button>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 w-full max-w-md mx-4"
      >
        <div className="glass rounded-2xl shadow-2xl border border-white/40 dark:border-slate-700/50 p-8">
          <div className="flex flex-col items-center mb-8">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: 'spring' }}
              className="w-16 h-16 rounded-2xl gradient-primary grid place-items-center shadow-lg mb-3"
            >
              <Boxes className="w-9 h-9 text-white" />
            </motion.div>
            <h1 className="text-2xl font-bold gradient-text">NexusERP</h1>
            <p className="text-sm text-muted-foreground mt-1">Distribution Operations Portal</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input id="email" type="email" placeholder="you@company.com" className="pl-10" {...register('email')} />
              </div>
              {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input id="password" type={showPass ? 'text' : 'password'} placeholder="••••••••" className="pl-10 pr-10" {...register('password')} />
                <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-destructive">{errors.password.message}</p>}
            </div>

            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <Checkbox id="remember" {...register('remember')} />
                <Label htmlFor="remember" className="cursor-pointer font-normal">Remember me</Label>
              </div>
              <button type="button" onClick={() => toast.info('Contact your administrator to reset your password.')} className="text-primary hover:underline">
                Forgot password?
              </button>
            </div>

            <Button type="submit" className="w-full" size="lg" disabled={loading}>
              {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><LogIn className="w-4 h-4 mr-2" /> Sign In</>}
            </Button>
          </form>

          <p className="text-center text-sm text-muted-foreground mt-6">
            Don't have an account?{' '}
            <Link to="/register" className="text-primary font-medium hover:underline">Create one</Link>
          </p>
        </div>
        <p className="text-center text-xs text-muted-foreground mt-6">© 2025 Nexus Distribution Co. · ERP + CRM Suite</p>
      </motion.div>
    </div>
  );
}
