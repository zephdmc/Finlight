import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { CreditCard, Calendar, DollarSign, AlertCircle, CheckCircle, Info, User, Shield, Lock, ArrowLeft, Wallet, TrendingUp, Clock, ChevronRight, Phone, Mail, HelpCircle, RefreshCw } from 'lucide-react';
import PaymentService from '../../services/paymentService';
import AuthService from '../../services/authService';

/**
 * Payment Form Component - Banking App Style
 * Handles creating new payments (Admin) and making payments (Members)
 */
const PaymentForm = ({ onSuccess, payments = [], isAdmin = false, paymentTypes = [] }) => {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetchingMembers, setFetchingMembers] = useState(false);
  const [selectedPaymentType, setSelectedPaymentType] = useState(null);
  const [availablePaymentTypes, setAvailablePaymentTypes] = useState([]);
  const [selectedMember, setSelectedMember] = useState(null);
  const [showAdminPinModal, setShowAdminPinModal] = useState(false);
  const [adminPin, setAdminPin] = useState('');
  const [verifyingPin, setVerifyingPin] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [pendingPayments, setPendingPayments] = useState([]);
  const [loadingPending, setLoadingPending] = useState(false);
  const [showContactModal, setShowContactModal] = useState(false);
  const [loadingMemberOutstanding, setLoadingMemberOutstanding] = useState(false);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (isAdmin) {
      fetchMembers();
    } else {
      fetchPendingPayments();
    }
  }, [isAdmin]);

  // Fetch outstanding payments when a member is selected in admin view
  useEffect(() => {
    if (isAdmin && selectedMember) {
      fetchMemberOutstandingPayments(selectedMember._id || selectedMember.id);
    } else if (isAdmin && !selectedMember) {
      setAvailablePaymentTypes([]);
      setSelectedPaymentType(null);
    }
  }, [selectedMember, isAdmin]);

  const fetchMemberOutstandingPayments = async (memberId) => {
    setLoadingMemberOutstanding(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        console.error('No authentication token found');
        toast.error('Please login again');
        return;
      }

      // Fetch all payment types
      const paymentTypesResponse = await fetch('/api/payment-types', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!paymentTypesResponse.ok) {
        throw new Error(`Failed to fetch payment types: ${paymentTypesResponse.status}`);
      }
      
      const paymentTypesData = await paymentTypesResponse.json();
      let allPaymentTypes = [];
      
      if (paymentTypesData.data?.records) {
        allPaymentTypes = paymentTypesData.data.records;
      } else if (Array.isArray(paymentTypesData.data)) {
        allPaymentTypes = paymentTypesData.data;
      } else if (Array.isArray(paymentTypesData)) {
        allPaymentTypes = paymentTypesData;
      }
      
      // Fetch member's payments
      const paymentsResponse = await fetch(`/api/payments/all?userId=${memberId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!paymentsResponse.ok) {
        throw new Error(`Failed to fetch member payments: ${paymentsResponse.status}`);
      }
      
      const paymentsData = await paymentsResponse.json();
      let memberPayments = [];
      
      if (paymentsData.data?.records) {
        memberPayments = paymentsData.data.records;
      } else if (Array.isArray(paymentsData.data)) {
        memberPayments = paymentsData.data;
      } else if (Array.isArray(paymentsData)) {
        memberPayments = paymentsData;
      }
      
      // Get payment type IDs that have been paid by this member
      const paidPaymentTypeIds = memberPayments
        .filter(p => p.status === 'paid' && p.paymentTypeId)
        .map(p => p.paymentTypeId.toString());
      
      // Filter out payment types that have been paid
      const outstandingTypes = allPaymentTypes
        .filter(type => !paidPaymentTypeIds.includes(type._id.toString()))
        .map(type => ({
          id: type._id,
          value: type.name.toLowerCase().replace(/\s+/g, '_'),
          label: type.name,
          amount: type.amount,
          is_mandatory: type.is_mandatory || false,
          frequency: type.frequency || 'one-time',
          description: type.description,
          duration_value: type.duration_value,
          duration_unit: type.duration_unit,
          type: type.type || 'dues'
        }));
      
      setAvailablePaymentTypes(outstandingTypes);
      setSelectedPaymentType(null);
      
      if (outstandingTypes.length === 0) {
        toast.success('This member has no outstanding payments');
      }
      
    } catch (error) {
      console.error('Error fetching member outstanding payments:', error);
      toast.error('Failed to load member outstanding payments');
      setAvailablePaymentTypes([]);
    } finally {
      setLoadingMemberOutstanding(false);
    }
  };

  const fetchPendingPayments = async () => {
    setLoadingPending(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        console.error('No authentication token found');
        toast.error('Please login again');
        return;
      }
  
      // Fetch all payment types
      const paymentTypesResponse = await fetch('/api/payment-types', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!paymentTypesResponse.ok) {
        throw new Error(`Failed to fetch payment types: ${paymentTypesResponse.status}`);
      }
      
      const paymentTypesData = await paymentTypesResponse.json();
      let allPaymentTypes = [];
      
      if (paymentTypesData.data?.records) {
        allPaymentTypes = paymentTypesData.data.records;
      } else if (Array.isArray(paymentTypesData.data)) {
        allPaymentTypes = paymentTypesData.data;
      } else if (Array.isArray(paymentTypesData)) {
        allPaymentTypes = paymentTypesData;
      }
      
      // Fetch user's payments
      const paymentsResponse = await fetch('/api/payments', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!paymentsResponse.ok) {
        throw new Error(`Failed to fetch payments: ${paymentsResponse.status}`);
      }
      
      const paymentsData = await paymentsResponse.json();
      let userPayments = [];
      
      if (paymentsData.data?.records) {
        userPayments = paymentsData.data.records;
      } else if (Array.isArray(paymentsData.data)) {
        userPayments = paymentsData.data;
      } else if (Array.isArray(paymentsData)) {
        userPayments = paymentsData;
      }
      
      // Get payment type IDs that have been paid
      const paidPaymentTypeIds = userPayments
        .filter(p => p.status === 'paid' && p.paymentTypeId)
        .map(p => p.paymentTypeId.toString());
      
      // Filter out payment types that have been paid (by matching paymentTypeId)
      const pendingTypes = allPaymentTypes
        .filter(type => !paidPaymentTypeIds.includes(type._id.toString()))
        .map(type => ({
          id: type._id,
          value: type.name.toLowerCase().replace(/\s+/g, '_'),
          label: type.name,
          amount: type.amount,
          is_mandatory: type.is_mandatory || false,
          frequency: type.frequency || 'one-time',
          description: type.description,
          duration_value: type.duration_value,
          duration_unit: type.duration_unit,
          type: type.type || 'dues'
        }));
      
      setPendingPayments(pendingTypes);
      setAvailablePaymentTypes(pendingTypes);
      
    } catch (error) {
      console.error('Error fetching pending payments:', error);
      toast.error('Failed to load pending payments');
      setPendingPayments([]);
      setAvailablePaymentTypes([]);
    } finally {
      setLoadingPending(false);
    }
  };

  const fetchMembers = async () => {
    setFetchingMembers(true);
    try {
      const response = await fetch('/api/users?role=member&limit=100', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const data = await response.json();
      setMembers(data.data?.records || data.data || []);
    } catch (error) {
      console.error('Failed to load members:', error);
      toast.error('Failed to load members');
    } finally {
      setFetchingMembers(false);
    }
  };

  const calculateDueDate = (paymentType) => {
    if (!paymentType.duration_value || !paymentType.duration_unit) {
      return null;
    }
    
    const now = new Date();
    
    switch(paymentType.duration_unit) {
      case 'days':
        now.setDate(now.getDate() + paymentType.duration_value);
        break;
      case 'weeks':
        now.setDate(now.getDate() + (paymentType.duration_value * 7));
        break;
      case 'months':
        now.setMonth(now.getMonth() + paymentType.duration_value);
        break;
      case 'years':
        now.setFullYear(now.getFullYear() + paymentType.duration_value);
        break;
      default:
        return null;
    }
    
    return now.toISOString().split('T')[0];
  };

  const getPaymentTypeValue = (typeValue) => {
    const typeMap = {
      'monthly_dues': 'dues',
      'wedding_dues': 'dues',
      'charity_dues': 'dues',
      'wedding': 'dues',
      'charity': 'dues',
      'dues': 'dues',
      'registration': 'registration',
      'fine': 'fine'
    };
    return typeMap[typeValue] || 'dues';
  };

  const getPaymentTypeOptions = () => {
    if (!paymentTypes || !Array.isArray(paymentTypes) || paymentTypes.length === 0) {
      return [];
    }
    
    if (isAdmin) {
      return paymentTypes.map(type => ({
        id: type._id || type.id,
        value: type.name.toLowerCase().replace(/\s+/g, '_'),
        label: type.name,
        amount: type.amount,
        is_mandatory: type.is_mandatory,
        frequency: type.frequency,
        description: type.description,
        duration_value: type.duration_value,
        duration_unit: type.duration_unit
      }));
    } else {
      return paymentTypes
        .filter(type => {
          const typeValue = type.name.toLowerCase().replace(/\s+/g, '_');
          const hasPaid = payments.some(p => p.type === typeValue && p.status === 'paid');
          return !hasPaid;
        })
        .map(type => ({
          id: type._id || type.id,
          value: type.name.toLowerCase().replace(/\s+/g, '_'),
          label: type.name,
          amount: type.amount,
          is_mandatory: type.is_mandatory,
          frequency: type.frequency,
          description: type.description,
          duration_value: type.duration_value,
          duration_unit: type.duration_unit
        }));
    }
  };

  const handleCreateAndPay = () => {
    if (!selectedMember && isAdmin) {
      toast.error('Please select a member');
      return;
    }
    
    if (!selectedPaymentType) {
      toast.error('Please select a payment type');
      return;
    }
    
    if (isAdmin) {
      setShowAdminPinModal(true);
    } else {
      // Show contact modal instead of processing payment
      setShowContactModal(true);
    }
  };

  const processMemberPayment = async () => {
    // This function is kept but will not be used since online payment is disabled
    // Kept for future pro version
    setLoading(true);
    
    try {
      const dueDateValue = selectedPaymentType.frequency !== 'one-time' 
        ? calculateDueDate(selectedPaymentType) 
        : null;
      
      const currentUser = await AuthService.getCurrentUser();
      
      const paymentData = {
        userId: isAdmin ? (selectedMember._id || selectedMember.id) : currentUser.id,
        type: getPaymentTypeValue(selectedPaymentType.value),
        amount: selectedPaymentType.amount,
        description: selectedPaymentType.description || `${selectedPaymentType.label} payment`,
        paymentTypeId: selectedPaymentType.id,
        dueDate: dueDateValue,
        status: 'pending'
      };
      
      const createResponse = await PaymentService.createPayment(paymentData);
      const createdPayment = createResponse.data || createResponse;
      
      const initResponse = await PaymentService.initializePayment(createdPayment._id || createdPayment.id);
      
      window.location.href = initResponse.data.authorizationUrl;
      
      if (onSuccess) onSuccess();
    } catch (error) {
      console.error('Payment error:', error);
      toast.error(error.message || 'Failed to process payment');
      setLoading(false);
    }
  };

  const processAdminDirectPayment = async () => {
    if (!adminPin || adminPin.length < 4) {
      toast.error('Please enter a valid admin pin');
      return;
    }
    
    setVerifyingPin(true);
    
    try {
      const pinVerification = await AuthService.verifyAdminPin(adminPin);
      
      if (!pinVerification.success) {
        toast.error('Invalid admin pin');
        setVerifyingPin(false);
        return;
      }
      
      const dueDateValue = selectedPaymentType.frequency !== 'one-time' 
        ? calculateDueDate(selectedPaymentType) 
        : null;
      
      const paymentData = {
        userId: selectedMember._id || selectedMember.id,
        type: getPaymentTypeValue(selectedPaymentType.value),
        amount: selectedPaymentType.amount,
        description: selectedPaymentType.description || `${selectedPaymentType.label} payment recorded by admin`,
        paymentTypeId: selectedPaymentType.id,
        dueDate: dueDateValue,
        status: 'paid',
        paidAt: new Date().toISOString()
      };
      
      await PaymentService.createAdminDirectPayment(paymentData);
      
      toast.success(`Payment of ₦${selectedPaymentType.amount.toLocaleString()} recorded successfully`);
      
      setShowAdminPinModal(false);
      setAdminPin('');
      
      // Refresh outstanding payments for the member
      if (selectedMember) {
        await fetchMemberOutstandingPayments(selectedMember._id || selectedMember.id);
      }
      
      setSelectedPaymentType(null);
      
      if (onSuccess) onSuccess();
    } catch (error) {
      console.error('Admin payment error:', error);
      toast.error(error.message || 'Failed to record payment');
    } finally {
      setVerifyingPin(false);
    }
  };

  const getScheduleText = (paymentType) => {
    if (!paymentType) return '';
    if (paymentType.frequency === 'one-time') {
      return 'One-time payment';
    }
    if (paymentType.duration_value && paymentType.duration_unit) {
      return `Every ${paymentType.duration_value} ${paymentType.duration_unit}`;
    }
    return paymentType.frequency;
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount || 0);
  };

  // Member Payment View
  if (!isAdmin) {
    if (loadingPending) {
      return (
        <div className="bg-white rounded-2xl shadow-sm p-8 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-sm text-gray-500">Loading pending payments...</p>
        </div>
      );
    }
    
    if (pendingPayments.length === 0) {
      return (
        <div className="bg-white rounded-2xl shadow-sm p-6 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
            <CheckCircle className="h-8 w-8 text-green-600" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">All Caught Up!</h3>
          <p className="text-sm text-gray-500">No pending payments found</p>
          <p className="text-xs text-gray-400 mt-1">You're all up to date.</p>
        </div>
      );
    }
    
    return (
      <div className="space-y-4">
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl p-4 text-white">
          <div className="flex items-center gap-3 mb-2">
            <Wallet className="h-6 w-6" />
            <h3 className="font-semibold text-lg">Make a Payment</h3>
          </div>
          <p className="text-blue-100 text-sm">Select payment type to continue</p>
        </div>
        
        <div className="space-y-4">
          {/* Payment Type Selection */}
          <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-100">
              <label className="text-sm font-medium text-gray-700">Select Payment Type</label>
            </div>
            <div className="divide-y divide-gray-50">
              {availablePaymentTypes.map(type => (
                <button
                  key={type.id}
                  onClick={() => setSelectedPaymentType(type)}
                  className={`w-full p-4 text-left hover:bg-gray-50 transition-colors flex items-center justify-between ${
                    selectedPaymentType?.id === type.id ? 'bg-blue-50 border-l-4 border-blue-600' : ''
                  }`}
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-gray-900 text-sm">{type.label}</span>
                      {type.is_mandatory && (
                        <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full">Required</span>
                      )}
                    </div>
                    <p className="text-2xl font-bold text-gray-900">{formatCurrency(type.amount)}</p>
                    <p className="text-xs text-gray-500 mt-1">{getScheduleText(type)}</p>
                  </div>
                  {selectedPaymentType?.id === type.id && (
                    <CheckCircle className="h-5 w-5 text-green-500" />
                  )}
                </button>
              ))}
            </div>
          </div>
          
          {/* Payment Button - Highlighted with pulse animation */}
          <button
            onClick={handleCreateAndPay}
            disabled={loading || !selectedPaymentType}
            className="w-full bg-gradient-to-r from-green-500 to-green-600 text-white py-4 rounded-2xl font-semibold hover:from-green-600 hover:to-green-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg relative overflow-hidden group"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-yellow-400 to-yellow-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <div className="relative z-10 flex items-center justify-center">
              <CreditCard className="h-5 w-5 mr-2 animate-pulse" />
              Pay {selectedPaymentType ? formatCurrency(selectedPaymentType.amount) : 'Now'}
            </div>
          </button>
          
          {/* Info Message about contacting Financial Secretary */}
          <div className="bg-gradient-to-r from-yellow-50 to-amber-50 rounded-2xl p-4 border border-yellow-200">
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center">
                <HelpCircle className="h-4 w-4 text-yellow-600" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-yellow-800 mb-1">Payment Information</p>
                <p className="text-xs text-yellow-700">
                  Online payment is available in the <strong>PRO version</strong>. 
                  For now, please contact the <strong>Financial Secretary</strong> to complete your payment.
                </p>
                <button
                  onClick={() => setShowContactModal(true)}
                  className="mt-2 text-xs font-medium text-yellow-800 underline hover:text-yellow-900"
                >
                  View contact details →
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Contact Financial Secretary Modal */}
        {showContactModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-end md:items-center justify-center z-50">
            <div className="bg-white rounded-t-2xl md:rounded-2xl w-full max-w-md animate-slide-up">
              <div className="px-4 py-4 border-b border-gray-100 flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <Phone className="h-5 w-5 text-yellow-600" />
                  <h3 className="font-semibold text-gray-900">Contact Financial Secretary</h3>
                </div>
                <button
                  onClick={() => setShowContactModal(false)}
                  className="text-gray-400 hover:text-gray-600 text-2xl leading-none"
                >
                  ×
                </button>
              </div>
              
              <div className="p-4">
                <div className="bg-yellow-50 rounded-xl p-4 mb-4">
                  <p className="text-sm text-yellow-800 mb-2">
                    To complete your payment for <strong>{selectedPaymentType?.label}</strong> of <strong>{formatCurrency(selectedPaymentType?.amount)}</strong>, please contact the Financial Secretary:
                  </p>
                </div>
                
                {/* <div className="space-y-3 mb-4">
                  <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                      <User className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Financial Secretary</p>
                      <p className="font-medium text-gray-900">Mr. Financial Secretary Name</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                    <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                      <Phone className="h-5 w-5 text-green-600" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Phone Number</p>
                      <p className="font-medium text-gray-900">+234 123 456 7890</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                    <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                      <Mail className="h-5 w-5 text-purple-600" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Email Address</p>
                      <p className="font-medium text-gray-900">financial@association.org</p>
                    </div>
                  </div>
                </div>
                
                <div className="bg-blue-50 rounded-xl p-3">
                  <p className="text-xs text-blue-700 text-center">
                    Please bring your payment reference number when contacting the Financial Secretary.
                  </p>
                </div> */}
                
                <button
                  onClick={() => setShowContactModal(false)}
                  className="w-full mt-4 py-3 bg-yellow-600 text-white rounded-xl font-medium hover:bg-yellow-700 transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }
  
  // Admin Create Payment View
  return (
    <div className="space-y-4">
      <div className="bg-gradient-to-r from-purple-600 to-indigo-700 rounded-2xl p-4 text-white">
        <div className="flex items-center gap-3 mb-2">
          <Shield className="h-6 w-6" />
          <h3 className="font-semibold text-lg">Admin Payment</h3>
        </div>
        <p className="text-purple-100 text-sm">Record payment for member</p>
      </div>
      
      <div className="space-y-4">
        {/* Member Selection */}
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100 flex justify-between items-center">
            <label className="text-sm font-medium text-gray-700">Select Member</label>
            {selectedMember && (
              <button
                onClick={() => fetchMemberOutstandingPayments(selectedMember._id || selectedMember.id)}
                className="text-purple-600 hover:text-purple-700 text-xs flex items-center gap-1"
                disabled={loadingMemberOutstanding}
              >
                <RefreshCw className={`h-3 w-3 ${loadingMemberOutstanding ? 'animate-spin' : ''}`} />
                Refresh
              </button>
            )}
          </div>
          <div className="relative">
            <select
              value={selectedMember?._id || selectedMember?.id || ''}
              onChange={(e) => {
                const member = members.find(m => (m._id === e.target.value) || (m.id === e.target.value));
                setSelectedMember(member);
              }}
              className="w-full px-4 py-4 text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white"
              disabled={fetchingMembers}
            >
              <option value="">Choose a member...</option>
              {members.map(member => (
                <option key={member._id || member.id} value={member._id || member.id}>
                  {member.name} - {member.email}
                </option>
              ))}
            </select>
            <User className="absolute right-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400 pointer-events-none" />
          </div>
          {fetchingMembers && (
            <div className="px-4 py-2 bg-gray-50">
              <p className="text-xs text-gray-500">Loading members...</p>
            </div>
          )}
        </div>
        
        {/* Payment Type Selection - Only shows outstanding payments for selected member */}
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100">
            <label className="text-sm font-medium text-gray-700">
              Outstanding Payment Types
              {selectedMember && (
                <span className="ml-2 text-xs text-gray-500">
                  ({availablePaymentTypes.length} pending)
                </span>
              )}
            </label>
          </div>
          <div className="divide-y divide-gray-50 max-h-64 overflow-y-auto">
            {loadingMemberOutstanding ? (
              <div className="p-8 text-center">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-purple-600 mx-auto mb-2"></div>
                <p className="text-xs text-gray-500">Loading outstanding payments...</p>
              </div>
            ) : !selectedMember ? (
              <div className="p-4 text-center">
                <p className="text-sm text-gray-500">Select a member first</p>
                <p className="text-xs text-gray-400 mt-1">Outstanding payments will appear here</p>
              </div>
            ) : availablePaymentTypes.length === 0 ? (
              <div className="p-4 text-center">
                <div className="inline-flex items-center justify-center w-12 h-12 bg-green-100 rounded-full mb-2">
                  <CheckCircle className="h-6 w-6 text-green-600" />
                </div>
                <p className="text-sm text-gray-500">No outstanding payments</p>
                <p className="text-xs text-gray-400 mt-1">This member is all caught up!</p>
              </div>
            ) : (
              availablePaymentTypes.map(type => (
                <button
                  key={type.id}
                  onClick={() => setSelectedPaymentType(type)}
                  className={`w-full p-4 text-left hover:bg-gray-50 transition-colors ${
                    selectedPaymentType?.id === type.id ? 'bg-purple-50 border-l-4 border-purple-600' : ''
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium text-gray-900 text-sm">{type.label}</span>
                        {type.is_mandatory && (
                          <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full">Required</span>
                        )}
                      </div>
                      <p className="text-xl font-bold text-gray-900">{formatCurrency(type.amount)}</p>
                      <p className="text-xs text-gray-500 mt-1">{getScheduleText(type)}</p>
                    </div>
                    {selectedPaymentType?.id === type.id && (
                      <CheckCircle className="h-5 w-5 text-green-500" />
                    )}
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
        
        {/* Payment Summary */}
        {selectedMember && selectedPaymentType && (
          <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-2xl p-4">
            <h4 className="font-semibold text-gray-900 text-sm mb-3 flex items-center gap-2">
              <Info className="h-4 w-4 text-purple-600" />
              Payment Summary
            </h4>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Member:</span>
                <span className="font-medium text-gray-900">{selectedMember.name}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Payment Type:</span>
                <span className="font-medium text-gray-900">{selectedPaymentType.label}</span>
              </div>
              <div className="flex justify-between text-sm pt-2 border-t border-gray-200">
                <span className="text-gray-500">Amount:</span>
                <span className="font-bold text-xl text-green-600">{formatCurrency(selectedPaymentType.amount)}</span>
              </div>
              {selectedPaymentType.frequency !== 'one-time' && (
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">First Due:</span>
                  <span className="text-gray-900">{calculateDueDate(selectedPaymentType) || 'TBD'}</span>
                </div>
              )}
            </div>
          </div>
        )}
        
        {/* Action Button */}
        <button
          onClick={handleCreateAndPay}
          disabled={loading || !selectedMember || !selectedPaymentType || loadingMemberOutstanding}
          className="w-full bg-gradient-to-r from-green-500 to-green-600 text-white py-4 rounded-2xl font-semibold hover:from-green-600 hover:to-green-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
        >
          {loading ? (
            <div className="flex items-center justify-center">
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
              Processing...
            </div>
          ) : (
            <div className="flex items-center justify-center">
              <Shield className="h-5 w-5 mr-2" />
              Verify & Complete Payment
            </div>
          )}
        </button>
        
        {(!selectedMember || !selectedPaymentType) && !loadingMemberOutstanding && (
          <div className="bg-gray-50 rounded-2xl p-4 text-center">
            <p className="text-sm text-gray-500">
              {!selectedMember 
                ? 'Select a member to see outstanding payments' 
                : availablePaymentTypes.length === 0 
                  ? 'No outstanding payments for this member' 
                  : 'Select a payment type to continue'}
            </p>
          </div>
        )}
      </div>

      {/* Admin PIN Verification Modal */}
      {showAdminPinModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-end md:items-center justify-center z-50">
          <div className="bg-white rounded-t-2xl md:rounded-2xl w-full max-w-md animate-slide-up">
            <div className="px-4 py-4 border-b border-gray-100 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Lock className="h-5 w-5 text-purple-600" />
                <h3 className="font-semibold text-gray-900">Admin Verification</h3>
              </div>
              <button
                onClick={() => {
                  setShowAdminPinModal(false);
                  setAdminPin('');
                }}
                className="text-gray-400 hover:text-gray-600 text-2xl leading-none"
              >
                ×
              </button>
            </div>
            
            <div className="p-4">
              <div className="bg-purple-50 rounded-xl p-4 mb-4">
                <p className="text-sm text-purple-800">
                  Recording payment of <strong>{formatCurrency(selectedPaymentType?.amount)}</strong>
                </p>
                <p className="text-xs text-purple-600 mt-1">for <strong>{selectedMember?.name}</strong></p>
              </div>
              
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Admin PIN
                </label>
                <input
                  type="password"
                  value={adminPin}
                  onChange={(e) => setAdminPin(e.target.value)}
                  placeholder="Enter your admin pin"
                  maxLength="6"
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl text-lg text-center tracking-wider focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  autoFocus
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      processAdminDirectPayment();
                    }
                  }}
                />
                <p className="text-xs text-gray-500 mt-2 text-center">
                  Enter your 4-6 digit admin pin to confirm
                </p>
              </div>
              
              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setShowAdminPinModal(false);
                    setAdminPin('');
                  }}
                  className="flex-1 py-3 border border-gray-200 rounded-xl text-gray-700 font-medium hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={processAdminDirectPayment}
                  disabled={verifyingPin || !adminPin}
                  className="flex-1 py-3 bg-green-600 text-white rounded-xl font-medium hover:bg-green-700 transition-colors disabled:opacity-50 flex items-center justify-center"
                >
                  {verifyingPin ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Verifying...
                    </>
                  ) : (
                    <>
                      <Shield className="h-4 w-4 mr-2" />
                      Confirm
                    </>
                  )}
                </button>
              </div>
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
        @keyframes pulse {
          0%, 100% {
            opacity: 1;
          }
          50% {
            opacity: 0.7;
          }
        }
        .animate-pulse {
          animation: pulse 1.5s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        }
      `}</style>
    </div>
  );
};

export default PaymentForm;