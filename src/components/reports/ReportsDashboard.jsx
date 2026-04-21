import { useEffect, useState } from 'react';
import api from '../../services/api';
import { 
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts';
import { Download, Calendar, TrendingUp, TrendingDown, DollarSign, Users, Wallet, PieChart as PieChartIcon, BarChart3, RefreshCw, ChevronRight } from 'lucide-react';
import toast from 'react-hot-toast';
import LoadingSpinner from '../common/LoadingSpinner';

/**
 * Reports Dashboard Component - Banking App Style
 * Comprehensive financial reporting with charts and exports
 */
const ReportsDashboard = () => {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [summary, setSummary] = useState(null);
  const [monthlyData, setMonthlyData] = useState([]);
  const [paymentDistribution, setPaymentDistribution] = useState([]);
  const [selectedPeriod, setSelectedPeriod] = useState('month');
  const [dateRange, setDateRange] = useState({
    startDate: new Date(new Date().setMonth(new Date().getMonth() - 1)).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0]
  });
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [showDatePicker, setShowDatePicker] = useState(false);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    fetchReportData();
  }, [selectedPeriod, dateRange]);

  const fetchReportData = async () => {
    setLoading(true);
    try {
      const [summaryRes, monthlyRes, distributionRes] = await Promise.all([
        api.get('/reports/summary'),
        api.get(`/reports/monthly-summary?period=${selectedPeriod}`),
        api.get('/payments/summary')
      ]);
      
      setSummary(summaryRes.data.data);
      setMonthlyData(monthlyRes.data.data || []);
      
      const distribution = distributionRes.data.data.byType || {};
      const pieData = Object.keys(distribution).map(key => ({
        name: key.charAt(0).toUpperCase() + key.slice(1),
        value: distribution[key].total
      }));
      setPaymentDistribution(pieData);
    } catch (error) {
      toast.error('Failed to load report data');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchReportData();
    setRefreshing(false);
    toast.success('Reports refreshed');
  };

  const handleExport = async (type) => {
    try {
      const response = await api.get(`/reports/export/${type}`, {
        params: {
          startDate: dateRange.startDate,
          endDate: dateRange.endDate
        },
        responseType: 'blob'
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${type}_report_${new Date().toISOString()}.csv`);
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

  const COLORS = ['#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#3B82F6'];
  const textSize = isMobile ? 'text-xs' : 'text-sm';
  const titleSize = isMobile ? 'text-lg' : 'text-2xl';

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-20">
      {/* Header with Gradient */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl p-4 text-white">
        <div className="flex items-center justify-between mb-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <BarChart3 className="h-5 w-5" />
              <h1 className="font-semibold text-lg">Financial Reports</h1>
            </div>
            <p className="text-blue-100 text-xs">Comprehensive financial analytics</p>
          </div>
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="p-2 bg-white/20 rounded-xl hover:bg-white/30 transition-colors"
          >
            <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>

        {/* Date Range - Mobile Optimized */}
        <div className="mt-3">
          <button
            onClick={() => setShowDatePicker(!showDatePicker)}
            className="w-full flex items-center justify-between bg-white/10 rounded-xl px-3 py-2"
          >
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              <span className="text-xs">Filter by date</span>
            </div>
            <ChevronRight className="h-4 w-4" />
          </button>
          
          {showDatePicker && (
            <div className="mt-2 bg-white/10 rounded-xl p-3 space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-xs text-blue-100">From:</span>
                <input
                  type="date"
                  value={dateRange.startDate}
                  onChange={(e) => setDateRange(prev => ({ ...prev, startDate: e.target.value }))}
                  className="flex-1 px-2 py-1 rounded-lg text-gray-900 text-xs"
                />
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-blue-100">To:</span>
                <input
                  type="date"
                  value={dateRange.endDate}
                  onChange={(e) => setDateRange(prev => ({ ...prev, endDate: e.target.value }))}
                  className="flex-1 px-2 py-1 rounded-lg text-gray-900 text-xs"
                />
              </div>
              <button
                onClick={() => {
                  fetchReportData();
                  setShowDatePicker(false);
                }}
                className="w-full py-2 bg-blue-500 rounded-lg text-xs font-medium mt-2"
              >
                Apply Filter
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Summary Cards - Mobile Optimized */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white rounded-2xl shadow-sm p-3">
          <div className="flex items-center justify-between mb-1">
            <p className="text-xs text-gray-500">Total Income</p>
            <TrendingUp className="h-4 w-4 text-green-500" />
          </div>
          <p className="text-lg font-bold text-green-600">{formatCurrency(summary?.totalIncome)}</p>
        </div>
        
        <div className="bg-white rounded-2xl shadow-sm p-3">
          <div className="flex items-center justify-between mb-1">
            <p className="text-xs text-gray-500">Expenditure</p>
            <TrendingDown className="h-4 w-4 text-red-500" />
          </div>
          <p className="text-lg font-bold text-red-600">{formatCurrency(summary?.totalExpenditure)}</p>
        </div>
        
        <div className="bg-white rounded-2xl shadow-sm p-3">
          <div className="flex items-center justify-between mb-1">
            <p className="text-xs text-gray-500">Net Balance</p>
            <DollarSign className="h-4 w-4 text-blue-500" />
          </div>
          <p className={`text-lg font-bold ${summary?.totalBalance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {formatCurrency(summary?.totalBalance)}
          </p>
        </div>
        
        <div className="bg-white rounded-2xl shadow-sm p-3">
          <div className="flex items-center justify-between mb-1">
            <p className="text-xs text-gray-500">Members</p>
            <Users className="h-4 w-4 text-purple-500" />
          </div>
          <p className="text-lg font-bold text-purple-600">{summary?.totalMembers || 0}</p>
        </div>
      </div>

      {/* Period Selector */}
      <div className="bg-white rounded-2xl shadow-sm p-2 flex gap-1">
        {['week', 'month', 'year'].map((period) => (
          <button
            key={period}
            onClick={() => setSelectedPeriod(period)}
            className={`flex-1 py-2 rounded-xl text-sm font-medium transition-all ${
              selectedPeriod === period
                ? 'bg-blue-600 text-white shadow-md'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            {period.charAt(0).toUpperCase() + period.slice(1)}
          </button>
        ))}
      </div>

      {/* Monthly Trend Chart */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-100">
          <h2 className="font-semibold text-gray-800 text-sm flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-blue-600" />
            Monthly Financial Trend
          </h2>
        </div>
        <div className="p-3" style={{ height: isMobile ? 250 : 320 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={monthlyData} margin={{ top: 10, right: 10, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="monthName" tick={{ fontSize: isMobile ? 10 : 12 }} />
              <YAxis tick={{ fontSize: isMobile ? 10 : 12 }} />
              <Tooltip 
                formatter={(value) => formatCurrency(value)}
                contentStyle={{ fontSize: 12, borderRadius: 12 }}
              />
              <Legend wrapperStyle={{ fontSize: isMobile ? 10 : 12 }} />
              <Bar dataKey="income" fill="#10B981" name="Income" radius={[4, 4, 0, 0]} />
              <Bar dataKey="expenditure" fill="#EF4444" name="Expenditure" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Payment Distribution Chart */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-100">
          <h2 className="font-semibold text-gray-800 text-sm flex items-center gap-2">
            <PieChartIcon className="h-4 w-4 text-purple-600" />
            Payment Distribution
          </h2>
        </div>
        <div className="p-3" style={{ height: isMobile ? 280 : 320 }}>
          {paymentDistribution.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={paymentDistribution}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={!isMobile ? ({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%` : false}
                  outerRadius={isMobile ? 70 : 90}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {paymentDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value) => formatCurrency(value)}
                  contentStyle={{ fontSize: 12, borderRadius: 12 }}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-full">
              <p className="text-sm text-gray-500">No payment data available</p>
            </div>
          )}
        </div>
        {/* Legend for mobile */}
        {isMobile && paymentDistribution.length > 0 && (
          <div className="px-4 pb-4 flex flex-wrap gap-2 justify-center">
            {paymentDistribution.map((item, index) => (
              <div key={index} className="flex items-center gap-1">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                <span className="text-xs text-gray-600">{item.name}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Key Metrics */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-100">
          <h2 className="font-semibold text-gray-800 text-sm flex items-center gap-2">
            <Wallet className="h-4 w-4 text-green-600" />
            Key Metrics
          </h2>
        </div>
        <div className="divide-y divide-gray-50">
          <div className="p-4 flex justify-between items-center">
            <div>
              <p className="text-xs text-gray-500">Collection Rate</p>
              <p className="text-lg font-bold text-blue-600">
                {summary?.totalMembers > 0 
                  ? Math.round((summary.paidMembers / summary.totalMembers) * 100) 
                  : 0}%
              </p>
            </div>
            <p className="text-xs text-gray-400">
              {summary?.paidMembers || 0}/{summary?.totalMembers || 0} members
            </p>
          </div>
          
          <div className="p-4 flex justify-between items-center">
            <div>
              <p className="text-xs text-gray-500">Avg Payment/Member</p>
              <p className="text-lg font-bold text-green-600">
                {formatCurrency(summary?.totalMembers > 0 
                  ? Math.round(summary.totalIncome / summary.totalMembers) 
                  : 0)}
              </p>
            </div>
          </div>
          
          <div className="p-4 flex justify-between items-center">
            <div>
              <p className="text-xs text-gray-500">Outstanding Balance</p>
              <p className="text-lg font-bold text-red-600">
                {formatCurrency(summary?.outstandingPayments)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Export Options */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-100">
          <h2 className="font-semibold text-gray-800 text-sm flex items-center gap-2">
            <Download className="h-4 w-4 text-blue-600" />
            Export Reports
          </h2>
        </div>
        <div className="p-3 grid grid-cols-2 gap-2">
          <button
            onClick={() => handleExport('income')}
            className="flex items-center justify-center px-3 py-2 bg-green-600 text-white rounded-xl text-xs font-medium hover:bg-green-700 transition-colors"
          >
            <Download className="h-3 w-3 mr-1" />
            Income
          </button>
          <button
            onClick={() => handleExport('expenditure')}
            className="flex items-center justify-center px-3 py-2 bg-red-600 text-white rounded-xl text-xs font-medium hover:bg-red-700 transition-colors"
          >
            <Download className="h-3 w-3 mr-1" />
            Expense
          </button>
          <button
            onClick={() => handleExport('payments')}
            className="flex items-center justify-center px-3 py-2 bg-blue-600 text-white rounded-xl text-xs font-medium hover:bg-blue-700 transition-colors"
          >
            <Download className="h-3 w-3 mr-1" />
            Payments
          </button>
          <button
            onClick={() => handleExport('members')}
            className="flex items-center justify-center px-3 py-2 bg-purple-600 text-white rounded-xl text-xs font-medium hover:bg-purple-700 transition-colors"
          >
            <Download className="h-3 w-3 mr-1" />
            Members
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReportsDashboard;