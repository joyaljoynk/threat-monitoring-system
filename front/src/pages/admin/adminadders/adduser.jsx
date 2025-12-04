
import React, { useState, useEffect } from "react";
import API from "@/utils/axios";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function NewUser({ onClose }) {
  const token = localStorage.getItem("token");
  const headers = {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  };

  const [formData, setFormData] = useState({
    usernm:"",
    role:"",
    property: "",
    customer: "",   // will hold customer _id
    email: "",
    
    phone: "",
   
  });

  const [customers, setCustomers] = useState([]);
 const [properties, setProperties] = useState([]);// store fetched property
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
  //property
  useEffect(() => {
    const fetchProperties = async () => {
      try {
        const { data } = await API.get("/auth/admin/property", headers);
        if (data.success) setProperties(data.properties);
      } catch (err) {
        console.error("Error fetching customers:", err);
      }
    };
    fetchProperties();
  }, []);

  // handle input
  const handleChange = (e) => {
  const { name, value } = e.target;

  // If role changes, clear customer/property if role is not 'customer'
  if (name === "role" && value !== "customer") {
    setFormData((prev) => ({
      ...prev,
      role: value,
      customer: "",
      property: "",
    }));
  } else {
    setFormData((prev) => ({ ...prev, [name]: value }));
  }
};

  // handle submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await API.post(
        "/auth/admin/adminadders/adduser",
        formData,
        headers
      );
      if (data.success) {
        setMessage(data.message);
        setFormData({
          usernm:"",
          email: "",
          phone: "",
          role:"",
          customer: "",
          property: "",
          
        });
      }
    } catch (error) {
      console.error("Save user error:", error.response?.data);
      setMessage(error.response?.data?.message || "Error saving user");
    }
  };

  return (
    <div className="overlay">
      <div className="new-customer-container">
        <h1 className="text">Add User</h1>

        <form className="customer-form" onSubmit={handleSubmit}>
          <div>
            <Label>User Name</Label>
            <Input
              type="text"
              name="usernm"
              value={formData.usernm}
              onChange={handleChange}
              required
            />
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
            <Label>Phone</Label>
            <Input
              type="text"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
            />
          </div>

          <div>
            <Label>Role</Label>
            <select
              name="role"
              value={formData.role}
              onChange={handleChange}
              className="border rounded p-2 w-full"
            >
              <option value="admin">admin</option>
              <option value="customer">customer</option>
              <option value="supervisor">supervisor</option>
              <option value="staff">staff</option>
            </select>
          </div>

          {/* Customer dropdown */}
          <div>
  <Label>Customer</Label>
  <select
    name="customer"
    value={formData.customer}
    onChange={handleChange}
    className="border rounded p-2 w-full"
    required={formData.role === "customer"}
    disabled={formData.role !== "customer"}
  >
    <option value="">-- Select Customer --</option>
    {customers.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        {/* Property dropdown */}
        <div>
          <Label>Property</Label>
          <select
            name="property"
            value={formData.property}
            onChange={handleChange}
            className="border rounded p-2 w-full"
            required={formData.role === "customer"}
            disabled={formData.role !== "customer"}
          >
            <option value="">-- Select Property --</option>
            {properties.map((p) => (
              <option key={p._id} value={p._id}>
                {p.property}
              </option>
            ))}
          </select>
        </div>

          <div className="buttons">
            <Button type="submit">Save User</Button>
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
