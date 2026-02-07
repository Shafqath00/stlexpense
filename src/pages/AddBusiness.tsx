import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useBusinessContext } from '@/contexts/BusinessContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Building2, ArrowLeft, Check, Loader2 } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

const colorThemes = [
    { id: 'emerald', name: 'Emerald', class: 'bg-emerald-500' },
    { id: 'blue', name: 'Blue', class: 'bg-blue-500' },
    { id: 'amber', name: 'Amber', class: 'bg-amber-500' },
    { id: 'rose', name: 'Rose', class: 'bg-rose-500' },
    { id: 'purple', name: 'Purple', class: 'bg-purple-500' },
    { id: 'indigo', name: 'Indigo', class: 'bg-indigo-500' },
];

const icons = ['building', 'coffee', 'briefcase', 'store', 'landmark', 'utensils'];

export default function AddBusiness() {
    const { addBusiness } = useBusinessContext();
    const navigate = useNavigate();
    const [name, setName] = useState('');
    const [colorTheme, setColorTheme] = useState('emerald');
    const [icon, setIcon] = useState('building');
    const [saving, setSaving] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim()) return;

        try {
            setSaving(true);
            await addBusiness({
                name,
                colorTheme,
                icon,
            });

            toast({
                title: 'Business Created',
                description: `${name} has been set up successfully.`,
            });
            navigate('/');
        } catch (err) {
            toast({
                title: 'Error',
                description: 'Failed to create business. Please try again.',
                variant: 'destructive',
            });
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
            <div className="w-full max-w-md mb-8 flex justify-start">
                <Button variant="ghost" onClick={() => navigate('/')} className="gap-2">
                    <ArrowLeft className="h-4 w-4" />
                    Back to Picker
                </Button>
            </div>

            <Card className="w-full max-w-md shadow-xl border-none">
                <CardHeader className="space-y-1">
                    {/* <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-4">
                        <Building2 className="h-6 w-6 text-primary" />
                    </div> */}
                    <CardTitle className="text-2xl font-bold">Add New Business</CardTitle>
                    <CardDescription>
                        Create a workspace for your business finances
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-2">
                            <Label htmlFor="name">Business Name</Label>
                            <Input
                                id="name"
                                placeholder="e.g. Sheffield Coffee Co."
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                                className="text-lg"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label>Color Theme</Label>
                            <div className="grid grid-cols-6 gap-2">
                                {colorThemes.map((theme) => (
                                    <button
                                        key={theme.id}
                                        type="button"
                                        onClick={() => setColorTheme(theme.id)}
                                        className={cn(
                                            "w-10 h-10 rounded-full flex items-center justify-center transition-all",
                                            theme.class,
                                            colorTheme === theme.id ? "ring-2 ring-offset-2 ring-primary scale-110" : "opacity-70 hover:opacity-100"
                                        )}
                                        title={theme.name}
                                    >
                                        {colorTheme === theme.id && <Check className="h-4 w-4 text-white" />}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label>Icon</Label>
                            <Select value={icon} onValueChange={setIcon}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {icons.map((ic) => (
                                        <SelectItem key={ic} value={ic}>
                                            {ic.charAt(0).toUpperCase() + ic.slice(1)}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <Button type="submit" className="w-full h-11 text-base" disabled={saving || !name}>
                            {saving ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Creating...
                                </>
                            ) : (
                                'Create Business'
                            )}
                        </Button>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}
