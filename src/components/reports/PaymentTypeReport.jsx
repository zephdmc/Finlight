import { useState, useEffect } from 'react';
import { Download, Filter, Users, DollarSign, Calendar, CheckCircle, Search, Loader } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';

const PaymentTypeReport = ({ dateRange, isMobile }) => {
  const [paymentTypes, setPaymentTypes] = useState([]);
  const [selectedPaymentType, setSelectedPaymentType] = useState(null);
  const [filteredMembers, setFilteredMembers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingTypes, setLoadingTypes] = useState(true);
  const [summary, setSummary] = useState({
    totalMembers: 0,
    totalAmount: 0,
    paymentTypeName: '',
    paymentTypeAmount: 0
  });

  useEffect(() => {
    fetchPaymentTypes();
  }, []);

  const fetchPaymentTypes = async () => {
    try {
      const response = await api.get('/payment-types');
      let types = [];
      if (response.data.data?.records) {
        types = response.data.data.records;
      } else if (Array.isArray(response.data.data)) {
        types = response.data.data;
      } else if (Array.isArray(response.data)) {
        types = response.data;
      }
      setPaymentTypes(types);
    } catch (error) {
      console.error('Error fetching payment types:', error);
      toast.error('Failed to load payment types');
    } finally {
      setLoadingTypes(false);
    }
  };

  const fetchMembersByPaymentType = async (paymentTypeId, paymentTypeName, paymentTypeAmount) => {
    setLoading(true);
    try {
      // Fetch all paid payments for this payment type
      const response = await api.get('/payments/all', {
        params: {
          paymentTypeId,
          status: 'paid',
          startDate: dateRange.startDate,
          endDate: dateRange.endDate
        }
      });

      let payments = [];
      if (response.data.data?.records) {
        payments = response.data.data.records;
      } else if (Array.isArray(response.data.data)) {
        payments = response.data.data;
      } else if (Array.isArray(response.data)) {
        payments = response.data;
      }

      // Get unique members who paid
      const membersMap = new Map();
      payments.forEach(payment => {
        if (payment.user && !membersMap.has(payment.user._id)) {
          membersMap.set(payment.user._id, {
            id: payment.user._id,
            name: payment.user.name,
            email: payment.user.email,
            paymentDate: payment.paidAt || payment.createdAt,
            amount: payment.amount
          });
        }
      });

      const members = Array.from(membersMap.values());
      const totalAmount = members.reduce((sum, m) => sum + m.amount, 0);

      setFilteredMembers(members);
      setSummary({
        totalMembers: members.length,
        totalAmount: totalAmount,
        paymentTypeName: paymentTypeName,
        paymentTypeAmount: paymentTypeAmount
      });

      if (members.length === 0) {
        toast('No members found for this payment type in the selected date range');
      } else {
        toast.success(`Found ${members.length} members who paid for ${paymentTypeName}`);
      }
    } catch (error) {
      console.error('Error fetching members:', error);
      toast.error('Failed to fetch members data');
      setFilteredMembers([]);
      setSummary({
        totalMembers: 0,
        totalAmount: 0,
        paymentTypeName: '',
        paymentTypeAmount: 0
      });
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentTypeSelect = async (paymentType) => {
    setSelectedPaymentType(paymentType);
    await fetchMembersByPaymentType(paymentType._id, paymentType.name, paymentType.amount);
  };

  const exportToPDF = () => {
    if (filteredMembers.length === 0) {
      toast.error('No data to export');
      return;
    }

    const printWindow = window.open('', '_blank');
    const currentDate = new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    const tableRows = filteredMembers.map((member, index) => `
      <tr>
        <td style="padding: 10px; border: 1px solid #ddd; text-align: left;">${index + 1}</td>
        <td style="padding: 10px; border: 1px solid #ddd; text-align: left;">${member.name}</td>
        <td style="padding: 10px; border: 1px solid #ddd; text-align: left;">${member.email || 'N/A'}</td>
        <td style="padding: 10px; border: 1px solid #ddd; text-align: center;">${new Date(member.paymentDate).toLocaleDateString()}</td>
        <td style="padding: 10px; border: 1px solid #ddd; text-align: right;">₦${member.amount.toLocaleString()}</td>
      </tr>
    `).join('');

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>${summary.paymentTypeName} Report</title>
        <meta charset="UTF-8">
        <style>
          @page {
            size: A4;
            margin: 2cm;
          }
          body {
            font-family: 'Segoe UI', Arial, sans-serif;
            margin: 0;
            padding: 20px;
            background: white;
          }
          .header {
            text-align: center;
            margin-bottom: 30px;
            padding-bottom: 20px;
            border-bottom: 2px solid #2563eb;
          }
          .title {
            font-size: 24px;
            font-weight: bold;
            color: #1e40af;
            margin-bottom: 10px;
          }
          .subtitle {
            font-size: 14px;
            color: #6b7280;
            margin-bottom: 5px;
          }
          .summary-section {
            background: #f3f4f6;
            padding: 15px;
            border-radius: 8px;
            margin-bottom: 20px;
            display: flex;
            justify-content: space-between;
          }
          .summary-card {
            text-align: center;
            flex: 1;
          }
          .summary-label {
            font-size: 12px;
            color: #6b7280;
            margin-bottom: 5px;
          }
          .summary-value {
            font-size: 20px;
            font-weight: bold;
            color: #1f2937;
          }
          .summary-value.amount {
            color: #059669;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 20px;
          }
          th {
            background: #2563eb;
            color: white;
            padding: 12px;
            text-align: left;
            font-size: 12px;
            font-weight: 600;
          }
          td {
            padding: 10px;
            border: 1px solid #e5e7eb;
            font-size: 11px;
          }
          tr:nth-child(even) {
            background: #f9fafb;
          }
          .footer {
            margin-top: 30px;
            padding-top: 20px;
            text-align: center;
            font-size: 10px;
            color: #9ca3af;
            border-top: 1px solid #e5e7eb;
          }
          .date-range {
            background: #eff6ff;
            padding: 10px;
            border-radius: 6px;
            margin-bottom: 20px;
            font-size: 12px;
            text-align: center;
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="title">${summary.paymentTypeName} Report</div>
          <div class="subtitle">Payment Collection Report</div>
          <div class="subtitle">Generated on: ${currentDate}</div>
        </div>

        <div class="summary-section">
          <div class="summary-card">
            <div class="summary-label">Payment Purpose</div>
            <div class="summary-value">${summary.paymentTypeName}</div>
          </div>
          <div class="summary-card">
            <div class="summary-label">Total Members</div>
            <div class="summary-value">${summary.totalMembers}</div>
          </div>
          <div class="summary-card">
            <div class="summary-label">Total Amount Collected</div>
            <div class="summary-value amount">₦${summary.totalAmount.toLocaleString()}</div>
          </div>
        </div>

        <div class="date-range">
          📅 Date Range: ${new Date(dateRange.startDate).toLocaleDateString()} - ${new Date(dateRange.endDate).toLocaleDateString()}
        </div>

        <table>
          <thead>
            <tr>
              <th>S/N</th>
              <th>Member Name</th>
              <th>Email</th>
              <th>Payment Date</th>
              <th>Amount (₦)</th>
            </tr>
          </thead>
          <tbody>
            ${tableRows}
          </tbody>
          <tfoot>
            <tr style="background: #f3f4f6; font-weight: bold;">
              <td colspan="4" style="text-align: right; padding: 10px;">Grand Total:</td>
              <td style="text-align: right; padding: 10px;">₦${summary.totalAmount.toLocaleString()}</td>
            </tr>
          </tfoot>
        </table>

        <div class="footer">
          <p>This is a computer-generated document. No signature is required.</p>
          <p>&copy; ${new Date().getFullYear()} AGFMA - All Rights Reserved</p>
        </div>
      </body>
      </html>
    `;

    printWindow.document.write(htmlContent);
    printWindow.document.close();
    printWindow.print();
  };

  if (loadingTypes) {
    return (
      <div className="bg-white rounded-2xl shadow-sm p-8 text-center">
        <Loader className="h-8 w-8 animate-spin text-blue-600 mx-auto mb-3" />
        <p className="text-gray-500">Loading payment types...</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Payment Type Selection Card */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
          <h2 className="font-semibold text-gray-800 text-sm flex items-center gap-2">
            <Filter className="h-4 w-4 text-purple-600" />
            Filter by Payment Type
          </h2>
          <p className="text-xs text-gray-500 mt-1">
            Select a payment type to see members who have paid
          </p>
        </div>
        <div className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {paymentTypes.map((type) => (
              <button
                key={type._id}
                onClick={() => handlePaymentTypeSelect(type)}
                className={`p-4 rounded-xl text-left transition-all ${
                  selectedPaymentType?._id === type._id
                    ? 'bg-purple-50 border-2 border-purple-500 shadow-md'
                    : 'bg-gray-50 border border-gray-200 hover:bg-gray-100'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-gray-800 text-sm">{type.name}</span>
                  {selectedPaymentType?._id === type._id && (
                    <CheckCircle className="h-4 w-4 text-green-500" />
                  )}
                </div>
                <p className="text-xl font-bold text-purple-600">₦{type.amount.toLocaleString()}</p>
                <p className="text-xs text-gray-500 mt-1">{type.frequency || 'One-time'}</p>
              </button>
            ))}
          </div>
          {paymentTypes.length === 0 && (
            <div className="text-center py-8">
              <p className="text-gray-500">No payment types configured</p>
              <p className="text-xs text-gray-400 mt-1">Create payment types in the Payments page</p>
            </div>
          )}
        </div>
      </div>

      {/* Results Section */}
      {selectedPaymentType && (
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="font-semibold text-gray-800 text-sm flex items-center gap-2">
                  <Users className="h-4 w-4 text-blue-600" />
                  Members Who Paid for {summary.paymentTypeName}
                </h2>
                <p className="text-xs text-gray-500 mt-1">
                  Total: {summary.totalMembers} members | Total Amount: ₦{summary.totalAmount.toLocaleString()}
                </p>
              </div>
              {filteredMembers.length > 0 && (
                <button
                  onClick={exportToPDF}
                  className="flex items-center gap-2 px-3 py-2 bg-green-600 text-white rounded-lg text-xs font-medium hover:bg-green-700 transition-colors"
                >
                  <Download className="h-3 w-3" />
                  Export PDF
                </button>
              )}
            </div>
          </div>
          
          {loading ? (
            <div className="p-8 text-center">
              <Loader className="h-8 w-8 animate-spin text-blue-600 mx-auto mb-3" />
              <p className="text-gray-500">Loading members...</p>
            </div>
          ) : filteredMembers.length === 0 ? (
            <div className="p-8 text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
                <Search className="h-8 w-8 text-gray-400" />
              </div>
              <p className="text-gray-500">No members found for this payment type</p>
              <p className="text-xs text-gray-400 mt-1">
                Try selecting a different payment type or adjust the date range
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">S/N</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Member Name</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase hidden md:table-cell">Email</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Payment Date</th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredMembers.map((member, index) => (
                    <tr key={member.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-gray-700">{index + 1}</td>
                      <td className="px-4 py-3 font-medium text-gray-900">{member.name}</td>
                      <td className="px-4 py-3 text-gray-600 hidden md:table-cell">{member.email}</td>
                      <td className="px-4 py-3 text-gray-600">
                        {new Date(member.paymentDate).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-green-600">
                        ₦{member.amount.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="bg-gray-50 font-semibold">
                  <tr>
                    <td colSpan="4" className="px-4 py-3 text-right text-gray-700">Total:</td>
                    <td className="px-4 py-3 text-right text-green-700 font-bold">
                      ₦{summary.totalAmount.toLocaleString()}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default PaymentTypeReport;