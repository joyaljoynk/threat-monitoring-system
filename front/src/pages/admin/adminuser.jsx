import React, { useState, useEffect, useRef } from "react";
import Header from "./adminheader";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/store/authStore";
import API from "@/utils/axios";
import NewUser from "./adminadders/adduser";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import EditUser from "./adminedit/edituser";

export default function Properties() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState([]);
  const [showAddUser, setShowAddUser] = useState(false);
  const [editUser, setEditUser] = useState(null);
  const [activeTab, setActiveTab] = useState("active");
  const [selectedUser, setSelectedUser] = useState(null);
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

  

  const handleDelete = async (user) => {
    
    try {
      await API.delete(`/auth/admin/adminuser/${user._id}`);
      setUsers((prevUsers) => prevUsers.filter((u) => u._id !== user._id));
    } catch (error) {
      console.error("Error deleting user:", error);
    }
  };

  const handleAddUser = () => {
    setShowAddUser(true);
  };
   const handleEdit = (user) => {
    setEditUser(user);
  };

  const handleBlock = async (user) => {
    try {
      const newState = user.state === "active" ? "inactive" : "active";
      const { data } = await API.put(`/auth/admin/adminuser/${user._id}/state`, { state: newState });
      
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

  
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const { data } = await API.get("/auth/admin/adminuser");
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
          <h1 className="h">User Info</h1>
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
              placeholder="Search by property, customer, email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)} />
            <span >🔍</span>
            <Button onClick={handleAddUser} className="log">Add New</Button>
          </div>
         
        </div>

        {showAddUser && <NewUser onClose={() => setShowAddUser(false)} />}
        {editUser && <EditUser user={editUser} onClose={() => setEditUser(null)} />}

        {loading ? (
          <p>Loading...</p>
        ) : (
          <table className="user-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Role</th>
                <th>Customer</th>
                <th>Property</th>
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
                     const customerName = user.customer?.name || user.name?.name || "";
                      const propertyName = user.property?.property || user.name?.property || "";  
                    return (
                      propertyName.toLowerCase().includes(term) ||
                      customerName.toLowerCase().includes(term) ||
                      user.email.toLowerCase().includes(term) ||
                      user.phone?.toLowerCase().includes(term)||
                      user.usernm.toLowerCase().includes(term)||
                      user.role.toLowerCase().includes(term)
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
                    <td>{user.usernm}</td>
                    <td>{user.email}</td>
                    <td>{user.phone}</td>
                    <td>{user.role}</td>
                    <td>{user.customer?.name}</td>
                    <td>{user.property?.property}</td>
                    <td className="logo-cell">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <img src="options.png" alt="options" className="logo" />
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
              <h2>User Details</h2>
              <p><strong>User Name:</strong> {selectedUser.usernm}</p>
              <p><strong>Email:</strong> {selectedUser.email}</p>
              <p><strong>Role:</strong> {selectedUser.role}</p>
              <p><strong>Customer:</strong> {selectedUser.customer?.name}</p>
              <p><strong>Property:</strong> {selectedUser.property?.property}</p>
              <p><strong>State:</strong> {selectedUser.state}</p>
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
