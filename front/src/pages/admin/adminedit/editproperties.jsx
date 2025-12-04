
import React, { useState, useEffect } from "react";
import API from "@/utils/axios";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function EditProperty({ onClose }) {
  const token = localStorage.getItem("token");
  const headers = {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  };

  const [formData, setFormData] = useState({
    property: "",
    customer: "",   // will hold customer _id
    email: "",
    address: "",
    phone: "",
    zip: "",
    state: "active",
    emailnotify: "",
  });

  const [customers, setCustomers] = useState([]); // store fetched customers
  const [message, setMessage] = useState("");

  // Fetch customers on load
  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        const { data } = await API.get("/auth/admin/customers", headers);
        if (data.success) setCustomers(data.customers);
      } catch (err) {
        console.error("Error fetching customers:", err);
      }
    };
    fetchCustomers();
  }, []);

  // handle input
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // handle submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await API.post(
        "/auth/admin/adminedit/editproperties",
        formData,
        headers
      );
      if (data.success) {
        setMessage(data.message);
        setFormData({
          property: "",
          customer: "",
          email: "",
          address: "",
          phone: "",
          zip: "",
          state: "active",
          emailnotify: "",
        });
      }
      else {
      alert(data.message || "User NOT FOUND"); // failure popup
    }
    } catch (error) {
      console.error("Save property error:", error.response?.data);
      setMessage(error.response?.data?.message || "Error saving property");
    }
  };

  return (
    <div className="overlay">
      <div className="new-customer-container">
        <h1 className="text">Edit Property</h1>

        <form className="customer-form" onSubmit={handleSubmit}>
          <div>
            <Label>Property Name</Label>
            <Input
              type="text"
              name="property"
              value={formData.property}
              onChange={handleChange}
              required
            />
          </div>

          {/* Customer dropdown */}
          <div>
            <Label>Customer</Label>
            <select
              name="customer"
              value={formData.customer}
              onChange={handleChange}
              className="border rounded p-2 w-full"
              required
            >
              <option value="">-- Select Customer --</option>
              {customers.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <Label>Email</Label>
            <Input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <Label>Address</Label>
            <Input
              type="text"
              name="address"
              value={formData.address}
              onChange={handleChange}
            />
          </div>

          <div>
            <Label>Phone</Label>
            <Input
              type="text"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
            />
          </div>

          <div>
            <Label>Zip</Label>
            <Input
              type="text"
              name="zip"
              value={formData.zip}
              onChange={handleChange}
            />
          </div>

          <div>
            <Label>State</Label>
            <select
              name="state"
              value={formData.state}
              onChange={handleChange}
              className="border rounded p-2 w-full"
            >
              <option value="active">active</option>
              <option value="inactive">inactive</option>
            </select>
          </div>

          <div className="buttons">
            <Button type="submit">edit Property</Button>
            <Button type="button" onClick={onClose} variant="secondary">
              Close
            </Button>
          </div>
        </form>

        {message && <p>{message}</p>}
      </div>
    </div>
  );
}
