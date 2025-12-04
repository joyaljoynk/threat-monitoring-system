import React, { useState, useEffect, useRef } from "react";
import Header from "./adminheader";
import { Button } from "@/components/ui/button";
import API from "@/utils/axios";
import NewCustomer from "@/pages/admin/adminadders/addcustomer"; 
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import EditCustomer from "./adminedit/editcutomer";
import { useAuthStore } from "@/store/authStore";
import { useNavigate } from "react-router-dom";

export default function AdminCustomer() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddUser, setShowAddUser] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [activeTab, setActiveTab] = useState("active"); 
  const [selectedUser, setSelectedUser] = useState(null);
  
  const logout = useAuthStore((state) => state.logout);
  const navigate = useNavigate();
  const suppressDetailsRef = useRef(false);
  

  const handleLogout = async () => {
    try {
      await logout(); 
      navigate("/login"); 
    } catch (error) {
      console.error("Logout failed", error);
    }
  };

  

  const handleDelete = async (user) => {
    
    try {
      await API.delete(`/auth/admin/admincustomer/${user._id}`);
      setUsers((prevUsers) => prevUsers.filter((u) => u._id !== user._id));
    } catch (error) {
      console.error("Error deleting user:", error);
    }
  };

  const handleAddUser = () => {
    setShowAddUser(true);
  };
   const handleEdit = (user) => {
    setEditingUser(user);
  };

  const handleBlock = async (user) => {
  try {
    const newState = user.state === "active" ? "inactive" : "active";
    const { data } = await API.put(`/auth/admin/admincustomer/${user._id}/state`, { state: newState });
    
    if (data.success) {
      setUsers((prevUsers) =>
        prevUsers.map((u) =>
          u._id === user._id ? { ...u, state: newState } : u
        )
      );
    }
  } catch (error) {
    console.error("Error changing user state:", error);
  }
};


  // Fetch users
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const { data } = await API.get("/auth/admin/admincustomer");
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
  const suppressDetailsFor = (ms = 300) => {
      suppressDetailsRef.current = true;
      setTimeout(() => {
        suppressDetailsRef.current = false;
      }, ms);
    };
  
    const onEditClick = (e, user) => {
      e.stopPropagation();
      suppressDetailsFor();
      handleEdit(user);
    };
  
    const onBlockClick = (e, user) => {
      e.stopPropagation();
      suppressDetailsFor();
      handleBlock(user);
    };
  
    const onDeleteClick = (e, user) => {
      e.stopPropagation();
      suppressDetailsFor();
      handleDelete(user);
    };
    const [searchTerm, setSearchTerm] = useState("");

  return (
    <div className="dashboard-layout">
      <Header />
      <div className="dashboard-content">
        <header className="up">
          <h1 className="h">Customer Info</h1>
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
              className={activeTab === "active" ? "tab active" : "tab"}
              onClick={() => setActiveTab("active")}
            >
              Active
            </button>
            <button
              className={activeTab === "inactive" ? "tab active" : "tab"}
              onClick={() => setActiveTab("inactive")}
            >
              Inactive
            </button>
          </div>

          <div className="filter-bar">
            <input className="input"
              type="text"
              placeholder="Search by customer, email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)} />
            <span >🔍</span>
            <Button onClick={handleAddUser} className="log">Add New</Button>
          </div>
        </div>

        {showAddUser && <NewCustomer onClose={() => setShowAddUser(false)} />}
        {editingUser && (
          <EditCustomer
            user={editingUser}
            onClose={() => setEditingUser(null)}
          />
        )}

        {loading ? (
          <p>Loading...</p>
        ) : (
          <table className="user-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Name</th>
                <th>Email</th>
                <th>Address</th>
                <th>Phone</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users
                .filter((user) => {
                    // filter by active/inactive tab
                    if (activeTab !== "all" && user.state !== activeTab) return false;

                    // search filter
                    if (!searchTerm) return true;
                    const term = searchTerm.toLowerCase();
                       
                    return (
                     
                      user.name.toLowerCase().includes(term) ||
                      user.email.toLowerCase().includes(term) ||
                      user.phone?.toLowerCase().includes(term)||
                      user.address?.toLowerCase().includes(term)
                      
                    );
                  })
                .map((user, index) => (
                  <tr
                    key={user._id}
                    onClick={(e) => {
                      if (suppressDetailsRef.current) return;
                      
                      setSelectedUser(user);
                    }}
                  >
                    <td>{index + 1}</td>
                    <td>{user.name}</td>
                    <td>{user.email}</td>
                    <td>{user.address}</td>
                    <td>{user.phone}</td>
                    <td className="logo-cell">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <img
                            src="options.png"
                            alt="options"
                            className="logo"
                          />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent className="edit">
                          <DropdownMenuItem onClick={(e) => onEditClick(e, user)}>✏️ Edit</DropdownMenuItem>
                             {user.state === "active" ? (
                                  <DropdownMenuItem onClick={(e) => onBlockClick(e, user)}>🚫 Block</DropdownMenuItem>
                                ) : (
                                  <DropdownMenuItem onClick={(e) => onBlockClick(e, user)}>✅ Unblock</DropdownMenuItem>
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

        {selectedUser && (
          <div className="modal-overlay">
            <div className="modal-content">
              <h2>Customer Details</h2>
              <p><strong>Name:</strong> {selectedUser.name}</p>
              <p><strong>Email:</strong> {selectedUser.email}</p>
              <p><strong>Address:</strong> {selectedUser.address}</p>
              <p><strong>State:</strong> {selectedUser.state}</p>
              <p><strong>Zip:</strong> {selectedUser.zip}</p>
              <p><strong>Phone:</strong> {selectedUser.phone}</p>

              <div className="modal-actions">
                <button onClick={() => setSelectedUser(null)} className="lo-button">Close</button>
              </div>
            </div>
          </div>
        )}
        
      </div>

    </div>
  );
}
