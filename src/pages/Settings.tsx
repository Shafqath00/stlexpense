
import { useBusinessContext } from '@/contexts/BusinessContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Building2, Bell, Shield, Palette, Database, Settings as SettingsIcon, Save, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function Settings() {
  const { currentBusiness } = useBusinessContext();

  const settingsGroups = [
    {
      title: 'Business Info',
      description: 'Manage your business details',
      icon: Building2,
      color: 'from-blue-500 to-blue-600',
      bgColor: 'bg-blue-500/10',
      content: (
        <div className="space-y-4">
          <div className="space-y-2">
            <Label className="text-sm font-semibold text-gray-700">Business Name</Label>
            <Input
              defaultValue={currentBusiness?.name}
              className="h-12 border-2 border-gray-200 rounded-xl bg-white"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-sm font-semibold text-gray-700">Currency</Label>
            <Input
              defaultValue="USD"
              className="h-12 border-2 border-gray-200 rounded-xl bg-white"
            />
          </div>
        </div>
      ),
    },
    {
      title: 'Notifications',
      description: 'Configure alert preferences',
      icon: Bell,
      color: 'from-amber-500 to-orange-500',
      bgColor: 'bg-amber-500/10',
      content: (
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors">
            <div>
              <p className="font-semibold text-gray-900">Budget Alerts</p>
              <p className="text-sm text-gray-500">Get notified when spending exceeds budget</p>
            </div>
            <Switch defaultChecked className="data-[state=checked]:bg-[#6255fd]" />
          </div>
          <div className="flex items-center justify-between p-4 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors">
            <div>
              <p className="font-semibold text-gray-900">Daily Summary</p>
              <p className="text-sm text-gray-500">Receive daily transaction summary</p>
            </div>
            <Switch className="data-[state=checked]:bg-[#6255fd]" />
          </div>
          <div className="flex items-center justify-between p-4 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors">
            <div>
              <p className="font-semibold text-gray-900">Unusual Activity</p>
              <p className="text-sm text-gray-500">Alert for unusual spending patterns</p>
            </div>
            <Switch defaultChecked className="data-[state=checked]:bg-[#6255fd]" />
          </div>
        </div>
      ),
    },
    {
      title: 'Appearance',
      description: 'Customize the look and feel',
      icon: Palette,
      color: 'from-purple-500 to-pink-500',
      bgColor: 'bg-purple-500/10',
      content: (
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors">
            <div>
              <p className="font-semibold text-gray-900">Dark Mode</p>
              <p className="text-sm text-gray-500">Toggle dark theme</p>
            </div>
            <Switch className="data-[state=checked]:bg-[#6255fd]" />
          </div>
          <div className="flex items-center justify-between p-4 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors">
            <div>
              <p className="font-semibold text-gray-900">Compact View</p>
              <p className="text-sm text-gray-500">Show more content in less space</p>
            </div>
            <Switch className="data-[state=checked]:bg-[#6255fd]" />
          </div>
        </div>
      ),
    },
    {
      title: 'Data Management',
      description: 'Export and backup options',
      icon: Database,
      color: 'from-emerald-500 to-teal-500',
      bgColor: 'bg-emerald-500/10',
      content: (
        <div className="space-y-3">
          <Button
            variant="outline"
            className="w-full h-12 justify-between gap-2 border-2 border-gray-200 rounded-xl hover:bg-gray-50 hover:border-[#6255fd] transition-all group"
          >
            <span>Export All Data (CSV)</span>
            <ChevronRight className="h-4 w-4 text-gray-400 group-hover:text-[#6255fd] transition-colors" />
          </Button>
          <Button
            variant="outline"
            className="w-full h-12 justify-between gap-2 border-2 border-gray-200 rounded-xl hover:bg-gray-50 hover:border-[#6255fd] transition-all group"
          >
            <span>Export All Data (PDF)</span>
            <ChevronRight className="h-4 w-4 text-gray-400 group-hover:text-[#6255fd] transition-colors" />
          </Button>
          <Button
            variant="outline"
            className="w-full h-12 justify-between gap-2 border-2 border-rose-200 rounded-xl text-rose-600 hover:bg-rose-50 hover:border-rose-400 transition-all group"
          >
            <span>Clear All Data</span>
            <ChevronRight className="h-4 w-4 text-rose-400 group-hover:text-rose-600 transition-colors" />
          </Button>
        </div>
      ),
    },
  ];

  return (

    <div className="max-w-4xl mx-auto space-y-6 pb-8">
      {/* Header Section with Gradient */}
      <div className="relative overflow-hidden rounded-[2rem] bg-[#6255fd] p-8 text-white shadow-xl">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full blur-2xl translate-y-1/2 -translate-x-1/2" />

        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center gap-4">
          <div className="p-4 bg-white/20 backdrop-blur-sm rounded-[2rem]">
            <SettingsIcon className="h-8 w-8" />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
            <p className="text-white/80 mt-1">Manage preferences for {currentBusiness?.name}</p>
          </div>
        </div>
      </div>

      {/* Settings Cards */}
      <div className="grid gap-6">
        {settingsGroups.map((group) => (
          <Card
            key={group.title}
            className="border-0 shadow-lg rounded-[2rem] bg-white overflow-hidden hover:shadow-xl transition-shadow"
          >
            <div className={cn("h-1 bg-gradient-to-r", group.color)} />
            <CardHeader className="pb-2">
              <div className="flex items-center gap-4">
                <div className={cn("p-3 rounded-xl", group.bgColor)}>
                  <group.icon className="h-6 w-6 text-gray-700" />
                </div>
                <div>
                  <CardTitle className="text-xl font-bold text-gray-900">{group.title}</CardTitle>
                  <CardDescription className="text-gray-500">{group.description}</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-4">{group.content}</CardContent>
          </Card>
        ))}
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row justify-end gap-4 pt-4">
        <Button
          variant="outline"
          className="h-12 px-6 border-2 border-gray-200 rounded-xl hover:bg-gray-50 transition-all w-full sm:w-auto"
        >
          Cancel
        </Button>
        <Button
          className="h-12 px-8 bg-gradient-to-r from-[#6255fd] to-purple-600 hover:from-[#5347e0] hover:to-purple-700 rounded-xl shadow-lg shadow-[#6255fd]/30 transition-all hover:shadow-xl gap-2 w-full sm:w-auto"
        >
          <Save className="h-4 w-4" />
          Save Changes
        </Button>
      </div>
    </div>

  );
}
