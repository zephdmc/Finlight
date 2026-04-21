import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/common/Navbar';
import StatsCard from '../components/dashboard/StatsCard';
import api from '../services/api';
import { 
  CreditCard, 
  DollarSign, 
  CheckCircle, 
  AlertCircle,
  TrendingUp,
  TrendingDown,
  Users,
  Clock,
  Wallet,
  Calendar,
  ArrowRight,
  Package,
  RefreshCw,
  Eye,
  Building2,
  PiggyBank,
  Filter,
  X,
  ChevronDown
} from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

const MemberDashboard = () => {
  const { user } = useAuth();
  const [payments, setPayments] = useState([]);
  const [summary, setSummary] = useState(null);
  const [orgSummary, setOrgSummary] = useState(null);
  const [incomeList, setIncomeList] = useState([]);
  const [expenditureList, setExpenditureList] = useState([]);
  const [showTransactions, setShowTransactions] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  
  // Filter states
  const [incomeFilter, setIncomeFilter] = useState('all');
  const [expenditureFilter, setExpenditureFilter] = useState('all');
  const [showIncomeFilters, setShowIncomeFilters] = useState(false);
  const [showExpenditureFilters, setShowExpenditureFilters] = useState(false);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    fetchMemberData();
    fetchTransactionData();
  }, []);

  const fetchMemberData = async () => {
    setLoading(true);
    try {
      const userId = user?._id || user?.id;
      
      const promises = [
        api.get('/payments'),
        api.get('/reports/summary')
      ];
      
      if (userId) {
        promises.push(api.get(`/users/${userId}/payment-summary`));
      }
      
      const results = await Promise.all(promises);
      
      let paymentsData = [];
      const paymentsResponse = results[0].data;
      
      if (paymentsResponse?.data?.records && Array.isArray(paymentsResponse.data.records)) {
        paymentsData = paymentsResponse.data.records;
      } else if (paymentsResponse?.records && Array.isArray(paymentsResponse.records)) {
        paymentsData = paymentsResponse.records;
      } else if (Array.isArray(paymentsResponse)) {
        paymentsData = paymentsResponse;
      } else if (paymentsResponse?.data && Array.isArray(paymentsResponse.data)) {
        paymentsData = paymentsResponse.data;
      } else {
        paymentsData = [];
      }
      
      setPayments(paymentsData);
      
      let orgSummaryData = results[1].data?.data || results[1].data;
      setOrgSummary(orgSummaryData);
      
      if (results[2]) {
        setSummary(results[2].data?.data || results[2].data);
      }
    } catch (error) {
      console.error('Error fetching member data:', error);
      if (error.response?.status !== 400 && error.response?.status !== 403) {
        toast.error('Failed to load dashboard data');
      }
      setPayments([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchTransactionData = async () => {
    try {
      const [incomeRes, expenditureRes] = await Promise.all([
        api.get('/transactions/income/public?limit=100').catch(() => ({ data: { data: { records: [] } } })),
        api.get('/transactions/expenditure/public?limit=100').catch(() => ({ data: { data: { records: [] } } }))
      ]);
      
      let incomeData = [];
      let expenditureData = [];
      
      const incomeResponse = incomeRes.data;
      if (incomeResponse?.data?.records && Array.isArray(incomeResponse.data.records)) {
        incomeData = incomeResponse.data.records;
      } else if (incomeResponse?.records && Array.isArray(incomeResponse.records)) {
        incomeData = incomeResponse.records;
      } else if (Array.isArray(incomeResponse)) {
        incomeData = incomeResponse;
      } else if (incomeResponse?.data && Array.isArray(incomeResponse.data)) {
        incomeData = incomeResponse.data;
      }
      
      const expenditureResponse = expenditureRes.data;
      if (expenditureResponse?.data?.records && Array.isArray(expenditureResponse.data.records)) {
        expenditureData = expenditureResponse.data.records;
      } else if (expenditureResponse?.records && Array.isArray(expenditureResponse.records)) {
        expenditureData = expenditureResponse.records;
      } else if (Array.isArray(expenditureResponse)) {
        expenditureData = expenditureResponse;
      } else if (expenditureResponse?.data && Array.isArray(expenditureResponse.data)) {
        expenditureData = expenditureResponse.data;
      }
      
      setIncomeList(incomeData);
      setExpenditureList(expenditureData);
    } catch (error) {
      console.error('Error fetching transaction data:', error);
      setIncomeList([]);
      setExpenditureList([]);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await Promise.all([fetchMemberData(), fetchTransactionData()]);
    setRefreshing(false);
    toast.success('Dashboard refreshed');
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount || 0);
  };

  const formatTransactionDate = (item) => {
    const dateValue = item?.date || item?.createdAt || item?.paidAt;
    if (!dateValue) return 'N/A';
    try {
      return new Date(dateValue).toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric',
        year: 'numeric'
      });
    } catch {
      return 'N/A';
    }
  };

  // Get unique sources for income filter
  const getUniqueIncomeSources = () => {
    const sources = new Set();
    incomeList.forEach(item => {
      const source = item.source || item.description || 'Other';
      sources.add(source);
    });
    return ['all', ...Array.from(sources)];
  };

  // Get unique purposes for expenditure filter
  const getUniqueExpenditurePurposes = () => {
    const purposes = new Set();
    expenditureList.forEach(item => {
      const purpose = item.purpose || item.description || 'Other';
      purposes.add(purpose);
    });
    return ['all', ...Array.from(purposes)];
  };

  // Filter income list
  const filteredIncome = incomeFilter === 'all' 
    ? incomeList 
    : incomeList.filter(item => {
        const source = item.source || item.description || 'Other';
        return source === incomeFilter;
      });

  // Filter expenditure list
  const filteredExpenditure = expenditureFilter === 'all' 
    ? expenditureList 
    : expenditureList.filter(item => {
        const purpose = item.purpose || item.description || 'Other';
        return purpose === expenditureFilter;
      });

  // Calculate filtered totals
  const filteredIncomeTotal = filteredIncome.reduce((sum, item) => sum + (item.amount || 0), 0);
  const filteredExpenditureTotal = filteredExpenditure.reduce((sum, item) => sum + (item.amount || 0), 0);

  // Clear filters
  const clearIncomeFilter = () => setIncomeFilter('all');
  const clearExpenditureFilter = () => setExpenditureFilter('all');

  // Safely handle payments array
  const paymentsArray = Array.isArray(payments) ? payments : [];
  
  // Calculate totals from income and expenditure lists
  const totalIncome = Array.isArray(incomeList) ? incomeList.reduce((sum, item) => sum + (item.amount || 0), 0) : 0;
  const totalExpenditure = Array.isArray(expenditureList) ? expenditureList.reduce((sum, item) => sum + (item.amount || 0), 0) : 0;
  
  // Calculate organization balance (Income - Expenditure)
  const orgBalance = totalIncome - totalExpenditure;

  const outstandingPayments = paymentsArray.filter(p => p?.status === 'unpaid') || [];
  const paidPayments = paymentsArray.filter(p => p?.status === 'paid') || [];
  const totalOutstanding = outstandingPayments.reduce((sum, p) => sum + (p?.amount || 0), 0);
  const totalPaid = paidPayments.reduce((sum, p) => sum + (p?.amount || 0), 0);

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl p-4 animate-pulse">
          <div className="h-6 bg-white/20 rounded w-1/2 mb-2"></div>
          <div className="h-4 bg-white/20 rounded w-2/3"></div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-white rounded-2xl shadow-sm p-4 animate-pulse">
              <div className="h-3 bg-gray-200 rounded w-1/2 mb-3"></div>
              <div className="h-6 bg-gray-200 rounded w-3/4"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
      <div className="space-y-4 pb-20">
            <Navbar />
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl p-4 text-white">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <Wallet className="h-5 w-5" />
              <h1 className="font-bold text-lg">Welcome back!</h1>
            </div>
            <p className="text-blue-100 text-xs">
              {user?.name?.split(' ')[0] || 'Member'}
            </p>
          </div>
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="p-2 bg-white/20 rounded-xl hover:bg-white/30 transition-colors"
          >
            <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>
        <p className="text-xs text-blue-100 mt-2 opacity-80">Your financial summary</p>
      </div>

      {/* Personal Stats Cards */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white rounded-2xl shadow-sm p-3">
          <div className="flex items-center justify-between mb-2">
            <div className="h-8 w-8 rounded-full bg-green-100 flex items-center justify-center">
              <CheckCircle className="h-4 w-4 text-green-600" />
            </div>
          </div>
          <p className="text-xs text-gray-500">Total Paid</p>
          <p className="text-lg font-bold text-green-600">{formatCurrency(totalPaid)}</p>
        </div>
        
        <div className="bg-white rounded-2xl shadow-sm p-3">
          <div className="flex items-center justify-between mb-2">
            <div className="h-8 w-8 rounded-full bg-yellow-100 flex items-center justify-center">
              <AlertCircle className="h-4 w-4 text-yellow-600" />
            </div>
          </div>
          <p className="text-xs text-gray-500">Outstanding</p>
          <p className="text-lg font-bold text-yellow-600">{formatCurrency(totalOutstanding)}</p>
        </div>
        
        <div className="bg-white rounded-2xl shadow-sm p-3">
          <div className="flex items-center justify-between mb-2">
            <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center">
              <CreditCard className="h-4 w-4 text-blue-600" />
            </div>
          </div>
          <p className="text-xs text-gray-500">Payments Made</p>
          <p className="text-lg font-bold text-blue-600">{paidPayments.length}</p>
        </div>
        
        <div className="bg-white rounded-2xl shadow-sm p-3">
          <div className="flex items-center justify-between mb-2">
            <div className="h-8 w-8 rounded-full bg-red-100 flex items-center justify-center">
              <Clock className="h-4 w-4 text-red-600" />
            </div>
          </div>
          <p className="text-xs text-gray-500">Pending</p>
          <p className="text-lg font-bold text-red-600">{outstandingPayments.length}</p>
        </div>
      </div>

      {/* Organization Financial Health */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
          <h2 className="font-semibold text-gray-800 text-sm flex items-center gap-2">
            <Building2 className="h-4 w-4 text-blue-600" />
            Organization Financial Health
          </h2>
        </div>
        <div className="p-4 space-y-3">
          <div className={`flex justify-between items-center p-3 rounded-xl border ${
            orgBalance >= 0 
              ? 'bg-gradient-to-r from-green-50 to-emerald-50 border-green-200' 
              : 'bg-gradient-to-r from-red-50 to-rose-50 border-red-200'
          }`}>
            <div className="flex items-center gap-2">
              <PiggyBank className={`h-4 w-4 ${orgBalance >= 0 ? 'text-green-600' : 'text-red-600'}`} />
              <span className={`text-xs font-medium ${orgBalance >= 0 ? 'text-green-700' : 'text-red-700'}`}>
                Current Balance
              </span>
            </div>
            <span className={`text-base font-bold ${orgBalance >= 0 ? 'text-green-700' : 'text-red-700'}`}>
              {formatCurrency(orgBalance)}
            </span>
          </div>
          
          <div className="flex justify-between items-center p-3 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl">
            <span className="text-xs font-medium text-blue-700">Total Income (All Time)</span>
            <span className="text-base font-bold text-blue-700">{formatCurrency(totalIncome)}</span>
          </div>
          
          <div className="flex justify-between items-center p-3 bg-gradient-to-r from-red-50 to-rose-50 rounded-xl">
            <span className="text-xs font-medium text-red-700">Total Expenditure (All Time)</span>
            <span className="text-base font-bold text-red-700">{formatCurrency(totalExpenditure)}</span>
          </div>
          
          <div className="flex justify-between items-center p-3 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl">
            <span className="text-xs font-medium text-purple-700">Total Members</span>
            <span className="text-base font-bold text-purple-700">{orgSummary?.totalMembers || 0}</span>
          </div>
        </div>
      </div>

      {/* Organization Income/Expenditure Section - With Filters */}
      {(incomeList.length > 0 || expenditureList.length > 0) && (
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100 bg-gradient-to-r from-indigo-50 to-purple-50">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-gray-800 text-sm flex items-center gap-2">
                <Eye className="h-4 w-4 text-indigo-600" />
                Organization Financial Records
              </h2>
              <button
                onClick={() => setShowTransactions(!showTransactions)}
                className="text-xs text-indigo-600 font-medium"
              >
                {showTransactions ? 'Hide' : 'View Details'}
              </button>
            </div>
          </div>
          
          {showTransactions && (
            <div className="p-4">
              {/* Summary Cards with Filtered Totals */}
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-3">
                  <p className="text-xs text-green-600 font-medium">Total Income</p>
                  <p className="text-base font-bold text-green-700">{formatCurrency(totalIncome)}</p>
                </div>
                <div className="bg-gradient-to-r from-red-50 to-rose-50 rounded-xl p-3">
                  <p className="text-xs text-red-600 font-medium">Total Expenditure</p>
                  <p className="text-base font-bold text-red-700">{formatCurrency(totalExpenditure)}</p>
                </div>
              </div>
              
              {/* Income Section with Filter */}
              {incomeList.length > 0 && (
                <div className="mb-6">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-semibold text-green-700 flex items-center gap-2">
                      <TrendingUp className="h-3 w-3" />
                      Income Records
                    </h3>
                    <div className="relative">
                      <button
                        onClick={() => setShowIncomeFilters(!showIncomeFilters)}
                        className="flex items-center gap-1 px-2 py-1 text-xs bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                      >
                        <Filter className="h-3 w-3" />
                        Filter
                        {incomeFilter !== 'all' && (
                          <span className="ml-1 w-1.5 h-1.5 bg-green-500 rounded-full"></span>
                        )}
                      </button>
                      
                      {showIncomeFilters && (
                        <div className="absolute right-0 top-full mt-1 z-10 bg-white rounded-xl shadow-lg border border-gray-200 min-w-[150px]">
                          <div className="p-2">
                            <div className="flex items-center justify-between mb-2 px-2">
                              <span className="text-xs font-medium text-gray-700">Filter by Source</span>
                              {incomeFilter !== 'all' && (
                                <button
                                  onClick={clearIncomeFilter}
                                  className="text-xs text-red-500 hover:text-red-700"
                                >
                                  Clear
                                </button>
                              )}
                            </div>
                            <div className="max-h-48 overflow-y-auto">
                              {getUniqueIncomeSources().map(source => (
                                <button
                                  key={source}
                                  onClick={() => {
                                    setIncomeFilter(source);
                                    setShowIncomeFilters(false);
                                  }}
                                  className={`w-full text-left px-3 py-1.5 text-xs rounded-lg transition-colors ${
                                    incomeFilter === source
                                      ? 'bg-green-50 text-green-700 font-medium'
                                      : 'text-gray-600 hover:bg-gray-50'
                                  }`}
                                >
                                  {source === 'all' ? 'All Sources' : source}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  {/* Filtered Total */}
                  {incomeFilter !== 'all' && (
                    <div className="mb-3 p-2 bg-green-50 rounded-lg flex justify-between items-center">
                      <span className="text-xs text-green-700">Filtered Total:</span>
                      <span className="text-sm font-bold text-green-700">{formatCurrency(filteredIncomeTotal)}</span>
                    </div>
                  )}
                  
                  <div className="space-y-2 max-h-60 overflow-y-auto">
                    {filteredIncome.slice(0, 10).map((item, idx) => (
                      <div key={idx} className="flex justify-between items-center p-2 bg-green-50 rounded-lg">
                        <div className="flex-1">
                          <p className="text-xs font-medium text-gray-800">
                            {item.description || item.source || 'Income'}
                          </p>
                          <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                            <Calendar className="h-3 w-3" />
                            {formatTransactionDate(item)}
                          </p>
                        </div>
                        <p className="text-xs font-bold text-green-600 ml-2">+{formatCurrency(item.amount)}</p>
                      </div>
                    ))}
                    {filteredIncome.length === 0 && (
                      <div className="text-center py-4 text-gray-500 text-xs">
                        No income records match the filter
                      </div>
                    )}
                  </div>
                </div>
              )}
              
              {/* Expenditure Section with Filter */}
              {expenditureList.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-semibold text-red-700 flex items-center gap-2">
                      <TrendingDown className="h-3 w-3" />
                      Expenditure Records
                    </h3>
                    <div className="relative">
                      <button
                        onClick={() => setShowExpenditureFilters(!showExpenditureFilters)}
                        className="flex items-center gap-1 px-2 py-1 text-xs bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                      >
                        <Filter className="h-3 w-3" />
                        Filter
                        {expenditureFilter !== 'all' && (
                          <span className="ml-1 w-1.5 h-1.5 bg-red-500 rounded-full"></span>
                        )}
                      </button>
                      
                      {showExpenditureFilters && (
                        <div className="absolute right-0 top-full mt-1 z-10 bg-white rounded-xl shadow-lg border border-gray-200 min-w-[150px]">
                          <div className="p-2">
                            <div className="flex items-center justify-between mb-2 px-2">
                              <span className="text-xs font-medium text-gray-700">Filter by Purpose</span>
                              {expenditureFilter !== 'all' && (
                                <button
                                  onClick={clearExpenditureFilter}
                                  className="text-xs text-red-500 hover:text-red-700"
                                >
                                  Clear
                                </button>
                              )}
                            </div>
                            <div className="max-h-48 overflow-y-auto">
                              {getUniqueExpenditurePurposes().map(purpose => (
                                <button
                                  key={purpose}
                                  onClick={() => {
                                    setExpenditureFilter(purpose);
                                    setShowExpenditureFilters(false);
                                  }}
                                  className={`w-full text-left px-3 py-1.5 text-xs rounded-lg transition-colors ${
                                    expenditureFilter === purpose
                                      ? 'bg-red-50 text-red-700 font-medium'
                                      : 'text-gray-600 hover:bg-gray-50'
                                  }`}
                                >
                                  {purpose === 'all' ? 'All Purposes' : purpose}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  {/* Filtered Total */}
                  {expenditureFilter !== 'all' && (
                    <div className="mb-3 p-2 bg-red-50 rounded-lg flex justify-between items-center">
                      <span className="text-xs text-red-700">Filtered Total:</span>
                      <span className="text-sm font-bold text-red-700">{formatCurrency(filteredExpenditureTotal)}</span>
                    </div>
                  )}
                  
                  <div className="space-y-2 max-h-60 overflow-y-auto">
                    {filteredExpenditure.slice(0, 10).map((item, idx) => (
                      <div key={idx} className="flex justify-between items-center p-2 bg-red-50 rounded-lg">
                        <div className="flex-1">
                          <p className="text-xs font-medium text-gray-800">
                            {item.description || item.purpose || 'Expenditure'}
                          </p>
                          <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                            <Calendar className="h-3 w-3" />
                            {formatTransactionDate(item)}
                          </p>
                        </div>
                        <p className="text-xs font-bold text-red-600 ml-2">-{formatCurrency(item.amount)}</p>
                      </div>
                    ))}
                    {filteredExpenditure.length === 0 && (
                      <div className="text-center py-4 text-gray-500 text-xs">
                        No expenditure records match the filter
                      </div>
                    )}
                  </div>
                </div>
              )}
              
              <p className="text-xs text-gray-400 text-center mt-4 pt-2 border-t border-gray-100">
                * Members can view financial records for transparency
              </p>
            </div>
          )}
        </div>
      )}

      {/* Outstanding Payments Section */}
      {outstandingPayments.length > 0 && (
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100 bg-gradient-to-r from-yellow-50 to-white">
            <h2 className="font-semibold text-gray-800 text-sm flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-yellow-500" />
              Outstanding Payments ({outstandingPayments.length})
            </h2>
          </div>
          <div className="divide-y divide-gray-100">
            {outstandingPayments.slice(0, 3).map(payment => (
              <div key={payment._id} className="p-4 flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-800 text-sm capitalize">{payment.type || 'Payment'}</p>
                        <p className="text-xs text-gray-500 mt-0.5">
                        Due: <Calendar className="h-3 w-3" />
                        {formatTransactionDate(payment)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-yellow-600 text-sm">{formatCurrency(payment.amount)}</p>
                  <Link to="/payments" className="text-xs text-blue-600 font-medium">
                    Pay Now →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Payment History */}
      {paidPayments.length > 0 && (
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100 bg-gradient-to-r from-green-50 to-white">
            <h2 className="font-semibold text-gray-800 text-sm flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-green-500" />
              Recent Payments
            </h2>
          </div>
          <div className="divide-y divide-gray-100">
            {paidPayments.slice(0, 3).map(payment => (
              <div key={payment._id} className="p-4 flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-800 text-sm capitalize">{payment.type || 'Payment'}</p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {payment.paidAt ? new Date(payment.paidAt).toLocaleDateString() : 'N/A'}
                  </p>
                </div>
                <p className="font-bold text-green-600 text-sm">{formatCurrency(payment.amount)}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {outstandingPayments.length === 0 && paidPayments.length === 0 && (
        <div className="bg-white rounded-2xl shadow-sm text-center py-12 px-4">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
            <CreditCard className="h-8 w-8 text-gray-400" />
          </div>
          <h3 className="text-base font-medium text-gray-900 mb-1">No Payment Records</h3>
          <p className="text-xs text-gray-500">You don't have any payment records yet.</p>
        </div>
      )}
    </div>
  );
};

export default MemberDashboard;