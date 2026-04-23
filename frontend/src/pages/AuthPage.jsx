import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const roleOptions = [
  { value: "supplier", label: "Raw Material Supplier" },
  { value: "plant", label: "Biogas Supplier" },
  { value: "customer", label: "Customer" },
];

const AuthPage = () => {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "supplier",
    location: "",
    pincode: "",
    contact: "",
    preferredLanguage: "en",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const onSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (mode === "login") await login({ email: form.email, password: form.password });
      else await register(form);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="mx-auto max-w-xl px-4 py-10">
      <h1 className="text-3xl font-bold text-green-700">{mode === "login" ? "Login" : "Register"}</h1>
      <p className="text-sm text-slate-600">
        Separate access for Raw Material Supplier, Biogas Supplier, and Customer.
      </p>
      <form onSubmit={onSubmit} className="mt-6 space-y-3 rounded-2xl border border-green-100 bg-white p-5 shadow-sm">
        {mode === "register" && (
          <input className="field" placeholder="Name" onChange={(e) => setForm({ ...form, name: e.target.value })} />
        )}
        <input className="field" type="email" placeholder="Email" onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <input className="field" type="password" placeholder="Password" onChange={(e) => setForm({ ...form, password: e.target.value })} />
        {mode === "register" && (
          <>
            <select className="field" onChange={(e) => setForm({ ...form, role: e.target.value })}>
              {roleOptions.map((role) => (
                <option key={role.value} value={role.value}>
                  {role.label}
                </option>
              ))}
            </select>
            <input className="field" placeholder="Location" onChange={(e) => setForm({ ...form, location: e.target.value })} />
            <input className="field" placeholder="Pincode" onChange={(e) => setForm({ ...form, pincode: e.target.value })} />
            <input className="field" placeholder="Contact" onChange={(e) => setForm({ ...form, contact: e.target.value })} />
          </>
        )}
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button type="submit" disabled={loading} className="w-full rounded-full bg-green-700 py-2 text-white transition hover:bg-green-800 disabled:opacity-60">
          {loading ? "Please wait..." : mode === "login" ? "Login" : "Create account"}
        </button>
      </form>
      <button type="button" className="mt-3 text-sm text-green-700" onClick={() => setMode(mode === "login" ? "register" : "login")}>
        {mode === "login" ? "Need an account? Register" : "Already have an account? Login"}
      </button>
    </main>
  );
};

export default AuthPage;
