import api from '../client';
import { Business, Sale, Expense, Category, Tag, Debt, DebtTransaction } from '@/lib/types';

// API Response types
interface ApiResponse<T> {
    success: boolean;
    data: T;
    error?: string;
}

// ==================== BUSINESSES ====================

export const getBusinesses = async (): Promise<Business[]> => {
    const response: ApiResponse<any> = await api.get('/businesses');
    console.log("Businesses: ", response.data);
    return response.data;
};

export const getBusiness = async (businessId: string): Promise<Business> => {
    const response: ApiResponse<Business> = await api.get(`/businesses/${businessId}`);
    return response.data;
};

export const createBusiness = async (business: Omit<Business, 'id' | 'createdAt' | 'updatedAt' | 'stats'>): Promise<Business> => {
    const response: ApiResponse<Business> = await api.post('/businesses', business);
    return response.data;
};

export const updateBusiness = async (businessId: string, updates: Partial<Business>): Promise<Business> => {
    const response: ApiResponse<Business> = await api.put(`/businesses/${businessId}`, updates);
    return response.data;
};

// ==================== SALES ====================

interface GetSalesParams {
    startDate?: string;
    endDate?: string;
}

export const getSales = async (businessId: string, params?: GetSalesParams): Promise<Sale[]> => {
    const response: ApiResponse<Sale[]> = await api.get(`/sales/${businessId}`, { params });
    return response.data;
};

export const getSale = async (businessId: string, saleId: string): Promise<Sale> => {
    const response: ApiResponse<Sale> = await api.get(`/sales/${businessId}/${saleId}`);
    return response.data;
};

export const createSale = async (businessId: string, sale: Omit<Sale, 'id' | 'createdAt'>): Promise<Sale> => {
    const response: ApiResponse<Sale> = await api.post(`/sales/${businessId}`, sale);
    return response.data;
};

export const updateSale = async (businessId: string, saleId: string, updates: Partial<Sale>): Promise<Sale> => {
    const response: ApiResponse<Sale> = await api.put(`/sales/${businessId}/${saleId}`, updates);
    return response.data;
};

export const deleteSale = async (businessId: string, saleId: string): Promise<void> => {
    await api.delete(`/sales/${businessId}/${saleId}`);
};

// ==================== EXPENSES ====================

interface GetExpensesParams {
    startDate?: string;
    endDate?: string;
    type?: 'expense' | 'purchase';
    categoryId?: string;
}

export const getExpenses = async (businessId: string, params?: GetExpensesParams): Promise<Expense[]> => {
    const response: ApiResponse<Expense[]> = await api.get(`/expenses/${businessId}`, { params });
    return response.data;
};

export const getExpense = async (businessId: string, expenseId: string): Promise<Expense> => {
    const response: ApiResponse<Expense> = await api.get(`/expenses/${businessId}/${expenseId}`);
    return response.data;
};

export const createExpense = async (businessId: string, expense: Omit<Expense, 'id' | 'createdAt'>): Promise<Expense> => {
    const response: ApiResponse<Expense> = await api.post(`/expenses/${businessId}`, expense);
    return response.data;
};

export const updateExpense = async (businessId: string, expenseId: string, updates: Partial<Expense>): Promise<Expense> => {
    const response: ApiResponse<Expense> = await api.put(`/expenses/${businessId}/${expenseId}`, updates);
    return response.data;
};

export const deleteExpense = async (businessId: string, expenseId: string): Promise<void> => {
    await api.delete(`/expenses/${businessId}/${expenseId}`);
};

// ==================== CATEGORIES ====================

export const getCategories = async (businessId: string): Promise<Category[]> => {
    const response: ApiResponse<Category[]> = await api.get(`/categories/${businessId}`);
    return response.data;
};

export const createCategory = async (businessId: string, category: Omit<Category, 'id'>): Promise<Category> => {
    const response: ApiResponse<Category> = await api.post(`/categories/${businessId}`, category);
    return response.data;
};

