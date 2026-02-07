import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { Business, Sale, Expense, Category, Tag, DateRange, DateRangeOption, Debt, DebtTransaction } from '@/lib/types';
import { startOfDay, endOfDay, startOfWeek, endOfWeek, startOfMonth, endOfMonth, startOfQuarter, endOfQuarter, startOfYear, endOfYear, format } from 'date-fns';
import * as api from '@/apis';

interface BusinessContextType {
  // State
  currentBusiness: Business | null;
  setCurrentBusiness: (business: Business | null) => void;
  businesses: Business[];
  sales: Sale[];
  expenses: Expense[];
  categories: Category[];
  tags: Tag[];
  debts: Debt[];
  debtsOwed: Debt[];
  debtsReceivable: Debt[];
  debtTransactions: DebtTransaction[];
  loading: boolean;
  isInitialized: boolean;
  error: string | null;

  // Date range
  dateRangeOption: DateRangeOption;
  setDateRangeOption: (option: DateRangeOption) => void;
  dateRange: DateRange;
  setDateRange: (range: DateRange) => void;
  getDateRange: () => DateRange;

  // Data operations
  addBusiness: (business: Omit<Business, 'id' | 'createdAt' | 'updatedAt' | 'stats'>) => Promise<void>;
  addSale: (sale: Omit<Sale, 'id' | 'createdAt' | 'createdBy'>) => Promise<void>;
  updateSale: (id: string, updates: Partial<Sale>) => Promise<void>;
  deleteSale: (id: string) => Promise<void>;
  addExpense: (expense: Omit<Expense, 'id' | 'createdAt' | 'createdBy'>) => Promise<void>;
  updateExpense: (id: string, updates: Partial<Expense>) => Promise<void>;
  deleteExpense: (id: string) => Promise<void>;
  addCategory: (category: Omit<Category, 'id'>) => Promise<void>;
  addTag: (tag: Omit<Tag, 'id'>) => Promise<void>;
  updateCategory: (id: string, updates: Partial<Category>) => Promise<void>;
  updateTag: (id: string, updates: Partial<Tag>) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;
  deleteTag: (id: string) => Promise<void>;

  // Debt operations
  addDebt: (debt: Omit<Debt, 'id' | 'createdAt' | 'updatedAt' | 'direction'>) => Promise<void>;
  updateDebt: (id: string, updates: Partial<Debt>) => Promise<void>;
  deleteDebt: (id: string) => Promise<void>;
  refreshDebts: () => Promise<void>;
  refreshDebtTransactions: () => Promise<void>;

  // Refresh data
  refreshData: () => Promise<void>;
}

const BusinessContext = createContext<BusinessContextType | undefined>(undefined);

export const useBusinessContext = () => {
  const context = useContext(BusinessContext);
  if (!context) {
    throw new Error('useBusinessContext must be used within a BusinessProvider');
  }
  return context;
};

