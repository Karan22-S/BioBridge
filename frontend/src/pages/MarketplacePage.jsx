import { useEffect, useState } from "react";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";

const MarketplacePage = () => {
  const [materials, setMaterials] = useState([]);
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [materialComparison, setMaterialComparison] = useState({});
  const [filters, setFilters] = useState({
    pincode: "",
    type: "",
    minPrice: "",
    maxPrice: "",
    sortBy: "latest",
    search: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [reviewInput, setReviewInput] = useState({});
  const { user } = useAuth();

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");
      const [materialRes, productRes] = await Promise.all([
        api.get("/material/list", { params: filters }),
        api.get("/products", { params: filters }),
      ]);
      setMaterials(materialRes.data.items || []);
      setMaterialComparison(materialRes.data.comparison || {});
      setProducts(productRes.data);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load marketplace");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) loadData();
  }, [user]);

  const createOrder = async (orderPayload) => {
    try {
      setMessage("");
      setError("");
      await api.post("/orders/create", orderPayload);
      setMessage("Order placed successfully.");
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Order failed");
    }
  };

  const addToCart = (product) => {
    setCart((prev) => [...prev, { ...product, cartId: `${product._id}-${Date.now()}` }]);
    setMessage("Product added to cart.");
  };

  const submitReview = async (productId) => {
    try {
      const payload = reviewInput[productId] || {};
      if (!payload.rating) {
        setError("Please choose a rating before submitting review.");
        return;
      }
      await api.post("/products/review", {
        productId,
        rating: Number(payload.rating),
        comment: payload.comment || "",
      });
      setMessage("Review submitted successfully.");
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to submit review.");
    }
  };

  const placeCartOrder = async () => {
    try {
      setLoading(true);
      for (const item of cart) {
        // Sequential checkout gives clearer partial-failure handling.
        // eslint-disable-next-line no-await-in-loop
        await api.post("/orders/create", {
          orderType: "product",
          productId: item._id,
          quantity: 1,
          paymentMode: "cod",
        });
      }
      setCart([]);
      setMessage("Cart checkout complete.");
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Checkout failed");
    } finally {
      setLoading(false);
    }
  };

  if (!user) return <p className="mx-auto max-w-6xl px-4 py-10">Please login to view marketplace.</p>;

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-bold text-green-700">Marketplace</h1>
      <p className="mt-1 text-sm text-slate-600">Compare prices, match by location, and place tracked orders.</p>
      <div className="mt-4 grid gap-2 rounded-2xl border border-green-100 bg-white p-4 md:grid-cols-6">
        <input className="field" placeholder="Pincode" onChange={(e) => setFilters({ ...filters, pincode: e.target.value })} />
        <input className="field" placeholder="Search location" onChange={(e) => setFilters({ ...filters, search: e.target.value })} />
        <input className="field" placeholder="Type" onChange={(e) => setFilters({ ...filters, type: e.target.value })} />
        <input className="field" type="number" min="0" placeholder="Min price" onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })} />
        <input className="field" type="number" min="0" placeholder="Max price" onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })} />
        <select className="field" onChange={(e) => setFilters({ ...filters, sortBy: e.target.value })} defaultValue="latest">
          <option value="latest">Latest</option>
          <option value="priceLow">Price low-high</option>
          <option value="priceHigh">Price high-low</option>
          <option value="ratingHigh">Best rating</option>
        </select>
        <button className="rounded-full bg-green-700 px-3 py-2 text-white transition hover:bg-green-800 md:col-span-2" onClick={loadData} type="button">
          Apply Filters
        </button>
      </div>
      {loading && <p className="mt-3 text-sm text-green-700">Loading marketplace...</p>}
      {message && <p className="mt-3 text-sm text-green-700">{message}</p>}
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
      {!!materials.length && (
        <div className="mt-3 rounded-xl bg-[#E8F5E9] p-3 text-sm text-slate-700">
          Price comparison: Min Rs.{materialComparison.minPrice || 0} | Avg Rs.{materialComparison.averagePrice || 0} | Max Rs.{materialComparison.maxPrice || 0}
        </div>
      )}

      <section className="mt-6">
        <h2 className="text-xl font-semibold">Raw Materials</h2>
        <div className="mt-2 grid gap-3 md:grid-cols-2">
          {materials.map((item) => (
            <article key={item._id} className="rounded-2xl border border-green-100 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
              <p className="font-semibold capitalize">{item.type}</p>
              <p className="text-sm text-slate-600">
                {item.quantity} {item.unit} - Rs.{item.price}
              </p>
              <p className="text-sm text-slate-600">Location: {item.location}</p>
              <p className="text-xs text-green-700">
                Supplier: {item.supplierId?.name}{" "}
                {item.supplierId?.isVerified ? (
                  <span className="rounded-full bg-green-100 px-2 py-0.5 text-[11px] font-medium text-green-700">
                    Verified supplier
                  </span>
                ) : (
                  <span className="text-slate-500">(Unverified)</span>
                )}
              </p>
              {user.role === "plant" && (
                <button
                  type="button"
                  className="mt-2 rounded-full bg-green-700 px-4 py-1.5 text-white transition hover:bg-green-800"
                  onClick={() => createOrder({ orderType: "material", materialId: item._id, quantity: 1, paymentMode: "cod" })}
                >
                  Order Material
                </button>
              )}
            </article>
          ))}
        </div>
      </section>

      <section className="mt-6">
        <h2 className="text-xl font-semibold">Biogas Products</h2>
        <div className="mt-2 grid gap-3 md:grid-cols-2">
          {products.map((item) => (
            <article key={item._id} className="rounded-2xl border border-green-100 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
              <p className="font-semibold capitalize">{item.type}</p>
              <p className="text-sm text-slate-600">Cylinder delivery - Rs.{item.price}</p>
              <p className="text-sm text-slate-600">Location: {item.location || "Not specified"}</p>
              <p className="text-sm text-slate-600">Rating: {item.rating?.toFixed(1) || 0}</p>
              {user.role === "customer" && (
                <div className="mt-2 flex flex-wrap gap-2">
                  <button
                    type="button"
                    className="rounded-full bg-green-700 px-3 py-1 text-white transition hover:bg-green-800"
                    onClick={() => createOrder({ orderType: "product", productId: item._id, quantity: 1, paymentMode: "cod" })}
                  >
                    Buy Now
                  </button>
                  <button
                    type="button"
                    className="rounded-full border border-green-700 px-3 py-1 text-green-700 transition hover:bg-green-50"
                    onClick={() => addToCart(item)}
                  >
                    Add to Cart
                  </button>
                  <select
                    className="field max-w-[110px]"
                    defaultValue=""
                    onChange={(e) =>
                      setReviewInput((prev) => ({
                        ...prev,
                        [item._id]: { ...(prev[item._id] || {}), rating: e.target.value },
                      }))
                    }
                  >
                    <option value="" disabled>
                      Rating
                    </option>
                    <option value="5">5</option>
                    <option value="4">4</option>
                    <option value="3">3</option>
                    <option value="2">2</option>
                    <option value="1">1</option>
                  </select>
                  <input
                    className="field min-w-[180px] flex-1"
                    placeholder="Comment"
                    onChange={(e) =>
                      setReviewInput((prev) => ({
                        ...prev,
                        [item._id]: { ...(prev[item._id] || {}), comment: e.target.value },
                      }))
                    }
                  />
                  <button
                    type="button"
                    className="rounded-full border border-green-700 px-3 py-1 text-green-700 transition hover:bg-green-50"
                    onClick={() => submitReview(item._id)}
                  >
                    Rate
                  </button>
                </div>
              )}
            </article>
          ))}
        </div>
      </section>

      {user.role === "customer" && (
        <section className="mt-8 rounded-2xl border border-green-100 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-green-800">Cart</h2>
            <button
              type="button"
              className="rounded-full bg-green-700 px-4 py-1.5 text-white disabled:opacity-50"
              disabled={!cart.length || loading}
              onClick={placeCartOrder}
            >
              Checkout ({cart.length})
            </button>
          </div>
          <div className="mt-3 space-y-2">
            {cart.length === 0 ? (
              <p className="text-sm text-slate-600">Your cart is empty.</p>
            ) : (
              cart.map((item) => (
                <div key={item.cartId} className="rounded-lg bg-[#E8F5E9] p-2 text-sm">
                  {item.type} cylinder - Rs.{item.price}
                </div>
              ))
            )}
          </div>
        </section>
      )}
    </main>
  );
};

export default MarketplacePage;
