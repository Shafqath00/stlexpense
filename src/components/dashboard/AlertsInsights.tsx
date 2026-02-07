import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertTriangle, TrendingUp, Target, Bell } from 'lucide-react';
import { cn } from '@/lib/utils';;

interface Alert {
  id: string;
  type: 'warning' | 'info' | 'success';
  title: string;
  description: string;
}

interface AlertsInsightsProps {
  alerts: Alert[];
}

export function AlertsInsights({ alerts }: AlertsInsightsProps) {
  const typeConfig = {
    warning: {
      icon: AlertTriangle,
      bg: 'bg-amber-100',
      text: 'text-amber-700',
    },
    info: {
      icon: TrendingUp,
      bg: 'bg-indigo-100',
      text: 'text-indigo-700',
    },
    success: {
      icon: Target,
      bg: 'bg-emerald-100',
      text: 'text-emerald-700',
    },
  };

  return (
    <Card className="bg-white border border-gray-200 rounded-[2rem] shadow-md h-full">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-xl font-bold text-gray-900">
            Insights
          </CardTitle>
          <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center">
            <Bell className="h-4 w-4 text-gray-500" />
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4 pt-4">
        {alerts.map((alert) => {
          const config = typeConfig[alert.type];
          const Icon = config.icon;

          return (
            <div
              key={alert.id}
              className="group flex p-4 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors cursor-pointer"
            >
              <div className={cn(
                "w-10 h-10 rounded-full flex items-center justify-center shrink-0 mr-4",
                config.bg
              )}>
                <Icon className={cn("h-5 w-5", config.text)} />
              </div>
              <div>
                <h4 className="text-sm font-bold text-gray-900 group-hover:text-primary transition-colors">
                  {alert.title}
                </h4>
                <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                  {alert.description}
                </p>
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
