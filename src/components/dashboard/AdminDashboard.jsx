import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import StatsCard from './StatsCard';
import RecentTransactions from './RecentTransactions';
import api from '../../services/api';
import { 
  Users, 
  DollarSign, 
  TrendingUp, 
  TrendingDown, 
  AlertCircle,
  Calendar,
  Download,
  RefreshCw,
  Wallet,
  BarChart3,
  ChevronRight,
  PieChart
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import toast from 'react-hot-toast';
import Navbar from '../common/Navbar';

const AdminDashboard = () => {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [monthlyData, setMonthlyData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState('month');
  const [showChart, setShowChart] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [outstandingPayments, setOutstandingPayments] = useState([]); // Add this state

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [selectedPeriod]);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [summaryRes, monthlyRes, paymentsRes] = await Promise.all([
        api.get('/reports/summary'),
        api.get(`/reports/monthly-summary?period=${selectedPeriod}`),
        api.get('/payments/all?status=unpaid&limit=10') // Fetch outstanding payments
      ]);
      setSummary(summaryRes.data.data);
      setMonthlyData(monthlyRes.data.data || []);
      setOutstandingPayments(paymentsRes.data.data?.records || paymentsRes.data.data || []);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchDashboardData();
    setRefreshing(false);
    toast.success('Dashboard refreshed');
  };

  const handleExport = async () => {
    try {
      const response = await api.get('/reports/export/summary', {
        responseType: 'blob'
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `financial_report_${new Date().toISOString()}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Report exported successfully');
    } catch (error) {
      toast.error('Failed to export report');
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
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 py-4 space-y-4">
          <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl p-4 animate-pulse">
            <div className="h-5 bg-white/20 rounded w-1/3 mb-2"></div>
            <div className="h-3 bg-white/20 rounded w-1/2"></div>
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
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 py-4 space-y-4">
        {/* Header with Gradient */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl p-4 text-white">
          <div className="flex items-center justify-between mb-3">
            <div>
              <div className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                <h1 className="font-semibold text-lg">Admin Dashboard</h1>
              </div>
              <p className="text-blue-100 text-xs mt-1">
                Welcome back, {user?.name?.split(' ')[0] || 'Admin'}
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

          {/* Stats Summary Row */}
          <div className="grid grid-cols-3 gap-2 mt-3 pt-3 border-t border-white/10">
            <div className="text-center">
              <p className="text-xs text-blue-200">Total Income</p>
              <p className="text-sm font-bold">{formatCurrency(summary?.totalIncome)}</p>
            </div>
            <div className="text-center">
              <p className="text-xs text-blue-200">Expenses</p>
              <p className="text-sm font-bold">{formatCurrency(summary?.totalExpenditure)}</p>
            </div>
            <div className="text-center">
              <p className="text-xs text-blue-200">Balance</p>
              <p className={`text-sm font-bold ${summary?.totalBalance >= 0 ? 'text-green-300' : 'text-red-300'}`}>
                {formatCurrency(summary?.totalBalance)}
              </p>
            </div>
          </div>
        </div>

        {/* Stats Cards - 2x2 Grid */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white rounded-2xl shadow-sm p-3">
            <div className="flex items-center justify-between mb-2">
              <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center">
                <Users className="h-4 w-4 text-blue-600" />
              </div>
            </div>
            <p className="text-xs text-gray-500">Total Members</p>
            <p className="text-xl font-bold text-gray-900">{summary?.totalMembers || 0}</p>
            <p className="text-xs text-green-600 mt-1">{summary?.paidMembers || 0} paid</p>
          </div>

          <div className="bg-white rounded-2xl shadow-sm p-3">
            <div className="flex items-center justify-between mb-2">
              <div className="h-8 w-8 rounded-full bg-green-100 flex items-center justify-center">
                <TrendingUp className="h-4 w-4 text-green-600" />
              </div>
            </div>
            <p className="text-xs text-gray-500">Total Income</p>
            <p className="text-lg font-bold text-green-600">{formatCurrency(summary?.totalIncome)}</p>
          </div>

          <div className="bg-white rounded-2xl shadow-sm p-3">
            <div className="flex items-center justify-between mb-2">
              <div className="h-8 w-8 rounded-full bg-red-100 flex items-center justify-center">
                <TrendingDown className="h-4 w-4 text-red-600" />
              </div>
            </div>
            <p className="text-xs text-gray-500">Expenditure</p>
            <p className="text-lg font-bold text-red-600">{formatCurrency(summary?.totalExpenditure)}</p>
          </div>

          <div className="bg-white rounded-2xl shadow-sm p-3">
            <div className="flex items-center justify-between mb-2">
              <div className="h-8 w-8 rounded-full bg-yellow-100 flex items-center justify-center">
                <AlertCircle className="h-4 w-4 text-yellow-600" />
              </div>
            </div>
            <p className="text-xs text-gray-500">Outstanding</p>
            <p className="text-lg font-bold text-yellow-600">{formatCurrency(summary?.outstandingPayments)}</p>
          </div>
        </div>

        {/* Quick Stats Row */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600">Current Balance</p>
                <p className={`text-base font-bold ${summary?.totalBalance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {formatCurrency(summary?.totalBalance)}
                </p>
              </div>
              <Wallet className="h-5 w-5 text-blue-500" />
            </div>
          </div>

          <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-2xl p-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600">Payment Rate</p>
                <p className="text-base font-bold text-purple-600">
                  {summary?.totalMembers > 0 ? Math.round((summary.paidMembers / summary.totalMembers) * 100) : 0}%
                </p>
              </div>
              <PieChart className="h-5 w-5 text-purple-500" />
            </div>
          </div>
        </div>

        {/* Period Selector & Export */}
        <div className="bg-white rounded-2xl shadow-sm p-3">
          <div className="flex items-center justify-between mb-3">
            <div className="flex gap-1">
              {['week', 'month', 'year'].map((period) => (
                <button
                  key={period}
                  onClick={() => setSelectedPeriod(period)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
                    selectedPeriod === period
                      ? 'bg-blue-600 text-white shadow-md'
                      : 'bg-gray-100 text-gray-600'
                  }`}
                >
                  {period.charAt(0).toUpperCase() + period.slice(1)}
                </button>
              ))}
            </div>
            {/* <button
              onClick={handleExport}
              className="flex items-center gap-1 px-3 py-1.5 bg-green-600 text-white rounded-xl text-xs font-medium"
            >
              <Download className="h-3 w-3" />
              Export
            </button> */}
          </div>

          {/* Chart Toggle for Mobile */}
          {/* {isMobile && (
            <button
              onClick={() => setShowChart(!showChart)}
              className="w-full flex items-center justify-between p-3 bg-gray-50 rounded-xl mb-3"
            >
              <span className="text-sm text-gray-600">Financial Overview</span>
              <ChevronRight className={`h-4 w-4 text-gray-400 transition-transform ${showChart ? 'rotate-90' : ''}`} />
            </button>
          )} */}

          {/* Chart Section */}
          {/* {(showChart || !isMobile) && (
            <div className="mt-3">
              <div style={{ height: isMobile ? 200 : 300, width: '100%' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlyData} margin={{ top: 10, right: 10, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="monthName" tick={{ fontSize: isMobile ? 10 : 12 }} />
                    <YAxis tick={{ fontSize: isMobile ? 10 : 12 }} />
                    <Tooltip 
                      formatter={(value) => formatCurrency(value)}
                      contentStyle={{ fontSize: 12, borderRadius: 12 }}
                    />
                    <Bar dataKey="income" fill="#10B981" name="Income" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="expenditure" fill="#EF4444" name="Expenditure" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )} */}
        </div>

        {/* Registration Fee Card */}
        {/* <div className="bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl p-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Calendar className="h-4 w-4" />
                <p className="text-xs font-medium">Registration Fee</p>
              </div>
              <p className="text-2xl font-bold">₦500</p>
              <p className="text-xs text-purple-200 mt-1">per member</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-purple-200">Collection Rate</p>
              <p className="text-xl font-bold">
                {summary?.totalMembers > 0 ? Math.round((summary.paidMembers / summary.totalMembers) * 100) : 0}%
              </p>
            </div>
          </div>
          <div className="mt-3 pt-3 border-t border-purple-400/30">
            <div className="flex justify-between text-xs">
              <span>Paid: {summary?.paidMembers || 0}</span>
              <span>Total: {summary?.totalMembers || 0}</span>
            </div>
            <div className="w-full bg-purple-400/30 rounded-full h-1.5 mt-2">
              <div 
                className="bg-white rounded-full h-1.5 transition-all duration-500"
                style={{ width: `${summary?.totalMembers > 0 ? ((summary.paidMembers / summary.totalMembers) * 100) : 0}%` }}
              ></div>
            </div>
          </div>
        </div> */}

        {/* Recent Transactions */}
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100">
            <h2 className="font-semibold text-gray-800 text-sm flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-green-500" />
              Recent Transactions
            </h2>
          </div>
          <div className="p-3">
            <RecentTransactions isMobile={isMobile} limit={5} />
          </div>
        </div>

        {/* Quick Stats Footer */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl p-3">
            <p className="text-xs text-gray-600 mb-1">Average Payment</p>
            <p className="text-sm font-bold text-green-700">
              {summary?.totalMembers > 0 
                ? formatCurrency(Math.round(summary.totalIncome / summary.totalMembers))
                : formatCurrency(0)}
            </p>
          </div>
          <div className="bg-gradient-to-r from-orange-50 to-amber-50 rounded-2xl p-3">
            <p className="text-xs text-gray-600 mb-1">Pending Dues</p>
            <p className="text-sm font-bold text-orange-700">
              {outstandingPayments?.length || 0} items
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;