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
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { CalendarIcon, Receipt, Plus, X, TrendingDown, DollarSign, Wallet, CreditCard, Banknote, ArrowDownRight, Sparkles, Clock, Edit2, Trash2, Loader2 } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { cn } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';
import { Expense } from '@/lib/types';

const paymentMethods = [
  { value: 'Cash', icon: Banknote, color: 'text-emerald-500' },
  { value: 'Card', icon: CreditCard, color: 'text-blue-500' },
  { value: 'Bank Transfer', icon: ArrowDownRight, color: 'text-purple-500' },
  { value: 'Other', icon: Wallet, color: 'text-gray-500' },
];

export default function AddExpense() {
  const { currentBusiness, addExpense, updateExpense, deleteExpense, categories, tags, expenses } = useBusinessContext();
  const [date, setDate] = useState<Date>(new Date());
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<'expense' | 'purchase'>('expense');
  const [categoryId, setCategoryId] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [vendor, setVendor] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  // Edit/Delete state
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [expenseToDelete, setExpenseToDelete] = useState<Expense | null>(null);
  const [editAmount, setEditAmount] = useState('');
  const [editCategoryId, setEditCategoryId] = useState('');
  const [editPaymentMethod, setEditPaymentMethod] = useState('Cash');
  const [editNotes, setEditNotes] = useState('');

  // Calculate today's stats
  const todayStats = expenses
    .filter(e => e.businessId === currentBusiness?.id && e.date === format(new Date(), 'yyyy-MM-dd'))
    .reduce((stats, e) => {
      if (e.type === 'expense') stats.expenses += e.amount;
      else stats.purchases += e.amount;
      return stats;
    }, { expenses: 0, purchases: 0 });

  // Get recent entries
  const recentEntries = expenses
    .filter(e => e.businessId === currentBusiness?.id)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  const businessCategories = categories.filter(c => c.businessId === currentBusiness?.id);
  const businessTags = tags.filter(t => t.businessId === currentBusiness?.id);

  const handleSave = async (addAnother: boolean = false) => {
    if (!amount || parseFloat(amount) <= 0) {
      toast({
        title: 'Validation Error',
        description: 'Amount must be greater than 0',
        variant: 'destructive',
      });
      return;
    }

    if (!categoryId) {
      toast({
        title: 'Validation Error',
        description: 'Please select a category',
        variant: 'destructive',
      });
      return;
    }

    try {
      setSaving(true);
      await addExpense({
        businessId: currentBusiness!.id,
        date: format(date, 'yyyy-MM-dd'),
        amount: parseFloat(amount),
        type,
        categoryId,
        tags: selectedTags,
        vendor: vendor || undefined,
        paymentMethod,
        notes: notes || undefined,
      });

      toast({
        title: `£{type === 'expense' ? 'Expense' : 'Purchase'} Added`,
        description: `££{parseFloat(amount).toLocaleString()} recorded successfully`,
      });

      if (addAnother) {
        setAmount('');
        setNotes('');
        setVendor('');
      } else {
        setAmount('');
        setType('expense');
        setCategoryId('');
        setSelectedTags([]);
        setVendor('');
        setPaymentMethod('Cash');
        setNotes('');
      }
    } catch (err) {
      toast({
        title: 'Error',
        description: 'Failed to add entry. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setSaving(false);
    }
  };

  // Open edit dialog
  const openEditDialog = (expense: Expense) => {
    setEditingExpense(expense);
    setEditAmount(expense.amount.toString());
    setEditCategoryId(expense.categoryId);
    setEditPaymentMethod(expense.paymentMethod);
    setEditNotes(expense.notes || '');
    setEditDialogOpen(true);
  };

  // Handle edit save
  const handleEditSave = async () => {
    if (!editingExpense || !editAmount || parseFloat(editAmount) <= 0) {
      toast({
        title: 'Validation Error',
        description: 'Amount must be greater than 0',
        variant: 'destructive',
      });
      return;
    }

    try {
      setSaving(true);
      await updateExpense(editingExpense.id, {
        amount: parseFloat(editAmount),
        categoryId: editCategoryId,
        paymentMethod: editPaymentMethod,
        notes: editNotes || undefined,
      });
      toast({ title: 'Entry Updated', description: 'Entry updated successfully' });
      setEditDialogOpen(false);
      setEditingExpense(null);
    } catch (err) {
      toast({ title: 'Error', description: 'Failed to update entry', variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  // Handle delete
  const handleDelete = async () => {
    if (!expenseToDelete) return;

    try {
      setSaving(true);
      await deleteExpense(expenseToDelete.id);
      toast({ title: 'Entry Deleted', description: 'Entry deleted successfully' });
      setDeleteDialogOpen(false);
      setExpenseToDelete(null);
    } catch (err) {
      toast({ title: 'Error', description: 'Failed to delete entry', variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  const toggleTag = (tagId: string) => {
    setSelectedTags(prev =>
      prev.includes(tagId)
        ? prev.filter(t => t !== tagId)
        : [...prev, tagId]
    );
  };

  const quickCategories = businessCategories.slice(0, 4);

  return (

    <div className="max-w-6xl mx-auto space-y-8 pb-8">
      {/* Header Section with Gradient Background */}
      <div className="relative overflow-hidden rounded-[2rem] bg-[#FF0000] p-8 text-white shadow-2xl">
        {/* Decorative Elements */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full blur-2xl translate-y-1/2 -translate-x-1/2" />

        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="p-4 bg-white/20 backdrop-blur-sm rounded-[2rem] ">
              <TrendingDown className="h-8 w-8" />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Add Expense / Purchase</h1>
              <p className="text-rose-100 mt-1">Record expenses and purchases for {currentBusiness?.name}</p>
            </div>
          </div>

          {/* Today's Stats Card */}
          <div className="flex flex-wrap gap-4 w-full md:w-auto">
            <div className="flex-1 md:flex-none bg-white/10 backdrop-blur-sm rounded-[1rem] p-4 border border-white min-w-[140px]">
              <p className="text-xs font-medium text-white uppercase tracking-wider">Today's Expenses</p>
              <p className="text-2xl font-bold mt-1">£{todayStats.expenses.toLocaleString()}</p>
            </div>
            {todayStats.purchases > 0 && (
              <div className="flex-1 md:flex-none bg-white/10 backdrop-blur-sm rounded-[1rem] p-4 border border-white min-w-[140px]">
                <p className="text-xs font-medium text-white uppercase tracking-wider">Purchases</p>
                <p className="text-2xl font-bold mt-1">£{todayStats.purchases.toLocaleString()}</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Main Form Card */}
        <Card className="lg:col-span-2 border-0 shadow-xl rounded-[2rem] bg-white dark:bg-zinc-900 overflow-hidden">
          {/* Card Header with Gradient Border */}
          <div className="h-1 bg-[#FF0000]" />

          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-3 text-xl">
              <div className="p-2.5 bg-[#FF0000] rounded-xl text-white shadow-lg shadow-rose-500/20">
                <Wallet className="h-5 w-5" />
              </div>
              New Entry
            </CardTitle>
          </CardHeader>

          <CardContent className="space-y-6 p-6">
            {/* Type Toggle - Premium Style */}
            <div className="space-y-3">
              <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Entry Type</Label>
              <div className="grid grid-cols-2 gap-3 p-1.5 bg-gray-100 dark:bg-zinc-800 rounded-xl">
                <button
                  type="button"
                  onClick={() => setType('expense')}
                  className={cn(
                    "relative py-3 px-4 rounded-lg font-semibold text-sm transition-all duration-300",
                    type === 'expense'
                      ? "bg-white dark:bg-zinc-700 text-rose-600 shadow-lg"
                      : "text-gray-500 hover:text-gray-700"
                  )}
                >
                  <div className="flex items-center justify-center gap-2">
                    <TrendingDown className="h-4 w-4" />
                    Expense
                  </div>
                  {type === 'expense' && (
                    <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-1 bg-gradient-to-r from-rose-500 to-pink-500 rounded-full" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setType('purchase')}
                  className={cn(
                    "relative py-3 px-4 rounded-lg font-semibold text-sm transition-all duration-300",
                    type === 'purchase'
                      ? "bg-white dark:bg-zinc-700 text-amber-600 shadow-lg"
                      : "text-gray-500 hover:text-gray-700"
                  )}
                >
                  <div className="flex items-center justify-center gap-2">
                    <Receipt className="h-4 w-4" />
                    Purchase
                  </div>
                  {type === 'purchase' && (
                    <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-1 bg-gradient-to-r from-amber-500 to-orange-500 rounded-full" />
                  )}
                </button>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {/* Date Picker */}
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal h-12 border-2 border-gray-200 rounded-xl transition-colors bg-white",
                        !date && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-3 h-5 w-5 text-rose-500" />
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
                    className="h-12 pl-10 text-xl font-bold border-2 border-gray-200 bg-white rounded-xl transition-colors"
                  />
                </div>
              </div>
            </div>

            {/* Quick Categories - Pill Style */}
            {quickCategories.length > 0 && (
              <div className="space-y-3">
                <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-amber-500" />
                  Quick Categories
                </Label>
                <div className="flex flex-wrap gap-2">
                  {quickCategories.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setCategoryId(cat.id)}
                      className={cn(
                        "px-4 py-2.5 rounded-full text-sm font-medium transition-all duration-300 flex items-center gap-2 border-2",
                        categoryId === cat.id
                          ? "border-transparent shadow-lg scale-105"
                          : "border-gray-200 hover:border-gray-300 bg-white hover:shadow-md"
                      )}
                      style={categoryId === cat.id ? {
                        backgroundColor: cat.color + '20',
                        borderColor: cat.color,
                        color: cat.color
                      } : {}}
                    >
                      <div
                        className="w-3 h-3 rounded-full shadow-inner"
                        style={{ backgroundColor: cat.color }}
                      />
                      {cat.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="grid md:grid-cols-2 gap-6">
              {/* Category Select */}
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Category</Label>
                <Select value={categoryId} onValueChange={setCategoryId}>
                  <SelectTrigger className="h-12 border-2 border-gray-200 hover:border-rose-300 rounded-xl transition-colors">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {businessCategories.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id}>
                        <div className="flex items-center gap-3">
                          <div
                            className="w-4 h-4 rounded-full shadow-sm"
                            style={{ backgroundColor: cat.color }}
                          />
                          {cat.name}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Vendor Input */}
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Vendor (Optional)</Label>
                <Input
                  placeholder="Enter vendor name"
                  value={vendor}
                  onChange={(e) => setVendor(e.target.value)}
                  className="h-12 border-2 border-gray-200 hover:border-rose-300 rounded-xl transition-colors"
                />
              </div>
            </div>

            {/* Tags Section */}
            <div className="space-y-3">
              <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Tags</Label>
              <div className="flex flex-wrap gap-2">
                {businessTags.map((tag) => (
                  <Badge
                    key={tag.id}
                    variant={selectedTags.includes(tag.id) ? 'default' : 'outline'}
                    className={cn(
                      "cursor-pointer px-3 py-1.5 text-sm font-medium transition-all duration-300 hover:scale-105",
                      selectedTags.includes(tag.id)
                        ? "bg-gradient-to-r from-rose-500 to-pink-500 border-0 shadow-md"
                        : "border-2 hover:border-rose-300"
                    )}
                    onClick={() => toggleTag(tag.id)}
                  >
                    {tag.name}
                    {selectedTags.includes(tag.id) && (
                      <X className="h-3 w-3 ml-1.5" />
                    )}
                  </Badge>
                ))}
                {businessTags.length === 0 && (
                  <p className="text-sm text-muted-foreground italic">No tags available</p>
                )}
              </div>
            </div>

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
                          ? "border-rose-500 bg-rose-50 dark:bg-rose-500/10 shadow-lg"
                          : "border-gray-200 hover:border-gray-300 bg-white dark:bg-zinc-800 hover:shadow-md"
                      )}
                    >
                      <Icon className={cn("h-6 w-6", paymentMethod === method.value ? "text-rose-500" : method.color)} />
                      <span className={cn(
                        "text-xs font-medium",
                        paymentMethod === method.value ? "text-rose-600" : "text-gray-600"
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
                placeholder="Add any notes about this expense..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                className="border-2 border-gray-200 hover:border-rose-300 focus:border-rose-500 rounded-xl transition-colors resize-none"
              />
            </div>

            {/* Action Buttons - Gradient Style */}
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Button
                onClick={() => handleSave(false)}
                className="flex-1 h-14 text-base font-semibold bg-[#FF0000] hover:from-rose-600 hover:to-pink-700 shadow-lg shadow-rose-500/30 rounded-xl transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5"
                disabled={saving}
              >
                {saving ? (
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Saving...
                  </div>
                ) : 'Save Entry'}
              </Button>
              <Button
                onClick={() => handleSave(true)}
                variant="outline"
                className="flex-1 h-14 text-base font-semibold border-2 border-rose-200 hover:border-rose-300 hover:bg-rose-50 rounded-xl transition-all duration-300"
                disabled={saving}
              >
                <Plus className="h-5 w-5 mr-2" />
                Save & Add Another
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Recent Entries Sidebar */}
        <Card className="border-0 shadow-xl bg-white dark:bg-zinc-900 overflow-hidden h-fit">
          <div className="h-1 bg-gradient-to-r from-gray-300 to-gray-400" />

          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-3 text-lg">
              <div className="p-2 bg-gray-100 dark:bg-zinc-800 rounded-xl">
                <Clock className="h-4 w-4 text-gray-600" />
              </div>
              Recent Entries
            </CardTitle>
          </CardHeader>

          <CardContent className="space-y-3 p-4">
            {recentEntries.length === 0 ? (
              <div className="text-center py-8">
                <div className="w-16 h-16 mx-auto bg-gray-100 rounded-full flex items-center justify-center mb-3">
                  <Receipt className="h-8 w-8 text-gray-400" />
                </div>
                <p className="text-sm text-muted-foreground">No entries recorded yet</p>
              </div>
            ) : (
              recentEntries.map((entry) => (
                <div
                  key={entry.id}
                  className="group flex items-center justify-between p-4 rounded-xl bg-gray-50 dark:bg-zinc-800 hover:bg-gray-100 dark:hover:bg-zinc-700 transition-all duration-300 hover:shadow-md cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      "w-10 h-10 rounded-xl flex items-center justify-center",
                      entry.type === 'expense' ? "bg-rose-100 text-rose-600" : "bg-amber-100 text-amber-600"
                    )}>
                      {entry.type === 'expense' ? <TrendingDown className="h-5 w-5" /> : <Receipt className="h-5 w-5" />}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-foreground">
                        {format(parseISO(entry.date), 'MMM d, yyyy')}
                      </p>
                      <p className="text-xs text-muted-foreground capitalize">
                        {businessCategories.find(c => c.id === entry.categoryId)?.name || 'Uncategorized'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <p className={cn(
                      "text-sm font-bold",
                      entry.type === 'expense' ? "text-rose-600" : "text-amber-600"
                    )}>
                      -£{entry.amount.toLocaleString()}
                    </p>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={(e) => { e.stopPropagation(); openEditDialog(entry); }}
                    >
                      <Edit2 className="h-4 w-4 text-gray-500" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={(e) => { e.stopPropagation(); setExpenseToDelete(entry); setDeleteDialogOpen(true); }}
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

      {/* Edit Expense Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Edit2 className="h-5 w-5 text-rose-600" />
              Edit Entry
            </DialogTitle>
            <DialogDescription>
              Update the expense details below.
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
              <Label>Category</Label>
              <Select value={editCategoryId} onValueChange={setEditCategoryId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {businessCategories.map((cat) => (
                    <SelectItem key={cat.id} value={cat.id}>
                      <div className="flex items-center gap-2">
                        <div
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: cat.color }}
                        />
                        {cat.name}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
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
                          ? "border-rose-500 bg-rose-50"
                          : "border-gray-200 hover:border-gray-300"
                      )}
                    >
                      <Icon className={cn("h-4 w-4", editPaymentMethod === method.value ? "text-rose-500" : method.color)} />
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
            <Button onClick={handleEditSave} disabled={saving} className="bg-rose-600 hover:bg-rose-700">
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
            <AlertDialogTitle>Delete Entry</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this {expenseToDelete?.type} of £{expenseToDelete?.amount.toLocaleString()}? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => { setDeleteDialogOpen(false); setExpenseToDelete(null); }}>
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
