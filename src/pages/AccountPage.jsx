import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/common/Navbar';
import { 
  Plus, 
  Filter, 
  Download, 
  TrendingUp, 
  TrendingDown, 
  Calendar,
  DollarSign,
  PieChart,
  Search,
  Eye,
  Edit,
  Trash2,
  X,
  Save,
  Wallet,
  RefreshCw,
  ChevronRight,
  ArrowLeft
} from 'lucide-react';
import TransactionService from '../services/TransactionService';
import toast from 'react-hot-toast';

const AccountPage = () => {
  const { isAdmin } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState({
    type: 'all',
    startDate: '',
    endDate: '',
    search: ''
  });
  const [showModal, setShowModal] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [formData, setFormData] = useState({
    type: 'income',
    amount: '',
    date: new Date().toISOString().split('T')[0],
    description: '',
    source: '',
    purpose: '',
    category: ''
  });
  const [stats, setStats] = useState({
    totalIncome: 0,
    totalExpense: 0,
    balance: 0,
    incomeCount: 0,
    expenseCount: 0
  });
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    fetchTransactions();
    fetchBalance();
  }, []);

  useEffect(() => {
    calculateStats();
  }, [transactions]);

  const fetchTransactions = async () => {
    setLoading(true);
    try {
      const response = await TransactionService.getAllTransactions();
      setTransactions(response.data || []);
    } catch (error) {
      console.error('Error fetching transactions:', error);
      toast.error(error.message || 'Failed to load transactions');
    } finally {
      setLoading(false);
    }
  };

  const fetchBalance = async () => {
    try {
      const response = await TransactionService.getBalance();
      setStats({
        totalIncome: response.data.income || 0,
        totalExpense: response.data.expenditure || 0,
        balance: response.data.balance || 0,
        incomeCount: 0,
        expenseCount: 0
      });
    } catch (error) {
      console.error('Error fetching balance:', error);
      toast.error(error.message || 'Failed to load balance');
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await Promise.all([fetchTransactions(), fetchBalance()]);
    setRefreshing(false);
    toast.success('Data refreshed');
  };

  const calculateStats = () => {
    const income = transactions.filter(t => t.type === 'income');
    const expense = transactions.filter(t => t.type === 'expense');
    
    setStats(prev => ({
      ...prev,
      incomeCount: income.length,
      expenseCount: expense.length
    }));
  };

  const handleAddTransaction = (type) => {
    setEditingTransaction(null);
    setFormData({
      type: type,
      amount: '',
      date: new Date().toISOString().split('T')[0],
      description: '',
      source: '',
      purpose: '',
      category: ''
    });
    setShowModal(true);
  };

  const handleEditTransaction = (transaction) => {
    setEditingTransaction(transaction);
    setFormData({
      type: transaction.type,
      amount: transaction.amount,
      date: transaction.date.split('T')[0],
      description: transaction.description || '',
      source: transaction.source || '',
      purpose: transaction.purpose || '',
      category: transaction.category || ''
    });
    setShowModal(true);
  };

  const handleDeleteTransaction = async (transaction) => {
    if (!window.confirm(`Delete this ${transaction.type}?`)) return;
    
    setLoading(true);
    try {
      if (transaction.type === 'income') {
        await TransactionService.deleteIncome(transaction.id);
      } else {
        await TransactionService.deleteExpenditure(transaction.id);
      }
      toast.success('Transaction deleted');
      await Promise.all([fetchTransactions(), fetchBalance()]);
    } catch (error) {
      console.error('Error deleting transaction:', error);
      toast.error(error.message || 'Failed to delete transaction');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (formData.type === 'income') {
      const validation = TransactionService.validateIncomeData({
        amount: formData.amount,
        source: formData.source,
        date: formData.date
      });
      
      if (!validation.isValid) {
        toast.error(Object.values(validation.errors)[0]);
        return;
      }
    } else {
      const validation = TransactionService.validateExpenditureData({
        amount: formData.amount,
        purpose: formData.purpose,
        date: formData.date
      });
      
      if (!validation.isValid) {
        toast.error(Object.values(validation.errors)[0]);
        return;
      }
    }
    
    setLoading(true);
    
    try {
      const transactionData = {
        amount: parseFloat(formData.amount),
        date: formData.date,
        description: formData.description
      };
      
      if (formData.type === 'income') {
        transactionData.source = formData.source;
        if (editingTransaction) {
          await TransactionService.updateIncome(editingTransaction.id, transactionData);
          toast.success('Income updated');
        } else {
          await TransactionService.recordIncome(transactionData);
          toast.success('Income added');
        }
      } else {
        transactionData.purpose = formData.purpose;
        if (editingTransaction) {
          await TransactionService.updateExpenditure(editingTransaction.id, transactionData);
          toast.success('Expense updated');
        } else {
          await TransactionService.recordExpenditure(transactionData);
          toast.success('Expense added');
        }
      }
      
      setShowModal(false);
      await Promise.all([fetchTransactions(), fetchBalance()]);
    } catch (error) {
      console.error('Error saving transaction:', error);
      toast.error(error.message || 'Failed to save transaction');
    } finally {
      setLoading(false);
    }
  };

  const clearFilters = () => {
    setFilter({
      type: 'all',
      startDate: '',
      endDate: '',
      search: ''
    });
    setShowFilters(false);
  };

  const getFilteredTransactions = () => {
    let filtered = [...transactions];
    
    if (filter.type !== 'all') {
      filtered = filtered.filter(t => t.type === filter.type);
    }
    if (filter.startDate) {
      filtered = filtered.filter(t => t.date >= filter.startDate);
    }
    if (filter.endDate) {
      filtered = filtered.filter(t => t.date <= filter.endDate);
    }
    if (filter.search) {
      const searchTerm = filter.search.toLowerCase();
      filtered = filtered.filter(t => 
        (t.source && t.source.toLowerCase().includes(searchTerm)) ||
        (t.purpose && t.purpose.toLowerCase().includes(searchTerm)) ||
        (t.description && t.description.toLowerCase().includes(searchTerm))
      );
    }
    
    return filtered;
  };

  const exportToCSV = async () => {
    try {
      const blob = await TransactionService.exportTransactions({
        type: filter.type !== 'all' ? filter.type : undefined,
        startDate: filter.startDate,
        endDate: filter.endDate
      });
      
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `transactions-${new Date().toISOString()}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
      toast.success('Export successful');
    } catch (error) {
      console.error('Error exporting transactions:', error);
      toast.error(error.message || 'Failed to export');
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount || 0);
  };

  const filteredTransactions = getFilteredTransactions();
  const hasActiveFilters = filter.type !== 'all' || filter.startDate || filter.endDate || filter.search;

  const incomeSources = [
    'Membership Fees', 'Donations', 'Event Income', 'Investment Returns',
    'Grants', 'Sponsorships', 'Other Income'
  ];
  
  const expensePurposes = [
    'Event Expenses', 'Utilities', 'Salaries', 'Maintenance', 'Charity',
    'Office Supplies', 'Transport', 'Equipment', 'Marketing', 'Other Expenses'
  ];

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 space-y-4">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl p-4 text-white">
          <div className="flex items-center justify-between mb-3">
            <div>
              <div className="flex items-center gap-2">
                <Wallet className="h-5 w-5" />
                <h1 className="font-semibold text-lg">Account Management</h1>
              </div>
              <p className="text-blue-100 text-xs mt-1">Track income and expenses</p>
            </div>
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="p-2 bg-white/20 rounded-xl hover:bg-white/30 transition-colors"
            >
              <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
            </button>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-2 gap-3 mt-4">
            <div className="bg-white/10 rounded-xl p-3">
              <div className="flex items-center justify-between mb-1">
                <p className="text-blue-100 text-xs">Income</p>
                <TrendingUp className="h-3 w-3 text-green-300" />
              </div>
              <p className="text-base font-bold text-green-300">{formatCurrency(stats.totalIncome)}</p>
              <p className="text-xs text-blue-200">{stats.incomeCount} transactions</p>
            </div>
            <div className="bg-white/10 rounded-xl p-3">
              <div className="flex items-center justify-between mb-1">
                <p className="text-blue-100 text-xs">Expenses</p>
                <TrendingDown className="h-3 w-3 text-red-300" />
              </div>
              <p className="text-base font-bold text-red-300">{formatCurrency(stats.totalExpense)}</p>
              <p className="text-xs text-blue-200">{stats.expenseCount} transactions</p>
            </div>
            <div className="bg-white/10 rounded-xl p-3 col-span-2">
              <div className="flex items-center justify-between mb-1">
                <p className="text-blue-100 text-xs">Net Balance</p>
                <DollarSign className="h-3 w-3 text-yellow-300" />
              </div>
              <p className={`text-lg font-bold ${stats.balance >= 0 ? 'text-green-300' : 'text-red-300'}`}>
                {formatCurrency(stats.balance)}
              </p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-3 gap-3">
          <button
            onClick={() => handleAddTransaction('income')}
            className="bg-green-600 text-white py-3 rounded-xl font-medium text-sm hover:bg-green-700 transition-colors flex items-center justify-center gap-2"
          >
            <Plus className="h-4 w-4" />
            Income
          </button>
          <button
            onClick={() => handleAddTransaction('expense')}
            className="bg-red-600 text-white py-3 rounded-xl font-medium text-sm hover:bg-red-700 transition-colors flex items-center justify-center gap-2"
          >
            <Plus className="h-4 w-4" />
            Expense
          </button>
          <button
            onClick={exportToCSV}
            className="border border-gray-300 bg-white text-gray-700 py-3 rounded-xl font-medium text-sm hover:bg-gray-50 transition-colors flex items-center justify-center gap-2"
          >
            <Download className="h-4 w-4" />
            Export
          </button>
        </div>

        {/* Filter Bar */}
        <div className="bg-white rounded-2xl shadow-sm p-3">
          <div className="flex items-center gap-2">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search transactions..."
                value={filter.search}
                onChange={(e) => setFilter(prev => ({ ...prev, search: e.target.value }))}
                className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`p-2.5 rounded-xl border transition-colors ${
                showFilters || hasActiveFilters
                  ? 'bg-blue-50 border-blue-300 text-blue-600'
                  : 'border-gray-200 text-gray-500 hover:bg-gray-50'
              }`}
            >
              <Filter className="h-4 w-4" />
            </button>
          </div>

          {/* Expandable Filters */}
          {showFilters && (
            <div className="mt-3 space-y-3 pt-3 border-t border-gray-100">
              <select
                value={filter.type}
                onChange={(e) => setFilter(prev => ({ ...prev, type: e.target.value }))}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm bg-gray-50"
              >
                <option value="all">All Types</option>
                <option value="income">Income Only</option>
                <option value="expense">Expenses Only</option>
              </select>
              
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="date"
                  value={filter.startDate}
                  onChange={(e) => setFilter(prev => ({ ...prev, startDate: e.target.value }))}
                  className="px-4 py-2.5 border border-gray-200 rounded-xl text-sm bg-gray-50"
                  placeholder="Start Date"
                />
                <input
                  type="date"
                  value={filter.endDate}
                  onChange={(e) => setFilter(prev => ({ ...prev, endDate: e.target.value }))}
                  className="px-4 py-2.5 border border-gray-200 rounded-xl text-sm bg-gray-50"
                  placeholder="End Date"
                />
              </div>

              {hasActiveFilters && (
                <button
                  onClick={clearFilters}
                  className="w-full py-2 text-red-600 text-sm font-medium"
                >
                  Clear All Filters
                </button>
              )}
            </div>
          )}

          {/* Active Filters Display */}
          {hasActiveFilters && !showFilters && (
            <div className="mt-2 flex flex-wrap gap-2">
              {filter.type !== 'all' && (
                <span className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 rounded-lg text-xs text-blue-700">
                  {filter.type}
                </span>
              )}
              {filter.startDate && (
                <span className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 rounded-lg text-xs text-blue-700">
                  From: {filter.startDate}
                </span>
              )}
              {filter.endDate && (
                <span className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 rounded-lg text-xs text-blue-700">
                  To: {filter.endDate}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Transactions List - Mobile Card View */}
        <div className="space-y-3">
          <div className="flex justify-between items-center px-1">
            <p className="text-xs text-gray-500">
              {filteredTransactions.length} transaction{filteredTransactions.length !== 1 ? 's' : ''}
            </p>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="bg-white rounded-2xl shadow-sm p-4 animate-pulse">
                  <div className="flex justify-between mb-3">
                    <div className="h-4 bg-gray-200 rounded w-1/3"></div>
                    <div className="h-6 bg-gray-200 rounded w-20"></div>
                  </div>
                  <div className="h-3 bg-gray-100 rounded w-2/3"></div>
                </div>
              ))}
            </div>
          ) : filteredTransactions.length === 0 ? (
            <div className="bg-white rounded-2xl shadow-sm text-center py-12 px-4">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
                <Wallet className="h-8 w-8 text-gray-400" />
              </div>
              <p className="text-gray-500 text-sm">No transactions found</p>
              <button
                onClick={() => handleAddTransaction('income')}
                className="mt-3 text-blue-600 text-sm font-medium"
              >
                Add your first transaction
              </button>
            </div>
          ) : (
            filteredTransactions.map((transaction) => (
              <div key={transaction.id} className="bg-white rounded-2xl shadow-sm overflow-hidden">
                <div className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <div className={`h-8 w-8 rounded-full flex items-center justify-center ${
                        transaction.type === 'income' ? 'bg-green-100' : 'bg-red-100'
                      }`}>
                        {transaction.type === 'income' ? (
                          <TrendingUp className="h-4 w-4 text-green-600" />
                        ) : (
                          <TrendingDown className="h-4 w-4 text-red-600" />
                        )}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900 text-sm">
                          {transaction.type === 'income' ? transaction.source : transaction.purpose}
                        </p>
                        <p className="text-xs text-gray-400">
                          {new Date(transaction.date).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`font-bold text-base ${transaction.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                        {transaction.type === 'income' ? '+' : '-'}{formatCurrency(transaction.amount)}
                      </p>
                      <span className={`inline-block text-xs px-2 py-0.5 rounded-full ${
                        transaction.type === 'income' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                      }`}>
                        {transaction.type === 'income' ? 'Income' : 'Expense'}
                      </span>
                    </div>
                  </div>
                  
                  {transaction.description && (
                    <p className="text-xs text-gray-500 mt-2 pt-2 border-t border-gray-100">
                      {transaction.description}
                    </p>
                  )}
                  
                  <div className="flex justify-end gap-3 mt-3 pt-2 border-t border-gray-100">
                    {/* <button
                      onClick={() => handleEditTransaction(transaction)}
                      className="text-blue-600 text-xs flex items-center gap-1"
                    >
                      <Edit className="h-3 w-3" /> Edit
                    </button>
                    <button
                      onClick={() => handleDeleteTransaction(transaction)}
                      className="text-red-600 text-xs flex items-center gap-1"
                    >
                      <Trash2 className="h-3 w-3" /> Delete
                    </button> */}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Add/Edit Transaction Modal - Mobile Optimized */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-end md:items-center justify-center z-50">
          <div className="bg-white rounded-t-2xl md:rounded-2xl w-full max-w-md animate-slide-up">
            <div className="sticky top-0 bg-white px-4 py-3 border-b border-gray-100 flex justify-between items-center">
              <h3 className="font-semibold text-gray-900">
                {editingTransaction ? 'Edit Transaction' : `Add ${formData.type === 'income' ? 'Income' : 'Expense'}`}
              </h3>
              <button onClick={() => setShowModal(false)} className="p-1 hover:bg-gray-100 rounded-full">
                <X className="h-5 w-5 text-gray-400" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-4 space-y-4">
              <div className="flex gap-4">
                <label className="flex-1 flex items-center gap-2 p-3 border rounded-xl cursor-pointer">
                  <input
                    type="radio"
                    value="income"
                    checked={formData.type === 'income'}
                    onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value, source: '', purpose: '' }))}
                    className="mr-1"
                  />
                  <span className="text-sm text-green-600">Income</span>
                </label>
                <label className="flex-1 flex items-center gap-2 p-3 border rounded-xl cursor-pointer">
                  <input
                    type="radio"
                    value="expense"
                    checked={formData.type === 'expense'}
                    onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value, source: '', purpose: '' }))}
                    className="mr-1"
                  />
                  <span className="text-sm text-red-600">Expense</span>
                </label>
              </div>
              
              {formData.type === 'income' ? (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Source *</label>
                  <select
                    value={formData.source}
                    onChange={(e) => setFormData(prev => ({ ...prev, source: e.target.value }))}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="">Select source</option>
                    {incomeSources.map(source => (
                      <option key={source} value={source}>{source}</option>
                    ))}
                  </select>
                </div>
              ) : (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Purpose *</label>
                  <select
                    value={formData.purpose}
                    onChange={(e) => setFormData(prev => ({ ...prev, purpose: e.target.value }))}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="">Select purpose</option>
                    {expensePurposes.map(purpose => (
                      <option key={purpose} value={purpose}>{purpose}</option>
                    ))}
                  </select>
                </div>
              )}
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Amount (₦) *</label>
                <input
                  type="number"
                  value={formData.amount}
                  onChange={(e) => setFormData(prev => ({ ...prev, amount: e.target.value }))}
                  placeholder="0.00"
                  min="0"
                  step="0.01"
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date *</label>
                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  rows="3"
                  placeholder="Optional description"
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 resize-none"
                />
              </div>
              
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 py-3 border border-gray-200 rounded-xl text-gray-700 font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 py-3 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 disabled:opacity-50"
                >
                  {loading ? 'Saving...' : (editingTransaction ? 'Update' : 'Save')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes slide-up {
          from { transform: translateY(100%); }
          to { transform: translateY(0); }
        }
        .animate-slide-up {
          animation: slide-up 0.3s ease-out;
        }
      `}</style>
    </div>
  );
};

export default AccountPage;