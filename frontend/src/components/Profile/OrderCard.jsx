/*
  Lightweight order card used in YourOrders list
*/
export default function OrderCard({ order, onCancelOrder }) {
  const handleCancelOrder = () => {
    if (onCancelOrder) {
      onCancelOrder(order.id);
    }
  };

  return (
    <div className="bg-white rounded-md shadow-sm border border-gray-100">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b">
        <div className="text-sm text-gray-600">
          <span className="font-medium text-gray-900">Order No. {order.code}</span>
          <span className="mx-2">•</span>
          <span>{order.date}</span>
        </div>
        <div className="flex items-center gap-2 text-xs">
          {/* Hiển thị statusDisplayName nếu có, không thì hiển thị status */}
          <span className={`px-2 py-1 rounded ${order.statusColor}`}>
            {order.statusDisplayName || order.status}
          </span>
          {/* Check status enum để hiện nút Cancel */}
          {order.status === 'PENDING' && (
            <button
              onClick={handleCancelOrder}
              className="px-3 py-1 rounded bg-red-50 text-red-600 hover:bg-red-100 transition-colors font-medium"
            >
              Hủy đơn
            </button>
          )}
        </div>
      </div>

      {/* Items */}
      <div>
        {order.items && order.items.length > 0 ? order.items.map((item, idx) => (
          <div key={item.id} className={`px-6 py-5 ${idx !== 0 ? 'border-t' : ''}`}>
            <div className="flex items-center">
              {/* Left: image + info */}
              <img src={item.image} alt={item.name} className="w-20 h-20 rounded object-cover bg-gray-100 mr-5" />
              <div className="flex-1 min-w-0">
                <p className="text-gray-900 font-semibold">{item.name}</p>
                <p className="text-gray-500 text-sm truncate">{item.variant}</p>
                {item.code && (
                  <p className="text-[#9aa1b1] text-sm mt-1">product code: {item.code}</p>
                )}
              </div>

              {/* Middle: qty + unit price */}
              <div className="hidden md:flex items-center gap-12 mr-10">
                <span className="text-[#b2a7c3] text-sm">{item.qty} Pcs</span>
                <span className="text-[#b2a7c3] text-sm">{item.price}</span>
              </div>
            </div>
          </div>
        )) : (
          <div className="px-6 py-5">
            <p className="text-sm text-gray-500">Đơn hàng chưa có danh sách sản phẩm.</p>
          </div>
        )}
      </div>

      {/* Footer Total */}
      <div className="flex items-center justify-end px-6 py-4 border-t">
        <div className="flex items-center gap-3 text-sm">
          <span className="text-[#9aa1b1]">Total:</span>
          <span className="text-gray-900 font-semibold">{order.total}</span>
        </div>
      </div>
    </div>
  );
}