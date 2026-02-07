import {
  LayoutDashboard,
  DollarSign,
  Receipt,
  FileText,
  Tags,
  Settings,
  List,
  ChevronLeft,
  TrendingUp,
  HandCoins
} from 'lucide-react';
import { NavLink, useLocation } from 'react-router-dom';
import { useBusinessContext } from '@/contexts/BusinessContext';
import { cn } from '@/lib/utils';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { ArrowLeftRight } from 'lucide-react';



export function AppSidebar() {
  const location = useLocation();
  const { currentBusiness, setCurrentBusiness } = useBusinessContext();
  const [collapsed, setCollapsed] = useState(false);

  const navItems = [
    { title: 'Dashboard', url: `/dashboard/${currentBusiness?.id}`, icon: LayoutDashboard },
    { title: 'Add Sales', url: `/add-sales/${currentBusiness?.id}`, icon: DollarSign },
    { title: 'Add Expense', url: `/add-expense/${currentBusiness?.id}`, icon: Receipt },
    { title: 'Transactions', url: `/transactions/${currentBusiness?.id}`, icon: List },
    { title: 'Debts', url: `/debts/${currentBusiness?.id}`, icon: HandCoins },
    { title: 'Reports', url: `/reports/${currentBusiness?.id}`, icon: FileText },
    { title: 'Categories & Tags', url: `/categories/${currentBusiness?.id}`, icon: Tags },
    { title: 'Settings', url: `/settings/${currentBusiness?.id}`, icon: Settings },
  ];

  const businessColors: Record<string, string> = {
    emerald: 'from-emerald-500 to-emerald-600',
    blue: 'from-blue-500 to-blue-600',
    amber: 'from-amber-500 to-amber-600',
    rose: 'from-rose-500 to-rose-600',
  };

  return (
    <aside
      className={cn(
        "relative bg-white border-r border-gray-100 h-full flex flex-col transition-all duration-300 shadow-sm",
        collapsed ? "w-20" : "w-64"
      )}
    >
      {/* Collapse Toggle Button - Fixed to right edge of sidebar */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className={cn(
          "hidden lg:flex absolute top-6 -right-3 z-50 w-6 h-6 bg-white border border-gray-200 rounded-full  items-center justify-center shadow-md hover:shadow-lg transition-all duration-300 hover:bg-gray-50"
        )}
      >
        <ChevronLeft className={cn("h-3 w-3 text-gray-600 transition-transform", collapsed && "rotate-180")} />
      </button>

      {/* Header Section */}
      <div className="p-4 border-b border-gray-100">
        <div className="flex items-center gap-3">
          {/* <div className={cn(
            "w-10 h-10 rounded-xl bg-gradient-to-br flex items-center justify-center text-xl shadow-md shrink-0",
            businessColors[currentBusiness?.colorTheme || 'blue']
          )}>
            <span role="img" aria-label="business icon">{currentBusiness?.icon || '📊'}</span>
          </div> */}
          {!collapsed && (
            <div className="overflow-hidden">
              <h2 className="font-bold text-gray-900 text-4xl md:text-2xl truncate">
                {currentBusiness?.name || 'Financial'}
              </h2>
              <p className="text-md text-gray-400 font-medium">Dashboard</p>
            </div>
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3 space-y-1.5 overflow-y-auto overflow-x-hidden">
        {navItems.map((item) => {
          const isActive = location.pathname === item.url;
          return (
            <NavLink
              key={item.url}
              to={item.url}
              className={cn(
                "group flex items-center gap-3 px-3 py-3 rounded-xl font-medium transition-all duration-300 relative",
                collapsed && "justify-center px-0",
                isActive
                  ? "bg-[#6255fd] text-white shadow-lg shadow-[#6255fd]/30"
                  : "text-gray-500 hover:bg-gray-50 hover:text-[#6255fd]"
              )}
            >
              {/* Active Indicator */}
              {isActive && !collapsed && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-white rounded-r-full" />
              )}

              <item.icon className={cn(
                "h-5 w-5 shrink-0 transition-transform duration-300",
                isActive ? "scale-110" : "group-hover:scale-110"
              )} />

              {!collapsed && (
                <span className="text-xl md:text-sm font-bold">{item.title}</span>
              )}

              {/* Tooltip for collapsed state */}
              {collapsed && (
                <div className="absolute left-full ml-3 px-3 py-2 bg-gray-900 text-white text-sm rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 whitespace-nowrap z-50 shadow-xl">
                  {item.title}
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-1 w-2 h-2 bg-gray-900 rotate-45" />
                </div>
              )}
            </NavLink>
          );
        })}
      </nav>
      

      {/* Footer Section */}
      <div className="p-3 border-t border-gray-100">
        <Button
                variant="ghost"
                size="sm"
                onClick={() => setCurrentBusiness(null)}
                className="gap-2 text-gray-500 hover:text-blue-600 mr-2"
              >
                <ArrowLeftRight className="h-4 w-4" />
                <span className="inline font-bold text-xl">Switch Business</span>
              </Button>
        {/* App Branding */}
        {/* {!collapsed && (
          <div className="mt-4 p-3 bg-gradient-to-r from-[#6255fd]/5 to-purple-500/5 rounded-xl">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-[#6255fd] to-purple-600 rounded-lg flex items-center justify-center shadow-md">
                <TrendingUp className="h-4 w-4 text-white" />
              </div>
              <div>
                <p className="text-xs font-bold text-gray-900">Four of a Kind</p>
                <p className="text-[10px] text-gray-400">Finance Tracker</p>
              </div>
            </div>
          </div>
        )} */}
      </div>
    </aside>
  );
}
