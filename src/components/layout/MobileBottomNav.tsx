import { useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useBusinessContext } from '@/contexts/BusinessContext';
import { cn } from '@/lib/utils';
import {
    LayoutDashboard,
    DollarSign,
    Receipt,
    List,
    MoreHorizontal,
    Settings,
    History,
    Tags,
    FolderOpen,
    ChevronRight,
    X
} from 'lucide-react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';

export function MobileBottomNav() {
    const location = useLocation();
    const navigate = useNavigate();
    const { currentBusiness } = useBusinessContext();
    const [moreOpen, setMoreOpen] = useState(false);

    const navItems = [
        { title: 'Home', url: `/dashboard/${currentBusiness?.id}`, icon: LayoutDashboard },
        { title: 'Sales', url: `/add-sales/${currentBusiness?.id}`, icon: DollarSign },
        { title: 'Expense', url: `/add-expense/${currentBusiness?.id}`, icon: Receipt },
        { title: 'Debts', url: `/debts/${currentBusiness?.id}`, icon: List },
    ];

    const moreItems = [
        { title: 'Transactions', url: `/transactions/${currentBusiness?.id}`, icon: History, description: 'View all transactions' },
        { title: 'Categories', url: `/categories/${currentBusiness?.id}`, icon: FolderOpen, description: 'Manage expense categories' },
        { title: 'Tags', url: `/tags/${currentBusiness?.id}`, icon: Tags, description: 'Manage tags' },
        { title: 'Settings', url: `/settings/${currentBusiness?.id}`, icon: Settings, description: 'App settings' },
    ];

    const handleMoreItemClick = (url: string) => {
        setMoreOpen(false);
        navigate(url);
    };

    return (
        <nav className="fixed bottom-0 left-0 right-0 z-40 lg:hidden bg-white border-t border-gray-200 shadow-lg">
            <div className="flex items-center justify-around h-20 px-2">
                {navItems.map((item) => {
                    const isActive = location.pathname === item.url;
                    return (
                        <NavLink
                            key={item.url}
                            to={item.url}
                            className={cn(
                                "flex flex-col items-center justify-center gap-0.5 py-2 px-3 rounded-xl transition-all duration-200 min-w-[60px]",
                                isActive
                                    ? "text-[#6255fd]"
                                    : "text-gray-400 hover:text-gray-600"
                            )}
                        >
                            <div className={cn(
                                "p-1.5 rounded-xl transition-all duration-200",
                                isActive && "bg-[#6255fd]/10"
                            )}>
                                <item.icon className={cn(
                                    "h-8 w-8 transition-transform",
                                    isActive && "scale-110"
                                )} />
                            </div>
                            <span className={cn(
                                "text-[12px] font-medium",
                                isActive && "font-semibold"
                            )}>
                                {item.title}
                            </span>
                        </NavLink>
                    );
                })}

                {/* More Button with Sheet */}
                <Sheet open={moreOpen} onOpenChange={setMoreOpen}>
                    <SheetTrigger asChild>
                        <button
                            className={cn(
                                "flex flex-col items-center justify-center gap-0.5 py-2 px-3 rounded-xl transition-all duration-200 min-w-[60px]",
                                moreOpen
                                    ? "text-[#6255fd]"
                                    : "text-gray-400 hover:text-gray-600"
                            )}
                        >
                            <div className={cn(
                                "p-1.5 rounded-xl transition-all duration-200",
                                moreOpen && "bg-[#6255fd]/10"
                            )}>
                                <MoreHorizontal className={cn(
                                    "h-8 w-8 transition-transform",
                                    moreOpen && "scale-110"
                                )} />
                            </div>
                            <span className={cn(
                                "text-[12px] font-medium",
                                moreOpen && "font-semibold"
                            )}>
                                More
                            </span>
                        </button>
                    </SheetTrigger>
                    <SheetContent side="bottom" className="rounded-t-3xl pb-safe">
                        <SheetHeader className="pb-4">
                            <SheetTitle className="text-left">More Options</SheetTitle>
                        </SheetHeader>
                        <div className="space-y-2">
                            {moreItems.map((item) => (
                                <button
                                    key={item.url}
                                    onClick={() => handleMoreItemClick(item.url)}
                                    className="w-full flex items-center gap-4 p-4 rounded-xl hover:bg-gray-50 transition-colors text-left"
                                >
                                    <div className="p-2.5 bg-gray-100 rounded-xl">
                                        <item.icon className="h-5 w-5 text-gray-600" />
                                    </div>
                                    <div className="flex-1">
                                        <p className="font-medium text-gray-900">{item.title}</p>
                                        <p className="text-xs text-gray-500">{item.description}</p>
                                    </div>
                                    <ChevronRight className="h-5 w-5 text-gray-400" />
                                </button>
                            ))}
                        </div>
                    </SheetContent>
                </Sheet>
            </div>

            {/* Safe area padding for devices with home indicator */}
            <div className="h-safe-area-bottom bg-white" />
        </nav>
    );
}
