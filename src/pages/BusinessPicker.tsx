import { useBusinessContext } from '@/contexts/BusinessContext';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ArrowRight, TrendingUp, Bell, User, Plus, Loader2, HandCoins } from 'lucide-react';
import { cn } from '@/lib/utils';
import { getAllDebts } from '@/apis';
import { useEffect, useState } from 'react';
import { Debt } from '@/lib/types';

const businessStyles: Record<string, { gradient: string; bg: string; shadow: string; border: string }> = {
  emerald: {
    gradient: 'from-emerald-400 to-emerald-600',
    bg: 'bg-emerald-500/5',
    shadow: 'shadow-emerald-500/20',
    border: 'border-emerald-200/50'
  },
  blue: {
    gradient: 'from-blue-400 to-blue-600',
    bg: 'bg-blue-500/5',
    shadow: 'shadow-blue-500/20',
    border: 'border-blue-200/50'
  },
  amber: {
    gradient: 'from-amber-400 to-amber-600',
    bg: 'bg-amber-500/5',
    shadow: 'shadow-amber-500/20',
    border: 'border-amber-200/50'
  },
  rose: {
    gradient: 'from-rose-400 to-rose-600',
    bg: 'bg-rose-500/5',
    shadow: 'shadow-rose-500/20',
    border: 'border-rose-200/50'
  }
};

