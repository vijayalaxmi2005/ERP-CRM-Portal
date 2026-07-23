import { type LucideIcon } from 'lucide-react';
import { motion } from 'framer-motion';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: { value: string; up: boolean };
  gradient?: string;
  delay?: number;
}

export function StatCard({ title, value, icon: Icon, trend, gradient = 'from-blue-500 to-cyan-500', delay = 0 }: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.3 }}
    >
      <Card className="relative overflow-hidden hover:shadow-lg transition-shadow group">
        <div className={cn('absolute inset-x-0 top-0 h-1 bg-gradient-to-r', gradient)} />
        <div className="p-5">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-muted-foreground font-medium">{title}</p>
              <p className="text-2xl font-bold mt-2">{value}</p>
              {trend && (
                <p className={cn('text-xs mt-2 font-medium', trend.up ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400')}>
                  {trend.up ? '↑' : '↓'} {trend.value}
                </p>
              )}
            </div>
            <div className={cn('w-12 h-12 rounded-xl grid place-items-center bg-gradient-to-br text-white shadow-md group-hover:scale-110 transition', gradient)}>
              <Icon className="w-6 h-6" />
            </div>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}
