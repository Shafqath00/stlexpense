import { LucideIcon, TrendingUp, TrendingDown } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface KPICardProps {
  title: string;
  value: string;
  change?: number;
  icon: LucideIcon;
  variant?: 'default' | 'success' | 'warning' | 'danger';
  color?: string;
}

export function KPICard({ title, value, change, icon: Icon, variant = 'default', color }: KPICardProps) {
  const variantStyles = {
    default: 'bg-primary/25 text-primary',
    success: 'bg-emerald-500/25 text-emerald-600',
    warning: 'bg-amber-500/25 text-amber-600',
    danger: 'bg-rose-500/25 text-rose-600',
  };

  return (
    <Card
      className={cn(
        "bg-white border-none rounded-xl sm:rounded-2xl lg:rounded-[2rem] transition-shadow",
        variantStyles[variant]
      )}

    >
      <CardContent className="p-3 sm:p-4 lg:p-6">
        <div className="flex items-start justify-between gap-2">
          <div className="space-y-1 sm:space-y-2 min-w-0 flex-1">
            <p className="text-[11px] sm:text-xs lg:text-sm text-muted-foreground truncate">{title}</p>
            <p className="text-base sm:text-lg lg:text-2xl font-bold text-card-foreground truncate">{value}</p>
            {change !== undefined && (
              <div className={cn(
                "flex items-center gap-0.5 sm:gap-1 text-[10px] sm:text-xs lg:text-sm font-medium",
                change >= 0 ? "text-emerald-600" : "text-rose-600"
              )}>
                {change >= 0 ? (
                  <TrendingUp className="h-3 w-3 sm:h-4 sm:w-4 shrink-0" />
                ) : (
                  <TrendingDown className="h-3 w-3 sm:h-4 sm:w-4 shrink-0" />
                )}
                <span>{Math.abs(change)}%</span>
                <span className="text-muted-foreground font-normal hidden sm:inline">vs last period</span>
              </div>
            )}
          </div>
          <div className={cn("p-1.5 sm:p-2 lg:p-3 rounded-lg sm:rounded-xl shrink-0", variantStyles[variant])}>
            <Icon className="h-4 w-4 sm:h-5 sm:w-5 lg:h-6 lg:w-6" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

