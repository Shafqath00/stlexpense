import { useBusinessContext } from '@/contexts/BusinessContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowUpRight, ArrowDownLeft, HandCoins } from 'lucide-react';
import { cn } from '@/lib/utils';

export function DebtSummaryCard() {
    const { debtsOwed, debtsReceivable, businesses } = useBusinessContext();

    const totalOwed = debtsOwed.reduce((sum, d) => sum + d.amount, 0);
    const totalReceivable = debtsReceivable.reduce((sum, d) => sum + d.amount, 0);
    const netPosition = totalReceivable - totalOwed;

    const getBusinessName = (id: string) => {
        return businesses.find(b => b.id === id)?.name || 'Unknown';
    };

    const topOwed = debtsOwed.sort((a, b) => b.amount - a.amount)[0];
    const topReceivable = debtsReceivable.sort((a, b) => b.amount - a.amount)[0];

    return (
        <Card className="border-0 shadow-lg rounded-2xl overflow-hidden bg-white">
            <div className="h-1 bg-gradient-to-r from-amber-500 to-orange-500" />
            <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-lg">
                    <div className="p-2 bg-amber-100 rounded-xl">
                        <HandCoins className="h-4 w-4 text-amber-600" />
                    </div>
                    Inter-Company Debts
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                {/* Summary */}
                <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 bg-red-50 rounded-xl">
                        <div className="flex items-center gap-1.5 text-xs text-red-600 font-medium mb-1">
                            <ArrowUpRight className="h-3 w-3" />
                            You Owe
                        </div>
                        <p className="text-lg font-bold text-red-700">£{totalOwed.toLocaleString()}</p>
                    </div>
                    <div className="p-3 bg-emerald-50 rounded-xl">
                        <div className="flex items-center gap-1.5 text-xs text-emerald-600 font-medium mb-1">
                            <ArrowDownLeft className="h-3 w-3" />
                            Owed to You
                        </div>
                        <p className="text-lg font-bold text-emerald-700">£{totalReceivable.toLocaleString()}</p>
                    </div>
                </div>

                {/* Net Position */}
                <div className={cn(
                    "p-3 rounded-xl text-center",
                    netPosition >= 0 ? "bg-emerald-100" : "bg-red-100"
                )}>
                    <p className="text-xs font-medium text-gray-600 mb-1">Net Position</p>
                    <p className={cn(
                        "text-xl font-bold",
                        netPosition >= 0 ? "text-emerald-700" : "text-red-700"
                    )}>
                        {netPosition >= 0 ? '+' : '-'}£{Math.abs(netPosition).toLocaleString()}
                    </p>
                </div>

                {/* Top Debts */}
                {(topOwed || topReceivable) && (
                    <div className="space-y-2 pt-2 border-t">
                        {topOwed && (
                            <div className="flex justify-between items-center text-sm">
                                <span className="text-gray-500">Largest owed:</span>
                                <span className="font-semibold text-red-600">
                                    £{topOwed.amount.toLocaleString()} to {getBusinessName(topOwed.toBusinessId)}
                                </span>
                            </div>
                        )}
                        {topReceivable && (
                            <div className="flex justify-between items-center text-sm">
                                <span className="text-gray-500">Largest receivable:</span>
                                <span className="font-semibold text-emerald-600">
                                    £{topReceivable.amount.toLocaleString()} from {getBusinessName(topReceivable.fromBusinessId)}
                                </span>
                            </div>
                        )}
                    </div>
                )}

                {debtsOwed.length === 0 && debtsReceivable.length === 0 && (
                    <p className="text-center text-gray-400 text-sm py-4">No debts recorded</p>
                )}
            </CardContent>
        </Card>
    );
}
