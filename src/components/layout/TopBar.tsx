import { Bell, Download, Search, User, ArrowLeftRight, Menu } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useBusinessContext } from '@/contexts/BusinessContext';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { DateRangeOption } from '@/lib/types';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

interface TopBarProps {
  onMenuClick?: () => void;
}

export function TopBar({ onMenuClick }: TopBarProps) {
  const { currentBusiness, dateRangeOption, setDateRangeOption, setCurrentBusiness } = useBusinessContext();

  const dateOptions: { value: DateRangeOption; label: string }[] = [
    { value: 'today', label: 'Today' },
    { value: 'week', label: 'This Week' },
    { value: 'month', label: 'This Month' },
    { value: 'quarter', label: 'This Quarter' },
    { value: 'year', label: 'This Year' },
  ];

  return (
    <header className="h-14 lg:h-16 bg-white border-b px-3 sm:px-4 lg:px-6 flex items-center justify-between">
      <div className="flex items-center gap-2 sm:gap-4">
        {/* Mobile Menu Button */}
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 -ml-1 rounded-lg hover:bg-gray-100 transition-colors"
          aria-label="Open menu"
        >
          <Menu className="h-8 w-8 text-gray-600" />
        </button>

        <h1 className="text-xl sm:text-xl lg:text-2xl font-bold text-foreground truncate max-w-[120px] sm:max-w-none">
          {currentBusiness?.name || 'Dashboard'}
        </h1>
        <div className="hidden md:flex relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
          <Input
            placeholder="Search transactions..."
            className="pl-10 w-[500px] rounded-[2rem] bg-white active:outline-none active:border-none"
          />
        </div>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-3">
        {/* <Button
          variant="ghost"
          size="sm"
          onClick={() => setCurrentBusiness(null)}
          className="gap-2 text-gray-500 hover:text-blue-600 mr-2"
        >
          <ArrowLeftRight className="h-4 w-4" />
          <span className="hidden sm:inline">Switch Business</span>
        </Button> */}

        <Select
          value={dateRangeOption}
          onValueChange={(v) => setDateRangeOption(v as DateRangeOption)}
        >
          <SelectTrigger className="w-36 bg-white rounded-[2rem]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="rounded-[1rem] bg-white">
            {dateOptions.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* <Button variant="outline" size="icon" className="bg-background">
          <Download className="h-4 w-4" />
        </Button> */}

        {/* <Button variant="outline" size="icon" className="bg-background relative">
          <Bell className="h-4 w-4" />
          <span className="absolute -top-1 -right-1 h-4 w-4 bg-destructive text-destructive-foreground text-xs rounded-full flex items-center justify-center">
            2
          </span>
        </Button> */}

        <Avatar className="h-9 w-9">
          <AvatarFallback className="bg-black text-white">
            <User className="h-4 w-4" />
          </AvatarFallback>
        </Avatar>
      </div>
    </header>
  );
}
