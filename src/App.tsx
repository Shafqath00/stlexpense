import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Outlet } from "react-router-dom";
import { BusinessProvider } from "@/contexts/BusinessContext";
import BusinessPicker from "./pages/BusinessPicker";
import AddBusiness from "./pages/AddBusiness";
import Dashboard from "./pages/Dashboard";
import AddSales from "./pages/AddSales";
import AddExpense from "./pages/AddExpense";
import Transactions from "./pages/Transactions";
import Reports from "./pages/Reports";
import CategoriesAndTags from "./pages/CategoriesAndTags";
import Settings from "./pages/Settings";
import ManageDebts from "./pages/ManageDebts";
import NotFound from "./pages/NotFound";
import { MainLayout } from "./components/layout/MainLayout";

const queryClient = new QueryClient();

const Layout = () => (
  <MainLayout>
    <Outlet />
  </MainLayout>
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <BusinessProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<BusinessPicker />} />
            <Route path="/add-business" element={<AddBusiness />} />

            <Route element={<Layout />}>
              <Route path="/dashboard/:id" element={<Dashboard />} />
              <Route path="/add-sales/:id" element={<AddSales />} />
              <Route path="/add-expense/:id" element={<AddExpense />} />
              <Route path="/transactions/:id" element={<Transactions />} />
              <Route path="/reports/:id" element={<Reports />} />
              <Route path="/categories/:id" element={<CategoriesAndTags />} />
              <Route path="/settings/:id" element={<Settings />} />
              <Route path="/debts/:id" element={<ManageDebts />} />
            </Route>

            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </BusinessProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