export default function BusinessPicker() {
  const { businesses, setCurrentBusiness, sales, expenses, loading } = useBusinessContext();
  const navigate = useNavigate();
  const [allDebts, setAllDebts] = useState<Debt[]>([]);

  useEffect(() => {
    getAllDebts().then(setAllDebts).catch(console.error);
  }, []);

  const getDebtSummary = (businessId: string) => {
    const owed = allDebts.filter(d => d.fromBusinessId === businessId).reduce((sum, d) => sum + d.amount, 0);
    const receivable = allDebts.filter(d => d.toBusinessId === businessId).reduce((sum, d) => sum + d.amount, 0);
    const topDebt = allDebts.filter(d => d.fromBusinessId === businessId).sort((a, b) => b.amount - a.amount)[0];
    return { owed, receivable, topDebt };
  };

  const handleSelectBusiness = (business: typeof businesses[0]) => {
    setCurrentBusiness(business);
    navigate(`/dashboard/${business.id}`);
  };

  return (
    <div className="min-h-screen bg-[#fafafa] relative overflow-hidden font-sans selection:bg-primary/20">
      {/* Premium Background Mesh Gradients */}
      <div className="fixed inset-0 z-0 opacity-40 pointer-events-none">
        <div className="absolute top-0 left-0 w-[1000px] h-[1000px] bg-blue-200/30 rounded-full blur-[120px] mix-blend-multiply animate-blob" />
        <div className="absolute top-0 right-0 w-[1000px] h-[1000px] bg-purple-200/30 rounded-full blur-[120px] mix-blend-multiply animate-blob animation-delay-2000" />
        <div className="absolute -bottom-32 left-1/2 w-[800px] h-[800px] bg-indigo-200/30 rounded-full blur-[120px] mix-blend-multiply animate-blob animation-delay-4000" />
      </div>

      <header className="fixed top-0 inset-x-0 h-20 bg-white/70 backdrop-blur-xl border-b border-white/20 z-50 flex items-center justify-between px-4 sm:px-8 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-gradient-to-br from-gray-900 to-gray-700 rounded-xl flex items-center justify-center shadow-lg shadow-gray-900/20">
            <TrendingUp className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-gray-900 tracking-tight">Financial Dashboard</h1>
            <p className="text-xs text-gray-500 font-medium">Multi-Business Manager</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {/* <Button variant="ghost" size="icon" className="rounded-full hover:bg-black/5 text-gray-500 hover:text-gray-900">
            <Bell className="h-5 w-5" />
          </Button> */}
          {/* <div className="w-px h-6 bg-gray-200 mx-1" /> */}
          <Button variant="ghost" size="icon" className="rounded-full hover:bg-black/5 text-gray-500 hover:text-gray-900">
            <User className="h-5 w-5" />
          </Button>
        </div>
      </header>

      <main className="relative z-10 container max-w-7xl mx-auto pt-32 pb-20 px-4 sm:px-8">
        <div className="text-center mb-16 max-w-2xl mx-auto space-y-4">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-100 text-blue-600 text-xs font-bold uppercase tracking-wider mb-2">
            Workspace Selection
          </span>
          <h2 className="text-5xl md:text-6xl font-bold text-gray-900 tracking-tight">
            Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">Businesses</span>
          </h2>
          <p className="text-lg text-gray-500 font-medium leading-relaxed">
            Select a workspace to view performance, manage transactions, and access detailed financial reports.
          </p>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center min-h-[40vh] animate-in fade-in duration-500">
            <div className="relative">
              <div className="absolute inset-0 bg-blue-500/20 blur-xl rounded-full" />
              <Loader2 className="h-12 w-12 text-blue-600 animate-spin relative z-10" />
            </div>
            <p className="mt-6 text-gray-500 font-medium animate-pulse">Loading workspaces...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2  gap-8">
            {businesses.map((business) => {
              const stats = business.stats || { sales: 0, expenses: 0, profit: 0 };
              const style = businessStyles[business.colorTheme];

              return (
                <div
                  key={business.id}
                  onClick={() => handleSelectBusiness(business)}
                  className={cn(
                    "group relative cursor-pointer rounded-[2rem] bg-white/60 backdrop-blur-xl  transition-all duration-300 hover:-translate-y-2",
                  )}
                >
                  <div className="absolute inset-x-8 -bottom-4 h-10 rounded-[2rem] bg-current opacity-20 blur-xl transition-opacity group-hover:opacity-40" />

                  <div className="relative h-full bg-white/50 rounded-[1.75rem] p-6 overflow-hidden border border-white/50">
                    {/* Top Gradient Line */}
                    <div className={cn(
                      "absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r opacity-0 group-hover:opacity-100 transition-opacity duration-300",

                    )} />

                    {/* Header */}
                    <div className="flex items-start justify-between mb-8">
                      <div className="flex items-center gap-4">
                        {/* Icon */}
                        {/* <div className={cn(
                        "w-14 h-14 rounded-2xl flex items-center justify-center text-2xl shadow-lg transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3",
                        "bg-white border text-gray-700",
                        style.border
                      )}>
                        {business.icon}
                      </div> */}

                        <div className="space-y-1">
                          <h3 className="text-xl font-bold text-gray-900 group-hover:text-current transition-colors duration-300">
                            {business.name}
                          </h3>
                          <div className="flex items-center gap-2 text-xs font-medium text-gray-400">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            Active Workspace
                          </div>
                        </div>
                      </div>

                      <div className="w-10 h-10 rounded-full border border-gray-100 bg-white flex items-center justify-center text-gray-300 transition-all duration-300 group-hover:border-transparent group-hover:bg-gray-900 group-hover:text-white group-hover:shadow-lg group-hover:scale-110">
                        <ArrowRight className="w-4 h-4" />
                      </div>
                    </div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-3 gap-3">
                      <div className="p-3 rounded-2xl bg-white/50 border border-white/60 shadow-sm backdrop-blur-sm">
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Sales</p>
                        <p className="text-sm font-bold text-gray-900">£{stats.sales.toLocaleString()}</p>
                      </div>
                      <div className="p-3 rounded-2xl bg-white/50 border border-white/60 shadow-sm backdrop-blur-sm">
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Expenses</p>
                        <p className="text-sm font-bold text-gray-900">£{stats.expenses.toLocaleString()}</p>
                      </div>
                      <div className={cn(
                        "p-3 rounded-2xl border shadow-sm backdrop-blur-sm",
                        stats.profit >= 0 ? "bg-emerald-50/50 border-emerald-100/50" : "bg-red-50/50 border-red-100/50"
                      )}>
                        <p className={cn(
                          "text-[10px] font-bold uppercase tracking-wider mb-1",
                          stats.profit >= 0 ? "text-emerald-600/70" : "text-red-600/70"
                        )}>Profit</p>
                        <p className={cn(
                          "text-sm font-bold",
                          stats.profit >= 0 ? "text-emerald-700" : "text-red-700"
                        )}>£{stats.profit.toLocaleString()}</p>
                      </div>
                    </div>

                    {/* Debt Info */}
                    {(() => {
                      const debtInfo = getDebtSummary(business.id);
                      if (debtInfo.owed > 0 || debtInfo.receivable > 0) {
                        return (
                          <div className="mt-3 p-3 rounded-2xl bg-amber-50/50 border border-amber-100/50 shadow-sm">
                            <div className="flex items-center gap-2 mb-2">
                              <HandCoins className="h-3.5 w-3.5 text-amber-600" />
                              <span className="text-[10px] font-bold text-amber-600 uppercase tracking-wider">Inter-Company Debts</span>
                            </div>
                            <div className="flex justify-between text-xs">
                              {debtInfo.owed > 0 && (
                                <span className="text-red-600 font-semibold">Owes: £{debtInfo.owed.toLocaleString()}</span>
                              )}
                              {debtInfo.receivable > 0 && (
                                <span className="text-emerald-600 font-semibold">Owed: £{debtInfo.receivable.toLocaleString()}</span>
                              )}
                            </div>
                            {debtInfo.topDebt && (
                              <p className="text-[10px] text-gray-500 mt-1">
                                Owes £{debtInfo.topDebt.amount.toLocaleString()} to {businesses.find(b => b.id === debtInfo.topDebt!.toBusinessId)?.name || 'Unknown'}
                              </p>
                            )}
                          </div>
                        );
                      }
                      return null;
                    })()}
                  </div>
                </div>
              );
            })}

            {/* Add New Business Card */}
            <div
              onClick={() => navigate('/add-business')}
              className="group relative cursor-pointer rounded-[2rem] border-2 border-dashed border-gray-200/60 bg-white/30 backdrop-blur-sm flex flex-col items-center justify-center p-8 transition-all duration-300 hover:border-blue-400/50 hover:bg-blue-50/30 hover:shadow-lg hover:-translate-y-1 min-h-[280px]"
            >
              <div className="w-16 h-16 rounded-full bg-white shadow-sm flex items-center justify-center mb-6 group-hover:scale-110 group-hover:shadow-md transition-all duration-300">
                <Plus className="h-6 w-6 text-gray-400 group-hover:text-blue-500 transition-colors" />
              </div>
              <h3 className="text-xl font-bold text-gray-400 group-hover:text-blue-600 transition-colors text-center mb-2">Add New Business</h3>
              <p className="text-sm text-gray-400/80 text-center font-medium max-w-[200px]">Create a new workspace to track another venture</p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
