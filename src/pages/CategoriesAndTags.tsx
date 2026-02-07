import { useState } from 'react';

import { useBusinessContext } from '@/contexts/BusinessContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Plus, Edit2, Trash2, Tags, FolderOpen, Sparkles } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

const colorOptions = [
  '#3b82f6', '#10b981', '#ef4444', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16'
];

export default function CategoriesAndTags() {
  const { currentBusiness, categories, tags, addCategory, addTag, updateCategory, updateTag, deleteCategory, deleteTag } = useBusinessContext();
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryColor, setNewCategoryColor] = useState(colorOptions[0]);
  const [newCategoryBudget, setNewCategoryBudget] = useState('');
  const [newTagName, setNewTagName] = useState('');
  const [newTagColor, setNewTagColor] = useState(colorOptions[0]);
  const [categoryDialogOpen, setCategoryDialogOpen] = useState(false);
  const [tagDialogOpen, setTagDialogOpen] = useState(false);

  const businessCategories = categories.filter(c => c.businessId === currentBusiness?.id);
  const businessTags = tags.filter(t => t.businessId === currentBusiness?.id);

  const handleAddCategory = () => {
    if (!newCategoryName.trim()) {
      toast({ title: 'Error', description: 'Category name is required', variant: 'destructive' });
      return;
    }

    addCategory({
      businessId: currentBusiness!.id,
      name: newCategoryName,
      color: newCategoryColor,
      budgetMonthly: newCategoryBudget ? parseFloat(newCategoryBudget) : undefined,
    });

    setNewCategoryName('');
    setNewCategoryBudget('');
    setCategoryDialogOpen(false);
    toast({ title: 'Category Added', description: `${newCategoryName} created successfully` });
  };

  const handleAddTag = () => {
    if (!newTagName.trim()) {
      toast({ title: 'Error', description: 'Tag name is required', variant: 'destructive' });
      return;
    }

    addTag({
      businessId: currentBusiness!.id,
      name: newTagName,
      color: newTagColor,
    });

    setNewTagName('');
    setTagDialogOpen(false);
    toast({ title: 'Tag Added', description: `${newTagName} created successfully` });
  };

  const handleDeleteCategory = (id: string, name: string) => {
    deleteCategory(id);
    toast({ title: 'Category Deleted', description: `${name} has been removed` });
  };

  const handleDeleteTag = (id: string, name: string) => {
    deleteTag(id);
    toast({ title: 'Tag Deleted', description: `${name} has been removed` });
  };

  return (

    <div className="max-w-5xl mx-auto space-y-6 pb-8">
      {/* Header Section with Gradient */}
      <div className="relative overflow-hidden rounded-[2rem] bg-[#6255fd] p-8 text-white shadow-xl">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full blur-2xl translate-y-1/2 -translate-x-1/2" />

        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="p-4 bg-white/20 backdrop-blur-sm rounded-[2rem]">
              <Tags className="h-8 w-8" />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Categories & Tags</h1>
              <p className="text-white/80 mt-1">Organize expenses for {currentBusiness?.name}</p>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="flex flex-wrap gap-3 w-full md:w-auto">
            <div className="flex-1 md:flex-none bg-white/10 backdrop-blur-sm rounded-xl px-4 py-3 border border-white/20 min-w-[120px]">
              <p className="text-2xl font-bold">{businessCategories.length}</p>
              <p className="text-xs text-white/70">Categories</p>
            </div>
            <div className="flex-1 md:flex-none bg-white/10 backdrop-blur-sm rounded-xl px-4 py-3 border border-white/20 min-w-[120px]">
              <p className="text-2xl font-bold">{businessTags.length}</p>
              <p className="text-xs text-white/70">Tags</p>
            </div>
          </div>
        </div>
      </div>

      <Tabs defaultValue="categories" className="space-y-6">
        <TabsList className="bg-white border-2 border-gray-200 p-1.5 rounded-xl shadow-sm w-full sm:w-auto flex h-auto">
          <TabsTrigger
            value="categories"
            className="flex-1 sm:flex-none gap-2 px-6 py-2 rounded-lg data-[state=active]:bg-[#6255fd] data-[state=active]:text-white data-[state=active]:shadow-md transition-all"
          >
            <FolderOpen className="h-4 w-4" />
            Categories
          </TabsTrigger>
          <TabsTrigger
            value="tags"
            className="flex-1 sm:flex-none gap-2 px-6 py-2 rounded-lg data-[state=active]:bg-[#6255fd] data-[state=active]:text-white data-[state=active]:shadow-md transition-all"
          >
            <Tags className="h-4 w-4" />
            Tags
          </TabsTrigger>
        </TabsList>

        <TabsContent value="categories">
          <Card className="border-0 shadow-lg rounded-[2rem] bg-white overflow-hidden">
            <div className="h-1 bg-gradient-to-r from-[#6255fd] via-purple-500 to-pink-500" />
            <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-[#6255fd]/10 rounded-xl">
                  <FolderOpen className="h-5 w-5 text-[#6255fd]" />
                </div>
                <CardTitle className="text-xl font-bold text-gray-900">Categories</CardTitle>
              </div>
              <Dialog open={categoryDialogOpen} onOpenChange={setCategoryDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="w-full sm:w-auto gap-2 bg-gradient-to-r from-[#6255fd] to-purple-600 hover:from-[#5347e0] hover:to-purple-700 rounded-xl shadow-lg shadow-[#6255fd]/30">
                    <Plus className="h-4 w-4" />
                    Add Category
                  </Button>
                </DialogTrigger>
                <DialogContent className="rounded-[2rem]">
                  <DialogHeader>
                    <DialogTitle className="text-xl font-bold">Add New Category</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-5 py-4">
                    <div className="space-y-2">
                      <Label className="text-sm font-semibold text-gray-700">Name</Label>
                      <Input
                        placeholder="Category name"
                        value={newCategoryName}
                        onChange={(e) => setNewCategoryName(e.target.value)}
                        className="h-12 border-2 border-gray-200 rounded-xl bg-white"
                      />
                    </div>
                    <div className="space-y-3">
                      <Label className="text-sm font-semibold text-gray-700">Color</Label>
                      <div className="flex gap-3">
                        {colorOptions.map((color) => (
                          <button
                            key={color}
                            className={cn(
                              "w-10 h-10 rounded-xl border-2 transition-all duration-300 shadow-sm hover:scale-110",
                              newCategoryColor === color
                                ? 'border-gray-900 scale-110 ring-2 ring-gray-900/20'
                                : 'border-transparent hover:border-gray-300'
                            )}
                            style={{ backgroundColor: color }}
                            onClick={() => setNewCategoryColor(color)}
                          />
                        ))}
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-sm font-semibold text-gray-700">Monthly Budget (Optional)</Label>
                      <div className="relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-semibold">$</span>
                        <Input
                          type="number"
                          placeholder="0.00"
                          value={newCategoryBudget}
                          onChange={(e) => setNewCategoryBudget(e.target.value)}
                          className="h-12 pl-8 border-2 border-gray-200 rounded-xl bg-white"
                        />
                      </div>
                    </div>
                  </div>
                  <DialogFooter className="gap-3">
                    <Button variant="outline" onClick={() => setCategoryDialogOpen(false)} className="rounded-xl">
                      Cancel
                    </Button>
                    <Button onClick={handleAddCategory} className="bg-gradient-to-r from-[#6255fd] to-purple-600 rounded-xl">
                      Add Category
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </CardHeader>
            <CardContent>
              {businessCategories.length === 0 ? (
                <div className="text-center py-12">
                  <div className="w-20 h-20 mx-auto bg-gray-100 rounded-full flex items-center justify-center mb-4">
                    <FolderOpen className="h-10 w-10 text-gray-400" />
                  </div>
                  <p className="text-gray-500 font-medium">No categories yet</p>
                  <p className="text-sm text-gray-400 mt-1">Create one to organize your expenses</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {businessCategories.map((category) => (
                    <div
                      key={category.id}
                      className="group p-5 rounded-[2rem] border-2 border-gray-100 bg-white hover:border-[#6255fd]/30 hover:shadow-lg transition-all duration-300"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-4">
                          <div
                            className="w-12 h-12 rounded-xl shadow-inner flex items-center justify-center"
                            style={{ backgroundColor: category.color + '20' }}
                          >
                            <div
                              className="w-6 h-6 rounded-lg"
                              style={{ backgroundColor: category.color }}
                            />
                          </div>
                          <div>
                            <h3 className="font-bold text-gray-900">{category.name}</h3>
                            {category.budgetMonthly && (
                              <p className="text-sm text-gray-500 flex items-center gap-1 mt-0.5">
                                <Sparkles className="h-3 w-3" />
                                ${category.budgetMonthly.toLocaleString()}/mo
                              </p>
                            )}
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-9 w-9 opacity-0 group-hover:opacity-100 text-rose-500 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all"
                          onClick={() => handleDeleteCategory(category.id, category.name)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="tags">
          <Card className="border-0 shadow-lg rounded-[2rem] bg-white overflow-hidden">
            <div className="h-1 bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500" />
            <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-amber-500/10 rounded-xl">
                  <Tags className="h-5 w-5 text-amber-600" />
                </div>
                <CardTitle className="text-xl font-bold text-gray-900">Tags</CardTitle>
              </div>
              <Dialog open={tagDialogOpen} onOpenChange={setTagDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="w-full sm:w-auto gap-2 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 rounded-xl shadow-lg shadow-amber-500/30">
                    <Plus className="h-4 w-4" />
                    Add Tag
                  </Button>
                </DialogTrigger>
                <DialogContent className="rounded-[2rem]">
                  <DialogHeader>
                    <DialogTitle className="text-xl font-bold">Add New Tag</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-5 py-4">
                    <div className="space-y-2">
                      <Label className="text-sm font-semibold text-gray-700">Name</Label>
                      <Input
                        placeholder="Tag name"
                        value={newTagName}
                        onChange={(e) => setNewTagName(e.target.value)}
                        className="h-12 border-2 border-gray-200 rounded-xl bg-white"
                      />
                    </div>
                    <div className="space-y-3">
                      <Label className="text-sm font-semibold text-gray-700">Color</Label>
                      <div className="flex gap-3">
                        {colorOptions.map((color) => (
                          <button
                            key={color}
                            className={cn(
                              "w-10 h-10 rounded-xl border-2 transition-all duration-300 shadow-sm hover:scale-110",
                              newTagColor === color
                                ? 'border-gray-900 scale-110 ring-2 ring-gray-900/20'
                                : 'border-transparent hover:border-gray-300'
                            )}
                            style={{ backgroundColor: color }}
                            onClick={() => setNewTagColor(color)}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                  <DialogFooter className="gap-3">
                    <Button variant="outline" onClick={() => setTagDialogOpen(false)} className="rounded-xl">
                      Cancel
                    </Button>
                    <Button onClick={handleAddTag} className="bg-gradient-to-r from-amber-500 to-orange-500 rounded-xl">
                      Add Tag
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </CardHeader>
            <CardContent>
              {businessTags.length === 0 ? (
                <div className="text-center py-12">
                  <div className="w-20 h-20 mx-auto bg-gray-100 rounded-full flex items-center justify-center mb-4">
                    <Tags className="h-10 w-10 text-gray-400" />
                  </div>
                  <p className="text-gray-500 font-medium">No tags yet</p>
                  <p className="text-sm text-gray-400 mt-1">Create one to label your transactions</p>
                </div>
              ) : (
                <div className="flex flex-wrap gap-3">
                  {businessTags.map((tag) => (
                    <div
                      key={tag.id}
                      className="group flex items-center gap-3 px-5 py-3 rounded-full border-2 border-gray-100 bg-white hover:border-amber-300 hover:shadow-md transition-all duration-300"
                    >
                      <div
                        className="w-4 h-4 rounded-full ring-2 ring-white shadow-sm"
                        style={{ backgroundColor: tag.color }}
                      />
                      <span className="font-medium text-gray-900">{tag.name}</span>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 opacity-0 group-hover:opacity-100 text-rose-500 hover:text-rose-600 hover:bg-rose-50 rounded-full transition-all"
                        onClick={() => handleDeleteTag(tag.id, tag.name)}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>

  );
}
