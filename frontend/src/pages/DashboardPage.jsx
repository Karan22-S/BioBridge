import { useEffect, useState } from "react";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";

const DashboardPage = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({});
  const [form, setForm] = useState({
    type: "",
    quantity: "",
    unit: "kg",
    price: "",
    location: "",
    pincode: "",
    deliveryType: "cylinder",
  });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [orders, setOrders] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const roleLabel =
    user.role === "supplier" ? "Raw Material Supplier" : user.role === "plant" ? "Biogas Supplier" : "Customer";

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const [{ data }, { data: orderData }, { data: notificationData }] = await Promise.all([
          api.get("/dashboard"),
          api.get("/orders"),
          api.get("/notifications"),
        ]);
        setStats(data);
        setOrders(orderData);
        setNotifications(notificationData.slice(0, 5));
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load dashboard data.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const addMaterial = async () => {
    setError("");
    setMessage("");
    try {
      await api.post("/material/add", {
        type: form.type,
        quantity: Number(form.quantity),
        unit: form.unit,
        price: Number(form.price),
        location: form.location,
        pincode: form.pincode,
      });
      setMessage("Raw material added successfully.");
      const { data } = await api.get("/orders");
      setOrders(data);
    } catch (err) {
      setError(err.response?.data?.error || err.response?.data?.message || "Failed to add material.");
    }
  };

  const addProduct = async () => {
    setError("");
    setMessage("");
    try {
      await api.post("/products/add", {
        type: "biogas",
        deliveryType: "cylinder",
        quantity: Number(form.quantity),
        unit: form.unit,
        price: Number(form.price),
        pincode: form.pincode,
        location: form.location,
      });
      setMessage("Product added successfully.");
      const { data } = await api.get("/orders");
      setOrders(data);
    } catch (err) {
      setError(err.response?.data?.error || err.response?.data?.message || "Failed to add product.");
    }
  };

  const updateRequest = async (orderId, status) => {
    try {
      await api.patch(`/orders/${orderId}/status`, { status });
      const { data } = await api.get("/orders");
      setOrders(data);
      setMessage(`Order ${status}.`);
    } catch (err) {
      setError(err.response?.data?.message || "Could not update request.");
    }
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <div className="grid gap-4 md:grid-cols-4">
        <aside className="rounded-2xl border border-green-100 bg-white p-4 shadow-sm">
          <p className="font-semibold text-green-800">Navigation</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li className="rounded bg-[#E8F5E9] px-3 py-2">📊 Overview</li>
            <li className="rounded px-3 py-2">📦 Listings</li>
            <li className="rounded px-3 py-2">🧾 Orders</li>
            <li className="rounded px-3 py-2">🔔 Notifications</li>
          </ul>
        </aside>

        <section className="md:col-span-3">
          <h1 className="text-3xl font-bold text-green-700">{roleLabel} Dashboard</h1>
          {loading && <p className="mt-2 text-sm text-green-700">Loading dashboard...</p>}
          <div className="mt-4 grid gap-3 md:grid-cols-3">
        {Object.entries(stats).map(([key, value]) => (
          <article key={key} className="rounded-2xl border border-green-100 bg-white p-4 shadow-sm">
            <p className="text-sm text-slate-500">{key}</p>
            <p className="text-2xl font-semibold text-green-700">{value}</p>
          </article>
        ))}
          </div>
        </section>
      </div>

      {message && <p className="mt-3 text-sm text-green-700">{message}</p>}
      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

      {user.role === "supplier" && (
        <section className="mt-6 rounded-xl border bg-white p-4">
          <h2 className="font-semibold">Add Raw Material</h2>
          <div className="mt-2 grid gap-2 md:grid-cols-2">
            <select className="field" onChange={(e) => setForm({ ...form, type: e.target.value })} defaultValue="">
              <option value="" disabled>
                Select material type
              </option>
              <option value="cow dung">Cow Dung</option>
              <option value="crop waste">Crop Waste</option>
            </select>
            <input className="field" type="number" min="1" placeholder="Quantity" onChange={(e) => setForm({ ...form, quantity: e.target.value })} />
            <select className="field" onChange={(e) => setForm({ ...form, unit: e.target.value })} defaultValue="kg">
              <option value="kg">kg</option>
              <option value="tons">tons</option>
            </select>
            <input className="field" type="number" min="1" placeholder="Price" onChange={(e) => setForm({ ...form, price: e.target.value })} />
            <input className="field" placeholder="Location" onChange={(e) => setForm({ ...form, location: e.target.value })} />
            <input className="field" placeholder="Pincode" onChange={(e) => setForm({ ...form, pincode: e.target.value })} />
          </div>
          <button type="button" className="mt-3 rounded bg-green-700 px-4 py-2 text-white" onClick={addMaterial}>
            Submit
          </button>
        </section>
      )}

      {user.role === "plant" && (
        <section className="mt-6 rounded-xl border bg-white p-4">
          <h2 className="font-semibold">Add Biogas Product</h2>
          <div className="mt-2 grid gap-2 md:grid-cols-2">
            <input className="field bg-slate-100" value="Biogas" readOnly />
            <input className="field bg-slate-100" value="Cylinder" readOnly />
            <input className="field" type="number" min="1" placeholder="Quantity" onChange={(e) => setForm({ ...form, quantity: e.target.value })} />
            <input className="field" placeholder="Unit" onChange={(e) => setForm({ ...form, unit: e.target.value })} defaultValue="kg" />
            <input className="field" type="number" min="1" placeholder="Price" onChange={(e) => setForm({ ...form, price: e.target.value })} />
            <input className="field" placeholder="Location" onChange={(e) => setForm({ ...form, location: e.target.value })} />
            <input className="field" placeholder="Pincode" onChange={(e) => setForm({ ...form, pincode: e.target.value })} />
          </div>
          <button type="button" className="mt-3 rounded bg-green-700 px-4 py-2 text-white" onClick={addProduct}>
            Submit
          </button>
        </section>
      )}

      {user.role === "supplier" && (
        <section className="mt-6 rounded-2xl border border-green-100 bg-white p-4 shadow-sm">
          <h2 className="font-semibold text-green-800">Demand from Biogas Suppliers</h2>
          <div className="mt-3 space-y-2">
            {orders.filter((item) => item.orderType === "material").length === 0 && (
              <p className="text-sm text-slate-600">No incoming raw material requests yet.</p>
            )}
            {orders
              .filter((item) => item.orderType === "material")
              .map((order) => (
                <div key={order._id} className="rounded-lg bg-[#E8F5E9] p-3 text-sm">
                  <p>
                    Qty {order.quantity} | Rs.{order.totalPrice} | Status: {order.status}
                  </p>
                  {order.status === "pending" && (
                    <div className="mt-2 flex gap-2">
                      <button type="button" className="rounded-full bg-green-700 px-3 py-1 text-white" onClick={() => updateRequest(order._id, "accepted")}>
                        Accept
                      </button>
                      <button type="button" className="rounded-full bg-red-600 px-3 py-1 text-white" onClick={() => updateRequest(order._id, "rejected")}>
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              ))}
          </div>
        </section>
      )}

      <section className="mt-6 rounded-2xl border border-green-100 bg-white p-4 shadow-sm">
        <h2 className="font-semibold text-green-800">Recent Notifications</h2>
        <div className="mt-3 space-y-2">
          {notifications.length === 0 && <p className="text-sm text-slate-600">No notifications yet.</p>}
          {notifications.map((note) => (
            <div key={note._id} className="rounded-lg bg-[#E8F5E9] p-3 text-sm">
              <p className="font-medium">{note.title}</p>
              <p className="text-slate-700">{note.message}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
};

export default DashboardPage;
