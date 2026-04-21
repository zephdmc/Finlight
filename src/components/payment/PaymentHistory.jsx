import { useState, useEffect } from 'react';
import { Download, Search, CheckCircle, XCircle, Clock, Eye, Calendar, User, RefreshCw, Wallet, TrendingUp, TrendingDown, ArrowLeft } from 'lucide-react';

/**
 * Payment History Component - Banking App Style
 * Mobile-optimized payment history with card-based design
 */
const PaymentHistory = ({ payments, loading, onExport, onRefresh, isMobile = false, formatCurrency }) => {
  const [filter, setFilter] = useState({
    type: 'all',
    status: 'all',
    search: ''
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [showFilters, setShowFilters] = useState(false);

  // Reset to first page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [filter]);

  const formatAmount = formatCurrency || ((amount) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount || 0);
  });

  const getStatusIcon = (status) => {
    switch(status) {
      case 'paid':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'unpaid':
        return <XCircle className="h-4 w-4 text-red-500" />;
      case 'pending':
        return <Clock className="h-4 w-4 text-yellow-500" />;
      default:
        return <Clock className="h-4 w-4 text-gray-400" />;
    }
  };

  const getStatusBadge = (status) => {
    switch(status) {
      case 'paid':
        return <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700"><CheckCircle className="h-3 w-3 mr-1" /> Paid</span>;
      case 'unpaid':
        return <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700"><XCircle className="h-3 w-3 mr-1" /> Unpaid</span>;
      case 'pending':
        return <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-700"><Clock className="h-3 w-3 mr-1" /> Pending</span>;
      default:
        return <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700">{status}</span>;
    }
  };

  const formatPaymentType = (type) => {
    if (!type) return 'N/A';
    return type
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  const formatDate = (date) => {
    if (!date) return '-';
    return new Date(date).toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getUniquePaymentTypes = () => {
    if (!payments || !Array.isArray(payments)) return [];
    const types = new Set(payments.map(p => p.type).filter(Boolean));
    return Array.from(types).sort();
  };

  const filteredPayments = payments?.filter(payment => {
    if (filter.type !== 'all' && payment.type !== filter.type) return false;
    if (filter.status !== 'all' && payment.status !== filter.status) return false;
    if (filter.search) {
      const searchTerm = filter.search.toLowerCase();
      const typeMatch = payment.type?.toLowerCase().includes(searchTerm);
      const descriptionMatch = payment.description?.toLowerCase().includes(searchTerm);
      const memberNameMatch = payment.user?.name?.toLowerCase().includes(searchTerm);
      const amountMatch = payment.amount?.toString().includes(searchTerm);
      return typeMatch || descriptionMatch || memberNameMatch || amountMatch;
    }
    return true;
  }) || [];

  const paidPayments = filteredPayments.filter(p => p.status === 'paid');
  const unpaidPayments = filteredPayments.filter(p => p.status === 'unpaid');
  const totalPaidAmount = paidPayments.reduce((sum, p) => sum + (p.amount || 0), 0);
  const totalUnpaidAmount = unpaidPayments.reduce((sum, p) => sum + (p.amount || 0), 0);

  const totalPages = Math.ceil(filteredPayments.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const displayedPayments = filteredPayments.slice(startIndex, startIndex + itemsPerPage);

  const handleViewDetails = (payment) => {
    setSelectedPayment(payment);
  };

  const closeModal = () => {
    setSelectedPayment(null);
  };

  if (loading) {
    return (
      <div className="space-y-3">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="bg-white rounded-2xl shadow-sm p-4 animate-pulse">
            <div className="flex items-center justify-between mb-3">
              <div className="h-4 bg-gray-200 rounded w-1/3"></div>
              <div className="h-6 bg-gray-200 rounded w-20"></div>
            </div>
            <div className="h-3 bg-gray-100 rounded w-2/3 mb-2"></div>
            <div className="h-3 bg-gray-100 rounded w-1/2"></div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <>
      <div className="space-y-4">
        {/* Summary Stats Cards */}
        {filteredPayments.length > 0 && (
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-2xl p-3 border border-green-200">
              <div className="flex items-center justify-between mb-1">
                <p className="text-xs text-green-700 font-medium">Total Paid</p>
                <TrendingUp className="h-3 w-3 text-green-600" />
              </div>
              <p className="text-lg font-bold text-green-700">{paidPayments.length}</p>
              <p className="text-xs text-green-600 mt-1">{formatAmount(totalPaidAmount)}</p>
            </div>
            <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-2xl p-3 border border-red-200">
              <div className="flex items-center justify-between mb-1">
                <p className="text-xs text-red-700 font-medium">Total Unpaid</p>
                <TrendingDown className="h-3 w-3 text-red-600" />
              </div>
              <p className="text-lg font-bold text-red-700">{unpaidPayments.length}</p>
              <p className="text-xs text-red-600 mt-1">{formatAmount(totalUnpaidAmount)}</p>
            </div>
          </div>
        )}

        {/* Filter Bar */}
        <div className="bg-white rounded-2xl shadow-sm p-3">
          <div className="flex items-center gap-2">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search payments..."
                value={filter.search}
                onChange={(e) => setFilter(prev => ({ ...prev, search: e.target.value }))}
                className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50"
              />
            </div>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`p-2.5 rounded-xl border transition-colors ${
                showFilters || filter.type !== 'all' || filter.status !== 'all'
                  ? 'bg-blue-50 border-blue-300 text-blue-600'
                  : 'border-gray-200 text-gray-500 hover:bg-gray-50'
              }`}
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
              </svg>
            </button>
            {onExport && filteredPayments.length > 0 && (
              <button
                onClick={onExport}
                className="p-2.5 border border-gray-200 rounded-xl text-gray-600 hover:bg-gray-50 transition-colors"
              >
                <Download className="h-5 w-5" />
              </button>
            )}
          </div>

          {/* Expandable Filters */}
          {showFilters && (
            <div className="mt-3 space-y-3 pt-3 border-t border-gray-100">
              <select
                value={filter.type}
                onChange={(e) => setFilter(prev => ({ ...prev, type: e.target.value }))}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50"
              >
                <option value="all">All Payment Types</option>
                {getUniquePaymentTypes().map(type => (
                  <option key={type} value={type}>
                    {formatPaymentType(type)}
                  </option>
                ))}
              </select>
              <select
                value={filter.status}
                onChange={(e) => setFilter(prev => ({ ...prev, status: e.target.value }))}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50"
              >
                <option value="all">All Status</option>
                <option value="paid">Paid</option>
                <option value="unpaid">Unpaid</option>
                <option value="pending">Pending</option>
              </select>

              {/* Active Filters Display */}
              {(filter.type !== 'all' || filter.status !== 'all' || filter.search) && (
                <div className="flex flex-wrap gap-2 pt-2">
                  <span className="text-xs text-gray-500">Active:</span>
                  {filter.type !== 'all' && (
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-700">
                      {formatPaymentType(filter.type)}
                      <button
                        onClick={() => setFilter(prev => ({ ...prev, type: 'all' }))}
                        className="ml-1 hover:text-blue-900 font-bold"
                      >
                        ×
                      </button>
                    </span>
                  )}
                  {filter.status !== 'all' && (
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-700">
                      {filter.status}
                      <button
                        onClick={() => setFilter(prev => ({ ...prev, status: 'all' }))}
                        className="ml-1 hover:text-blue-900 font-bold"
                      >
                        ×
                      </button>
                    </span>
                  )}
                  {filter.search && (
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-700">
                      "{filter.search}"
                      <button
                        onClick={() => setFilter(prev => ({ ...prev, search: '' }))}
                        className="ml-1 hover:text-blue-900 font-bold"
                      >
                        ×
                      </button>
                    </span>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Payment Cards - Mobile Optimized */}
        {displayedPayments.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm text-center py-12 px-4">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
              <Wallet className="h-8 w-8 text-gray-400" />
            </div>
            <p className="text-gray-500 text-sm">No payment records found</p>
            {(filter.type !== 'all' || filter.status !== 'all' || filter.search) && (
              <button
                onClick={() => setFilter({ type: 'all', status: 'all', search: '' })}
                className="mt-3 text-sm text-blue-600 font-medium"
              >
                Clear all filters
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {displayedPayments.map((payment) => (
              <div
                key={payment._id}
                className="bg-white rounded-2xl shadow-sm hover:shadow-md transition-shadow active:bg-gray-50 cursor-pointer"
                onClick={() => handleViewDetails(payment)}
              >
                <div className="p-4">
                  {/* Header Row */}
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <div className={`h-8 w-8 rounded-full flex items-center justify-center ${
                        payment.status === 'paid' ? 'bg-green-100' : 'bg-red-100'
                      }`}>
                        {payment.status === 'paid' ? (
                          <CheckCircle className="h-4 w-4 text-green-600" />
                        ) : (
                          <XCircle className="h-4 w-4 text-red-600" />
                        )}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900 text-sm capitalize">
                          {formatPaymentType(payment.type)}
                        </p>
                        <p className="text-xs text-gray-400">
                          {formatDate(payment.createdAt)}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-gray-900 text-base">
                        {formatAmount(payment.amount)}
                      </p>
                      {getStatusBadge(payment.status)}
                    </div>
                  </div>

                  {/* Member Info */}
                  {payment.user?.name && (
                    <div className="flex items-center gap-2 mb-2">
                      <User className="h-3 w-3 text-gray-400" />
                      <p className="text-xs text-gray-600">{payment.user.name}</p>
                    </div>
                  )}

                  {/* Due Date */}
                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-gray-50">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-3 w-3 text-gray-400" />
                      <p className="text-xs text-gray-500">
                        Due: {formatDate(payment.dueDate)}
                      </p>
                    </div>
                    {payment.paidAt && (
                      <p className="text-xs text-green-600">
                        Paid: {formatDate(payment.paidAt)}
                      </p>
                    )}
                  </div>

                  {/* Description if exists */}
                  {payment.description && (
                    <p className="text-xs text-gray-400 mt-2 line-clamp-1">
                      {payment.description}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between bg-white rounded-2xl shadow-sm px-4 py-3">
            <button
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
              className="px-3 py-2 border border-gray-200 rounded-xl disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors text-sm"
            >
              Previous
            </button>
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600">
                {currentPage} / {totalPages}
              </span>
              <select
                value={itemsPerPage}
                onChange={(e) => {
                  setItemsPerPage(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="text-sm border border-gray-200 rounded-xl px-2 py-1.5 focus:ring-2 focus:ring-blue-500 bg-gray-50"
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
              </select>
            </div>
            <button
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
              className="px-3 py-2 border border-gray-200 rounded-xl disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors text-sm"
            >
              Next
            </button>
          </div>
        )}
      </div>

      {/* Payment Details Modal - Mobile Optimized */}
      {selectedPayment && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-end md:items-center justify-center z-50">
          <div className="bg-white rounded-t-2xl md:rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto animate-slide-up">
            {/* Modal Header */}
            <div className="sticky top-0 bg-white px-4 py-3 border-b border-gray-100 flex justify-between items-center">
              <h3 className="font-semibold text-gray-900 text-lg">Payment Details</h3>
              <button
                onClick={closeModal}
                className="p-1 hover:bg-gray-100 rounded-full transition-colors"
              >
                <XCircle className="h-6 w-6 text-gray-400" />
              </button>
            </div>
            
            <div className="p-4 space-y-4">
              {/* Status Banner */}
              <div className={`rounded-xl p-3 text-center ${
                selectedPayment.status === 'paid' ? 'bg-green-50' : 'bg-red-50'
              }`}>
                <div className="flex items-center justify-center gap-2">
                  {getStatusIcon(selectedPayment.status)}
                  <span className={`font-semibold ${
                    selectedPayment.status === 'paid' ? 'text-green-700' : 'text-red-700'
                  }`}>
                    {selectedPayment.status === 'paid' ? 'Payment Completed' : 'Payment Pending'}
                  </span>
                </div>
              </div>

              {/* Amount */}
              <div className="text-center">
                <p className="text-xs text-gray-500 mb-1">Amount</p>
                <p className="text-3xl font-bold text-gray-900">
                  {formatAmount(selectedPayment.amount)}
                </p>
              </div>

              {/* Details List */}
              <div className="space-y-3 bg-gray-50 rounded-xl p-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-500">Payment Type</span>
                  <span className="text-sm font-medium text-gray-900 capitalize">
                    {formatPaymentType(selectedPayment.type)}
                  </span>
                </div>
                
                {selectedPayment.user?.name && (
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-500">Member</span>
                    <span className="text-sm font-medium text-gray-900">
                      {selectedPayment.user.name}
                    </span>
                  </div>
                )}
                
                {selectedPayment.user?.email && (
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-500">Email</span>
                    <span className="text-sm text-gray-900">
                      {selectedPayment.user.email}
                    </span>
                  </div>
                )}
                
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-500">Due Date</span>
                  <span className="text-sm text-gray-900">
                    {formatDate(selectedPayment.dueDate)}
                  </span>
                </div>
                
                {selectedPayment.paidAt && (
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-500">Paid Date</span>
                    <span className="text-sm text-green-600 font-medium">
                      {formatDate(selectedPayment.paidAt)}
                    </span>
                  </div>
                )}
              </div>
              
              {selectedPayment.description && (
                <div className="bg-gray-50 rounded-xl p-4">
                  <p className="text-xs text-gray-500 mb-1">Description</p>
                  <p className="text-sm text-gray-700">{selectedPayment.description}</p>
                </div>
              )}
              
              {selectedPayment.transactionReference && (
                <div className="bg-gray-50 rounded-xl p-4">
                  <p className="text-xs text-gray-500 mb-1">Transaction Reference</p>
                  <p className="text-xs text-gray-600 font-mono break-all">
                    {selectedPayment.transactionReference}
                  </p>
                </div>
              )}
            </div>
            
            <div className="sticky bottom-0 bg-white px-4 py-3 border-t border-gray-100">
              <button
                onClick={closeModal}
                className="w-full py-3 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes slide-up {
          from {
            transform: translateY(100%);
          }
          to {
            transform: translateY(0);
          }
        }
        .animate-slide-up {
          animation: slide-up 0.3s ease-out;
        }
      `}</style>
    </>
  );
};

export default PaymentHistory;