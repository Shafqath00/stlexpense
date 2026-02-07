import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowUpRight, ArrowDownRight, ShoppingBag, CreditCard } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

interface Transaction {
  id: string;
  type: 'sale' | 'expense' | 'purchase';
  description: string;
  amount: number;
  date: string;
}

interface RecentTransactionsProps {
  transactions: Transaction[];
}

export function RecentTransactions({ transactions }: RecentTransactionsProps) {
  const getItemStyles = (type: string) => {
    switch (type) {
      case 'sale':
        return {
          iconBg: 'bg-emerald-100',
          iconColor: 'text-emerald-600',
          icon: ArrowUpRight,
          amountColor: 'text-emerald-600',
          prefix: '+'
        };
      case 'expense':
        return {
          iconBg: 'bg-rose-100',
          iconColor: 'text-rose-600',
          icon: CreditCard,
          amountColor: 'text-rose-600',
          prefix: '-'
        };
      case 'purchase':
        return {
          iconBg: 'bg-amber-100',
          iconColor: 'text-amber-600',
          icon: ShoppingBag,
          amountColor: 'text-amber-600',
          prefix: '-'
        };
      default:
        return {
          iconBg: 'bg-gray-100',
          iconColor: 'text-gray-600',
          icon: ArrowDownRight,
          amountColor: 'text-gray-900',
          prefix: ''
        };
    }
  };

  return (
    <Card className="bg-white border-gray-50 shadow-md rounded-[2rem] h-full overflow-hidden">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <CardTitle className="text-xl font-bold text-gray-900">
            Recent Transactions
          </CardTitle>
          <button className="text-sm font-medium text-primary hover:text-primary/80 transition-colors">
            See All
          </button>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className="flex flex-col">
          {transactions.map((transaction, index) => {
            const styles = getItemStyles(transaction.type);
            const Icon = styles.icon;

            return (
              <div
                key={transaction.id}
                className={cn(
                  "flex items-center justify-between p-4 transition-colors hover:bg-gray-50/50 cursor-pointer border-gray-50",
                  index !== transactions.length - 1 && "border-b"
                )}
              >
                <div className="flex items-center gap-4">
                  <div className={cn(
                    "w-12 h-12 rounded-full flex items-center justify-center shrink-0",
                    styles.iconBg
                  )}>
                    <Icon className={cn("h-6 w-6", styles.iconColor)} />
                  </div>
                  <div>
                    <p className="font-bold text-gray-900 line-clamp-1">
                      {transaction.description}
                    </p>
                    <p className="text-xs font-medium text-gray-400 mt-0.5">
                      {transaction.date}
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <p className={cn("text-sm font-bold", styles.amountColor)}>
                    {styles.prefix}£{transaction.amount.toLocaleString()}
                  </p>
                  <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mt-0.5">
                    {transaction.type}
                  </p>
                </div>
              </div>
            );
          })}

          {transactions.length === 0 && (
            <div className="p-8 text-center text-gray-400">
              <p>No recent transactions</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
