import { type ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/lib/auth';
import { canAccess } from '@/lib/permissions';
import { toast } from 'sonner';

interface Props {
  page: string;
  children: ReactNode;
}

export function ProtectedRoute({ page, children }: Props) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (!canAccess(user.role, page)) {
    toast.error('You do not have permission to access this page');
    return <Navigate to="/" replace />;
  }
  return <>{children}</>;
}
