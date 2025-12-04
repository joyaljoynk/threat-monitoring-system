import React, { useState, useEffect } from "react";
import API from "@/utils/axios";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function EditIncident({ onClose }) {
  const token = localStorage.getItem("token");
  const headers = {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  };

  const [formData, setFormData] = useState({
    date: "",
    property: "",
    customer: "", // This will be set from the user's profile
    dispatch: "No",
    category: "",
    talkdown: "No",
    reporter: "",
    security: "",
    url: "",
    priority: "Low",
    summary: "",
    incidentId: "",
  });


  const [customers, setCustomers] = useState([]);
  const [properties, setProperties] = useState([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        const { data } = await API.get("/auth/customer/profile", headers);
        if (data.success && data.user.customer) {
          // Set the customer dropdown to the user's customer by default
          setCustomers([data.user.customer]);
          setFormData((prev) => ({
            ...prev,
            customer: data.user.customer._id,
          }));
        }
      } catch (err) {
        console.error("Error fetching user profile:", err);
        setMessage("Could not load user data.");
      }
    };
    fetchUserProfile();
  }, []);

 
  useEffect(() => {
    
    if (formData.customer) {
      const fetchProperties = async () => {
        try {
          
          const { data } = await API.get(`/auth/customer/property/${formData.customer}`, headers);
          if (data.success) {
            setProperties(data.properties);
          }
        } catch (err) {
          console.error("Error fetching properties:", err);
          setProperties([]); // Reset properties on error
        }
      };
      fetchProperties();
    }
  }, [formData.customer]); 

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
        "/auth/customer/customeredit/incidentedit",
        formData,
        { headers }
      );

      if (data.success) {
        setMessage(data.message);
        
        setFormData({
            date:"",
            property: "",
            customer: formData.customer, // Keep customer ID
            dispatch:"No",
            category:"",
            talkdown:"No",
            reporter:"",
            security:"",
            url:"",
            priority:"Low",
            summary:"",
            incidentId:"",
        });
      }
    } catch (error) {
      console.error("Save property error:", error.response?.data);
      setMessage(error.response?.data?.message || "Error saving property");
    }
  };

  return (
    <div className="overlay">
      <div className="new-customer-container">
        <h1 className="text">Edit incidents</h1>
        <form className="customer-form" onSubmit={handleSubmit}>
          {/* ... other form fields like date and incidentId ... */}
          <div>
            <Label>Date & Time</Label>
            <Input
              type="datetime-local"
              name="date"
              value={formData.date}
              onChange={handleChange}
              required
            />
          </div>
          <div>
            <Label>INCIDENT NO</Label>
            <Input
              type="text"
              name="incidentId"
              value={formData.incidentId}
              onChange={handleChange}
            />
          </div>
          <div>
            <Label>Customer</Label>
            <select
              name="customer"
              value={formData.customer}
              onChange={handleChange}
              className="border rounded p-2 w-full"
              required
              disabled 
            >
              {/* The customers array will now only contain the one logged-in customer */}
              {customers.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <Label>Property</Label>
            <select
              name="property"
              value={formData.property}
              onChange={handleChange}
              className="border rounded p-2 w-full"
              required
            >
              <option value="">-- Select Property --</option>
              
              {properties.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.property}
                </option>
              ))}
            </select>
          </div>
          {/* ... other form fields ... */}
          <div>
            <Label>Category</Label>
            <Input
              type="text"
              name="category"
              value={formData.category}
              onChange={handleChange}
            />
          </div>
          <div>
            <Label>Security / Police Dispatch</Label>
            <select
              name="dispatch"
              value={formData.dispatch}
              onChange={handleChange}
              className="border rounded p-2 w-full"
            >
              <option value="No">No</option>
              <option value="Yes">Yes</option>
            </select>
          </div>
          <div>
            <Label>TalkDown</Label>
            <select
              name="talkdown"
              value={formData.talkdown}
              onChange={handleChange}
              className="border rounded p-2 w-full"
            >
              <option value="No">No</option>
              <option value="Yes">Yes</option>
            </select>
          </div>
          <div>
            <Label>Reporter</Label>
            <Input
              type="text"
              name="reporter"
              value={formData.reporter}
              onChange={handleChange}
            />
          </div>
          
          <div>
            <Label>Priority</Label>
            <select
              name="priority"
              value={formData.priority}
              onChange={handleChange}
              className="border rounded p-2 w-full"
            >
              <option value="Low">Low</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
            </select>
          </div>
          <div>
            <Label>Summary</Label>
            <Input
              type="text"
              name="summary"
              value={formData.summary}
              onChange={handleChange}
            />
          </div>
          
          <div>
            <Label>Share URL</Label>
            <Input
              type="text"
              name="url"
              value={formData.url}
              onChange={handleChange}
            />
          </div>
          <div className="buttons">
            <Button type="submit">Edit incident</Button>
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