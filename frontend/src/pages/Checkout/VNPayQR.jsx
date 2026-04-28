import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {api} from '../../api/axios';

const VNPayQR = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [paymentUrl, setPaymentUrl] = useState('');
  const [orderNumber, setOrderNumber] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [qrCodeUrl, setQrCodeUrl] = useState('');

  useEffect(() => {
    const payUrl = searchParams.get('payUrl');
    const orderId = searchParams.get('orderNumber');
    
    if (!payUrl || !orderId) {
      setError('Thiếu thông tin thanh toán');
      setLoading(false);
      return;
    }

    setPaymentUrl(payUrl);
    setOrderNumber(orderId);
    
    // Extract QR code URL from VNPay payment URL
    // VNPay will display QR code when accessing the payment URL
    setQrCodeUrl(payUrl);
    setLoading(false);

    // Start polling for payment status
    const pollInterval = setInterval(async () => {
      try {
        const response = await api.get(`/payment/status/${orderId}`);
        const { isPaid, isFailed } = response.data.data;

        if (isPaid) {
          clearInterval(pollInterval);
          // Payment successful - redirect to success page
          navigate('/checkout/success?orderNumber=' + orderId);
        } else if (isFailed) {
          clearInterval(pollInterval);
          setError('Thanh toán thất bại');
        }
      } catch (err) {
        console.error('Error checking payment status:', err);
      }
    }, 3000); // Check every 3 seconds

    // Cleanup on unmount
    return () => clearInterval(pollInterval);
  }, [searchParams, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500 mx-auto mb-4"></div>
          <p>Đang tải...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-500 text-lg mb-4">{error}</p>
          <button
            onClick={() => navigate('/orders')}
            className="bg-pink-500 text-white px-6 py-2 rounded hover:bg-pink-600"
          >
            Quay lại đơn hàng
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-2xl mx-auto px-4">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h1 className="text-2xl font-bold text-center mb-6">
            Thanh toán VNPay QR
          </h1>

          <div className="text-center mb-8">
            <p className="text-gray-600 mb-2">Mã đơn hàng</p>
            <p className="text-xl font-semibold text-pink-600">{orderNumber}</p>
          </div>

          {/* QR Code iframe */}
          <div className="mb-6">
            <div className="bg-gray-100 rounded-lg p-4">
              <iframe
                src={qrCodeUrl}
                className="w-full h-[500px] border-0 rounded"
                title="VNPay QR Payment"
              />
            </div>
          </div>

          {/* Instructions */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <h3 className="font-semibold mb-2 text-blue-800">Hướng dẫn thanh toán:</h3>
            <ol className="list-decimal list-inside space-y-2 text-sm text-blue-700">
              <li>Mở ứng dụng Banking hoặc VNPay</li>
              <li>Quét mã QR code hiển thị bên trên</li>
              <li>Xác nhận thanh toán trên ứng dụng</li>
              <li>Trang sẽ tự động chuyển khi thanh toán thành công</li>
            </ol>
          </div>

          {/* Loading indicator */}
          <div className="text-center">
            <div className="inline-flex items-center space-x-2">
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-pink-500"></div>
              <span className="text-gray-600">Đang chờ thanh toán...</span>
            </div>
          </div>

          {/* Cancel button */}
          <div className="mt-6 text-center">
            <button
              onClick={() => navigate('/orders')}
              className="text-gray-500 hover:text-gray-700 underline"
            >
              Hủy thanh toán
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VNPayQR;
