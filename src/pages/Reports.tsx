
import { useBusinessContext } from '@/contexts/BusinessContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileText, PieChart, Users, TrendingUp, Download, BarChart3, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { useMemo } from 'react';
import { format, parseISO, isWithinInterval } from 'date-fns';
import { cn } from '@/lib/utils';

export default function Reports() {
  const { currentBusiness, sales, expenses, categories, getDateRange } = useBusinessContext();

  const { from: dateFrom, to: dateTo } = getDateRange();

  const businessSales = sales.filter(s => s.businessId === currentBusiness?.id);
  const businessExpenses = expenses.filter(e => e.businessId === currentBusiness?.id);
  const businessCategories = categories.filter(c => c.businessId === currentBusiness?.id);

  const filteredSales = useMemo(() =>
    businessSales.filter(s => {
      const saleDate = parseISO(s.date);
      return isWithinInterval(saleDate, { start: dateFrom, end: dateTo });
    }),
    [businessSales, dateFrom, dateTo]
  );

  const filteredExpenses = useMemo(() =>
    businessExpenses.filter(e => {
      const expenseDate = parseISO(e.date);
      return isWithinInterval(expenseDate, { start: dateFrom, end: dateTo });
    }),
    [businessExpenses, dateFrom, dateTo]
  );

  const totalSales = filteredSales.reduce((sum, s) => sum + s.amount, 0);
  const totalExpenses = filteredExpenses.filter(e => e.type === 'expense').reduce((sum, e) => sum + e.amount, 0);
  const totalPurchases = filteredExpenses.filter(e => e.type === 'purchase').reduce((sum, e) => sum + e.amount, 0);
  const netProfit = totalSales - totalExpenses - totalPurchases;

  const categorySpending = businessCategories.map(cat => {
    const spent = filteredExpenses
      .filter(e => e.categoryId === cat.id)
      .reduce((sum, e) => sum + e.amount, 0);
    return { category: cat.name, color: cat.color, spent, budget: cat.budgetMonthly || 0 };
  }).filter(c => c.spent > 0).sort((a, b) => b.spent - a.spent);

  const vendorSpending = useMemo(() => {
    const vendorMap = new Map<string, number>();
    filteredExpenses.forEach(e => {
      if (e.vendor) {
        vendorMap.set(e.vendor, (vendorMap.get(e.vendor) || 0) + e.amount);
      }
    });
    return Array.from(vendorMap.entries())
      .map(([vendor, amount]) => ({ vendor, amount }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 5);
  }, [filteredExpenses]);

  const reportCards = [
    {
      title: 'Profit & Loss Summary',
      description: 'Complete income and expense breakdown',
      icon: FileText,
      gradient: 'from-[#6255fd] to-purple-600',
      bgColor: 'bg-[#6255fd]/10',
    },
    {
      title: 'Category Spending',
      description: 'Expenses broken down by category',
      icon: PieChart,
      gradient: 'from-emerald-500 to-teal-500',
      bgColor: 'bg-emerald-500/10',
    },
    {
      title: 'Vendor Report',
      description: 'Top vendors by spending amount',
      icon: Users,
      gradient: 'from-amber-500 to-orange-500',
      bgColor: 'bg-amber-500/10',
    },
    {
      title: 'Sales Summary',
      description: 'Daily and monthly sales trends',
      icon: TrendingUp,
      gradient: 'from-blue-500 to-cyan-500',
      bgColor: 'bg-blue-500/10',
    },
  ];

  const maxCategorySpent = Math.max(...categorySpending.map(c => c.spent), 1);

  return (

    <div className="max-w-7xl mx-auto space-y-6 pb-8">
      {/* Header Section with Gradient */}
      <div className="relative overflow-hidden rounded-[2rem] bg-[#6255fd] p-8 text-white shadow-xl">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full blur-2xl translate-y-1/2 -translate-x-1/2" />

        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="p-4 bg-white/20 backdrop-blur-sm rounded-[2rem]">
              <BarChart3 className="h-8 w-8" />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Reports</h1>
              <p className="text-white/80 mt-1">
                {format(dateFrom, 'MMM d, yyyy')} - {format(dateTo, 'MMM d, yyyy')}
              </p>
            </div>
          </div>

          <Button
            variant="secondary"
            className="bg-white/20 hover:bg-white/30 text-white border-0 backdrop-blur-sm gap-2 w-full md:w-auto"
          >
            <Download className="h-4 w-4" />
            Export All Reports
          </Button>
        </div>
      </div>

      {/* Report Type Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {reportCards.map((report) => (
          <Card
            key={report.title}
            className="group border-0 shadow-lg rounded-[2rem] bg-white overflow-hidden hover:shadow-xl transition-all duration-300 cursor-pointer hover:-translate-y-1"
          >
            <div className={cn("h-1 bg-gradient-to-r opacity-0 group-hover:opacity-100 transition-opacity", report.gradient)} />
            <CardContent className="p-6">
              <div className={cn("w-14 h-14 rounded-[2rem] flex items-center justify-center mb-4 transition-transform group-hover:scale-110", report.bgColor)}>
                <report.icon className="h-7 w-7 text-gray-700" />
              </div>
              <h3 className="font-bold text-gray-900 mb-1 group-hover:text-[#6255fd] transition-colors">{report.title}</h3>
              <p className="text-sm text-gray-500 mb-4">{report.description}</p>
              <Button variant="ghost" size="sm" className="gap-2 p-0 h-auto text-[#6255fd] hover:text-[#4f45d1] hover:bg-transparent">
                <Download className="h-4 w-4" />
                Export
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Profit & Loss */}
      <Card className="border-0 shadow-lg rounded-[2rem] bg-white overflow-hidden">
        <div className="h-1 bg-gradient-to-r from-[#6255fd] via-purple-500 to-pink-500" />
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-[#6255fd]/10 rounded-xl">
              <FileText className="h-5 w-5 text-[#6255fd]" />
            </div>
            <div>
              <CardTitle className="text-xl font-bold text-gray-900">Profit & Loss Summary</CardTitle>
              <CardDescription>Financial overview for the selected period</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 rounded-[2rem] bg-gradient-to-br from-emerald-50 to-emerald-100/50 border border-emerald-200/50">
              <div className="flex items-center gap-2 mb-2">
                <ArrowUpRight className="h-4 w-4 text-emerald-600" />
                <span className="text-sm font-medium text-emerald-700">Total Sales</span>
              </div>
              <span className="text-2xl font-bold text-emerald-600">+£{totalSales.toLocaleString()}</span>
            </div>
            <div className="p-5 rounded-[2rem] bg-gradient-to-br from-rose-50 to-rose-100/50 border border-rose-200/50">
              <div className="flex items-center gap-2 mb-2">
                <ArrowDownRight className="h-4 w-4 text-rose-600" />
                <span className="text-sm font-medium text-rose-700">Total Expenses</span>
              </div>
              <span className="text-2xl font-bold text-rose-600">-£{totalExpenses.toLocaleString()}</span>
            </div>
            <div className="p-5 rounded-[2rem] bg-gradient-to-br from-amber-50 to-amber-100/50 border border-amber-200/50">
              <div className="flex items-center gap-2 mb-2">
                <ArrowDownRight className="h-4 w-4 text-amber-600" />
                <span className="text-sm font-medium text-amber-700">Total Purchases</span>
              </div>
              <span className="text-2xl font-bold text-amber-600">-£{totalPurchases.toLocaleString()}</span>
            </div>
            <div className={cn(
              "p-5 rounded-[2rem] border",
              netProfit >= 0
                ? "bg-gradient-to-br from-[#6255fd]/5 to-purple-100/50 border-[#6255fd]/20"
                : "bg-gradient-to-br from-rose-50 to-rose-100/50 border-rose-200/50"
            )}>
              <div className="flex items-center gap-2 mb-2">
                {netProfit >= 0 ? (
                  <ArrowUpRight className="h-4 w-4 text-[#6255fd]" />
                ) : (
                  <ArrowDownRight className="h-4 w-4 text-rose-600" />
                )}
                <span className={cn("text-sm font-medium", netProfit >= 0 ? "text-[#6255fd]" : "text-rose-700")}>Net Profit</span>
              </div>
              <span className={cn("text-2xl font-bold", netProfit >= 0 ? "text-[#6255fd]" : "text-rose-600")}>
                {netProfit >= 0 ? '+' : '-'}£{Math.abs(netProfit).toLocaleString()}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Category Spending */}
        <Card className="border-0 shadow-lg rounded-[2rem] bg-white overflow-hidden">
          <div className="h-1 bg-gradient-to-r from-emerald-500 to-teal-500" />
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-emerald-500/10 rounded-xl">
                <PieChart className="h-5 w-5 text-emerald-600" />
              </div>
              <CardTitle className="text-xl font-bold text-gray-900">Category Spending</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {categorySpending.length === 0 ? (
              <div className="text-center py-8">
                <div className="w-16 h-16 mx-auto bg-gray-100 rounded-full flex items-center justify-center mb-3">
                  <PieChart className="h-8 w-8 text-gray-400" />
                </div>
                <p className="text-gray-500">No spending data</p>
              </div>
            ) : (
              categorySpending.map((cat, i) => (
                <div key={i} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-4 h-4 rounded-full ring-2 ring-white shadow-sm"
                        style={{ backgroundColor: cat.color }}
                      />
                      <span className="font-medium text-gray-900">{cat.category}</span>
                    </div>
                    <div className="text-right">
                      <span className="font-bold text-gray-900">£{cat.spent.toLocaleString()}</span>
                      {cat.budget > 0 && (
                        <span className="text-sm text-gray-400 ml-2">
                          / £{cat.budget.toLocaleString()}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        backgroundColor: cat.color,
                        width: `£{(cat.spent / maxCategorySpent) * 100}%`
                      }}
                    />
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* Vendor Spending */}
        <Card className="border-0 shadow-lg rounded-[2rem] bg-white overflow-hidden">
          <div className="h-1 bg-gradient-to-r from-amber-500 to-orange-500" />
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-amber-500/10 rounded-xl">
                <Users className="h-5 w-5 text-amber-600" />
              </div>
              <CardTitle className="text-xl font-bold text-gray-900">Top Vendors</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {vendorSpending.length === 0 ? (
              <div className="text-center py-8">
                <div className="w-16 h-16 mx-auto bg-gray-100 rounded-full flex items-center justify-center mb-3">
                  <Users className="h-8 w-8 text-gray-400" />
                </div>
                <p className="text-gray-500">No vendor data</p>
              </div>
            ) : (
              vendorSpending.map((v, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between p-4 rounded-xl bg-gray-50 hover:bg-amber-50/50 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white font-bold shadow-md">
                      {i + 1}
                    </div>
                    <span className="font-medium text-gray-900">{v.vendor}</span>
                  </div>
                  <span className="font-bold text-gray-900">£{v.amount.toLocaleString()}</span>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>

  );
}
