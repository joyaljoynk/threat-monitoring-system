import React, { useState, useEffect, useRef } from "react";
import Header from "./customerheader";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import API from "@/utils/axios";
import NewPlayback from "./customeradder/playbackadder";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import EditPlayback from "./customeredit/playbackedit";
import { useAuthStore } from "@/store/authStore";

export default function CustomerPlayback() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState([]);
  const [showAddUser, setShowAddUser] = useState(false);
  const [editUser, setEditUser] = useState(null);
  const [activeTab, setActiveTab] = useState("reported");
  const [selectedIncident, setSelectedIncident] = useState(null);

  const logout = useAuthStore((state) => state.logout);

  // 🔑 Suppress flag
  const suppressDetailsRef = useRef(false);

  const handleLogout = async () => {
    try {
      await logout(); // clears store + backend cookie
      navigate("/login"); // redirect to login
    } catch (error) {
      console.error("Logout failed", error);
    }
  };

  const handleEdit = (user) => {
   
    setEditUser(user);
  };
  const handleBlock = async (user) => {
    try {
      const newStatus = user.status === "reported" ? "accepted" : "reported";
      const { data } = await API.put(`/auth/customer/customerplayback/${user._id}/status`, { status: newStatus });
      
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
      await API.delete(`/auth/customer/customerplayback/${user._id}`);
      setUsers((prevUsers) => prevUsers.filter((u) => u._id !== user._id));
    } catch (error) {
      console.error("Error deleting user:", error);
    }
  };

  const handleComments = (incidentId) => {
    navigate(`/customer/comments/playbackcomment/${incidentId}`);
  };

  const handleAddUser = () => {
    setShowAddUser(true);
  };

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const { data } = await API.get("/auth/customer/customerplayback");
        if (data.success) {
          setUsers(data.users);
        }
      } catch (error) {
        console.error("Error fetching users:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  // colour logic
  const getPriorityStyle = (priority) => {
    switch (priority) {
      case "High":
        return { backgroundColor: "rgba(255, 0, 0, 0.2)" }; // Light red
      case "Medium":
        return { backgroundColor: "rgba(255, 165, 0, 0.2)" }; // Light orange
      case "Low":
        return { backgroundColor: "rgba(255, 255, 0, 0.03)" }; // Light yellow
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
          <h1 className="h">Playback Report</h1>
          <Button onClick={handleLogout} className="log">
            Logout
          </Button>
        </header>

        <div className="down">
          {/* Tabs */}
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

        {/* Add / Edit */}
        {showAddUser && <NewPlayback onClose={() => setShowAddUser(false)} />}
        {editUser && <EditPlayback user={editUser} onClose={() => setEditUser(null)} />}

        {/* Table */}
        {loading ? (
          <p>Loading...</p>
        ) : (
          <table className="user-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Playback Id</th>
                <th>Request Start Date</th>
                <th>Request End Date</th>
                <th>Property</th>
                <th>Customer</th>
                
                <th>Category</th>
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
                      user.date?.toLowerCase().includes(term)||
                      user.reporter?.toLowerCase().includes(term )||
                      
                      user.incidentId?.toString().toLowerCase().includes(term)

                    );
                  })
                .map((user, index) => (
                  <tr
                    key={user._id}
                    style={getPriorityStyle(user.priority)}
                    onClick={() => {
                       if (suppressDetailsRef.current) return;
                      setSelectedIncident(user); // only trigger if not suppressed
                    }}
                  >
                    <td></td>
                    <td>#TMS{user.incidentId}</td>
                    <td>
                      {new Date(user.date).toLocaleString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                        hour12: true, // set to false for 24-hour format
                      })}</td>
                    <td>{new Date(user.enddate).toLocaleString()}</td>
                    <td>{user.customer?.name}</td>
                    <td>{user.property?.property}</td>
                    
                    <td>{user.category}</td>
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

        {/*Modal Popup */}
        {selectedIncident && (
          <div className="modal-overlay">
            <div className="modal-content">
              <h2>Playback Details</h2>
              <p><strong>Incident ID:</strong> {selectedIncident.incidentId}</p>
              <p><strong>Category:</strong> {selectedIncident.category}</p>
              <p><strong>Priority:</strong> {selectedIncident.priority}</p>
              <p><strong>Start Date:</strong> {selectedIncident.date}</p>
              <p><strong>End Date:</strong> {selectedIncident.enddate}</p>
              <p><strong>Customer:</strong> {selectedIncident.customer?.name}</p>
              <p><strong>Property:</strong> {selectedIncident.property?.property}</p>
              <p><strong>Reporter:</strong> {selectedIncident.reporter}</p>
              <p><strong>Summary:</strong> {selectedIncident.summary}</p>
              <p><strong>Status:</strong> {selectedIncident.status}</p>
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
          </div>
        )}
      </div>
    </div>
  );
}
