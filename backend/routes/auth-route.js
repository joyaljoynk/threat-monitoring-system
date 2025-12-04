import express from "express";
import { 
  login, 
  logout, 
   
  verifyEmail, 
  forgotPassword, 
  resetPassword, 
  checkAuth, 
  updateAdminProperty,
  seeCustomerProperty,
  callCustomer,
  callProperty,
  updateAdminIncident,
  getAdminPlayback,
  updateAdminPlayback,

  getDashboardData,
  editAdminCustomer,
  editAdminProperty,
  editAdminUser,
  editAdminIncident,
  editAdminPlayback,
  deleteCustomer,
  deleteUser,
  deleteProperty,
  deleteAdminIncident,
  deleteAdminPlayback,
  AdminPlaybackComments,
  AdminIncidentComments,
  AddIncidentComment,
  AddPlaybackComment,
  
  BlockAdminCustomer,
  BlockAdminProperty,
  BlockAdminUser,
  BlockAdminIncident,
  BlockAdminPlayback,
  customerDashboardData,
  customerIncidentComment,
  customerPlaybackComment,
  getCustomerIncidents,
  getCustomerPlayback,
 
  
  getPropertiesByCustomer,
  getCustomerProfile,
  newPlaybackComment,
  newIncidentComment,
  updateAdminIncidents,
  
} from "../controlers/auth-controller.js";   
import { verifyToken } from "../middleware/verifyToken.js";
import { isAdmin, isUser, isCustomer, isSupervisor, isStaff } from "../middleware/roles.js";
import { getAdminUsers,  updateAdminUser,getAdmincustomer,updateAdminCustomer,getAdminProperty,getAdminIncident } from '../controlers/auth-controller.js';

import { isActive } from "../middleware/state.js";
import upload from "../middleware/upload.js";

const router = express.Router();

// Auth routes
//router.post("/signup", signup);
router.post("/login", login);
router.post("/logout", logout);
router.post("/verify-email", verifyEmail);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password/:token", resetPassword);
router.get("/check-auth", verifyToken, checkAuth);

// Role-based dashboards
router.get("/admin-dashboard", verifyToken, isAdmin, (req, res) => {
  res.json({ success: true, message: "Welcome Admin Dashboard" });
});

router.get("/adminuser",verifyToken,isAdmin,(req,res) => {
  res.json({succes:true , message:"welcome admin"});
});
router.post("/adminuser",verifyToken,isAdmin,(req,res) => {
  
res.redirect('/adminuser'); 
});

router.get("/user-dashboard", verifyToken, isUser, (req, res) => {
  res.json({ success: true, message: "Welcome User Dashboard" });
});

router.get("/customer-dashboard", verifyToken,isActive, isCustomer, (req, res) => {
  res.json({ success: true, message: "Welcome Customer Dashboard" });
});

router.get("/supervisor-dashboard", verifyToken, isSupervisor, (req, res) => {
  res.json({ success: true, message: "Welcome Supervisor Dashboard" });
});

router.get("/staff-dashboard", verifyToken, isStaff, (req, res) => {
  res.json({ success: true, message: "Welcome Staff Dashboard" });
});
//admincustomer 

router.get("/admin/admincustomer",verifyToken,isAdmin,getAdmincustomer);