export const BusinessProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentBusiness, setCurrentBusiness] = useState<Business | null>(null);
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [loading, setLoading] = useState(true);
  const [isInitialized, setIsInitialized] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [debts, setDebts] = useState<Debt[]>([]);
  const [debtsOwed, setDebtsOwed] = useState<Debt[]>([]);
  const [debtsReceivable, setDebtsReceivable] = useState<Debt[]>([]);
  const [debtTransactions, setDebtTransactions] = useState<DebtTransaction[]>([]);

  const [dateRangeOption, setDateRangeOption] = useState<DateRangeOption>('month');
  const [dateRange, setDateRange] = useState<DateRange>({
    from: startOfMonth(new Date()),
    to: endOfMonth(new Date()),
  });

  const handleSetCurrentBusiness = (business: Business | null) => {
    setCurrentBusiness(business);
    if (business) {
      localStorage.setItem('selectedBusinessId', business.id);
    } else {
      localStorage.removeItem('selectedBusinessId');
    }
  };

  const getDateRange = useCallback((): DateRange => {
    const now = new Date();
    switch (dateRangeOption) {
      case 'today':
        return { from: startOfDay(now), to: endOfDay(now) };
      case 'week':
        return { from: startOfWeek(now), to: endOfWeek(now) };
      case 'month':
        return { from: startOfMonth(now), to: endOfMonth(now) };
      case 'quarter':
        return { from: startOfQuarter(now), to: endOfQuarter(now) };
      case 'year':
        return { from: startOfYear(now), to: endOfYear(now) };
      case 'custom':
        return dateRange;
      default:
        return { from: startOfMonth(now), to: endOfMonth(now) };
    }
  }, [dateRangeOption, dateRange]);

  // Fetch businesses on mount
  useEffect(() => {
    const fetchBusinesses = async () => {
      try {
        setLoading(true);
        const data = await api.getBusinesses();
        setBusinesses(data);
        setBusinesses(data);

        // Try to restore from localStorage
        const storedId = localStorage.getItem('selectedBusinessId');
        const restoredBusiness = data.find(b => b.id === storedId);

        if (restoredBusiness) {
          setCurrentBusiness(restoredBusiness);
        } else if (data.length > 0 && !currentBusiness) {
          setCurrentBusiness(data[0]);
        }
      } catch (err) {
        console.error('Failed to fetch businesses:', err);
        setError('Failed to load businesses');
      } finally {
        setLoading(false);
        setIsInitialized(true);
      }
    };
    fetchBusinesses();
  }, []);

  // Fetch business data when current business changes
  const refreshData = useCallback(async () => {
    if (!currentBusiness) return;

    try {
      setLoading(true);
      setError(null);

      const { from, to } = getDateRange();
      const startDate = format(from, 'yyyy-MM-dd');
      const endDate = format(to, 'yyyy-MM-dd');

      const [salesData, expensesData, categoriesData, tagsData] = await Promise.all([
        api.getSales(currentBusiness.id, { startDate, endDate }),
        api.getExpenses(currentBusiness.id, { startDate, endDate }),
        api.getCategories(currentBusiness.id),
        api.getTags(currentBusiness.id),
      ]);

      setSales(salesData);
      setExpenses(expensesData);
      setCategories(categoriesData);
      setTags(tagsData);

      // Fetch debts separately
      try {
        const debtsData = await api.getDebts(currentBusiness.id);
        setDebts(debtsData.all);
        setDebtsOwed(debtsData.owed);
        setDebtsReceivable(debtsData.receivable);
      } catch (debtErr) {
        console.error('Failed to fetch debts:', debtErr);
        // Don't fail the whole refresh for debts
      }
    } catch (err) {
      console.error('Failed to fetch data:', err);
      setError('Failed to load data');
    } finally {
      setLoading(false);
    }
  }, [currentBusiness, getDateRange]);

  // Refresh data when business or date range changes
  useEffect(() => {
    refreshData();
  }, [currentBusiness, dateRangeOption, refreshData]);

  // CRUD Operations
  const addBusiness = async (business: Omit<Business, 'id' | 'createdAt' | 'updatedAt' | 'stats'>) => {
    try {
      const newBusiness = await api.createBusiness(business);
      setBusinesses(prev => [...prev, newBusiness]);
    } catch (err) {
      console.error('Failed to add business:', err);
      throw err;
    }
  };

  const addSale = async (sale: Omit<Sale, 'id' | 'createdAt' | 'createdBy'>) => {
    if (!currentBusiness) return;
    try {
      const newSale = await api.createSale(currentBusiness.id, {
        ...sale,
        createdBy: 'user-1', // TODO: Get from auth context
      });
      setSales(prev => [...prev, newSale]);
    } catch (err) {
      console.error('Failed to add sale:', err);
      throw err;
    }
  };

  const updateSaleFn = async (id: string, updates: Partial<Sale>) => {
    if (!currentBusiness) return;
    try {
      await api.updateSale(currentBusiness.id, id, updates);
      setSales(prev => prev.map(s => s.id === id ? { ...s, ...updates } : s));
    } catch (err) {
      console.error('Failed to update sale:', err);
      throw err;
    }
  };

  const deleteSaleFn = async (id: string) => {
    if (!currentBusiness) return;
    try {
      await api.deleteSale(currentBusiness.id, id);
      setSales(prev => prev.filter(s => s.id !== id));
    } catch (err) {
      console.error('Failed to delete sale:', err);
      throw err;
    }
  };

  const addExpense = async (expense: Omit<Expense, 'id' | 'createdAt' | 'createdBy'>) => {
    if (!currentBusiness) return;
    try {
      const newExpense = await api.createExpense(currentBusiness.id, {
        ...expense,
        createdBy: 'user-1', // TODO: Get from auth context
      });
      setExpenses(prev => [...prev, newExpense]);
    } catch (err) {
      console.error('Failed to add expense:', err);
      throw err;
    }
  };

  const updateExpenseFn = async (id: string, updates: Partial<Expense>) => {
    if (!currentBusiness) return;
    try {
      await api.updateExpense(currentBusiness.id, id, updates);
      setExpenses(prev => prev.map(e => e.id === id ? { ...e, ...updates } : e));
    } catch (err) {
      console.error('Failed to update expense:', err);
      throw err;
    }
  };

  const deleteExpenseFn = async (id: string) => {
    if (!currentBusiness) return;
    try {
      await api.deleteExpense(currentBusiness.id, id);
      setExpenses(prev => prev.filter(e => e.id !== id));
    } catch (err) {
      console.error('Failed to delete expense:', err);
      throw err;
    }
  };

  const addCategory = async (category: Omit<Category, 'id'>) => {
    if (!currentBusiness) return;
    try {
      const newCategory = await api.createCategory(currentBusiness.id, category);
      setCategories(prev => [...prev, newCategory]);
    } catch (err) {
      console.error('Failed to add category:', err);
      throw err;
    }
  };

  const addTag = async (tag: Omit<Tag, 'id'>) => {
    if (!currentBusiness) return;
    try {
      const newTag = await api.createTag(currentBusiness.id, tag);
      setTags(prev => [...prev, newTag]);
    } catch (err) {
      console.error('Failed to add tag:', err);
      throw err;
    }
  };

  const updateCategoryFn = async (id: string, updates: Partial<Category>) => {
    if (!currentBusiness) return;
    try {
      await api.updateCategory(currentBusiness.id, id, updates);
      setCategories(prev => prev.map(c => c.id === id ? { ...c, ...updates } : c));
    } catch (err) {
      console.error('Failed to update category:', err);
      throw err;
    }
  };

  const updateTagFn = async (id: string, updates: Partial<Tag>) => {
    if (!currentBusiness) return;
    try {
      await api.updateTag(currentBusiness.id, id, updates);
      setTags(prev => prev.map(t => t.id === id ? { ...t, ...updates } : t));
    } catch (err) {
      console.error('Failed to update tag:', err);
      throw err;
    }
  };

  const deleteCategoryFn = async (id: string) => {
    if (!currentBusiness) return;
    try {
      await api.deleteCategory(currentBusiness.id, id);
      setCategories(prev => prev.filter(c => c.id !== id));
    } catch (err) {
      console.error('Failed to delete category:', err);
      throw err;
    }
  };

  const deleteTagFn = async (id: string) => {
    if (!currentBusiness) return;
    try {
      await api.deleteTag(currentBusiness.id, id);
      setTags(prev => prev.filter(t => t.id !== id));
    } catch (err) {
      console.error('Failed to delete tag:', err);
      throw err;
    }
  };

  // Debt Operations
  const refreshDebts = async () => {
    if (!currentBusiness) return;
    try {
      const debtsData = await api.getDebts(currentBusiness.id);
      setDebts(debtsData.all);
      setDebtsOwed(debtsData.owed);
      setDebtsReceivable(debtsData.receivable);
    } catch (err) {
      console.error('Failed to refresh debts:', err);
    }
  };

  const refreshDebtTransactions = async () => {
    if (!currentBusiness) return;
    try {
      const transactions = await api.getBusinessDebtTransactions(currentBusiness.id);
      setDebtTransactions(transactions);
    } catch (err) {
      console.error('Failed to refresh debt transactions:', err);
    }
  };

  const addDebtFn = async (debt: Omit<Debt, 'id' | 'createdAt' | 'updatedAt' | 'direction'>) => {
    try {
      await api.createDebt(debt);
      await refreshDebts();
      await refreshDebtTransactions();
    } catch (err) {
      console.error('Failed to add debt:', err);
      throw err;
    }
  };

  const updateDebtFn = async (id: string, updates: Partial<Debt>) => {
    try {
      await api.updateDebt(id, updates);
      await refreshDebts();
      await refreshDebtTransactions();
    } catch (err) {
      console.error('Failed to update debt:', err);
      throw err;
    }
  };

  const deleteDebtFn = async (id: string) => {
    try {
      await api.deleteDebt(id);
      await refreshDebts();
      await refreshDebtTransactions();
    } catch (err) {
      console.error('Failed to delete debt:', err);
      throw err;
    }
  };

  return (
    <BusinessContext.Provider
      value={{
        currentBusiness,
        setCurrentBusiness: handleSetCurrentBusiness,
        businesses,
        sales,
        expenses,
        categories,
        tags,
        loading,
        isInitialized,
        error,
        addBusiness,
        addSale,
        updateSale: updateSaleFn,
        deleteSale: deleteSaleFn,
        addExpense,
        updateExpense: updateExpenseFn,
        deleteExpense: deleteExpenseFn,
        addCategory,
        addTag,
        updateCategory: updateCategoryFn,
        updateTag: updateTagFn,
        deleteCategory: deleteCategoryFn,
        deleteTag: deleteTagFn,
        dateRangeOption,
        setDateRangeOption,
        dateRange,
        setDateRange,
        getDateRange,
        refreshData,
        debts,
        debtsOwed,
        debtsReceivable,
        addDebt: addDebtFn,
        updateDebt: updateDebtFn,
        deleteDebt: deleteDebtFn,
        refreshDebts,
        debtTransactions,
        refreshDebtTransactions,
      }}
    >
      {children}
    </BusinessContext.Provider>
  );
};
