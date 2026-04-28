import { useEffect, useMemo, useState } from "react";
import OrderCard from "./OrderCard.jsx";
import { getUserOrders, updateOrderStatus } from "../../api/orderService";
import { useToast } from "../../context/ToastContext.tsx";

export default function YourOrders({ status = "PENDING" }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancelOrderId, setCancelOrderId] = useState(null);
  const [cancelSubmitting, setCancelSubmitting] = useState(false);

  const { showToast } = useToast();

  const userId = useMemo(() => {
    return (
      localStorage.getItem("userId") ||
      sessionStorage.getItem("userId") ||
      ""
    );
  }, []);

  useEffect(() => {
    let active = true;
    async function fetchOrders() {
      try {
        setLoading(true);
        setError("");
        const data = await getUserOrders(userId, { page: 0, size: 10, status });
        console.log("[YourOrders] API raw data:", data);
        const content = Array.isArray(data?.content) ? data.content : (Array.isArray(data) ? data : []);
        console.log("[YourOrders] API content:", content);

        const statusColorMap = {
          PENDING: "bg-yellow-100 text-yellow-700",
          CONFIRMED: "bg-blue-100 text-blue-700",
          DELIVERED: "bg-green-100 text-green-700",
          CANCELLED: "bg-red-100 text-red-700",
        };

        const mapped = content.map((o) => {
          console.log('[YourOrders] Order status from API:', o.status); // Debug log
          return {
            id: o.id,
            code: o.orderNumber,
            date: o.createdAt ? new Date(o.createdAt).toLocaleString("vi-VN") : "",
            status: o.status, // ← Dùng status enum trực tiếp, KHÔNG dùng statusDisplayName
            statusDisplayName: o.statusDisplayName, // ← Thêm field này để hiển thị
            statusColor: statusColorMap[o.status] || "bg-gray-100 text-gray-700",
            items: Array.isArray(o.items)
              ? o.items.map((it) => ({
                  id: it.id,
                  name: it.productName,
                  variant: it.productId ? `#${it.productId}` : undefined,
                  image: it.productImage,
                  qty: it.quantity,
                  price: it.unitPrice != null ? new Intl.NumberFormat("vi-VN").format(it.unitPrice) : undefined,
                }))
              : [],
            total: o.finalAmount != null ? `${new Intl.NumberFormat("vi-VN").format(o.finalAmount)}` : undefined,
          };
        });

        console.log("[YourOrders] mapped orders:", mapped);
        if (active) setOrders(mapped);
      } catch (e) {
        if (active) setError("Không thể tải đơn hàng.");
        console.error(e);
      } finally {
        if (active) setLoading(false);
      }
    }
    if (userId) fetchOrders();
    return () => { active = false; };
  }, [userId, status]);

  // Khi user bấm "Hủy đơn" trên từng OrderCard
  const handleCancelOrder = (orderId) => {
    setCancelOrderId(orderId);
  };

  const handleConfirmCancel = async () => {
    if (!cancelOrderId) return;
    setCancelSubmitting(true);
    try {
      await updateOrderStatus(cancelOrderId, "CANCELLED");
      // Xóa đơn khỏi danh sách hiện tại (theo tab đang xem)
      setOrders((prev) => prev.filter((order) => order.id !== cancelOrderId));
      showToast("Hủy đơn hàng thành công.", "success");
      setCancelOrderId(null);
    } catch (error) {
      console.error("Error cancelling order:", error);
      const errorMessage = error?.response?.data || error?.message || "Không thể hủy đơn hàng, vui lòng thử lại.";
      showToast(errorMessage, "error");
    } finally {
      setCancelSubmitting(false);
    }
  };

  return (
    <div>
      <div className="mb-5">
        <h1 className="text-xl font-semibold text-gray-900">Your Orders</h1>
        <p className="text-sm text-gray-500">{status || "All"}</p>
      </div>

      {loading && <p className="text-sm text-gray-500">Đang tải...</p>}
      {error && <p className="text-sm text-red-500">{error}</p>}

      {!loading && orders.length === 0 && (
        <p className="text-sm text-gray-500">Không có đơn hàng.</p>
      )}

      <div className="space-y-5">
        {orders.map((order) => (
          <OrderCard
            key={order.id || order.code}
            order={order}
            onCancelOrder={handleCancelOrder}
          />
        ))}
      </div>

      {/* Modal xác nhận hủy đơn */}
      {cancelOrderId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black bg-opacity-50"
            onClick={() => setCancelOrderId(null)}
          />
          
          {/* Modal Dialog */}
          <div className="relative bg-white rounded-lg shadow-xl p-6 max-w-md w-full mx-4 z-10">
            <div className="mb-5">
              <h2 className="text-lg font-semibold text-gray-800 mb-2">
                Xác nhận hủy đơn hàng
              </h2>
              <p className="text-sm text-gray-600">
                Bạn có chắc chắn muốn hủy đơn hàng{" "}
                <span className="font-medium text-gray-900">
                  {orders.find((o) => o.id === cancelOrderId)?.code || `#${cancelOrderId}`}
                </span>
                ?
              </p>
            </div>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setCancelOrderId(null)}
                className="px-4 py-2 text-sm rounded-md border border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Không hủy nữa
              </button>
              <button
                type="button"
                disabled={cancelSubmitting}
                onClick={handleConfirmCancel}
                className="px-4 py-2 text-sm rounded-md bg-pink-500 text-white hover:bg-pink-600 disabled:opacity-60 transition-colors"
              >
                {cancelSubmitting ? "Đang xử lý..." : "Xác nhận hủy đơn"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}