router.post("/admin/adminadders/addcustomer",verifyToken,isAdmin,updateAdminCustomer);//need to change toaddcustomer
router.post("/admin/adminedit/editcustomer",verifyToken,isAdmin,editAdminCustomer);//edit
router.delete("/admin/admincustomer/:id",verifyToken,isAdmin,deleteCustomer);
//adminuser
router.get("/admin/adminuser", verifyToken, isAdmin, getAdminUsers);
router.post("/admin/adminadders/adduser", verifyToken, isAdmin,  updateAdminUser);//need to change toadduser
router.get("/admin/property",verifyToken,isAdmin,callProperty);
router.get("/admin/customers", verifyToken, isAdmin,callCustomer);
router.post("/admin/adminedit/edituser", verifyToken, isAdmin,  editAdminUser);
router.delete("/admin/adminuser/:id",verifyToken,isAdmin,deleteUser);
//adminproperites
router.get("/admin/adminproperties", verifyToken, isAdmin, getAdminProperty);
router.get("/admin/adminadders/addproperties",verifyToken,isAdmin,seeCustomerProperty);
router.get("/admin/adminedit/editproperties",verifyToken,isAdmin,seeCustomerProperty);
router.get("/admin/customers/", verifyToken, isAdmin,callCustomer); //get customers
router.delete("/admin/adminproperties/:id", verifyToken, isAdmin,deleteProperty);
router.post("/admin/adminadders/addproperties",verifyToken,isAdmin,updateAdminProperty);
router.post("/admin/adminedit/editproperties",verifyToken,isAdmin,editAdminProperty);
//adminincident
router.get("/admin/adminincident", verifyToken, isAdmin, getAdminIncident);
router.delete("/admin/adminincident/:id",verifyToken,isAdmin,deleteAdminIncident);
router.post("/admin/adminadders/addincident", verifyToken, isAdmin, upload.single("image"), updateAdminIncidents);
router.post("/admin/adminedit/editincident",verifyToken,isAdmin,editAdminIncident);//edit
//playback
router.get("/admin/adminplayback",verifyToken,isAdmin,getAdminPlayback);
router.post("/admin/adminadders/addplayback",verifyToken,isAdmin,updateAdminPlayback);
router.post("/admin/adminedit/editplayback",verifyToken,isAdmin,editAdminPlayback);
router.delete("/admin/adminplayback/:id",isAdmin,verifyToken,deleteAdminPlayback);
//dashboard
router.get("/admin/admin-dashboard",verifyToken,isAdmin,getDashboardData);
router.get("/admin/incident", verifyToken, isAdmin, getAdminIncident);
router.get("/admin/comments/playbackcomments/:incidentId", verifyToken, isAdmin, AdminPlaybackComments);
router.post("/admin/comments/playbackcomments/:incidentId", verifyToken, isAdmin, AddPlaybackComment);
router.get("/admin/comments/incidentcomments/:incidentId", verifyToken, isAdmin, AdminIncidentComments);
router.post("/admin/comments/incidentcomments/:incidentId", AddIncidentComment);
//blocking
router.put("/admin/admincustomer/:id/state", verifyToken, isAdmin, BlockAdminCustomer);
router.put("/admin/adminproperties/:id/state", verifyToken, isAdmin, BlockAdminProperty);
router.put("/admin/adminuser/:id/state", verifyToken, isAdmin, BlockAdminUser);
router.put("/admin/adminincident/:id/status", verifyToken, isAdmin, BlockAdminIncident);
router.put("/admin/adminplayback/:id/status", verifyToken, isAdmin, BlockAdminPlayback);

//CUSTOMER
router.get("/customer/customer-dashboard",verifyToken,isCustomer,customerDashboardData);
router.get("/customer/incident", verifyToken, isCustomer, getCustomerIncidents );
//customer incident
router.get("/customer/customerincident", verifyToken, isCustomer, getCustomerIncidents);
router.put("/customer/customerincident/:id/status", verifyToken, isCustomer, BlockAdminIncident);
router.delete("/customer/customerincident/:id",verifyToken,isCustomer,deleteAdminIncident);
router.get("/customer/customers", verifyToken, isCustomer,callCustomer);
router.get("/customer/property/:customerId",verifyToken,isCustomer,getPropertiesByCustomer);
router.post("/customer/customeredit/incidentedit",verifyToken,isCustomer,editAdminIncident);
router.post("/customer/customeradder/incidentadder",verifyToken,isCustomer,upload.single("image"),updateAdminIncidents);
router.get("/customer/comments/incidentcomments/:incidentId", verifyToken, isCustomer, AdminIncidentComments);
router.post("/customer/comments/incidentcomments/:incidentId", customerIncidentComment);
//incident
router.get("/customer/customerplayback",verifyToken,isCustomer,getCustomerPlayback);
router.put("/customer/customerplayback/:id/status", verifyToken, isCustomer, BlockAdminPlayback);
router.delete("/customer/customerplayback/:id",isCustomer,verifyToken,deleteAdminPlayback);
router.post("/customer/comments/playbackcomment/:incidentId",  customerPlaybackComment);
router.get("/customer/comments/playbackcomment/:incidentId", verifyToken, isCustomer, AdminPlaybackComments);
router.get("/customer/profile",verifyToken,isCustomer,getCustomerProfile)
router.post("/customer/customeredit/playbackedit",verifyToken,isCustomer,editAdminPlayback);
router.post("/customer/customeradder/playbackadder",verifyToken,isCustomer,updateAdminPlayback);

