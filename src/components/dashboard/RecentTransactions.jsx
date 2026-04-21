import { useEffect, useState } from 'react';
import api from '../../services/api';
import { ArrowUpRight, ArrowDownRight, Clock, RefreshCw, Eye, ChevronRight } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

/**
 * Recent Transactions Component - Banking App Style
 * Displays recent income and expenditure records
 */
const RecentTransactions = ({ limit = 5, isMobile = false, showViewAll = true }) => {
  const navigate = useNavigate();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchRecentTransactions();
  }, [limit]);

  const fetchRecentTransactions = async () => {
    try {
      const { data } = await api.get(`/transactions/recent?limit=${limit}`);
      setTransactions(data.data || []);
    } catch (error) {
      console.error('Error fetching transactions:', error);
      toast.error('Failed to load recent transactions');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchRecentTransactions();
    toast.success('Transactions refreshed');
  };

  const handleViewAll = () => {
    navigate('/account');
  };

  const getTransactionIcon = (type) => {
    return type === 'income' ? (
      <div className="h-8 w-8 rounded-full bg-green-100 flex items-center justify-center">
        <ArrowUpRight className="h-4 w-4 text-green-600" />
      </div>
    ) : (
      <div className="h-8 w-8 rounded-full bg-red-100 flex items-center justify-center">
        <ArrowDownRight className="h-4 w-4 text-red-600" />
      </div>
    );
  };

  const getTransactionColor = (type) => {
    return type === 'income' ? 'text-green-600' : 'text-red-600';
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount || 0);
  };

  const formatDate = (date) => {
    try {
      return formatDistanceToNow(new Date(date), { addSuffix: true });
    } catch {
      return 'recently';
    }
  };

  if (loading) {
    return (
      <div className="space-y-3">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="animate-pulse">
            <div className="bg-gray-100 rounded-xl p-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 bg-gray-200 rounded-full"></div>
                <div className="flex-1">
                  <div className="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/3"></div>
                </div>
                <div className="h-5 bg-gray-200 rounded w-16"></div>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (transactions.length === 0) {
    return (
      <div className="text-center py-8">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-3">
          <Clock className="h-8 w-8 text-gray-400" />
        </div>
        <p className="text-sm text-gray-500">No recent transactions</p>
        <button
          onClick={handleRefresh}
          className="mt-3 text-xs text-blue-600 flex items-center justify-center gap-1"
        >
          <RefreshCw className="h-3 w-3" />
          Refresh
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Header with refresh */}
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 text-gray-400" />
          <h3 className="text-sm font-semibold text-gray-700">Recent Transactions</h3>
        </div>
        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="p-1.5 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Transactions List */}
      <div className="space-y-2">
        {transactions.map((transaction, index) => (
          <div
            key={transaction.id || index}
            className="bg-white rounded-xl p-3 hover:bg-gray-50 transition-all duration-150 cursor-pointer border border-gray-100"
            onClick={() => navigate('/account')}
          >
            <div className="flex items-center gap-3">
              {getTransactionIcon(transaction.type)}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <p className="font-medium text-gray-900 text-sm truncate">
                    {transaction.description || (transaction.type === 'income' ? transaction.source : transaction.purpose)}
                  </p>
                  <p className={`font-semibold text-sm ${getTransactionColor(transaction.type)}`}>
                    {transaction.type === 'income' ? '+' : '-'}{formatCurrency(transaction.amount)}
                  </p>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <p className="text-xs text-gray-400 truncate max-w-[150px]">
                      {transaction.reference?.slice(0, 10) || 'TXN'}
                    </p>
                    <span className="text-xs text-gray-300">•</span>
                    <p className="text-xs text-gray-400">
                      {formatDate(transaction.createdAt)}
                    </p>
                  </div>
                  {transaction.createdBy && (
                    <p className="text-xs text-gray-400 truncate max-w-[100px]">
                      by {transaction.createdBy}
                    </p>
                  )}
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-gray-300 flex-shrink-0" />
            </div>
          </div>
        ))}
      </div>

      {/* View All Button */}
      {showViewAll && transactions.length >= limit && (
        <button
          onClick={handleViewAll}
          className="w-full mt-2 py-2 text-center text-sm text-blue-600 font-medium hover:text-blue-700 transition-colors flex items-center justify-center gap-1"
        >
          View All Transactions
          <ChevronRight className="h-4 w-4" />
        </button>
      )}

      {/* Mini summary for mobile */}
      {isMobile && transactions.length > 0 && (
        <div className="mt-3 pt-3 border-t border-gray-100">
          <div className="flex justify-between text-xs">
            <span className="text-gray-500">Total Transactions</span>
            <span className="font-medium text-gray-700">{transactions.length}</span>
          </div>
        </div>
      )}
    </div>
  );
};

// Alternative Compact Version for Dashboard Sidebar
export const CompactRecentTransactions = ({ limit = 3 }) => {
  const navigate = useNavigate();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    try {
      const { data } = await api.get(`/transactions/recent?limit=${limit}`);
      setTransactions(data.data || []);
    } catch (error) {
      console.error('Error fetching transactions:', error);
    } finally {
      setLoading(false);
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

  if (loading) {
    return (
      <div className="space-y-2">
        {[...Array(2)].map((_, i) => (
          <div key={i} className="animate-pulse">
            <div className="h-12 bg-gray-100 rounded-lg"></div>
          </div>
        ))}
      </div>
    );
  }

  if (transactions.length === 0) {
    return (
      <p className="text-xs text-gray-500 text-center py-4">No transactions</p>
    );
  }

  return (
    <div className="space-y-2">
      {transactions.map((transaction, index) => (
        <div
          key={transaction.id || index}
          className="flex items-center justify-between p-2 hover:bg-gray-50 rounded-lg cursor-pointer transition-colors"
          onClick={() => navigate('/account')}
        >
          <div className="flex items-center gap-2">
            {transaction.type === 'income' ? (
              <ArrowUpRight className="h-3 w-3 text-green-500" />
            ) : (
              <ArrowDownRight className="h-3 w-3 text-red-500" />
            )}
            <span className="text-xs text-gray-600 truncate max-w-[120px]">
              {transaction.description || (transaction.type === 'income' ? transaction.source : transaction.purpose)}
            </span>
          </div>
          <span className={`text-xs font-medium ${transaction.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
            {transaction.type === 'income' ? '+' : '-'}{formatCurrency(transaction.amount)}
          </span>
        </div>
      ))}
      {transactions.length >= limit && (
        <button
          onClick={() => navigate('/account')}
          className="w-full text-xs text-blue-600 text-center pt-2"
        >
          View all →
        </button>
      )}
    </div>
  );
};

export default RecentTransactions;