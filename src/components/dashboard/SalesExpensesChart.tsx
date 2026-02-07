import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

interface ChartData {
  name: string;
  sales: number;
  expenses: number;
}

interface SalesExpensesChartProps {
  data: ChartData[];
}

export function SalesExpensesChart({ data }: SalesExpensesChartProps) {
  return (
    <Card className="bg-white border border-gray-200 rounded-[2rem] shadow-md h-full">
      <CardHeader>
        <CardTitle className="text-lg font-bold text-card-foreground">
          Sales & Expenses Overview
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6255fd" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#6255fd" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorExpenses" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#bab3fe" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#bab3fe" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#6255fd" />
              <XAxis
                dataKey="name"
                stroke="#6255fd"
                fontSize={12}
                tickLine={false}
              />
              <YAxis
                stroke="#6255fd"
                fontSize={12}
                tickLine={false}
                tickFormatter={(value) => `£${value}`}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'hsl(var(--card))',
                  borderColor: 'hsl(var(--border))',
                  borderRadius: '8px',
                }}
                labelStyle={{ color: 'hsl(var(--card-foreground))' }}
              />
              <Legend />
              <Area
                type="monotone"
                dataKey="sales"
                name="Sales"
                stroke="#6255fd"
                fillOpacity={1}
                fill="url(#colorSales)"
                strokeWidth={2}
              />
              <Area
                type="monotone"
                dataKey="expenses"
                name="Expenses"
                stroke="#bab3fe"
                fillOpacity={1}
                fill="url(#colorExpenses)"
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
