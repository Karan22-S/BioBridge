import { Link } from "react-router-dom";

const HomePage = () => {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10 text-slate-800">
      <section className="grid gap-6 rounded-3xl bg-gradient-to-br from-[#2E7D32] to-[#66BB6A] px-6 py-12 text-white md:grid-cols-2">
        <div>
          <p className="text-sm uppercase tracking-wider text-green-100">Eco-friendly energy exchange</p>
          <h1 className="mt-2 text-4xl font-bold leading-tight md:text-5xl">Turn Waste into Clean Energy</h1>
          <p className="mt-4 max-w-xl text-green-50">
            Connect farmers, biogas plants, and customers in one platform with transparent pricing,
            trusted suppliers, and tracked deliveries.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/auth" className="rounded-full bg-white px-5 py-2 font-semibold text-green-700 transition hover:bg-green-50">
              Sell Waste
            </Link>
            <Link to="/marketplace" className="rounded-full border border-white px-5 py-2 transition hover:bg-white/10">
              Buy Biogas
            </Link>
          </div>
        </div>
        <div className="rounded-2xl bg-white/15 p-5 backdrop-blur">
          <p className="text-xl font-semibold">Platform trust highlights</p>
          <ul className="mt-4 space-y-2 text-sm text-green-50">
            <li>🌿 Verified suppliers for reliable raw material sourcing</li>
            <li>🐄 Better pricing visibility and easy comparison</li>
            <li>🔥 Delivery and order status tracking from request to completion</li>
          </ul>
        </div>
      </section>

      <section className="mt-8 grid gap-4 md:grid-cols-3">
        {[
          { title: "1. List Supply", text: "Raw material suppliers add quantity, location, and price in a few taps." },
          { title: "2. Match Demand", text: "Biogas suppliers compare nearby listings and place raw material orders." },
          { title: "3. Sell Energy", text: "Customers buy cylinder-based biogas and track delivery with live status." },
        ].map((item) => (
          <article key={item.title} className="rounded-2xl border border-green-100 bg-white p-5 shadow-sm">
            <h3 className="font-semibold text-green-800">{item.title}</h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">{item.text}</p>
          </article>
        ))}
      </section>

      <section className="mt-8 grid gap-4 rounded-2xl bg-[#E8F5E9] p-6 md:grid-cols-4">
        <div>
          <p className="text-3xl font-bold text-green-700">18,200 kg</p>
          <p className="text-sm text-slate-600">Waste recycled</p>
        </div>
        <div>
          <p className="text-3xl font-bold text-green-700">12,400 kg</p>
          <p className="text-sm text-slate-600">CO2 saved</p>
        </div>
        <div>
          <p className="text-3xl font-bold text-green-700">870</p>
          <p className="text-sm text-slate-600">Orders fulfilled</p>
        </div>
        <div>
          <p className="text-3xl font-bold text-green-700">96%</p>
          <p className="text-sm text-slate-600">On-time deliveries</p>
        </div>
      </section>

      <section className="mt-8 grid gap-4 md:grid-cols-3">
        {[
          "Trusted by regional farming groups",
          "Secure order and payment records",
          "Transparent pricing and logistics support",
        ].map((badge) => (
          <div key={badge} className="rounded-xl border border-slate-200 bg-white p-4 text-sm font-medium text-slate-700 shadow-sm">
            {badge}
          </div>
        ))}
      </section>
    </main>
  );
};

export default HomePage;
