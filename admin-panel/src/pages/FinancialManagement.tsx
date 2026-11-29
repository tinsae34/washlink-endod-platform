import React, { useState, useEffect, useCallback } from 'react'
import {
  DollarSign, TrendingUp, TrendingDown, Plus, Trash2, Edit2,
  PieChart as PieChartIcon, Receipt, FileSpreadsheet,
  X, ArrowUpRight, ArrowDownRight, Wallet, Download,
  Calendar, RefreshCw, Search
} from 'lucide-react'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts'
import { financialAPI, staffAPI, storesAPI } from '../services/api'
import toast from 'react-hot-toast'
import * as XLSX from 'xlsx'
import { saveAs } from 'file-saver'

const EXPENSE_CATEGORIES = [
  'rent', 'utilities', 'salaries', 'equipment', 'supplies',
  'marketing', 'transport', 'maintenance', 'insurance', 'tax', 'other'
]
const INCOME_SOURCES = [
  'service_fees', 'commissions', 'subscriptions', 'walk_in', 'delivery',
  'pickup', 'corporate_contracts', 'refund_recovery', 'other'
]
const PAYMENT_METHODS = ['cash', 'bank_transfer', 'chapa', 'telebirr', 'check', 'mobile_money', 'credit']
const PIE_COLORS = ['#0ea5e9', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316', '#6366f1', '#84cc16', '#64748b']

const fmt = (r: string) => r.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
const fmtCurrency = (v: number) => `${v.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ETB`
const fmtDate = (d: string) => d ? new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : '—'

const statusColor = (s: string) => {
  const map: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-800', approved: 'bg-blue-100 text-blue-800',
    rejected: 'bg-red-100 text-red-800', paid: 'bg-green-100 text-green-800',
  }
  return map[s] || 'bg-gray-100 text-gray-800'
}

