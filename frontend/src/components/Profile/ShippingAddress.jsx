import { useState } from "react";
import "../../components/Profile/ShippingAddress.css";

export default function ShippingAddress() {
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    country: "",
    address: "",
    city: "",
    postalCode: "",
    phone: "",
    isDefault: false,
    someoneElse: true,
  });

  const onChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({
      ...form,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  const onSubmit = (e) => {
    e.preventDefault();
    console.log("Submit:", form);
    // TODO: gọi API lưu địa chỉ
  };

  return (
    <div className="account-container">

      {/* Content */}
      <div className="content">
        <div className="address-wrapper">
          <h3>Shipping Address</h3>

          <form className="address-form" onSubmit={onSubmit}>
            <div className="row">
              <input
                type="text"
                name="firstName"
                placeholder="First Name"
                value={form.firstName}
                onChange={onChange}
              />
              <input
                type="text"
                name="lastName"
                placeholder="Last Name"
                value={form.lastName}
                onChange={onChange}
              />
            </div>

            <input
              type="text"
              name="country"
              placeholder="Country"
              value={form.country}
              onChange={onChange}
            />

            <input
              type="text"
              name="address"
              placeholder="Address"
              value={form.address}
              onChange={onChange}
            />

            <div className="row">
              <input
                type="text"
                name="city"
                placeholder="City"
                value={form.city}
                onChange={onChange}
              />
              <input
                type="text"
                name="postalCode"
                placeholder="Postal Code"
                value={form.postalCode}
                onChange={onChange}
              />
            </div>

            <input
              type="text"
              name="phone"
              placeholder="Phone"
              value={form.phone}
              onChange={onChange}
            />

            <label className="checkbox-row">
              <input
                type="checkbox"
                name="isDefault"
                checked={form.isDefault}
                onChange={onChange}
              />
              Set as default
            </label>

            <label className="checkbox-row">
              <input
                type="checkbox"
                name="someoneElse"
                checked={form.someoneElse}
                onChange={onChange}
              />
              The recipient is not me
            </label>

            <button type="submit" className="btn-save">
              Save
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
