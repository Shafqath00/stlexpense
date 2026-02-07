import { useState, useEffect } from 'react';
import { useBusinessContext } from '@/contexts/BusinessContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { ArrowRight, Plus, Trash2, Edit2, HandCoins, Loader2, X, Check, History, ArrowDownCircle, ArrowUpCircle, CheckCircle2, Banknote } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { Debt } from '@/lib/types';

export default function ManageDebts() {
    const {
        currentBusiness,
        businesses,
        debtsOwed,
        debtsReceivable,
        addDebt,
        updateDebt,
        deleteDebt,
        loading,
        debtTransactions,
        refreshDebtTransactions
    } = useBusinessContext();

    const [isAdding, setIsAdding] = useState(false);
    const [saving, setSaving] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);

    // Form state
    const [toBusinessId, setToBusinessId] = useState('');
    const [amount, setAmount] = useState('');
    const [notes, setNotes] = useState('');
    const [editAmount, setEditAmount] = useState('');

    // Settle dialog state
    const [settleDialogOpen, setSettleDialogOpen] = useState(false);
    const [settlingDebt, setSettlingDebt] = useState<Debt | null>(null);
    const [settleType, setSettleType] = useState<'full' | 'partial' | null>(null);
    const [settleAmount, setSettleAmount] = useState('');

    // Confirmation dialog state
    const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
    const [pendingAction, setPendingAction] = useState<{
        type: 'settle' | 'delete';
        debtId: string;
        amount?: number;
        settleType?: 'full' | 'partial';
    } | null>(null);

    const otherBusinesses = businesses.filter(b => b.id !== currentBusiness?.id);

    // Load transactions on mount
    useEffect(() => {
        refreshDebtTransactions();
    }, [currentBusiness]);

    const getBusinessName = (id: string) => {
        return businesses.find(b => b.id === id)?.name || 'Unknown';
    };

    const formatTransactionDate = (dateString: string) => {
        try {
            const date = new Date(dateString);
            return format(date, 'dd MMM yyyy, HH:mm');
        } catch {
            return dateString;
        }
    };

    const getTransactionIcon = (type: string) => {
        switch (type) {
            case 'debt_taken':
                return <ArrowDownCircle className="h-5 w-5 text-red-500" />;
            case 'partial_payment':
                return <ArrowUpCircle className="h-5 w-5 text-amber-500" />;
            case 'full_settlement':
                return <CheckCircle2 className="h-5 w-5 text-emerald-500" />;
            default:
                return <History className="h-5 w-5 text-gray-400" />;
        }
    };

    const getTransactionLabel = (type: string) => {
        switch (type) {
            case 'debt_taken':
                return 'Debt Taken';
            case 'partial_payment':
                return 'Partial Payment';
            case 'full_settlement':
                return 'Full Settlement';
            default:
                return type;
        }
    };

    const getTransactionColor = (type: string) => {
        switch (type) {
            case 'debt_taken':
                return 'text-red-600 bg-red-50';
            case 'partial_payment':
                return 'text-amber-600 bg-amber-50';
            case 'full_settlement':
                return 'text-emerald-600 bg-emerald-50';
            default:
                return 'text-gray-600 bg-gray-50';
        }
    };

    const handleAddDebt = async () => {
        if (!toBusinessId || !amount || parseFloat(amount) <= 0) {
            toast({ title: 'Error', description: 'Please select a business and enter a valid amount', variant: 'destructive' });
            return;
        }

        try {
            setSaving(true);
            await addDebt({
                fromBusinessId: currentBusiness!.id,
                toBusinessId,
                amount: parseFloat(amount),
                notes: notes || undefined,
            });
            toast({ title: 'Debt Added', description: `Debt of £${parseFloat(amount).toLocaleString()} recorded.` });
            setIsAdding(false);
            setToBusinessId('');
            setAmount('');
            setNotes('');
        } catch (err) {
            toast({ title: 'Error', description: 'Failed to add debt', variant: 'destructive' });
        } finally {
            setSaving(false);
        }
    };

    const handleUpdateDebt = async (debtId: string) => {
        if (!editAmount || parseFloat(editAmount) < 0) {
            toast({ title: 'Error', description: 'Please enter a valid amount', variant: 'destructive' });
            return;
        }
        try {
            setSaving(true);
            await updateDebt(debtId, { amount: parseFloat(editAmount) });
            toast({ title: 'Debt Updated' });
            setEditingId(null);
        } catch (err) {
            toast({ title: 'Error', description: 'Failed to update debt', variant: 'destructive' });
        } finally {
            setSaving(false);
        }
    };

    // Open settle dialog
    const openSettleDialog = (debt: Debt) => {
        setSettlingDebt(debt);
        setSettleType(null);
        setSettleAmount('');
        setSettleDialogOpen(true);
    };

    // Handle settle type selection
    const handleSettleTypeSelect = (type: 'full' | 'partial') => {
        setSettleType(type);
        if (type === 'full' && settlingDebt) {
            setSettleAmount(settlingDebt.amount.toString());
        } else {
            setSettleAmount('');
        }
    };

    // Confirm and process settlement
    const confirmSettle = () => {
        if (!settlingDebt || !settleType) return;

        const paymentAmount = parseFloat(settleAmount);
        if (isNaN(paymentAmount) || paymentAmount <= 0) {
            toast({ title: 'Error', description: 'Please enter a valid amount', variant: 'destructive' });
            return;
        }
        if (settleType === 'partial' && paymentAmount >= settlingDebt.amount) {
            toast({ title: 'Error', description: 'Partial payment must be less than the total debt. Use Full Settlement instead.', variant: 'destructive' });
            return;
        }

        // Show confirmation dialog
        setPendingAction({
            type: 'settle',
            debtId: settlingDebt.id,
            amount: paymentAmount,
            settleType: settleType
        });
        setSettleDialogOpen(false);
        setConfirmDialogOpen(true);
    };

    // Handle delete with confirmation
    const handleDeleteDebt = (debtId: string) => {
        setPendingAction({
            type: 'delete',
            debtId: debtId
        });
        setConfirmDialogOpen(true);
    };

    // Execute confirmed action
    const executeConfirmedAction = async () => {
        if (!pendingAction) return;

        try {
            setSaving(true);

            if (pendingAction.type === 'settle' && pendingAction.amount !== undefined) {
                const debt = debtsOwed.find(d => d.id === pendingAction.debtId);
                if (!debt) return;

                if (pendingAction.settleType === 'full') {
                    // Full settlement - delete the debt (transaction is already recorded by backend)
                    await deleteDebt(pendingAction.debtId);
                } else {
                    // Partial payment - update the remaining amount
                    const newAmount = debt.amount - pendingAction.amount;
                    await updateDebt(pendingAction.debtId, { amount: newAmount });
                }

                toast({
                    title: pendingAction.settleType === 'full' ? 'Debt Fully Settled' : 'Partial Payment Recorded',
                    description: `Payment of £${pendingAction.amount.toLocaleString()} recorded.`
                });
            } else if (pendingAction.type === 'delete') {
                await deleteDebt(pendingAction.debtId);
                toast({ title: 'Debt Deleted' });
            }
        } catch (err) {
            toast({ title: 'Error', description: 'Failed to process action', variant: 'destructive' });
        } finally {
            setSaving(false);
            setConfirmDialogOpen(false);
            setPendingAction(null);
            setSettlingDebt(null);
        }
    };

    const totalOwed = debtsOwed.reduce((sum, d) => sum + d.amount, 0);
    const totalReceivable = debtsReceivable.reduce((sum, d) => sum + d.amount, 0);

    return (
        <div className="max-w-6xl mx-auto space-y-8 pb-8">
            {/* Header */}
            <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-r from-amber-500 to-orange-600 p-8 text-white shadow-2xl">
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
                <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                    <div className="flex items-center gap-4">
                        <div className="p-4 bg-white/20 backdrop-blur-sm rounded-[2rem]">
                            <HandCoins className="h-8 w-8" />
                        </div>
                        <div>
                            <h1 className="text-3xl font-bold tracking-tight">Manage Debts</h1>
                            <p className="text-amber-100 mt-1">Track money owed between businesses</p>
                        </div>
                    </div>
                    <div className="flex flex-wrap gap-4 w-full md:w-auto">
                        <div className="flex-1 md:flex-none bg-white/10 backdrop-blur-sm rounded-[2rem] p-4 border border-white/20 min-w-[140px]">
                            <p className="text-xs font-medium text-amber-200 uppercase tracking-wider">You Owe</p>
                            <p className="text-2xl font-bold mt-1">£{totalOwed.toLocaleString()}</p>
                        </div>
                        <div className="flex-1 md:flex-none bg-white/10 backdrop-blur-sm rounded-[2rem] p-4 border border-white/20 min-w-[140px]">
                            <p className="text-xs font-medium text-amber-200 uppercase tracking-wider">Owed to You</p>
                            <p className="text-2xl font-bold mt-1">£{totalReceivable.toLocaleString()}</p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid lg:grid-cols-2 gap-8">
                {/* Debts You Owe */}
                <Card className="border-0 rounded-xl shadow-xl bg-white overflow-hidden">
                    <div className="h-1 bg-gradient-to-r from-red-500 to-rose-500" />
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle className="text-xl">Debts You Owe</CardTitle>
                        <Button
                            onClick={() => setIsAdding(!isAdding)}
                            variant={isAdding ? 'outline' : 'default'}
                            size="sm"
                            className="rounded-full"
                        >
                            {isAdding ? <X className="h-4 w-4 mr-1" /> : <Plus className="h-4 w-4 mr-1" />}
                            {isAdding ? 'Cancel' : 'Add Debt'}
                        </Button>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {/* Add Debt Form */}
                        {isAdding && (
                            <div className="p-4 bg-gray-50 rounded-xl space-y-4 border">
                                <div className="space-y-2">
                                    <Label>Owed To</Label>
                                    <Select value={toBusinessId} onValueChange={setToBusinessId}>
                                        <SelectTrigger className="bg-white">
                                            <SelectValue placeholder="Select business" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {otherBusinesses.map(b => (
                                                <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label>Amount (£)</Label>
                                    <Input
                                        type="number"
                                        placeholder="0.00"
                                        value={amount}
                                        onChange={(e) => setAmount(e.target.value)}
                                        className="bg-white"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>Notes (Optional)</Label>
                                    <Textarea
                                        placeholder="What is this debt for?"
                                        value={notes}
                                        onChange={(e) => setNotes(e.target.value)}
                                        className="bg-white"
                                    />
                                </div>
                                <Button onClick={handleAddDebt} disabled={saving} className="w-full">
                                    {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                                    Save Debt
                                </Button>
                            </div>
                        )}

                        {/* Debts List */}
                        {debtsOwed.length === 0 && !isAdding ? (
                            <p className="text-center text-gray-400 py-8">No debts owed</p>
                        ) : (
                            debtsOwed.map(debt => (
                                <div key={debt.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
                                            <ArrowRight className="h-5 w-5 text-red-600" />
                                        </div>
                                        <div>
                                            <p className="font-semibold text-gray-900">{getBusinessName(debt.toBusinessId)}</p>
                                            {debt.notes && <p className="text-xs text-gray-400">{debt.notes}</p>}
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        {editingId === debt.id ? (
                                            <>
                                                <Input
                                                    type="number"
                                                    value={editAmount}
                                                    onChange={(e) => setEditAmount(e.target.value)}
                                                    className="w-24 h-8"
                                                />
                                                <Button size="icon" variant="ghost" onClick={() => handleUpdateDebt(debt.id)} disabled={saving}>
                                                    <Check className="h-4 w-4 text-green-600" />
                                                </Button>
                                                <Button size="icon" variant="ghost" onClick={() => setEditingId(null)}>
                                                    <X className="h-4 w-4" />
                                                </Button>
                                            </>
                                        ) : (
                                            <>
                                                <span className="font-bold text-red-600">£{debt.amount.toLocaleString()}</span>
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    onClick={() => openSettleDialog(debt)}
                                                    className="rounded-full text-emerald-600 border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700"
                                                >
                                                    <Banknote className="h-4 w-4 mr-1" />
                                                    Settle
                                                </Button>
                                                <Button size="icon" variant="ghost" onClick={() => { setEditingId(debt.id); setEditAmount(debt.amount.toString()); }}>
                                                    <Edit2 className="h-4 w-4 text-gray-400" />
                                                </Button>
                                                <Button size="icon" variant="ghost" onClick={() => handleDeleteDebt(debt.id)}>
                                                    <Trash2 className="h-4 w-4 text-gray-400" />
                                                </Button>
                                            </>
                                        )}
                                    </div>
                                </div>
                            ))
                        )}
                    </CardContent>
                </Card>

                {/* Debts Owed to You */}
                <Card className="border-0 rounded-xl shadow-xl bg-white overflow-hidden">
                    <div className="h-1 bg-gradient-to-r from-emerald-500 to-teal-500" />
                    <CardHeader>
                        <CardTitle className="text-xl">Debts Owed to You</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {debtsReceivable.length === 0 ? (
                            <p className="text-center text-gray-400 py-8">No debts receivable</p>
                        ) : (
                            debtsReceivable.map(debt => (
                                <div key={debt.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center">
                                            <ArrowRight className="h-5 w-5 text-emerald-600 rotate-180" />
                                        </div>
                                        <div>
                                            <p className="font-semibold text-gray-900">{getBusinessName(debt.fromBusinessId)}</p>
                                            {debt.notes && <p className="text-xs text-gray-400">{debt.notes}</p>}
                                        </div>
                                    </div>
                                    <span className="font-bold text-emerald-600">£{debt.amount.toLocaleString()}</span>
                                </div>
                            ))
                        )}
                    </CardContent>
                </Card>
            </div>

            {/* Transaction History */}
            <Card className="border-0 rounded-xl shadow-xl bg-white overflow-hidden">
                <div className="h-1 bg-gradient-to-r from-indigo-500 to-purple-500" />
                <CardHeader className="flex flex-row items-center gap-3">
                    <div className="p-2 bg-indigo-100 rounded-lg">
                        <History className="h-5 w-5 text-indigo-600" />
                    </div>
                    <div>
                        <CardTitle className="text-xl">Transaction History</CardTitle>
                        <p className="text-sm text-gray-500 mt-0.5">Complete record of all debt activity</p>
                    </div>
                </CardHeader>
                <CardContent>
                    {debtTransactions.length === 0 ? (
                        <div className="text-center py-12">
                            <History className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                            <p className="text-gray-400">No transactions yet</p>
                            <p className="text-sm text-gray-400">Transactions will appear here when you add or settle debts</p>
                        </div>
                    ) : (
                        <div className="space-y-3 max-h-[400px] overflow-y-auto">
                            {debtTransactions.map(transaction => (
                                <div key={transaction.id} className="flex items-start gap-4 p-4 bg-gray-50 rounded-xl border hover:bg-gray-100 transition-colors">
                                    <div className="flex-shrink-0 mt-0.5">
                                        {getTransactionIcon(transaction.type)}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <span className={cn("text-xs font-medium px-2 py-0.5 rounded-full", getTransactionColor(transaction.type))}>
                                                {getTransactionLabel(transaction.type)}
                                            </span>
                                            <span className="text-xs text-gray-400">
                                                {formatTransactionDate(transaction.createdAt)}
                                            </span>
                                        </div>
                                        <div className="mt-1.5">
                                            <p className="text-sm text-gray-700">
                                                <span className="font-medium">{getBusinessName(transaction.fromBusinessId)}</span>
                                                <span className="text-gray-400 mx-2">→</span>
                                                <span className="font-medium">{getBusinessName(transaction.toBusinessId)}</span>
                                            </p>
                                            {transaction.notes && (
                                                <p className="text-xs text-gray-400 mt-1">{transaction.notes}</p>
                                            )}
                                        </div>
                                    </div>
                                    <div className="flex-shrink-0 text-right">
                                        <p className={cn(
                                            "font-bold",
                                            transaction.type === 'debt_taken' ? 'text-red-600' : 'text-emerald-600'
                                        )}>
                                            {transaction.type === 'debt_taken' ? '+' : '-'}£{transaction.amount.toLocaleString()}
                                        </p>
                                        <p className="text-xs text-gray-400 mt-0.5">
                                            Balance: £{transaction.newBalance.toLocaleString()}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Settle Debt Dialog */}
            <Dialog open={settleDialogOpen} onOpenChange={setSettleDialogOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <Banknote className="h-5 w-5 text-emerald-600" />
                            Settle Debt
                        </DialogTitle>
                        <DialogDescription>
                            {settlingDebt && (
                                <span>
                                    Debt to <strong>{getBusinessName(settlingDebt.toBusinessId)}</strong>: £{settlingDebt.amount.toLocaleString()}
                                </span>
                            )}
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4 py-4">
                        {/* Settlement Type Selection */}
                        <div className="space-y-2">
                            <Label>Settlement Type</Label>
                            <div className="grid grid-cols-2 gap-3">
                                <Button
                                    type="button"
                                    variant={settleType === 'full' ? 'default' : 'outline'}
                                    className={cn(
                                        "h-auto py-4 flex flex-col items-center gap-1",
                                        settleType === 'full' && "bg-emerald-600 hover:bg-emerald-700"
                                    )}
                                    onClick={() => handleSettleTypeSelect('full')}
                                >
                                    <CheckCircle2 className="h-5 w-5" />
                                    <span className="font-medium">Full Settlement</span>
                                    <span className="text-xs opacity-75">Pay entire debt</span>
                                </Button>
                                <Button
                                    type="button"
                                    variant={settleType === 'partial' ? 'default' : 'outline'}
                                    className={cn(
                                        "h-auto py-4 flex flex-col items-center gap-1",
                                        settleType === 'partial' && "bg-amber-600 hover:bg-amber-700"
                                    )}
                                    onClick={() => handleSettleTypeSelect('partial')}
                                >
                                    <ArrowUpCircle className="h-5 w-5" />
                                    <span className="font-medium">Partial Payment</span>
                                    <span className="text-xs opacity-75">Pay part of debt</span>
                                </Button>
                            </div>
                        </div>

                        {/* Amount Input */}
                        {settleType && (
                            <div className="space-y-2">
                                <Label>
                                    {settleType === 'full' ? 'Amount to Pay' : 'Partial Payment Amount'}
                                </Label>
                                <div className="relative">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">£</span>
                                    <Input
                                        type="number"
                                        placeholder="0.00"
                                        value={settleAmount}
                                        onChange={(e) => setSettleAmount(e.target.value)}
                                        className="pl-7"
                                        disabled={settleType === 'full'}
                                        min="0.01"
                                        max={settleType === 'partial' && settlingDebt ? (settlingDebt.amount - 0.01).toString() : undefined}
                                    />
                                </div>
                                {settleType === 'partial' && settlingDebt && (
                                    <p className="text-xs text-gray-500">
                                        Remaining after payment: £{(settlingDebt.amount - (parseFloat(settleAmount) || 0)).toLocaleString()}
                                    </p>
                                )}
                            </div>
                        )}
                    </div>

                    <DialogFooter>
                        <Button variant="outline" onClick={() => setSettleDialogOpen(false)}>
                            Cancel
                        </Button>
                        <Button
                            onClick={confirmSettle}
                            disabled={!settleType || !settleAmount || saving}
                            className="bg-emerald-600 hover:bg-emerald-700"
                        >
                            {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                            Confirm Payment
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Confirmation Dialog */}
            <AlertDialog open={confirmDialogOpen} onOpenChange={setConfirmDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Confirm Action</AlertDialogTitle>
                        <AlertDialogDescription>
                            {pendingAction?.type === 'settle' && pendingAction.amount && (
                                <>
                                    You are about to record a{' '}
                                    <strong className={pendingAction.settleType === 'full' ? 'text-emerald-600' : 'text-amber-600'}>
                                        {pendingAction.settleType === 'full' ? 'full settlement' : 'partial payment'}
                                    </strong>{' '}
                                    of <strong>£{pendingAction.amount.toLocaleString()}</strong>.
                                    <br /><br />
                                    This will be recorded in the transaction history. Are you sure you want to proceed?
                                </>
                            )}
                            {pendingAction?.type === 'delete' && (
                                <>
                                    Are you sure you want to delete this debt? This action will be recorded as a settlement in the transaction history.
                                </>
                            )}
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel onClick={() => {
                            setConfirmDialogOpen(false);
                            setPendingAction(null);
                        }}>
                            Cancel
                        </AlertDialogCancel>
                        <AlertDialogAction
                            onClick={executeConfirmedAction}
                            className={cn(
                                pendingAction?.type === 'delete'
                                    ? 'bg-red-600 hover:bg-red-700'
                                    : 'bg-emerald-600 hover:bg-emerald-700'
                            )}
                        >
                            {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                            {pendingAction?.type === 'delete' ? 'Delete' : 'Confirm'}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
