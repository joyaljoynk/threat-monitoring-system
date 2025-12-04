import React, { useState, useEffect } from "react";
import Header from "./supervisorHeader";

import { useNavigate } from "react-router-dom";
import API from "@/utils/axios";
import { useAuthStore } from "@/store/authStore";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

export default function SupervisorDashboard() {
  const token = localStorage.getItem("token");
  const headers = {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  };
  const navigate = useNavigate();

  // State for counts and trends
  const [counts, setCounts] = useState({
    customer: 0,
    property: 0,
    user: 0,
    incident: 0,
    playback: 0,
  });
  const [incidentData, setIncidentData] = useState([]);
  const [playbackData, setPlaybackData] = useState([]);
  const[loading,setLoading] = useState([]);
  const [users, setUsers] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false); 

  const logout = useAuthStore((state) => state.logout);
  
  const handleLogout = async () => {
    try {
      await logout(); // clears store + backend cookie
      navigate("/login"); // redirect to login
    } catch (error) {
      console.error("Logout failed", error);
    }
  };
  const handlePassWord=()=>{
    navigate("/forgot-password");
  };

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const { data } = await API.get("/auth/supervisor/supervisor-dashboard", headers);

        if (data?.success) {
          // Set counts safely
          setCounts(data.counts || {});

          // Format trends for charts safely
          setIncidentData(
            (data.trends?.incidents || []).map((d) => ({
              date: d._id,
              Count: d.count,
            }))
          );

          setPlaybackData(
            (data.trends?.playbacks || []).map((d) => ({
              date: d._id,
              Count: d.count,
            }))
          );
        }
      } catch (err) {
        console.error("Error fetching dashboard data:", err);
      }
    };

    fetchDashboardData();
  }, []);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const { data } = await API.get("/auth/supervisor/incident");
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
  },[]);
  useEffect(() => {
  const handleClickOutside = (e) => {
    if (!e.target.closest(".dropdown-container")) {
      setShowDropdown(false);
    }
  };
  document.addEventListener("click", handleClickOutside);
  return () => document.removeEventListener("click", handleClickOutside);
}, []);

  
  return (
    <div className="dashboard-layout">
      <Header />

      <div className="dashboard-content">
        <header className="up">
          <h1 className="h">Welcome to Supervisor Dashboard</h1>
          <div className="dropdown-container">
            <button onClick={() => setShowDropdown(!showDropdown)} className="logo-button"> <img src="user-icon.png" alt="userlogo" className="button-logo"></img>User </button>

            {showDropdown && (
              <div className="dropdown-menu">
                <a onClick={handleLogout} className="dropdown-iem">
                  Logout
                </a>
                <a onClick={handlePassWord} className="dropdown-iem">
                  Forget Password
                </a>
              </div>
            )}
          </div>


        </header>

        {/* Dashboard boxes with counts */}
        <div className="dash">
          {Object.entries(counts || {}).map(([key, value]) => (
            <div key={key} className="box">
              <p className="text1">{key}</p>
              <p className="count">{value ?? 0}</p>
            </div>
          ))}
        </div>

        {/* Incident trends chart */}
        <h2 className="h">Incident Trends (Last 30 Days)</h2>
        <div style={{ width: "100%", height: 300 }} className="grap">
          <ResponsiveContainer>
            <LineChart data={incidentData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
             <Line
                type="monotone"
                dataKey="Count"
                stroke="#8884d8"
                activeDot={{ r: 8 }}
                strokeWidth={3}
              />
            </LineChart>
          </ResponsiveContainer>

        </div>

        
        <h2 className="h">Playback Request (Last 30 Days)</h2>
        <div style={{ width: "100%", height: 300 }} className="grap">
          <ResponsiveContainer>
            <LineChart data={playbackData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
             <Line
                type="monotone"
                dataKey="Count"
                stroke="#82ca9d"
                activeDot={{ r: 8 }}
                strokeWidth={3}
              />
            </LineChart>
          </ResponsiveContainer>
          
        </div>
        <div className="">
          {/*recent*/}
          <h2 className="h">Recent Request </h2>
          
           <table className="user-table" >
                <thead>
                  <tr>
                    <th>Sl No</th>
                    <th>Incident Date</th>
                    <th>Incident NO</th>
                    <th>Property</th>
                    <th>Customer</th>
                    <th>Category</th>
                    
                    <th>Reporter</th>
                    
                
                  </tr>
                </thead>
                <tbody>
                  {users.map((user, index) => (
                    <tr key={user._id} >
                      <td>{index + 1}</td>
                      <td>{user.date}</td>
                      <td>{user.incidentId}</td>
                      <td>{user.customer?.name}</td>
                      <td>{user.property?.property}</td>
                      <td>{user.category}</td>
                     
                      
                      <td>{user.reporter}</td>
                     
                    </tr>
                  ))}
                </tbody>
              </table>
        </div>
      </div>
    </div>
  );
}
