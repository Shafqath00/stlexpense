import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

interface ChartData {
  name: string;
  expenses: number;
  purchases: number;
}

interface ExpensesPurchasesChartProps {
  data: ChartData[];
}

export function ExpensesPurchasesChart({ data }: ExpensesPurchasesChartProps) {
  return (
    <Card className="bg-white border border-gray-200 rounded-[2rem] shadow-md h-full">
      <CardHeader>
        <CardTitle className="text-lg font-bold text-card-foreground">
          Expenses & Purchases
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis
                dataKey="name"
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
                tickLine={false}
              />
              <YAxis
                stroke="hsl(var(--muted-foreground))"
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
              <Bar
                dataKey="expenses"
                name="Expenses"
                fill="#6255fd"
                radius={[4, 4, 0, 0]}
              />
              <Bar
                dataKey="purchases"
                name="Purchases"
                fill="#bab3fe"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