//staff interfaces
router.get("/staff/staff-dashboard",verifyToken,isStaff,getDashboardData);
router.get("/staff/incident", verifyToken, isStaff, getAdminIncident);
router.delete("/staff/staffincident/:id",verifyToken,isStaff,deleteAdminIncident);
router.get("/staff/staffplayback",verifyToken,isStaff,getAdminPlayback);
router.get("/staff/comments/incidentcomments/:incidentId", verifyToken, isStaff, AdminIncidentComments);
router.post("/staff/comments/incidentcomments/:incidentId", verifyToken, isStaff, AddIncidentComment);
router.get("/staff/customers/", verifyToken, isStaff,callCustomer);
router.get("/staff/property",verifyToken,isStaff,callProperty);
router.post("/staff/staffadder/addincident",verifyToken,isStaff,upload.single("image"),updateAdminIncidents);
router.post("/staff/staffedit/editincident",verifyToken,isStaff,editAdminIncident);
router.post("/staff/staffedit/editplayback",verifyToken,isStaff,editAdminPlayback);
router.delete("/staff/staffplayback/:id",isStaff,verifyToken,deleteAdminPlayback);
router.post("/staff/staffadder/addplayback",verifyToken,isStaff,updateAdminPlayback);
router.get("/staff/comments/playbackcomments/:incidentId", verifyToken, isStaff, AdminPlaybackComments);
router.post("/staff/comments/playbackcomments/:incidentId", verifyToken, isStaff, AddPlaybackComment);
router.get("/staff/staffplayback",verifyToken,isStaff,getAdminPlayback);
router.get("/supervisor/supervisor-dashboard",verifyToken,isSupervisor,getDashboardData);
router.get("/supervisor/incident", verifyToken, isSupervisor, getAdminIncident);
router.get("/supervisor/supervisorincident", verifyToken, isSupervisor, getAdminIncident);
router.delete("/supervisor/supervisorincident/:id",verifyToken,isSupervisor,deleteAdminIncident);
router.put("/supervisor/supervisorincident/:id/status", verifyToken, isSupervisor, BlockAdminIncident);
router.get("/supervisor/comments/incidentcomments/:incidentId", verifyToken, isSupervisor, AdminIncidentComments);
router.post("/admin/comments/incidentcomments/:incidentId", newIncidentComment);
router.get("/supervisor/customers", verifyToken, isSupervisor,callCustomer);
router.get("/supervisor/property",verifyToken,isSupervisor,callProperty);
router.post("/supervisor/supeadder/addincident",verifyToken,isSupervisor,upload.single("image"),updateAdminIncidents);
router.post("/supervisor/supeedit/editincident",verifyToken,isSupervisor,editAdminIncident);
router.get("/supervisor/supervisorplayback",verifyToken,isSupervisor,getAdminPlayback);
router.put("/supervisor/supervisorplayback/:id/status", verifyToken, isSupervisor, BlockAdminPlayback);
router.delete("/supervisor/supervisorplayback/:id",isSupervisor,verifyToken,deleteAdminPlayback);
router.post("/supervisor/supeedit/editplayback",verifyToken,isSupervisor,editAdminPlayback);
router.post("/supervisor/supeadder/addplayback",verifyToken,isSupervisor,updateAdminPlayback);
router.get("/supervisor/comments/playbackcomments/:incidentId", verifyToken, isSupervisor, AdminPlaybackComments);
router.post("/supervisor/comments/playbackcomments/:incidentId", verifyToken, isSupervisor, newPlaybackComment);
router.get("/supervisor/supervisorplayback",verifyToken,isSupervisor,getAdminPlayback);
//router.get("/admin/adminincident", verifyToken, isAdmin, getAdminIncident);
export default router;