const FinancialManagement: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'overview' | 'income' | 'expenses' | 'reports'>('overview')
  const [loading, setLoading] = useState(true)
  const [period, setPeriod] = useState('month')
  const [dashboard, setDashboard] = useState<any>(null)
  const [expenses, setExpenses] = useState<any[]>([])
  const [revenues, setRevenues] = useState<any[]>([])
  const [stores, setStores] = useState<any[]>([])
  const [departments, setDepartments] = useState<any[]>([])
  const [filterStore, setFilterStore] = useState('')
  const [searchExpense, setSearchExpense] = useState('')
  const [searchIncome, setSearchIncome] = useState('')
  const [filterExpenseCategory, setFilterExpenseCategory] = useState('')
  const [filterIncomeSource, setFilterIncomeSource] = useState('')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')

  // Modals
  const [showExpenseModal, setShowExpenseModal] = useState(false)
  const [showIncomeModal, setShowIncomeModal] = useState(false)
  const [editingExpense, setEditingExpense] = useState<any>(null)
  const [editingIncome, setEditingIncome] = useState<any>(null)

  const [expenseForm, setExpenseForm] = useState({
    title: '', amount: 0, category: 'other', description: '', date: '', vendor: '',
    store_id: '', department_id: '', notes: '',
  })

  const [incomeForm, setIncomeForm] = useState({
    source: '', amount: 0, description: '', date: '', store_id: '', payment_method: '', reference: '', notes: '',
  })

  const fetchData = async () => {
    setLoading(true)
    try {
      const [dashData, storeData, deptData] = await Promise.all([
        financialAPI.getDashboard({ period, store_id: filterStore || undefined }).catch(() => null),
        storesAPI.getAll().catch(() => []),
        staffAPI.getDepartments().catch(() => []),
      ])
      setDashboard(dashData)
      setStores(storeData)
      setDepartments(deptData)

      const [expData, revData] = await Promise.all([
        financialAPI.getExpenses({ store_id: filterStore || undefined, date_from: dateFrom || undefined, date_to: dateTo || undefined }).catch(() => []),
        financialAPI.getRevenues({ store_id: filterStore || undefined, date_from: dateFrom || undefined, date_to: dateTo || undefined }).catch(() => []),
      ])
      setExpenses(expData)
      setRevenues(revData)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchData() }, [period, filterStore, dateFrom, dateTo])

  // ─── Expense CRUD ──────────────────────────────────
  const openCreateExpense = () => {
    setEditingExpense(null)
    setExpenseForm({ title: '', amount: 0, category: 'other', description: '', date: new Date().toISOString().split('T')[0], vendor: '', store_id: '', department_id: '', notes: '' })
    setShowExpenseModal(true)
  }

  const openEditExpense = (e: any) => {
    setEditingExpense(e)
    setExpenseForm({
      title: e.title || '', amount: e.amount || 0, category: e.category || 'other',
      description: e.description || '', date: e.date ? e.date.split('T')[0] : '',
      vendor: e.vendor || '', store_id: e.store_id || '', department_id: e.department_id || '', notes: e.notes || '',
    })
    setShowExpenseModal(true)
  }

  const handleCreateExpense = async () => {
    if (!expenseForm.title || !expenseForm.amount) { toast.error('Title and amount are required'); return }
    try {
      const formData = new FormData()
      Object.entries(expenseForm).forEach(([k, v]) => { if (v !== '' && v !== 0) formData.append(k, String(v)) })
      if (expenseForm.amount) formData.set('amount', String(expenseForm.amount))
      if (editingExpense) {
        await financialAPI.updateExpense(editingExpense.id || editingExpense._id, formData)
        toast.success('Expense updated')
      } else {
        await financialAPI.createExpense(formData)
        toast.success('Expense created')
      }
      setShowExpenseModal(false)
      fetchData()
    } catch (err: any) { toast.error(err.message || 'Failed') }
  }

  const handleDeleteExpense = async (id: string) => {
    if (!confirm('Delete this expense?')) return
    try { await financialAPI.deleteExpense(id); toast.success('Deleted'); fetchData() }
    catch (err: any) { toast.error(err.message || 'Failed') }
  }

  // ─── Income CRUD ───────────────────────────────────
  const openCreateIncome = () => {
    setEditingIncome(null)
    setIncomeForm({ source: '', amount: 0, description: '', date: new Date().toISOString().split('T')[0], store_id: '', payment_method: '', reference: '', notes: '' })
    setShowIncomeModal(true)
  }

  const openEditIncome = (r: any) => {
    setEditingIncome(r)
    setIncomeForm({
      source: r.source || '', amount: r.amount || 0, description: r.description || '',
      date: r.date ? r.date.split('T')[0] : '', store_id: r.store_id || '',
      payment_method: r.payment_method || '', reference: r.reference || '', notes: r.notes || '',
    })
    setShowIncomeModal(true)
  }

  const handleCreateIncome = async () => {
    if (!incomeForm.source || !incomeForm.amount) { toast.error('Source and amount are required'); return }
    try {
      const formData = new FormData()
      Object.entries(incomeForm).forEach(([k, v]) => { if (v !== '' && v !== 0) formData.append(k, String(v)) })
      if (incomeForm.amount) formData.set('amount', String(incomeForm.amount))
      await financialAPI.createRevenue(formData)
      toast.success('Income recorded')
      setShowIncomeModal(false)
      fetchData()
    } catch (err: any) { toast.error(err.message || 'Failed') }
  }

  const handleDeleteIncome = async (id: string) => {
    if (!confirm('Delete this income record?')) return
    try { await financialAPI.deleteRevenue(id); toast.success('Deleted'); fetchData() }
    catch (err: any) { toast.error(err.message || 'Failed') }
  }

  // ─── Excel Export ──────────────────────────────────
  const exportToExcel = useCallback((type: 'income' | 'expenses' | 'full_report') => {
    const wb = XLSX.utils.book_new()
    const now = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
    const periodLabel = dateFrom && dateTo ? `${fmtDate(dateFrom)} - ${fmtDate(dateTo)}` : fmt(period)

    if (type === 'income' || type === 'full_report') {
      const incomeRows = revenues.map((r: any) => ({
        'Date': fmtDate(r.date),
        'Source': fmt(r.source || ''),
        'Description': r.description || '',
        'Payment Method': fmt(r.payment_method || ''),
        'Store': r.store_name || '—',
        'Amount (ETB)': r.amount || 0,
        'Reference': r.reference || '',
        'Notes': r.notes || '',
      }))
      incomeRows.push({
        'Date': '', 'Source': '', 'Description': '', 'Payment Method': '', 'Store': 'TOTAL',
        'Amount (ETB)': revenues.reduce((s: number, r: any) => s + (r.amount || 0), 0),
        'Reference': '', 'Notes': '',
      })
      const incomeWs = XLSX.utils.json_to_sheet(incomeRows)
      incomeWs['!cols'] = [{ wch: 14 }, { wch: 20 }, { wch: 30 }, { wch: 16 }, { wch: 18 }, { wch: 16 }, { wch: 16 }, { wch: 24 }]
      XLSX.utils.book_append_sheet(wb, incomeWs, 'Income')
    }

    if (type === 'expenses' || type === 'full_report') {
      const expenseRows = expenses.map((e: any) => ({
        'Date': fmtDate(e.date),
        'Title': e.title || '',
        'Category': fmt(e.category || ''),
        'Vendor': e.vendor || '',
        'Store': e.store_name || '—',
        'Amount (ETB)': e.amount || 0,
        'Status': fmt(e.status || ''),
        'Description': e.description || '',
        'Notes': e.notes || '',
      }))
      expenseRows.push({
        'Date': '', 'Title': '', 'Category': '', 'Vendor': '', 'Store': 'TOTAL',
        'Amount (ETB)': expenses.reduce((s: number, e: any) => s + (e.amount || 0), 0),
        'Status': '', 'Description': '', 'Notes': '',
      })
      const expenseWs = XLSX.utils.json_to_sheet(expenseRows)
      expenseWs['!cols'] = [{ wch: 14 }, { wch: 24 }, { wch: 16 }, { wch: 18 }, { wch: 18 }, { wch: 16 }, { wch: 12 }, { wch: 30 }, { wch: 24 }]
      XLSX.utils.book_append_sheet(wb, expenseWs, 'Expenses')
    }

    if (type === 'full_report') {
      const totalIncome = revenues.reduce((s: number, r: any) => s + (r.amount || 0), 0)
      const totalExpenses = expenses.reduce((s: number, e: any) => s + (e.amount || 0), 0)
      const summaryRows = [
        { 'Metric': 'Report Period', 'Value': periodLabel },
        { 'Metric': 'Generated On', 'Value': now },
        { 'Metric': '', 'Value': '' },
        { 'Metric': 'Total Income', 'Value': totalIncome },
        { 'Metric': 'Total Expenses', 'Value': totalExpenses },
        { 'Metric': 'Net Profit / Loss', 'Value': totalIncome - totalExpenses },
        { 'Metric': '', 'Value': '' },
        { 'Metric': 'Income Transactions', 'Value': revenues.length },
        { 'Metric': 'Expense Transactions', 'Value': expenses.length },
      ]

      // Category breakdown
      const catBreakdown: Record<string, number> = {}
      expenses.forEach((e: any) => { catBreakdown[e.category || 'other'] = (catBreakdown[e.category || 'other'] || 0) + (e.amount || 0) })
      summaryRows.push({ 'Metric': '', 'Value': '' })
      summaryRows.push({ 'Metric': '--- Expense by Category ---', 'Value': '' })
      Object.entries(catBreakdown).sort((a, b) => b[1] - a[1]).forEach(([k, v]) => {
        summaryRows.push({ 'Metric': fmt(k), 'Value': v })
      })

      // Source breakdown
      const srcBreakdown: Record<string, number> = {}
      revenues.forEach((r: any) => { srcBreakdown[r.source || 'other'] = (srcBreakdown[r.source || 'other'] || 0) + (r.amount || 0) })
      summaryRows.push({ 'Metric': '', 'Value': '' })
      summaryRows.push({ 'Metric': '--- Income by Source ---', 'Value': '' })
      Object.entries(srcBreakdown).sort((a, b) => b[1] - a[1]).forEach(([k, v]) => {
        summaryRows.push({ 'Metric': fmt(k), 'Value': v })
      })

      const summaryWs = XLSX.utils.json_to_sheet(summaryRows)
      summaryWs['!cols'] = [{ wch: 30 }, { wch: 24 }]
      XLSX.utils.book_append_sheet(wb, summaryWs, 'Summary')
    }

    const buf = XLSX.write(wb, { bookType: 'xlsx', type: 'array' })
    const fileName = `WashLink_${type === 'full_report' ? 'Financial_Report' : type === 'income' ? 'Income_Report' : 'Expense_Report'}_${new Date().toISOString().split('T')[0]}.xlsx`
    saveAs(new Blob([buf], { type: 'application/octet-stream' }), fileName)
    toast.success(`${fmt(type)} exported successfully`)
  }, [revenues, expenses, period, dateFrom, dateTo])

  // ─── Computed data ──────────────────────────────────
  const totalIncome = revenues.reduce((s: number, r: any) => s + (r.amount || 0), 0)
  const totalExpenses = expenses.reduce((s: number, e: any) => s + (e.amount || 0), 0)
  const netProfit = totalIncome - totalExpenses

  const expensePieData = (() => {
    const byCategory: Record<string, number> = {}
    expenses.forEach((e: any) => { byCategory[e.category || 'other'] = (byCategory[e.category || 'other'] || 0) + (e.amount || 0) })
    return Object.entries(byCategory).map(([k, v], i) => ({ name: fmt(k), value: v, color: PIE_COLORS[i % PIE_COLORS.length] }))
  })()

  const incomePieData = (() => {
    const bySource: Record<string, number> = {}
    revenues.forEach((r: any) => { bySource[r.source || 'other'] = (bySource[r.source || 'other'] || 0) + (r.amount || 0) })
    return Object.entries(bySource).map(([k, v], i) => ({ name: fmt(k), value: v, color: PIE_COLORS[i % PIE_COLORS.length] }))
  })()

  const monthlyBarData = (() => {
    const months: Record<string, { income: number; expenses: number }> = {}
    revenues.forEach((r: any) => {
      if (!r.date) return
      const m = new Date(r.date).toLocaleDateString('en-US', { month: 'short', year: '2-digit' })
      if (!months[m]) months[m] = { income: 0, expenses: 0 }
      months[m].income += r.amount || 0
    })
    expenses.forEach((e: any) => {
      if (!e.date) return
      const m = new Date(e.date).toLocaleDateString('en-US', { month: 'short', year: '2-digit' })
      if (!months[m]) months[m] = { income: 0, expenses: 0 }
      months[m].expenses += e.amount || 0
    })
    return Object.entries(months).map(([name, data]) => ({ name, ...data }))
  })()

  const filteredExpenses = expenses.filter((e: any) => {
    if (filterExpenseCategory && e.category !== filterExpenseCategory) return false
    if (searchExpense && !e.title?.toLowerCase().includes(searchExpense.toLowerCase()) && !e.vendor?.toLowerCase().includes(searchExpense.toLowerCase())) return false
    return true
  })

  const filteredIncomes = revenues.filter((r: any) => {
    if (filterIncomeSource && r.source !== filterIncomeSource) return false
    if (searchIncome && !r.source?.toLowerCase().includes(searchIncome.toLowerCase()) && !r.description?.toLowerCase().includes(searchIncome.toLowerCase())) return false
    return true
  })

  const tabs = [
    { key: 'overview', label: 'Overview', icon: PieChartIcon },
    { key: 'income', label: 'Income', icon: TrendingUp },
    { key: 'expenses', label: 'Expenses', icon: Receipt },
    { key: 'reports', label: 'Reports & Export', icon: FileSpreadsheet },
  ]

  if (loading && !dashboard && expenses.length === 0 && revenues.length === 0) {
    return <div className="flex items-center justify-center h-64"><RefreshCw className="h-8 w-8 animate-spin text-gray-400" /></div>
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Finance Management</h1>
          <p className="text-sm text-gray-500 mt-1">Track income, expenses, and generate financial reports</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => exportToExcel('full_report')} className="inline-flex items-center gap-2 px-4 py-2.5 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
            <Download className="h-4 w-4" /> Export Report
          </button>
          <button onClick={fetchData} className="inline-flex items-center gap-2 px-4 py-2.5 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="flex flex-wrap gap-3 items-center bg-white p-4 rounded-xl border border-gray-200">
        <div className="flex bg-gray-100 rounded-lg p-0.5">
          {['week', 'month', 'quarter', 'year'].map(p => (
            <button key={p} onClick={() => setPeriod(p)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors ${period === p ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
              {fmt(p)}
            </button>
          ))}
        </div>
        <select value={filterStore} onChange={e => setFilterStore(e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-1.5 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20">
          <option value="">All Stores</option>
          {stores.map((s: any) => <option key={s.id || s._id} value={s.id || s._id}>{s.name}</option>)}
        </select>
        <div className="flex items-center gap-2 ml-auto">
          <Calendar className="h-3.5 w-3.5 text-gray-400" />
          <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} className="border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
          <span className="text-xs text-gray-400">to</span>
          <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} className="border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow">
          <div className="flex items-center gap-2 mb-3">
            <div className="p-2 rounded-lg bg-green-50"><TrendingUp className="h-4 w-4 text-green-600" /></div>
            <span className="text-xs font-medium text-gray-500">Total Income</span>
          </div>
          <p className="text-xl font-bold text-gray-900">{fmtCurrency(totalIncome)}</p>
          <p className="text-xs text-gray-400 mt-1">{revenues.length} transactions</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow">
          <div className="flex items-center gap-2 mb-3">
            <div className="p-2 rounded-lg bg-red-50"><TrendingDown className="h-4 w-4 text-red-600" /></div>
            <span className="text-xs font-medium text-gray-500">Total Expenses</span>
          </div>
          <p className="text-xl font-bold text-gray-900">{fmtCurrency(totalExpenses)}</p>
          <p className="text-xs text-gray-400 mt-1">{expenses.length} transactions</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow">
          <div className="flex items-center gap-2 mb-3">
            <div className={`p-2 rounded-lg ${netProfit >= 0 ? 'bg-emerald-50' : 'bg-red-50'}`}>
              {netProfit >= 0 ? <ArrowUpRight className="h-4 w-4 text-emerald-600" /> : <ArrowDownRight className="h-4 w-4 text-red-600" />}
            </div>
            <span className="text-xs font-medium text-gray-500">Net Profit/Loss</span>
          </div>
          <p className={`text-xl font-bold ${netProfit >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>{netProfit >= 0 ? '+' : ''}{fmtCurrency(netProfit)}</p>
          <p className="text-xs text-gray-400 mt-1">{fmt(period)} period</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow">
          <div className="flex items-center gap-2 mb-3">
            <div className="p-2 rounded-lg bg-blue-50"><Wallet className="h-4 w-4 text-blue-600" /></div>
            <span className="text-xs font-medium text-gray-500">Margin</span>
          </div>
          <p className="text-xl font-bold text-gray-900">{totalIncome > 0 ? ((netProfit / totalIncome) * 100).toFixed(1) : '0.0'}%</p>
          <p className="text-xs text-gray-400 mt-1">Profit margin</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-xl border border-gray-200">
        <div className="border-b border-gray-200 px-4">
          <nav className="flex space-x-1 overflow-x-auto">
            {tabs.map(t => (
              <button key={t.key} onClick={() => setActiveTab(t.key as any)}
                className={`flex items-center gap-2 py-3.5 px-4 text-sm font-medium whitespace-nowrap transition-colors border-b-2 ${activeTab === t.key ? 'border-gray-900 text-gray-900' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
                <t.icon className="h-4 w-4" />{t.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="p-6">
          {/* ============ OVERVIEW TAB ============ */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Bar Chart */}
              {monthlyBarData.length > 0 && (
                <div className="bg-gray-50 rounded-xl p-5">
                  <h4 className="text-sm font-semibold text-gray-700 mb-4">Income vs Expenses</h4>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={monthlyBarData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                      <YAxis tick={{ fontSize: 12 }} />
                      <Tooltip formatter={(v: number) => fmtCurrency(v)} />
                      <Bar dataKey="income" fill="#22c55e" radius={[4, 4, 0, 0]} name="Income" />
                      <Bar dataKey="expenses" fill="#ef4444" radius={[4, 4, 0, 0]} name="Expenses" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Expense Breakdown Pie */}
                <div className="bg-gray-50 rounded-xl p-5">
                  <h4 className="text-sm font-semibold text-gray-700 mb-4">Expense Breakdown</h4>
                  {expensePieData.length > 0 ? (
                    <ResponsiveContainer width="100%" height={260}>
                      <PieChart>
                        <Pie data={expensePieData} cx="50%" cy="50%" outerRadius={90} innerRadius={50} dataKey="value" paddingAngle={2}
                          label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                          {expensePieData.map((entry: any, i: number) => <Cell key={i} fill={entry.color} />)}
                        </Pie>
                        <Tooltip formatter={(v: number) => fmtCurrency(v)} />
                      </PieChart>
                    </ResponsiveContainer>
                  ) : <p className="text-center text-gray-400 py-12">No expense data</p>}
                </div>
                {/* Income Breakdown Pie */}
                <div className="bg-gray-50 rounded-xl p-5">
                  <h4 className="text-sm font-semibold text-gray-700 mb-4">Income Sources</h4>
                  {incomePieData.length > 0 ? (
                    <ResponsiveContainer width="100%" height={260}>
                      <PieChart>
                        <Pie data={incomePieData} cx="50%" cy="50%" outerRadius={90} innerRadius={50} dataKey="value" paddingAngle={2}
                          label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                          {incomePieData.map((entry: any, i: number) => <Cell key={i} fill={entry.color} />)}
                        </Pie>
                        <Tooltip formatter={(v: number) => fmtCurrency(v)} />
                      </PieChart>
                    </ResponsiveContainer>
                  ) : <p className="text-center text-gray-400 py-12">No income data</p>}
                </div>
              </div>

              {/* P&L Bar */}
              <div className="bg-gray-50 rounded-xl p-6">
                <h4 className="text-sm font-semibold text-gray-700 mb-4">Profit & Loss Summary</h4>
                <div className="space-y-3">
                  {[
                    { label: 'Total Income', value: totalIncome, color: 'bg-green-500' },
                    { label: 'Total Expenses', value: totalExpenses, color: 'bg-red-500' },
                  ].map((item, i) => {
                    const maxVal = Math.max(totalIncome, totalExpenses, 1)
                    const width = Math.min((item.value / maxVal) * 100, 100)
                    return (
                      <div key={i}>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-gray-600">{item.label}</span>
                          <span className="font-medium">{fmtCurrency(item.value)}</span>
                        </div>
                        <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                          <div className={`h-full ${item.color} rounded-full transition-all duration-500`} style={{ width: `${width}%` }} />
                        </div>
                      </div>
                    )
                  })}
                  <div className="border-t pt-3 mt-3 flex justify-between items-center">
                    <span className="text-lg font-bold text-gray-800">Net Profit/Loss</span>
                    <span className={`text-2xl font-bold ${netProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {netProfit >= 0 ? '+' : ''}{fmtCurrency(netProfit)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ============ INCOME TAB ============ */}
          {activeTab === 'income' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div className="flex items-center gap-3 flex-1">
                  <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input type="text" placeholder="Search income..." value={searchIncome} onChange={e => setSearchIncome(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
                  </div>
                  <select value={filterIncomeSource} onChange={e => setFilterIncomeSource(e.target.value)}
                    className="border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20">
                    <option value="">All Sources</option>
                    {INCOME_SOURCES.map(s => <option key={s} value={s}>{fmt(s)}</option>)}
                  </select>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => exportToExcel('income')} className="inline-flex items-center gap-2 px-3 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50">
                    <FileSpreadsheet className="h-4 w-4" /> Export
                  </button>
                  <button onClick={openCreateIncome} className="inline-flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm font-medium">
                    <Plus className="h-4 w-4" /> Add Income
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-200">
                      {['Date', 'Source', 'Description', 'Method', 'Store', 'Amount', 'Actions'].map(h => (
                        <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredIncomes.map((r: any) => (
                      <tr key={r.id || r._id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-3 text-gray-600">{fmtDate(r.date)}</td>
                        <td className="px-4 py-3 font-medium text-gray-900">{fmt(r.source || '')}</td>
                        <td className="px-4 py-3 text-gray-600 max-w-[200px] truncate">{r.description || '—'}</td>
                        <td className="px-4 py-3"><span className="px-2 py-0.5 bg-gray-100 rounded text-xs font-medium">{fmt(r.payment_method || '—')}</span></td>
                        <td className="px-4 py-3 text-gray-600">{r.store_name || '—'}</td>
                        <td className="px-4 py-3 font-bold text-green-600">{fmtCurrency(r.amount || 0)}</td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1">
                            <button onClick={() => openEditIncome(r)} className="p-1.5 hover:bg-blue-50 rounded-lg text-gray-400 hover:text-blue-600"><Edit2 className="h-4 w-4" /></button>
                            <button onClick={() => handleDeleteIncome(r.id || r._id)} className="p-1.5 hover:bg-red-50 rounded-lg text-gray-400 hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {filteredIncomes.length === 0 && (
                      <tr><td colSpan={7} className="px-4 py-12 text-center text-gray-400">No income records found</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
              <div className="flex justify-between items-center px-4 py-3 bg-gray-50 rounded-lg text-xs text-gray-500">
                <span>{filteredIncomes.length} record{filteredIncomes.length !== 1 ? 's' : ''}</span>
                <span className="font-semibold text-green-600">Total: {fmtCurrency(filteredIncomes.reduce((s: number, r: any) => s + (r.amount || 0), 0))}</span>
              </div>
            </div>
          )}

          {/* ============ EXPENSES TAB ============ */}
          {activeTab === 'expenses' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div className="flex items-center gap-3 flex-1">
                  <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input type="text" placeholder="Search expenses..." value={searchExpense} onChange={e => setSearchExpense(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
                  </div>
                  <select value={filterExpenseCategory} onChange={e => setFilterExpenseCategory(e.target.value)}
                    className="border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20">
                    <option value="">All Categories</option>
                    {EXPENSE_CATEGORIES.map(c => <option key={c} value={c}>{fmt(c)}</option>)}
                  </select>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => exportToExcel('expenses')} className="inline-flex items-center gap-2 px-3 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50">
                    <FileSpreadsheet className="h-4 w-4" /> Export
                  </button>
                  <button onClick={openCreateExpense} className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 text-sm font-medium">
                    <Plus className="h-4 w-4" /> Add Expense
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-200">
                      {['Date', 'Title', 'Category', 'Vendor', 'Store', 'Amount', 'Status', 'Actions'].map(h => (
                        <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredExpenses.map((e: any) => (
                      <tr key={e.id || e._id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-3 text-gray-600">{fmtDate(e.date)}</td>
                        <td className="px-4 py-3">
                          <div className="font-medium text-gray-900">{e.title}</div>
                          {e.description && <div className="text-xs text-gray-400 mt-0.5 max-w-[200px] truncate">{e.description}</div>}
                        </td>
                        <td className="px-4 py-3"><span className="px-2 py-0.5 bg-gray-100 rounded text-xs font-medium">{fmt(e.category || '')}</span></td>
                        <td className="px-4 py-3 text-gray-600">{e.vendor || '—'}</td>
                        <td className="px-4 py-3 text-gray-600">{e.store_name || '—'}</td>
                        <td className="px-4 py-3 font-bold text-red-600">{fmtCurrency(e.amount || 0)}</td>
                        <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusColor(e.status)}`}>{fmt(e.status || 'pending')}</span></td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1">
                            <button onClick={() => openEditExpense(e)} className="p-1.5 hover:bg-blue-50 rounded-lg text-gray-400 hover:text-blue-600"><Edit2 className="h-4 w-4" /></button>
                            <button onClick={() => handleDeleteExpense(e.id || e._id)} className="p-1.5 hover:bg-red-50 rounded-lg text-gray-400 hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {filteredExpenses.length === 0 && (
                      <tr><td colSpan={8} className="px-4 py-12 text-center text-gray-400">No expense records found</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
              <div className="flex justify-between items-center px-4 py-3 bg-gray-50 rounded-lg text-xs text-gray-500">
                <span>{filteredExpenses.length} record{filteredExpenses.length !== 1 ? 's' : ''}</span>
                <span className="font-semibold text-red-600">Total: {fmtCurrency(filteredExpenses.reduce((s: number, e: any) => s + (e.amount || 0), 0))}</span>
              </div>
            </div>
          )}

          {/* ============ REPORTS TAB ============ */}
          {activeTab === 'reports' && (
            <div className="space-y-6">
              <div className="text-center py-4">
                <FileSpreadsheet className="h-10 w-10 text-gray-300 mx-auto mb-3" />
                <h3 className="text-lg font-semibold text-gray-900">Export Financial Reports</h3>
                <p className="text-sm text-gray-500 mt-1">Generate Excel reports for income, expenses, or a full financial summary</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-green-50 border border-green-200 rounded-xl p-6 text-center hover:shadow-md transition-shadow">
                  <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-green-100 flex items-center justify-center">
                    <TrendingUp className="h-6 w-6 text-green-600" />
                  </div>
                  <h4 className="font-semibold text-gray-900 mb-1">Income Report</h4>
                  <p className="text-xs text-gray-500 mb-4">{revenues.length} transactions &bull; {fmtCurrency(totalIncome)}</p>
                  <button onClick={() => exportToExcel('income')}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm font-medium transition-colors">
                    <Download className="h-4 w-4" /> Export Income
                  </button>
                </div>

                <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center hover:shadow-md transition-shadow">
                  <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-red-100 flex items-center justify-center">
                    <Receipt className="h-6 w-6 text-red-600" />
                  </div>
                  <h4 className="font-semibold text-gray-900 mb-1">Expense Report</h4>
                  <p className="text-xs text-gray-500 mb-4">{expenses.length} transactions &bull; {fmtCurrency(totalExpenses)}</p>
                  <button onClick={() => exportToExcel('expenses')}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 text-sm font-medium transition-colors">
                    <Download className="h-4 w-4" /> Export Expenses
                  </button>
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 text-center hover:shadow-md transition-shadow">
                  <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-blue-100 flex items-center justify-center">
                    <DollarSign className="h-6 w-6 text-blue-600" />
                  </div>
                  <h4 className="font-semibold text-gray-900 mb-1">Full Financial Report</h4>
                  <p className="text-xs text-gray-500 mb-4">Income + Expenses + Summary sheet</p>
                  <button onClick={() => exportToExcel('full_report')}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium transition-colors">
                    <Download className="h-4 w-4" /> Export Full Report
                  </button>
                </div>
              </div>

              <div className="bg-gray-50 rounded-xl p-5 text-sm text-gray-500">
                <p className="font-medium text-gray-700 mb-2">Report includes:</p>
                <ul className="space-y-1 list-disc list-inside text-xs">
                  <li><strong>Income sheet</strong> — date, source, description, payment method, store, amount, reference</li>
                  <li><strong>Expenses sheet</strong> — date, title, category, vendor, store, amount, status, description</li>
                  <li><strong>Summary sheet</strong> — total income, total expenses, net profit/loss, category & source breakdowns</li>
                  <li>All reports respect current date range and store filters</li>
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ============ EXPENSE MODAL ============ */}
      {showExpenseModal && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-10 px-4" onClick={() => setShowExpenseModal(false)}>
          <div className="fixed inset-0 bg-black/40" />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[85vh] overflow-hidden" onClick={e => e.stopPropagation()}>
            <div className="border-b px-6 py-4 flex justify-between items-center">
              <h3 className="text-lg font-semibold text-gray-900">{editingExpense ? 'Edit Expense' : 'Add Expense'}</h3>
              <button onClick={() => setShowExpenseModal(false)} className="p-1 hover:bg-gray-100 rounded-lg"><X className="h-5 w-5 text-gray-500" /></button>
            </div>
            <div className="overflow-y-auto max-h-[calc(85vh-130px)] p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-xs font-medium text-gray-600 mb-1">Title *</label>
                  <input type="text" value={expenseForm.title} onChange={e => setExpenseForm({ ...expenseForm, title: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Amount (ETB) *</label>
                  <input type="number" value={expenseForm.amount} onChange={e => setExpenseForm({ ...expenseForm, amount: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Category</label>
                  <select value={expenseForm.category} onChange={e => setExpenseForm({ ...expenseForm, category: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20">
                    {EXPENSE_CATEGORIES.map(c => <option key={c} value={c}>{fmt(c)}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Date</label>
                  <input type="date" value={expenseForm.date} onChange={e => setExpenseForm({ ...expenseForm, date: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Vendor</label>
                  <input type="text" value={expenseForm.vendor} onChange={e => setExpenseForm({ ...expenseForm, vendor: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Store</label>
                  <select value={expenseForm.store_id} onChange={e => setExpenseForm({ ...expenseForm, store_id: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20">
                    <option value="">Select Store</option>
                    {stores.map((s: any) => <option key={s.id || s._id} value={s.id || s._id}>{s.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Department</label>
                  <select value={expenseForm.department_id} onChange={e => setExpenseForm({ ...expenseForm, department_id: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20">
                    <option value="">Select Department</option>
                    {departments.map((d: any) => <option key={d.id || d._id} value={d.id || d._id}>{d.name}</option>)}
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-medium text-gray-600 mb-1">Description</label>
                  <textarea value={expenseForm.description} onChange={e => setExpenseForm({ ...expenseForm, description: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 resize-none" rows={2} />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-medium text-gray-600 mb-1">Notes</label>
                  <input type="text" value={expenseForm.notes} onChange={e => setExpenseForm({ ...expenseForm, notes: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400" />
                </div>
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-200 bg-gray-50">
              <button onClick={() => setShowExpenseModal(false)} className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg transition-colors">Cancel</button>
              <button onClick={handleCreateExpense} className="px-5 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors">
                {editingExpense ? 'Update Expense' : 'Add Expense'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============ INCOME MODAL ============ */}
      {showIncomeModal && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-10 px-4" onClick={() => setShowIncomeModal(false)}>
          <div className="fixed inset-0 bg-black/40" />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[85vh] overflow-hidden" onClick={e => e.stopPropagation()}>
            <div className="border-b px-6 py-4 flex justify-between items-center">
              <h3 className="text-lg font-semibold text-gray-900">{editingIncome ? 'Edit Income' : 'Add Income'}</h3>
              <button onClick={() => setShowIncomeModal(false)} className="p-1 hover:bg-gray-100 rounded-lg"><X className="h-5 w-5 text-gray-500" /></button>
            </div>
            <div className="overflow-y-auto max-h-[calc(85vh-130px)] p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Source *</label>
                  <select value={incomeForm.source} onChange={e => setIncomeForm({ ...incomeForm, source: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20">
                    <option value="">Select Source</option>
                    {INCOME_SOURCES.map(s => <option key={s} value={s}>{fmt(s)}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Amount (ETB) *</label>
                  <input type="number" value={incomeForm.amount} onChange={e => setIncomeForm({ ...incomeForm, amount: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Date</label>
                  <input type="date" value={incomeForm.date} onChange={e => setIncomeForm({ ...incomeForm, date: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Payment Method</label>
                  <select value={incomeForm.payment_method} onChange={e => setIncomeForm({ ...incomeForm, payment_method: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20">
                    <option value="">Select</option>
                    {PAYMENT_METHODS.map(m => <option key={m} value={m}>{fmt(m)}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Store</label>
                  <select value={incomeForm.store_id} onChange={e => setIncomeForm({ ...incomeForm, store_id: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20">
                    <option value="">Select Store</option>
                    {stores.map((s: any) => <option key={s.id || s._id} value={s.id || s._id}>{s.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Reference #</label>
                  <input type="text" value={incomeForm.reference} onChange={e => setIncomeForm({ ...incomeForm, reference: e.target.value })} placeholder="e.g. INV-001"
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400" />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-medium text-gray-600 mb-1">Description</label>
                  <textarea value={incomeForm.description} onChange={e => setIncomeForm({ ...incomeForm, description: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 resize-none" rows={2} />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-medium text-gray-600 mb-1">Notes</label>
                  <input type="text" value={incomeForm.notes} onChange={e => setIncomeForm({ ...incomeForm, notes: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400" />
                </div>
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-200 bg-gray-50">
              <button onClick={() => setShowIncomeModal(false)} className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg transition-colors">Cancel</button>
              <button onClick={handleCreateIncome} className="px-5 py-2 text-sm font-medium text-white bg-green-600 hover:bg-green-700 rounded-lg transition-colors">
                {editingIncome ? 'Update Income' : 'Add Income'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default FinancialManagement
