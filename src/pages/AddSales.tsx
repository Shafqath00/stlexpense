import { useState } from 'react';

import { useBusinessContext } from '@/contexts/BusinessContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { CalendarIcon, DollarSign, Plus, TrendingUp, CreditCard, Banknote, ArrowDownRight, Wallet, Clock, Sparkles, Edit2, Trash2, Loader2 } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { cn } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';
import { Sale } from '@/lib/types';

const paymentMethods = [
  { value: 'Cash', icon: Banknote, color: 'text-emerald-500' },
  { value: 'Card', icon: CreditCard, color: 'text-blue-500' },
  { value: 'Bank Transfer', icon: ArrowDownRight, color: 'text-purple-500' },
  { value: 'Other', icon: Wallet, color: 'text-gray-500' },
];

// Quick amount presets
const quickAmounts = [50, 100, 200, 500, 1000];

export default function AddSales() {
  const { currentBusiness, addSale, updateSale, deleteSale, sales, loading } = useBusinessContext();
  const [date, setDate] = useState<Date>(new Date());
  const [saving, setSaving] = useState(false);
  const [amount, setAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [notes, setNotes] = useState('');

  // Edit/Delete state
  const [editingSale, setEditingSale] = useState<Sale | null>(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [saleToDelete, setSaleToDelete] = useState<Sale | null>(null);
  const [editAmount, setEditAmount] = useState('');
  const [editPaymentMethod, setEditPaymentMethod] = useState('Cash');
  const [editNotes, setEditNotes] = useState('');

  const todaySales = sales
    .filter(s => s.businessId === currentBusiness?.id && s.date === format(new Date(), 'yyyy-MM-dd'))
    .reduce((sum, s) => sum + s.amount, 0);

  // Calculate weekly average
  const weeklyAvg = sales
    .filter(s => s.businessId === currentBusiness?.id)
    .slice(0, 7)
    .reduce((sum, s) => sum + s.amount, 0) / 7 || 0;

  const handleSave = async (addAnother: boolean = false) => {
    if (!amount || parseFloat(amount) <= 0) {
      toast({
        title: 'Validation Error',
        description: 'Amount must be greater than 0',
        variant: 'destructive',
      });
      return;
    }

    try {
      setSaving(true);
      await addSale({
        businessId: currentBusiness!.id,
        date: format(date, 'yyyy-MM-dd'),
        amount: parseFloat(amount),
        paymentMethod,
        notes: notes || undefined,
      });

      toast({
        title: 'Sale Added',
        description: `${parseFloat(amount).toLocaleString()} sale recorded successfully`,
      });

      if (addAnother) {
        setAmount('');
        setNotes('');
      } else {
        setAmount('');
        setPaymentMethod('Cash');
        setNotes('');
      }
    } catch (err) {
      toast({
        title: 'Error',
        description: 'Failed to add sale. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setSaving(false);
    }
  };

  // Open edit dialog
  const openEditDialog = (sale: Sale) => {
    setEditingSale(sale);
    setEditAmount(sale.amount.toString());
    setEditPaymentMethod(sale.paymentMethod);
    setEditNotes(sale.notes || '');
    setEditDialogOpen(true);
  };

  // Handle edit save
  const handleEditSave = async () => {
    if (!editingSale || !editAmount || parseFloat(editAmount) <= 0) {
      toast({
        title: 'Validation Error',
        description: 'Amount must be greater than 0',
        variant: 'destructive',
      });
      return;
    }

    try {
      setSaving(true);
      await updateSale(editingSale.id, {
        amount: parseFloat(editAmount),
        paymentMethod: editPaymentMethod,
        notes: editNotes || undefined,
      });
      toast({ title: 'Sale Updated', description: 'Sale updated successfully' });
      setEditDialogOpen(false);
      setEditingSale(null);
    } catch (err) {
      toast({ title: 'Error', description: 'Failed to update sale', variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  // Handle delete
  const handleDelete = async () => {
    if (!saleToDelete) return;

    try {
      setSaving(true);
      await deleteSale(saleToDelete.id);
      toast({ title: 'Sale Deleted', description: 'Sale deleted successfully' });
      setDeleteDialogOpen(false);
      setSaleToDelete(null);
    } catch (err) {
      toast({ title: 'Error', description: 'Failed to delete sale', variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  const recentSales = sales
    .filter(s => s.businessId === currentBusiness?.id)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  return (

    <div className="max-w-6xl mx-auto space-y-8 pb-8">
      {/* Header Section with Gradient Background */}
      <div className="relative overflow-hidden rounded-[2rem] bg-[#3A6F43] p-8 text-white shadow-2xl">
        {/* Decorative Elements */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full blur-2xl translate-y-1/2 -translate-x-1/2" />
        <div className="absolute top-1/2 right-1/4 w-32 h-32 bg-emerald-400/20 rounded-full blur-2xl" />

        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="p-4 bg-white/20 backdrop-blur-sm rounded-[2rem] ">
              <TrendingUp className="h-8 w-8" />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Add Sales</h1>
              <p className="text-emerald-100 mt-1">Record daily sales for {currentBusiness?.name}</p>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="flex flex-wrap gap-4 w-full md:w-auto">
            <div className="flex-1 md:flex-none bg-white/10 backdrop-blur-sm rounded-[1rem] p-4 border border-white min-w-[140px]">
              <p className="text-xs font-medium text-emerald-200 uppercase tracking-wider">Today's Sales</p>
              <p className="text-2xl font-bold mt-1">£{todaySales.toLocaleString()}</p>
            </div>
            <div className="flex-1 md:flex-none bg-white/10 backdrop-blur-sm rounded-[1rem] p-4 border border-white min-w-[140px]">
              <p className="text-xs font-medium text-emerald-200 uppercase tracking-wider">Weekly Avg</p>
              <p className="text-2xl font-bold mt-1">£{Math.round(weeklyAvg).toLocaleString()}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Main Form Card */}
        <Card className="lg:col-span-2 border-0 rounded-xl shadow-xl bg-white dark:bg-zinc-900 overflow-hidden">
          {/* Card Header with Gradient Border */}
          <div className="h-1 bg-[#3A6F43]" />

          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-3 text-xl">
              <div className="p-2.5 bg-[#3A6F43] rounded-xl text-white shadow-lg shadow-emerald-500/20">
                <DollarSign className="h-5 w-5" />
              </div>
              New Sale Entry
            </CardTitle>
          </CardHeader>

          <CardContent className="space-y-6 p-6">
            <div className="grid md:grid-cols-2 gap-6">
              {/* Date Picker */}
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal bg-white h-12 border-2 border-gray-200 hover:border-emerald-300 transition-colors rounded-xl",
                        !date && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-3 h-5 w-5 text-emerald-500" />
                      {date ? format(date, "PPP") : "Pick a date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      className="bg-white"
                      selected={date}
                      onSelect={(d) => d && setDate(d)}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>

              {/* Amount Input - Large & Prominent */}
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Amount</Label>
                <div className="relative">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-2xl font-bold text-gray-400">£</div>
                  <Input
                    type="number"
                    placeholder="0.00"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="h-12 pl-10 text-xl bg-white font-bold border-2 border-gray-200 rounded-xl transition-colors"
                  />
                </div>
              </div>
            </div>

            {/* Quick Amount Buttons */}
            {/* <div className="space-y-3">
                <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-amber-500" />
                  Quick Amounts
                </Label>
                <div className="flex flex-wrap gap-2">
                  {quickAmounts.map((quickAmount) => (
                    <button
                      key={quickAmount}
                      type="button"
                      onClick={() => setAmount(quickAmount.toString())}
                      className={cn(
                        "px-5 py-2.5 rounded-full text-sm font-semibold transition-all duration-300 border-2",
                        amount === quickAmount.toString()
                          ? "bg-emerald-500 text-white border-emerald-500 shadow-lg shadow-emerald-500/30 scale-105"
                          : "border-gray-200 hover:border-emerald-300 bg-white hover:shadow-md text-gray-700"
                      )}
                    >
                      £{quickAmount}
                    </button>
                  ))}
                </div>
              </div> */}

            {/* Payment Method - Icon Grid */}
            <div className="space-y-3">
              <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Payment Method</Label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {paymentMethods.map((method) => {
                  const Icon = method.icon;
                  return (
                    <button
                      key={method.value}
                      type="button"
                      onClick={() => setPaymentMethod(method.value)}
                      className={cn(
                        "p-4 rounded-xl border-2 transition-all duration-300 flex flex-col items-center gap-2",
                        paymentMethod === method.value
                          ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-500/10 shadow-lg"
                          : "border-gray-200 hover:border-gray-300 bg-white dark:bg-zinc-800 hover:shadow-md"
                      )}
                    >
                      <Icon className={cn("h-6 w-6", paymentMethod === method.value ? "text-emerald-500" : method.color)} />
                      <span className={cn(
                        "text-xs font-medium",
                        paymentMethod === method.value ? "text-emerald-600" : "text-gray-600"
                      )}>
                        {method.value}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Notes */}
            <div className="space-y-2">
              <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Notes (Optional)</Label>
              <Textarea
                placeholder="Add any notes about this sale..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                className="border-2 border-gray-200 bg-white  rounded-xl transition-colors resize-none"
              />
            </div>

            {/* Action Buttons - Gradient Style */}
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Button
                onClick={() => handleSave(false)}
                className="flex-1 h-14 text-base font-semibold bg-[#3A6F43] hover:from-emerald-600 hover:to-teal-700 shadow-lg shadow-emerald-500/30 rounded-xl transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5"
                disabled={saving}
              >
                {saving ? (
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Saving...
                  </div>
                ) : 'Save Sale'}
              </Button>
              <Button
                onClick={() => handleSave(true)}
                variant="outline"
                className="flex-1 h-14 text-base font-semibold border-2 border-emerald-200 hover:border-emerald-300 hover:bg-emerald-50 rounded-xl transition-all duration-300"
                disabled={saving}
              >
                <Plus className="h-5 w-5 mr-2" />
                Save & Add Another
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Recent Sales Sidebar */}
        <Card className="border-0 shadow-xl bg-white dark:bg-zinc-900 overflow-hidden h-fit">
          <div className="h-1 bg-gradient-to-r from-gray-300 to-gray-400" />

          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-3 text-lg">
              <div className="p-2 bg-gray-100 dark:bg-zinc-800 rounded-xl">
                <Clock className="h-4 w-4 text-gray-600" />
              </div>
              Recent Sales
            </CardTitle>
          </CardHeader>

          <CardContent className="space-y-3 p-4">
            {recentSales.length === 0 ? (
              <div className="text-center py-8">
                <div className="w-16 h-16 mx-auto bg-gray-100 rounded-full flex items-center justify-center mb-3">
                  <TrendingUp className="h-8 w-8 text-gray-400" />
                </div>
                <p className="text-sm text-muted-foreground">No sales recorded yet</p>
              </div>
            ) : (
              recentSales.map((sale) => (
                <div
                  key={sale.id}
                  className="group flex items-center justify-between p-4 rounded-xl bg-gray-50 dark:bg-zinc-800 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 transition-all duration-300 hover:shadow-md cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <DollarSign className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-foreground">
                        {format(parseISO(sale.date), 'MMM d, yyyy')}
                      </p>
                      <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                        {paymentMethods.find(m => m.value === sale.paymentMethod)?.icon && (
                          <span className="inline-block w-3 h-3">
                            {(() => {
                              const method = paymentMethods.find(m => m.value === sale.paymentMethod);
                              const Icon = method?.icon;
                              return Icon ? <Icon className="h-3 w-3" /> : null;
                            })()}
                          </span>
                        )}
                        {sale.paymentMethod}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-bold text-emerald-600">
                      +£{sale.amount.toLocaleString()}
                    </p>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={(e) => { e.stopPropagation(); openEditDialog(sale); }}
                    >
                      <Edit2 className="h-4 w-4 text-gray-500" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={(e) => { e.stopPropagation(); setSaleToDelete(sale); setDeleteDialogOpen(true); }}
                    >
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </Button>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* Edit Sale Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Edit2 className="h-5 w-5 text-emerald-600" />
              Edit Sale
            </DialogTitle>
            <DialogDescription>
              Update the sale details below.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Amount (£)</Label>
              <Input
                type="number"
                placeholder="0.00"
                value={editAmount}
                onChange={(e) => setEditAmount(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label>Payment Method</Label>
              <div className="grid grid-cols-2 gap-2">
                {paymentMethods.map((method) => {
                  const Icon = method.icon;
                  return (
                    <button
                      key={method.value}
                      type="button"
                      onClick={() => setEditPaymentMethod(method.value)}
                      className={cn(
                        "p-3 rounded-lg border-2 transition-all duration-200 flex items-center gap-2",
                        editPaymentMethod === method.value
                          ? "border-emerald-500 bg-emerald-50"
                          : "border-gray-200 hover:border-gray-300"
                      )}
                    >
                      <Icon className={cn("h-4 w-4", editPaymentMethod === method.value ? "text-emerald-500" : method.color)} />
                      <span className="text-sm font-medium">{method.value}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <Label>Notes (Optional)</Label>
              <Textarea
                placeholder="Add notes..."
                value={editNotes}
                onChange={(e) => setEditNotes(e.target.value)}
                rows={2}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleEditSave} disabled={saving} className="bg-emerald-600 hover:bg-emerald-700">
              {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Sale</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this sale of £{saleToDelete?.amount.toLocaleString()}? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => { setDeleteDialogOpen(false); setSaleToDelete(null); }}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700">
              {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>

  );
}
