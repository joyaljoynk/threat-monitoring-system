import React, { useState } from "react";
import API from "@/utils/axios";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";


export default function EditCustomer({ onClose }) {
  const token = localStorage.getItem("token");

  const headers = {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  };

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    address: "",
    phone: "",
    zip: "",
    state: "active",
  });

  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await API.post(
        "/auth/admin/adminedit/editcustomer",
        formData,
        { headers }
      );
      if (data.success) {
        setMessage(data.message);
        setFormData({
          name: "",
          email: "",
          address: "",
          phone: "",
          zip: "",
          state: "active",
        });
      }
      else {
      alert(data.message || "User NOT FOUND"); // failure popup
    }
    } catch (error) {
      console.log(
        "Save customer error:",
        error.response ? error.response.data : error.message
      );
    }
  };

  return (
    <div className="overlay">
      <div className="new-customer-container">
        <h1 className="text"> Edit Customer</h1>

        <form className="customer-form" onSubmit={handleSubmit}>
          <div>
            <Label>Name</Label>
            <Input
              type="text"
              name="name"
              value={formData.name}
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
            <Button type="submit">Save Customer</Button>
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