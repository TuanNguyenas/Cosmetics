import HeaderDes from "../../components/Header/HeaderDes.jsx";
import AccountSidebar from "../../components/Profile/AccountSidebar.jsx";
import YourOrders from "../../components/Profile/YourOrders.jsx";
import ContactInformation from "../../components/Profile/ContactInformation.jsx";
import ShippingAddress from "../../components/Profile/ShippingAddress.jsx";
import { useState } from "react";

export default function Profile() {
  const [status, setStatus] = useState("PENDING");
  const [view, setView] = useState("ORDERS");
  return (
    <div className="min-h-screen bg-[#faf6f5]">
      <HeaderDes />

      <main className="max-w-screen-xl mx-auto px-8 py-8">
        <div className="grid grid-cols-12 gap-6">
          <aside className="col-span-3">
            <AccountSidebar onSelectView={setView} onSelectStatus={setStatus} />
          </aside>
          <section className="col-span-9">
            {view === "CONTACT" && <ContactInformation />}
            {view === "ORDERS" && <YourOrders status={status} />}
            {view === "ADDRESS" && <ShippingAddress />}
          </section>
        </div>
      </main>
    </div>
  );
}


