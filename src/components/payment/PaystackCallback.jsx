import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../../services/api';
import toast from 'react-hot-toast';
import LoadingSpinner from '../common/LoadingSpinner';
import { CheckCircle, XCircle, ArrowLeft } from 'lucide-react';

/**
 * Paystack Callback Component
 * Handles payment verification after redirect from Paystack
 */
const PaystackCallback = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [verifying, setVerifying] = useState(true);
  const [status, setStatus] = useState(null);
  const [paymentDetails, setPaymentDetails] = useState(null);

  useEffect(() => {
    verifyPayment();
  }, []);

  const verifyPayment = async () => {
    const reference = searchParams.get('reference');
    const trxref = searchParams.get('trxref');
    
    const paymentRef = reference || trxref;
    
    if (!paymentRef) {
      setStatus('error');
      setVerifying(false);
      toast.error('No payment reference found');
      return;
    }
    
    try {
      const { data } = await api.get(`/payments/verify/${paymentRef}`);
      setStatus('success');
      setPaymentDetails(data.data);
      toast.success('Payment verified successfully!');
      
      // Redirect after 3 seconds
      setTimeout(() => {
        navigate('/dashboard');
      }, 3000);
    } catch (error) {
      setStatus('error');
      toast.error(error.response?.data?.message || 'Payment verification failed');
    } finally {
      setVerifying(false);
    }
  };

  if (verifying) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <LoadingSpinner size="lg" />
          <p className="mt-4 text-gray-600">Verifying your payment...</p>
          <p className="text-sm text-gray-500 mt-2">Please do not close this window</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8 text-center">
        {status === 'success' ? (
          <>
            <div className="flex justify-center mb-4">
              <CheckCircle className="h-16 w-16 text-green-500" />
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Payment Successful!</h2>
            <p className="text-gray-600 mb-4">
              Your payment has been verified successfully.
            </p>
            {paymentDetails && (
              <div className="bg-gray-50 rounded-lg p-4 mb-6 text-left">
                <p className="text-sm text-gray-600">Payment Details:</p>
                <p className="font-semibold capitalize">{paymentDetails.type}</p>
                <p className="text-lg font-bold text-green-600">
                  ₦{paymentDetails.amount?.toLocaleString()}
                </p>
                <p className="text-xs text-gray-500">
                  Reference: {paymentDetails.transactionReference}
                </p>
              </div>
            )}
            <p className="text-sm text-gray-500 mb-6">
              Redirecting you to dashboard in 3 seconds...
            </p>
            <button
              onClick={() => navigate('/dashboard')}
              className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Go to Dashboard
            </button>
          </>
        ) : (
          <>
            <div className="flex justify-center mb-4">
              <XCircle className="h-16 w-16 text-red-500" />
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Payment Failed</h2>
            <p className="text-gray-600 mb-6">
              We couldn't verify your payment. Please try again or contact support.
            </p>
            <div className="space-y-3">
              <button
                onClick={() => navigate('/payments')}
                className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Try Again
              </button>
              <button
                onClick={() => navigate('/dashboard')}
                className="w-full px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
              >
                Go to Dashboard
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default PaystackCallback;