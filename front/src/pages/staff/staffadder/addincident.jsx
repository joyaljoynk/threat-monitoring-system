
import React, { useState, useEffect } from "react";
import API from "@/utils/axios";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function NewIncident({ onClose }) {
  const token = localStorage.getItem("token");
  const headers = {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  };

  const [formData, setFormData] = useState({
    
    date:"",
    property: "",
    customer: "",   // will hold customer _id
    dispatch:"No",
    category:"",
    talkdown:"No",
    reporter:"",
    security:"",
    url:"",
    priority:"Low",
    summary:"",
    
    
   
  });

  const [customers, setCustomers] = useState([]);
 const [properties, setProperties] = useState([]);// store fetched property
  const [message, setMessage] = useState("");

  // Fetch customers on load
  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        const { data } = await API.get("/auth/staff/customers", headers);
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
        const { data } = await API.get("/auth/staff/property", headers);
        if (data.success) setProperties(data.properties);
      } catch (err) {
        console.error("Error fetching customers:", err);
      }
    };
    fetchProperties();
  }, []);
  //file upload
  const [file, setFile] = useState(null);

  const handleFileChange = (e) => {
  setFile(e.target.files[0]);
  };
  // handle input
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // handle submit
  const handleSubmit = async (e) => {
  e.preventDefault();

  const formDataToSend = new FormData();
  Object.entries(formData).forEach(([key, value]) => {
    formDataToSend.append(key, value);
  });
  if (file) {
    formDataToSend.append("image", file); // <-- Attach image
  }

  try {
    const { data } = await API.post(
      "/auth/staff/staffadder/addincident",
      formDataToSend,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      }
    );

    if (data.success) {
      setMessage(data.message);
      setFormData({
        date: "",
        property: "",
        customer: "",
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
      setFile(null);
    }
  } catch (error) {
    console.error("Save incident error:", error.response?.data);
    setMessage(error.response?.data?.message || "Error saving incident");
  }
};

  return (
    <div className="overlay">
      <div className="new-customer-container">
        <h1 className="text">Add incidents</h1>

        <form className="customer-form" onSubmit={handleSubmit}>
          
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
              {/*property */}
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
            <Label>Image</Label>
            <Input type="file" name="image" accept="image/*" onChange={handleFileChange} />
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
            <Button type="submit">Save Incident</Button>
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
