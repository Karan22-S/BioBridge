import { useEffect, useState } from "react";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";

const OrdersPage = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [chatByOrder, setChatByOrder] = useState({});
  const [messageDraft, setMessageDraft] = useState({});

  const loadOrders = async () => {
    try {
      setError("");
      setLoading(true);
      const { data } = await api.get("/orders");
      setOrders(data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load orders.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const updateStatus = async (id, status, transportPartner = "") => {
    try {
      await api.patch(`/orders/${id}/status`, { status, transportPartner });
      loadOrders();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update order status.");
    }
  };

  const loadChat = async (order) => {
    try {
      const otherUserId =
        String(user.id) === String(order.sellerId?._id || order.sellerId)
          ? order.buyerId?._id || order.buyerId
          : order.sellerId?._id || order.sellerId;
      const { data } = await api.get("/chat/conversation", {
        params: { userId: otherUserId, orderId: order._id },
      });
      setChatByOrder((prev) => ({ ...prev, [order._id]: data }));
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load chat.");
    }
  };

  const sendChat = async (order) => {
    try {
      const text = messageDraft[order._id];
      if (!text?.trim()) return;
      const receiverId =
        String(user.id) === String(order.sellerId?._id || order.sellerId)
          ? order.buyerId?._id || order.buyerId
          : order.sellerId?._id || order.sellerId;
      await api.post("/chat/send", {
        receiverId,
        orderId: order._id,
        message: text.trim(),
      });
      setMessageDraft((prev) => ({ ...prev, [order._id]: "" }));
      await loadChat(order);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to send message.");
    }
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-bold text-green-700">Orders</h1>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
      {loading && <p className="mt-2 text-sm text-green-700">Loading orders...</p>}
      <div className="mt-4 space-y-3">
        {orders.map((order) => (
          <article key={order._id} className="rounded-2xl border border-green-100 bg-white p-4 shadow-sm">
            <p className="font-semibold">{order.orderType} order</p>
            <p className="text-sm text-slate-600">
              Qty: {order.quantity} | Total: Rs.{order.totalPrice} | Status: {order.status}
            </p>
            <p className="text-sm text-slate-600">
              Payment: {order.paymentMode} ({order.paymentStatus}) {order.transportPartner ? `| Transport: ${order.transportPartner}` : ""}
            </p>
            <p className="text-sm text-slate-600">
              Buyer: {order.buyerId?.name} | Seller: {order.sellerId?.name}
            </p>
            {String(user.id) === String(order.sellerId?._id || order.sellerId) && (
              <div className="mt-2 flex gap-2">
                <button type="button" className="rounded-full bg-green-700 px-3 py-1 text-white" onClick={() => updateStatus(order._id, "accepted")}>
                  Accept
                </button>
                <button type="button" className="rounded-full bg-red-600 px-3 py-1 text-white" onClick={() => updateStatus(order._id, "rejected")}>
                  Reject
                </button>
                <button type="button" className="rounded-full bg-blue-600 px-3 py-1 text-white" onClick={() => updateStatus(order._id, "shipped", "Local partner")}>
                  Mark Shipped
                </button>
                <button type="button" className="rounded-full bg-emerald-700 px-3 py-1 text-white" onClick={() => updateStatus(order._id, "delivered", order.transportPartner || "Local partner")}>
                  Delivered
                </button>
              </div>
            )}
            <div className="mt-3 rounded-xl bg-slate-50 p-3">
              <div className="mb-2 flex items-center justify-between">
                <p className="text-sm font-medium text-slate-700">Order chat</p>
                <button
                  type="button"
                  className="rounded-full border border-slate-300 px-3 py-1 text-xs"
                  onClick={() => loadChat(order)}
                >
                  Load chat
                </button>
              </div>
              <div className="max-h-28 space-y-1 overflow-y-auto text-xs text-slate-700">
                {(chatByOrder[order._id] || []).map((msg) => (
                  <p key={msg._id}>
                    <span className="font-semibold">
                      {String(msg.senderId) === String(user.id) ? "You" : "Other"}:
                    </span>{" "}
                    {msg.message}
                  </p>
                ))}
                {!chatByOrder[order._id]?.length && <p className="text-slate-500">No messages yet.</p>}
              </div>
              <div className="mt-2 flex gap-2">
                <input
                  className="field text-sm"
                  placeholder="Write a message..."
                  value={messageDraft[order._id] || ""}
                  onChange={(e) =>
                    setMessageDraft((prev) => ({ ...prev, [order._id]: e.target.value }))
                  }
                />
                <button
                  type="button"
                  className="rounded-full bg-green-700 px-3 py-1 text-xs text-white"
                  onClick={() => sendChat(order)}
                >
                  Send
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
};

export default OrdersPage;
