import React, { useState, useEffect, useRef } from "react";
import Header from "./supervisorHeader";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import NewIncident from "./supeadder/addincident";
import API from "@/utils/axios";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import EditIncident from "./supeedit/editincident";
import { useAuthStore } from "@/store/authStore";

export default function SupervisorIncident() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [users, setUsers] = useState([]);
  const [showAddUser, setShowAddUser] = useState(false);
  const [editUser, setEditUser] = useState(null);
  const [activeTab, setActiveTab] = useState("reported");
  const [selectedIncident, setSelectedIncident] = useState(null);

  // suppression ref to temporarily ignore row clicks when clicking actions
  const suppressDetailsRef = useRef(false);

  const logout = useAuthStore((state) => state.logout);

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login");
    } catch (error) {
      console.error("Logout failed", error);
    }
  };

  const handleAddUser = () => setShowAddUser(true);

  const handleEdit = (user) => {
    setEditUser(user);
  };

  const handleBlock = async (user) => {
    try {
      const newStatus = user.status === "reported" ? "accepted" : "reported";
      const { data } = await API.put(`/auth/supervisor/supervisorincident/${user._id}/status`, { status: newStatus });
      
      if (data.success) {
        setUsers((prevUsers) =>
          prevUsers.map((u) =>
            u._id === user._id ? { ...u, status: newStatus } : u
          )
        );
      }
    } catch (error) {
      console.error("Error changing user state:", error);
    }
  };

  
  const handleDelete = async (user) => {
    try {
      await API.delete(`/auth/supervisor/supervisorincident/${user._id}`);
      setUsers((prevUsers) => prevUsers.filter((u) => u._id !== user._id));
    } catch (error) {
      console.error("Error deleting user:", error);
    }
  };

  const handleComments = (incidentId) => {
    navigate(`/supervisor/comments/incidentcomments/${incidentId}`);
  };

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const { data } = await API.get("/auth/supervisor/supervisorincident");
        if (data.success) setUsers(data.users);
      } catch (error) {
        console.error("Error fetching users:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  const getPriorityStyle = (priority) => {
    switch (priority) {
      case "High":
        return { backgroundColor: "rgba(255, 0, 0, 0.2)" };
      case "Medium":
        return { backgroundColor: "rgba(255, 165, 0, 0.2)" };
      case "Low":
        return { backgroundColor: "rgba(255, 255, 0, 0.03)" };
      default:
        return {};
    }
  };

  // helper to suppress row clicks for a short period (ms)
  const suppressDetailsFor = (ms = 300) => {
    suppressDetailsRef.current = true;
    setTimeout(() => {
      suppressDetailsRef.current = false;
    }, ms);
  };

  // wrappers for menu actions that also suppress row click
  const onEditClick = (e, user) => {
    if (e?.stopPropagation) e.stopPropagation();
    suppressDetailsFor();
    handleEdit(user);
  };
  const onBlockClick = (e, user) => {
    if (e?.stopPropagation) e.stopPropagation();
    suppressDetailsFor();
    handleBlock(user);
  };
  const onDeleteClick = (e, user) => {
    if (e?.stopPropagation) e.stopPropagation();
    suppressDetailsFor();
    handleDelete(user);
  };
  const [searchTerm, setSearchTerm] = useState("");

   
  return (
    <div className="dashboard-layout">
      <Header />

      <div className="dashboard-content">
        <header className="up">
          <h1 className="h">Incident Report</h1>
          <Button onClick={handleLogout} className="log">Logout</Button>
        </header>
        <div className="down">
          <div className="tab-bar">
            <button
              className={activeTab === "all" ? "tab active" : "tab"}
              onClick={() => setActiveTab("all")}
            >
              All
            </button>
            <button
              className={activeTab === "reported" ? "tab active" : "tab"}
              onClick={() => setActiveTab("reported")}
            >
              Reported
            </button>
            <button
              className={activeTab === "accepted" ? "tab active" : "tab"}
              onClick={() => setActiveTab("accepted")}
            >
              Accepted
            </button>
          </div>
          <div className="filter-bar">
            <input className="input"
              type="text"
              placeholder="Search by property, customer, email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)} />
            <span >🔍</span>
            <Button onClick={handleAddUser} className="log">Add New</Button>
          </div>
        </div>
          

        {showAddUser && <NewIncident onClose={() => setShowAddUser(false)} />}
        {editUser && <EditIncident user={editUser} onClose={() => setEditUser(null)} />}

        {loading ? (
          <p>Loading...</p>
        ) : (
          <table className="user-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Incident Id</th>
                <th>Incident Date</th>
                
                <th>Customer</th>
                <th>Property</th>
                
                <th>Category</th>
                <th>Dispatch</th>
                <th>Talkdown</th>
                <th>Reporter</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users
                .filter((user) => {
                    // filter by active/inactive tab
                    if (activeTab !== "all" && user.status !== activeTab) return false;

                    // search filter
                    if (!searchTerm) return true;
                    const term = searchTerm.toLowerCase();
                     const customerName = user.customer?.name || user.name?.name || "";
                      const propertyName = user.property?.property || user.name?.property || "";  
                    return (
                      propertyName.toLowerCase().includes(term) ||
                      customerName.toLowerCase().includes(term) ||
                      user.category.toLowerCase().includes(term) ||
                      user.dispatch?.toLowerCase().includes(term)||
                      user.reporter?.toLowerCase().includes(term )
                      
                    );
                  })
                .map((user, index) => (
                  <tr
                    key={user._id}
                    style={getPriorityStyle(user.priority)}
                    onClick={(e) => {
                      // If suppression flag set, ignore (covers portal/event-order issues)
                      if (suppressDetailsRef.current) return;
                      
                      setSelectedIncident(user);
                    }}
                  >
                    <td></td>
                    <td>TMS#{user.incidentId}</td>
                    <td>{new Date(user.date).toLocaleString()}</td>
                    
                    
                    <td>{user.customer?.name}</td>
                    <td>{user.property?.property}</td>
                    
                    <td>{user.category}</td>
                    <td>{user.dispatch}</td>
                    <td>{user.talkdown}</td>
                    <td>{user.reporter}</td>
                    <td className="logo-cell">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <img src="options.png" alt="options" className="logo" />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent className="edit">
                          <DropdownMenuItem onClick={(e) => onEditClick(e, user)}>✏️ Edit</DropdownMenuItem>
                          {user.status === "reported" ? (
                            <DropdownMenuItem onClick={(e) => onBlockClick(e, user)}>✅ Accept</DropdownMenuItem>
                          ) : (
                            <DropdownMenuItem onClick={(e) => onBlockClick(e, user)}>‼️Report</DropdownMenuItem>
                          )}
                          <DropdownMenuItem onClick={(e) => onDeleteClick(e, user)}>🗑️ Delete</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        )}

        {selectedIncident && (
          <div className="modal-overlay">
            <div className="modal-content">
              <h2>Incident Details</h2>
              <p><strong>Incident ID:</strong> {selectedIncident.incidentId}</p>
              <p><strong>Category:</strong> {selectedIncident.category}</p>
              <p><strong>Priority:</strong> {selectedIncident.priority}</p>
              <p><strong>Date:</strong> {selectedIncident.date}</p>
              <p><strong>Customer:</strong> {selectedIncident.customer?.name}</p>
              <p><strong>Property:</strong> {selectedIncident.property?.property}</p>
              <p><strong>Reporter:</strong> {selectedIncident.reporter}</p>
              <p><strong>Summary:</strong> {selectedIncident.summary}</p>
              <p><strong>Status:</strong> {selectedIncident.status}</p>
              <p><strong>Dispatch:</strong> {selectedIncident.dispatch}</p>
              <p><strong>Talkdown:</strong> {selectedIncident.talkdown}</p>
              <p><strong>Security:</strong> {selectedIncident.security}</p>
              <p>
                  <strong>URL:</strong>{" "}
                  {selectedIncident.url ? (
                    <a
                      href={selectedIncident.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: "#007bff", textDecoration: "underline" }}
                    >
                      {selectedIncident.url}
                    </a>
                  ) : (
                    "N/A"
                  )}
                </p>
              <div className="modal-actions">
                <button onClick={() => handleComments(selectedIncident._id)} className="lo-button">Comments</button>
                <button onClick={() => setSelectedIncident(null)} className="lo-button">Close</button>
              </div>
            </div>
            <div className="modal-content">
                {selectedIncident.image ? (
                  <img
                    src={`http://localhost:3000${selectedIncident.image}`}
                    alt="Incident"
                    className="dbimage"
                    
                  />
                ) : (
                  <p>No image available</p>
                )}
              </div>
          </div>
        )}
      </div>
    </div>
  );
}
