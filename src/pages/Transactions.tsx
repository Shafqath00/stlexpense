import { useState, useMemo } from 'react';

import { useBusinessContext } from '@/contexts/BusinessContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import { Search, Download, Filter, ArrowUpDown, ArrowUp, ArrowDown, List, TrendingUp, TrendingDown, Receipt } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { cn } from '@/lib/utils';

type SortField = 'date' | 'amount' | 'type';
type SortDirection = 'asc' | 'desc';

export default function Transactions() {
  const { currentBusiness, sales, expenses, categories, tags } = useBusinessContext();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [sortField, setSortField] = useState<SortField>('date');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');

  const businessCategories = categories.filter(c => c.businessId === currentBusiness?.id);

  const allTransactions = useMemo(() => {
    const salesData = sales
      .filter(s => s.businessId === currentBusiness?.id)
      .map(s => ({
        id: s.id,
        date: s.date,
        type: 'sale' as const,
        category: 'Sales',
        categoryColor: '#10b981',
        tags: [] as string[],
        amount: s.amount,
        paymentMethod: s.paymentMethod,
        vendor: undefined,
        notes: s.notes,
      }));

    const expensesData = expenses
      .filter(e => e.businessId === currentBusiness?.id)
      .map(e => {
        const cat = businessCategories.find(c => c.id === e.categoryId);
        const entryTags = tags
          .filter(t => e.tags.includes(t.id))
          .map(t => t.name);

        return {
          id: e.id,
          date: e.date,
          type: e.type,
          category: cat?.name || 'Uncategorized',
          categoryColor: cat?.color || '#6b7280',
          tags: entryTags,
          amount: e.amount,
          paymentMethod: e.paymentMethod,
          vendor: e.vendor,
          notes: e.notes,
        };
      });

    return [...salesData, ...expensesData];
  }, [sales, expenses, currentBusiness, businessCategories, tags]);

  // Calculate stats
  const totalSales = allTransactions.filter(t => t.type === 'sale').reduce((sum, t) => sum + t.amount, 0);
  const totalExpenses = allTransactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
  const totalPurchases = allTransactions.filter(t => t.type === 'purchase').reduce((sum, t) => sum + t.amount, 0);

  const filteredTransactions = useMemo(() => {
    let filtered = allTransactions;

    if (typeFilter !== 'all') {
      filtered = filtered.filter(t => t.type === typeFilter);
    }

    if (categoryFilter !== 'all') {
      filtered = filtered.filter(t => t.category === categoryFilter);
    }

    if (search) {
      const searchLower = search.toLowerCase();
      filtered = filtered.filter(t =>
        t.notes?.toLowerCase().includes(searchLower) ||
        t.vendor?.toLowerCase().includes(searchLower) ||
        t.category.toLowerCase().includes(searchLower) ||
        t.paymentMethod.toLowerCase().includes(searchLower)
      );
    }

    filtered.sort((a, b) => {
      let comparison = 0;
      switch (sortField) {
        case 'date':
          comparison = new Date(a.date).getTime() - new Date(b.date).getTime();
          break;
        case 'amount':
          comparison = a.amount - b.amount;
          break;
        case 'type':
          comparison = a.type.localeCompare(b.type);
          break;
      }
      return sortDirection === 'asc' ? comparison : -comparison;
    });

    return filtered;
  }, [allTransactions, typeFilter, categoryFilter, search, sortField, sortDirection]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return <ArrowUpDown className="h-4 w-4 ml-1 opacity-50" />;
    return sortDirection === 'asc'
      ? <ArrowUp className="h-4 w-4 ml-1 text-[#6255fd]" />
      : <ArrowDown className="h-4 w-4 ml-1 text-[#6255fd]" />;
  };

  const typeStyles = {
    sale: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20',
    expense: 'bg-rose-500/10 text-rose-600 border-rose-500/20',
    purchase: 'bg-amber-500/10 text-amber-600 border-amber-500/20',
  };

  const uniqueCategories = [...new Set(allTransactions.map(t => t.category))];

  return (

    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header Section with Gradient */}
      <div className="relative overflow-hidden rounded-[2rem] bg-[#6255fd] p-8 text-white shadow-xl">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full blur-2xl translate-y-1/2 -translate-x-1/2" />

        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="p-4 bg-white/20 backdrop-blur-sm rounded-[2rem]">
              <List className="h-8 w-8" />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Transactions</h1>
              <p className="text-white/80 mt-1">View and manage all transactions for {currentBusiness?.name}</p>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="flex flex-wrap gap-3 w-full md:w-auto">
            <div className="flex-1 md:flex-none bg-white/10 backdrop-blur-sm rounded-xl p-3 border border-white/20 min-w-[120px]">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-emerald-300" />
                <span className="text-xs text-white/70">Sales</span>
              </div>
              <p className="text-lg font-bold">£{totalSales.toLocaleString()}</p>
            </div>
            <div className="flex-1 md:flex-none bg-white/10 backdrop-blur-sm rounded-xl p-3 border border-white/20 min-w-[120px]">
              <div className="flex items-center gap-2">
                <TrendingDown className="h-4 w-4 text-rose-300" />
                <span className="text-xs text-white/70">Expenses</span>
              </div>
              <p className="text-lg font-bold">£{totalExpenses.toLocaleString()}</p>
            </div>
            <div className="flex-1 md:flex-none bg-white/10 backdrop-blur-sm rounded-xl p-3 border border-white/20 min-w-[120px]">
              <div className="flex items-center gap-2">
                <Receipt className="h-4 w-4 text-amber-300" />
                <span className="text-xs text-white/70">Purchases</span>
              </div>
              <p className="text-lg font-bold">£{totalPurchases.toLocaleString()}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters Card */}
      <Card className="border-0 shadow-lg rounded-[2rem] bg-white overflow-hidden">
        <div className="h-1 bg-gradient-to-r from-[#6255fd] via-purple-500 to-pink-500" />
        <CardContent className="p-6">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
              <Input
                placeholder="Search by vendor, notes, category..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-12 h-12 border-2 border-gray-200 rounded-xl bg-gray-50 focus:bg-white transition-colors w-full"
              />
            </div>
            <div className="flex flex-wrap gap-3">
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-full md:w-36 h-12 border-2 border-gray-200 rounded-xl bg-white">
                  <Filter className="h-4 w-4 mr-2 text-gray-400" />
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="sale">Sales</SelectItem>
                  <SelectItem value="expense">Expenses</SelectItem>
                  <SelectItem value="purchase">Purchases</SelectItem>
                </SelectContent>
              </Select>
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-full md:w-44 h-12 border-2 border-gray-200 rounded-xl bg-white">
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {uniqueCategories.map((cat) => (
                    <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button variant="outline" className="h-12 flex-1 md:flex-none gap-2 border-2 border-gray-200 rounded-xl hover:bg-[#6255fd] hover:text-white hover:border-[#6255fd] transition-all">
                <Download className="h-4 w-4" />
                Export
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Transactions Table */}
      <Card className="border-0 shadow-lg rounded-[2rem] bg-white overflow-hidden">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50 hover:bg-gray-50">
                  <TableHead
                    className="cursor-pointer hover:bg-gray-100 transition-colors font-semibold text-gray-700"
                    onClick={() => handleSort('date')}
                  >
                    <div className="flex items-center py-2">
                      Date
                      <SortIcon field="date" />
                    </div>
                  </TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-gray-100 transition-colors font-semibold text-gray-700"
                    onClick={() => handleSort('type')}
                  >
                    <div className="flex items-center">
                      Type
                      <SortIcon field="type" />
                    </div>
                  </TableHead>
                  <TableHead className="font-semibold text-gray-700">Category</TableHead>
                  <TableHead className="font-semibold text-gray-700">Tags</TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-gray-100 transition-colors text-right font-semibold text-gray-700"
                    onClick={() => handleSort('amount')}
                  >
                    <div className="flex items-center justify-end">
                      Amount
                      <SortIcon field="amount" />
                    </div>
                  </TableHead>
                  <TableHead className="font-semibold text-gray-700">Payment</TableHead>
                  <TableHead className="font-semibold text-gray-700">Vendor</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTransactions.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-16">
                      <div className="flex flex-col items-center gap-3">
                        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
                          <List className="h-8 w-8 text-gray-400" />
                        </div>
                        <p className="text-gray-500 font-medium">No transactions found</p>
                        <p className="text-sm text-gray-400">Try adjusting your filters</p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredTransactions.map((transaction) => (
                    <TableRow
                      key={transaction.id}
                      className="hover:bg-gray-50 cursor-pointer transition-colors group"
                    >
                      <TableCell className="font-medium text-gray-900">
                        {format(parseISO(transaction.date), 'MMM d, yyyy')}
                      </TableCell>
                      <TableCell>
                        <Badge className={cn("capitalize border font-medium", typeStyles[transaction.type])}>
                          {transaction.type}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div
                            className="w-3 h-3 rounded-full ring-2 ring-white shadow-sm"
                            style={{ backgroundColor: transaction.categoryColor }}
                          />
                          <span className="text-gray-700">{transaction.category}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          {transaction.tags.slice(0, 2).map((tag, i) => (
                            <Badge key={i} variant="outline" className="text-xs bg-gray-50">
                              {tag}
                            </Badge>
                          ))}
                          {transaction.tags.length > 2 && (
                            <Badge variant="outline" className="text-xs bg-gray-50">
                              +{transaction.tags.length - 2}
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className={cn(
                        "text-right font-bold",
                        transaction.type === 'sale' ? 'text-emerald-600' : 'text-rose-600'
                      )}>
                        {transaction.type === 'sale' ? '+' : '-'}£{transaction.amount.toLocaleString()}
                      </TableCell>
                      <TableCell>
                        <span className="px-2 py-1 bg-gray-100 rounded-lg text-sm text-gray-600">
                          {transaction.paymentMethod}
                        </span>
                      </TableCell>
                      <TableCell className="text-gray-500">
                        {transaction.vendor || '-'}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
          <div className="px-6 py-4 border-t border-gray-100 bg-gray-50">
            <p className="text-sm text-gray-500">
              Showing <span className="font-semibold text-gray-700">{filteredTransactions.length}</span> of <span className="font-semibold text-gray-700">{allTransactions.length}</span> transactions
            </p>
          </div>
        </CardContent>
      </Card>
    </div>

  );
}