export const updateCategory = async (businessId: string, categoryId: string, updates: Partial<Category>): Promise<Category> => {
    const response: ApiResponse<Category> = await api.put(`/categories/${businessId}/${categoryId}`, updates);
    return response.data;
};

export const deleteCategory = async (businessId: string, categoryId: string): Promise<void> => {
    await api.delete(`/categories/${businessId}/${categoryId}`);
};

// ==================== TAGS ====================

export const getTags = async (businessId: string): Promise<Tag[]> => {
    const response: ApiResponse<Tag[]> = await api.get(`/tags/${businessId}`);
    return response.data;
};

export const createTag = async (businessId: string, tag: Omit<Tag, 'id'>): Promise<Tag> => {
    const response: ApiResponse<Tag> = await api.post(`/tags/${businessId}`, tag);
    return response.data;
};

export const updateTag = async (businessId: string, tagId: string, updates: Partial<Tag>): Promise<Tag> => {
    const response: ApiResponse<Tag> = await api.put(`/tags/${businessId}/${tagId}`, updates);
    return response.data;
};

export const deleteTag = async (businessId: string, tagId: string): Promise<void> => {
    await api.delete(`/tags/${businessId}/${tagId}`);
};

// ==================== REPORTS ====================

interface SummaryData {
    totalSales: number;
    totalExpenses: number;
    totalPurchases: number;
    netProfit: number;
    salesCount: number;
    expensesCount: number;
}

interface CategoryTotal extends Category {
    total: number;
}

interface TrendData {
    date: string;
    sales: number;
    expenses: number;
}

interface GetReportParams {
    startDate?: string;
    endDate?: string;
    groupBy?: 'day' | 'week' | 'month';
}

export const getSummary = async (businessId: string, params?: GetReportParams): Promise<SummaryData> => {
    const response: ApiResponse<SummaryData> = await api.get(`/reports/${businessId}/summary`, { params });
    return response.data;
};

export const getExpensesByCategory = async (businessId: string, params?: GetReportParams): Promise<CategoryTotal[]> => {
    const response: ApiResponse<CategoryTotal[]> = await api.get(`/reports/${businessId}/by-category`, { params });
    return response.data;
};

export const getTrends = async (businessId: string, params?: GetReportParams): Promise<TrendData[]> => {
    const response: ApiResponse<TrendData[]> = await api.get(`/reports/${businessId}/trends`, { params });
    return response.data;
};

// ==================== DEBTS ====================

interface DebtsResponse {
    owed: Debt[];
    receivable: Debt[];
    all: Debt[];
}

export const getDebts = async (businessId: string): Promise<DebtsResponse> => {
    const response: ApiResponse<DebtsResponse> = await api.get(`/debts/${businessId}`);
    return response.data;
};

export const getAllDebts = async (): Promise<Debt[]> => {
    const response: ApiResponse<Debt[]> = await api.get('/debts');
    return response.data;
};

export const createDebt = async (debt: Omit<Debt, 'id' | 'createdAt' | 'updatedAt' | 'direction'>): Promise<Debt> => {
    const response: ApiResponse<Debt> = await api.post('/debts', debt);
    return response.data;
};

export const updateDebt = async (debtId: string, updates: Partial<Debt>): Promise<Debt> => {
    const response: ApiResponse<Debt> = await api.put(`/debts/${debtId}`, updates);
    return response.data;
};

export const deleteDebt = async (debtId: string): Promise<void> => {
    await api.delete(`/debts/${debtId}`);
};

// ==================== DEBT TRANSACTIONS ====================

export const getDebtTransactions = async (debtId: string): Promise<DebtTransaction[]> => {
    const response: ApiResponse<DebtTransaction[]> = await api.get(`/debt-transactions/${debtId}/transactions`);
    return response.data;
};

export const getBusinessDebtTransactions = async (businessId: string): Promise<DebtTransaction[]> => {
    const response: ApiResponse<DebtTransaction[]> = await api.get(`/debt-transactions/business/${businessId}`);
    return response.data;
};

