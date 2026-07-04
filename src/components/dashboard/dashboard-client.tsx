"use client";

import { useMemo, useState } from "react";
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  PieChart, Pie, Cell, BarChart, Bar, Legend,
} from "recharts";
import { format, startOfWeek, startOfMonth, subMonths, endOfMonth, isWithinInterval, parseISO } from "date-fns";
import { Factory, IndianRupee, Package, Store, TrendingUp, Wallet, ShoppingCart, PiggyBank } from "lucide-react";
import { StatCard } from "@/components/dashboard/stat-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatDate, displayWeight } from "@/lib/utils";
import type { Expense, Product, ProductionWithValue, SaleItemWithDetails, Shop } from "@/lib/types";

const COLORS = ["#f97316", "#0ea5e9", "#22c55e", "#a855f7", "#eab308", "#ef4444", "#14b8a6", "#6366f1", "#ec4899", "#84cc16"];

type RangeOption = "today" | "week" | "month" | "lastMonth" | "custom";

interface Props {
  production: ProductionWithValue[];
  expenses: Expense[];
  products: Product[];
  shops: Shop[];
  saleItems: SaleItemWithDetails[];
}

export function DashboardClient({ production, expenses, products, shops, saleItems }: Props) {
  const [range, setRange] = useState<RangeOption>("month");
  const [customFrom, setCustomFrom] = useState(format(startOfMonth(new Date()), "yyyy-MM-dd"));
  const [customTo, setCustomTo] = useState(format(new Date(), "yyyy-MM-dd"));

  const interval = useMemo(() => {
    const now = new Date();
    switch (range) {
      case "today":
        return { start: new Date(now.setHours(0, 0, 0, 0)), end: new Date() };
      case "week":
        return { start: startOfWeek(new Date()), end: new Date() };
      case "lastMonth": {
        const lastMonth = subMonths(new Date(), 1);
        return { start: startOfMonth(lastMonth), end: endOfMonth(lastMonth) };
      }
      case "custom":
        return { start: parseISO(customFrom), end: parseISO(customTo) };
      case "month":
      default:
        return { start: startOfMonth(new Date()), end: new Date() };
    }
  }, [range, customFrom, customTo]);

  const filteredProduction = useMemo(
    () => production.filter((p) => isWithinInterval(parseISO(p.production_date), interval)),
    [production, interval]
  );
  const filteredExpenses = useMemo(
    () => expenses.filter((e) => isWithinInterval(parseISO(e.expense_date), interval)),
    [expenses, interval]
  );

  const todayStr = format(new Date(), "yyyy-MM-dd");
  const todaysProductionGrams = production
    .filter((p) => p.production_date === todayStr)
    .reduce((sum, p) => sum + p.quantity_grams, 0);

  const totalProductionGrams = filteredProduction.reduce((sum, p) => sum + p.quantity_grams, 0);
  const totalProductionValue = filteredProduction.reduce((sum, p) => sum + p.production_value, 0);
  const totalExpenses = filteredExpenses.reduce((sum, e) => sum + e.amount, 0);

  const thisMonthExpenses = expenses
    .filter((e) => isWithinInterval(parseISO(e.expense_date), { start: startOfMonth(new Date()), end: new Date() }))
    .reduce((sum, e) => sum + e.amount, 0);

  // Daily production trend (grouped by date, in kg)
  const dailyProductionTrend = useMemo(() => {
    const map = new Map<string, number>();
    filteredProduction.forEach((p) => {
      map.set(p.production_date, (map.get(p.production_date) ?? 0) + p.quantity_grams / 1000);
    });
    return Array.from(map.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, kg]) => ({ date: format(parseISO(date), "dd MMM"), kg: Number(kg.toFixed(2)) }));
  }, [filteredProduction]);

  // Expense trend by day
  const expenseTrend = useMemo(() => {
    const map = new Map<string, number>();
    filteredExpenses.forEach((e) => {
      map.set(e.expense_date, (map.get(e.expense_date) ?? 0) + e.amount);
    });
    return Array.from(map.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, amount]) => ({ date: format(parseISO(date), "dd MMM"), amount: Number(amount.toFixed(0)) }));
  }, [filteredExpenses]);

  // Expense breakdown by category (pie)
  const expenseBreakdown = useMemo(() => {
    const map = new Map<string, number>();
    filteredExpenses.forEach((e) => {
      map.set(e.category, (map.get(e.category) ?? 0) + e.amount);
    });
    return Array.from(map.entries()).map(([name, value]) => ({ name, value }));
  }, [filteredExpenses]);

  // Top produced products (bar)
  const topProducts = useMemo(() => {
    const map = new Map<string, number>();
    filteredProduction.forEach((p) => {
      map.set(p.product_name, (map.get(p.product_name) ?? 0) + p.quantity_grams / 1000);
    });
    return Array.from(map.entries())
      .map(([name, kg]) => ({ name, kg: Number(kg.toFixed(2)) }))
      .sort((a, b) => b.kg - a.kg)
      .slice(0, 8);
  }, [filteredProduction]);

  const filteredSaleItems = useMemo(
    () => saleItems.filter((s) => isWithinInterval(parseISO(s.sale_date), interval)),
    [saleItems, interval]
  );

  const totalSalesValue = filteredSaleItems.reduce((sum, s) => sum + s.line_total, 0);
  const estimatedProfitLow = filteredSaleItems.reduce((sum, s) => sum + s.profit_low, 0);
  const estimatedProfitHigh = filteredSaleItems.reduce((sum, s) => sum + s.profit_high, 0);

  // Top shops by purchase value (bar)
  const topShops = useMemo(() => {
    const map = new Map<string, number>();
    filteredSaleItems.forEach((s) => {
      map.set(s.shop_name, (map.get(s.shop_name) ?? 0) + s.line_total);
    });
    return Array.from(map.entries())
      .map(([name, value]) => ({ name, value: Number(value.toFixed(0)) }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 8);
  }, [filteredSaleItems]);

  // Top products sold by value (bar)
  const topProductsSold = useMemo(() => {
    const map = new Map<string, number>();
    filteredSaleItems.forEach((s) => {
      map.set(s.product_name, (map.get(s.product_name) ?? 0) + s.line_total);
    });
    return Array.from(map.entries())
      .map(([name, value]) => ({ name, value: Number(value.toFixed(0)) }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 8);
  }, [filteredSaleItems]);

  const recentSales = [...filteredSaleItems]
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .slice(0, 5);

  const recentProduction = [...production].slice(0, 5);
  const recentExpenses = [...expenses].slice(0, 5);
  const recentShops = [...shops].slice(0, 5);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        <Select value={range} onValueChange={(v) => setRange(v as RangeOption)}>
          <SelectTrigger className="w-44"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="today">Today</SelectItem>
            <SelectItem value="week">This Week</SelectItem>
            <SelectItem value="month">This Month</SelectItem>
            <SelectItem value="lastMonth">Last Month</SelectItem>
            <SelectItem value="custom">Custom Range</SelectItem>
          </SelectContent>
        </Select>
        {range === "custom" && (
          <div className="flex items-center gap-2">
            <Input type="date" value={customFrom} onChange={(e) => setCustomFrom(e.target.value)} className="w-40" />
            <span className="text-muted-foreground text-sm">to</span>
            <Input type="date" value={customTo} onChange={(e) => setCustomTo(e.target.value)} className="w-40" />
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Today's Production" value={displayWeight(todaysProductionGrams)} icon={Factory} />
        <StatCard label="Total Production (range)" value={displayWeight(totalProductionGrams)} icon={TrendingUp} />
        <StatCard label="Production Value" value={formatCurrency(totalProductionValue)} icon={IndianRupee} />
        <StatCard label="Expenses (range)" value={formatCurrency(totalExpenses)} icon={Wallet} />
        <StatCard label="This Month's Expenses" value={formatCurrency(thisMonthExpenses)} icon={Wallet} />
        <StatCard label="Sales Value (range)" value={formatCurrency(totalSalesValue)} icon={ShoppingCart} />
        <StatCard
          label="Estimated Profit (range)"
          value={`${formatCurrency(estimatedProfitLow)} - ${formatCurrency(estimatedProfitHigh)}`}
          icon={PiggyBank}
        />
        <StatCard label="Total Products" value={String(products.length)} icon={Package} />
        <StatCard label="Total Shops" value={String(shops.length)} icon={Store} />
        <StatCard label="Active Products" value={String(products.filter((p) => p.status === "ACTIVE").length)} icon={Package} />
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader><CardTitle className="text-base font-semibold text-foreground">Daily Production Trend (kg)</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={dailyProductionTrend}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="date" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip />
                <Line type="monotone" dataKey="kg" stroke="#f97316" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base font-semibold text-foreground">Expense Trend (₹)</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={expenseTrend}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="date" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip />
                <Line type="monotone" dataKey="amount" stroke="#0ea5e9" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base font-semibold text-foreground">Expense Breakdown</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie data={expenseBreakdown} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label>
                  {expenseBreakdown.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v: number) => formatCurrency(v)} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base font-semibold text-foreground">Top Produced Products (kg)</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={topProducts} layout="vertical" margin={{ left: 24 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis type="number" fontSize={12} />
                <YAxis dataKey="name" type="category" fontSize={12} width={110} />
                <Tooltip />
                <Bar dataKey="kg" fill="#22c55e" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base font-semibold text-foreground">Top Shops by Purchase Value (₹)</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={topShops} layout="vertical" margin={{ left: 24 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis type="number" fontSize={12} />
                <YAxis dataKey="name" type="category" fontSize={12} width={110} />
                <Tooltip formatter={(v: number) => formatCurrency(v)} />
                <Bar dataKey="value" fill="#a855f7" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base font-semibold text-foreground">Top Products Sold by Value (₹)</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={topProductsSold} layout="vertical" margin={{ left: 24 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis type="number" fontSize={12} />
                <YAxis dataKey="name" type="category" fontSize={12} width={110} />
                <Tooltip formatter={(v: number) => formatCurrency(v)} />
                <Bar dataKey="value" fill="#eab308" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader><CardTitle className="text-base font-semibold text-foreground">Latest Sales</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {recentSales.length === 0 && <p className="text-sm text-muted-foreground">No bills yet.</p>}
            {recentSales.map((s) => (
              <div key={s.id} className="flex items-center justify-between text-sm">
                <div>
                  <p className="font-medium">{s.shop_name}</p>
                  <p className="text-muted-foreground text-xs">{s.product_name} · {formatDate(s.sale_date)}</p>
                </div>
                <span className="font-medium">{formatCurrency(s.line_total)}</span>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base font-semibold text-foreground">Latest Production</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {recentProduction.length === 0 && <p className="text-sm text-muted-foreground">No entries yet.</p>}
            {recentProduction.map((p) => (
              <div key={p.id} className="flex items-center justify-between text-sm">
                <div>
                  <p className="font-medium">{p.product_name}</p>
                  <p className="text-muted-foreground text-xs">{formatDate(p.production_date)}</p>
                </div>
                <Badge variant="outline">{p.display_quantity} {p.display_unit}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base font-semibold text-foreground">Latest Expenses</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {recentExpenses.length === 0 && <p className="text-sm text-muted-foreground">No entries yet.</p>}
            {recentExpenses.map((e) => (
              <div key={e.id} className="flex items-center justify-between text-sm">
                <div>
                  <p className="font-medium">{e.name}</p>
                  <p className="text-muted-foreground text-xs">{formatDate(e.expense_date)}</p>
                </div>
                <span className="font-medium">{formatCurrency(e.amount)}</span>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base font-semibold text-foreground">Newly Added Shops</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {recentShops.length === 0 && <p className="text-sm text-muted-foreground">No shops yet.</p>}
            {recentShops.map((s) => (
              <div key={s.id} className="flex items-center justify-between text-sm">
                <div>
                  <p className="font-medium">{s.name}</p>
                  <p className="text-muted-foreground text-xs">{s.city || "—"}</p>
                </div>
                <span className="text-muted-foreground text-xs">{formatDate(s.created_at)}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
