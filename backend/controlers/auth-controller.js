import { User } from "../db/models/user.js";
import { customer } from "../db/models/customer.js";
import {Property} from "../db/models/properties.js";
import { Incident } from "../db/models/incident.js";
import bcrypt from "bcryptjs";
import { generateVerificationToken } from "../utils/generateVerificationToken.js";
import { generateJWTToken } from "../utils/generateJWTToken.js";
import {
  sendPasswordResetEmail,
  sendResetSuccessEmail,
  sendVerificationEmail,
  sendWelcomeEmail,
} from "../resend/email.js";
import crypto from "crypto";
import { Playback } from "../db/models/playback.js";



export const signup = async (req, res) => {
  const { name, email, password, role } = req.body;
  try {
    if (!name || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const userAlreadyExists = await User.findOne({ email });
    if (userAlreadyExists) {
      return res.status(400).json({ message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = new User({
      name,
      email,
      password: hashedPassword,
      role: role || "user",
      // isVerified: false, // default is false
    });

    await user.save();
    generateJWTToken(res, user._id);

    res.status(201).json({
      success: true,
      message: "User created successfully",
      user: { ...user._doc, password: undefined },
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const login = async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user)
      return res.status(400).json({ success: false, message: "Invalid credentials" });

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid)
      return res.status(400).json({ success: false, message: "Invalid credentials" });

    // If not verified, send verification code and block login
    if (!user.isVerified) {
      const verificationToken = generateVerificationToken();
      user.verificationToken = verificationToken;
      user.verificationTokenExpiresAt = Date.now() + 24 * 60 * 60 * 1000;
      await user.save();

      await sendVerificationEmail(user.email, verificationToken);

      return res.status(200).json({
        success: true,
        requiresVerification: true,
        message: "Verification email sent. Please verify your email.",
        email: user.email,
      });
    }

    // If verified, proceed with login
    generateJWTToken(res, user._id, user.role);
    res.status(200).json({
      success: true,
      message: "Login successful",
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(400).json({ success: false, message: error.message });
  }
};

export const logout = async (req, res) => {
  res.clearCookie("token");
  res.status(200).json({ success: true, message: "Logged out successfully" });
};

export const verifyEmail = async (req, res) => {
  const { code } = req.body;
  try {
    const user = await User.findOne({
      verificationToken: code,
      verificationTokenExpiresAt: { $gt: Date.now() },
    });
    if (!user)
      return res.status(400).json({ success: false, message: "Invalid or expired code" });

    user.isVerified = true;
    user.verificationToken = undefined;
    user.verificationTokenExpiresAt = undefined;
    await user.save();

    await sendWelcomeEmail(user.email, user.name);

    // Generate token and return user data
    generateJWTToken(res, user._id, user.role);

    res.status(200).json({
      success: true,
      message: "Email verified successfully",
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.log("Error verifying email", error);
    res.status(400).json({ success: false, message: error.message });
  }
};

export const forgotPassword = async (req, res) => {
  const { email } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res
        .status(400)
        .json({ success: false, message: "User not found" });
    }
    const resetPasswordToken = crypto.randomBytes(32).toString("hex");
    const resetPasswordExpiresAt = Date.now() + 1 * 60 * 60 * 1000; // 1 hour

    user.resetPasswordToken = resetPasswordToken;
    user.resetPasswordExpiresAt = resetPasswordExpiresAt;

    await user.save();
    await sendPasswordResetEmail(
      user.email,
      `${process.env.CLIENT_URL}/reset-password/${resetPasswordToken}`
    );

    res.status(200).json({
      success: true,
      message: "Password reset email sent successfully!",
    });
  } catch (error) {
    console.log("error sending password reset email", error);
    res.status(400).json({ success: false, message: error.message });
  }
};

export const resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { password } = req.body;
    console.log(token)
    console.log(password)
    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpiresAt: { $gt: Date.now() },
    });
    if (!user) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid or expired reset token" });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    user.password = hashedPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpiresAt = undefined;
    await user.save();

    await sendResetSuccessEmail(user.email);

    res
      .status(200)
      .json({ success: true, message: "Password reset successfully" });
  } catch (error) {
    console.log("error resetting password", error);
    res.status(400).json({ success: false, message: error.message });
  }
};

export const checkAuth = async (req, res) => {
  try {
     
    
    const user = await User.findById(req.userId);

    if (!user) {
      
      return res
        .status(400)
        .json({ success: false, message: "User not found" });
    }

    res
      .status(200)
      .json({ success: true, user: { ...user._doc, password: undefined } });
  } catch (error) {
    console.log("error checking auth", error);
    res.status(400).json({ success: false, message: error.message });
  }
};
//admin sees customerlist
export const getAdmincustomer = async (req, res) => {
  try {
    const users = await customer.find({});
    res.json({ success: true, message: "Welcome admin", users });
  } catch (err) {
    res.status(500).json({ success: false, message: "Error fetching users" });
  }
};
//admin updates cutomer
export const updateAdminCustomer = async (req, res) => {
  try {
    const { name, email,address,phone , zip,state } = req.body;

    // Check if user exists
    let user = await customer.findOne({ email });

    if (user) {
      // Update existing user
      user.name = name || user.name;
      user.email = email || user.email;
      user.address = address || user.address;
      user.phone= phone ||user.phone;
      user.zip=zip||user.zip;
      user.state=state||user.state
      await user.save();

      return res.json({ success: true, message: "User updated successfully", user });
    }

    // Otherwise, create new user
    const newUser = new customer({ name, email, address,phone , zip,state});
    await newUser.save();

    res.status(201).json({ success: true, message: "User created successfully", user: newUser });

  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};
export const deleteCustomer = async (req, res) => {
  try {
    const { id } = req.params;

    // Delete user from database
    const deletedUser = await customer.findByIdAndDelete(id);

    if (!deletedUser) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    res.status(200).json({ success: true, message: "User deleted successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
//edit admin user
export const editAdminUser = async (req, res) => {
  try {
    let { usernm, property, customer, phone, email, role } = req.body;
     if (role !== "customer") {
      customer = undefined;
      property = undefined;
    }
    else{
      user.customer=customer || user.customer;
      user.property=property|| user.property 
      }
    // Check if user exists
    let user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User with this email does not exist",
      });
    }

    // Update existing user
    user.usernm = usernm || user.usernm;
    user.email = email || user.email;
    user.phone = phone || user.phone;
    user.role = role || user.role;
    user.customer = customer || user.customer;
    user.property = property || user.property;

    await user.save();

    return res.json({
      success: true,
      message: "User updated successfully",
      user,
    });

  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

//admin edit customer
export const editAdminCustomer = async (req, res) => {
  try {
    const { name, email,address,phone , zip,state } = req.body;

    // Check if user exists
    let user = await customer.findOne({ email });

    if (user) {
      // Update existing user
      user.name = name || user.name;
      user.email = email || user.email;
      user.address = address || user.address;
      user.phone= phone ||user.phone;
      user.zip=zip||user.zip;
      user.state=state||user.state
      await user.save();

      return res.json({ success: true, message: "User updated successfully", user });
    }

    // Otherwise, create new user
    

    res.status(201).json({ success: true, message: "User Not found", user: newUser });

  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};
export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    // Delete user from database
    const deletedUser = await User.findByIdAndDelete(id);

    if (!deletedUser) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    res.status(200).json({ success: true, message: "User deleted successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
// admin sees users list
export const getAdminUsers = async (req, res) => {
  try {
    const users = await User.find({})
    .populate("customer","name")
    .populate("property","property");
    
    res.json({ success: true, message: "Welcome admin", users });
  } catch (err) {
    res.status(500).json({ success: false, message: "Error fetching users" });
  }
};


export const updateAdminUser = async (req, res) => {
  try {
    let { usernm, property, customer, phone, email, role } = req.body;

    // Remove customer and property if role is not 'customer'
    if (role !== "customer") {
      customer = undefined;
      property = undefined;
    }

    // Check if user exists
    let user = await User.findOne({ email });

    if (user) {
      return res.status(400).json({ success: false, message: "User email exists", user });
    }

    const newUser = new User({
      usernm,
      email,
      phone,
      role,
      customer,
      property,
      password: await bcrypt.hash(email, 10),
    });

    await newUser.save();

    res.status(201).json({ success: true, message: "User created successfully", user: newUser });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

//property report get admin
export const getAdminProperty = async (req, res) => {
  try {
    const users = await Property.find({})
    .populate("name", "name  email");
    res.json({ success: true, message: "Welcome admin", users });
  } catch (err) {
    res.status(500).json({ success: false, message: "Error fetching users" });
  }
};
//get customer name to property
export const seeCustomerProperty = async (req, res) => {
  try {
    const users = await Property.find({});
    res.json({ success: true, message: "Welcome admin", users });
  } catch (err) {
    res.status(500).json({ success: false, message: "Error fetching users" });
  }
};
// property updates by admin
export const updateAdminProperty = async (req, res) => {
  try {
    // 1. Get 'customer' from req.body, not 'name'.
    const { property, name, email, address, phone, zip, state } = req.body; // <-- Changed this line

    // Check if a property with this email already exists
    let user = await Property.findOne({ email });

    if (user) {
      

      return res.status(400).json({ success: false, message: "Property exist ", user });
    }

    // Logic for CREATING a new property
    // 2. Map the 'customer' variable to the 'name' field in your schema.
    const newUser = new Property({
      property,
      name, // <-- This is now correct
      email,
      address,
      phone,
      zip,
      state,
    });
    await newUser.save();

    res.status(201).json({ success: true, message: "Property created successfully", user: newUser });

  } catch (err) {
    console.error("Error in updateAdminProperty:", err); // Good to log the actual error
    res.status(400).json({ success: false, message: err.message });
  }
};
export const callProperty=async (req, res) => {
  try {
    const properties = await Property.find({}, "property _id"); // only send id & name
    res.json({ success: true, properties });
  } catch (err) {
    res.status(500).json({ success: false, message: "Error fetching customers" });
  }
};
export const callCustomer=async (req, res) => {
  try {
    const customers = await customer.find({}, "name _id"); // only send id & name
    res.json({ success: true, customers });
  } catch (err) {
    res.status(500).json({ success: false, message: "Error fetching customers" });
  }
};
export const deleteProperty = async (req, res) => {
  try {
    const { id } = req.params;

    // Delete user from database
    const deletedUser = await Property.findByIdAndDelete(id);

    if (!deletedUser) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    res.status(200).json({ success: true, message: "User deleted successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
//incdent get by admin
export const getAdminIncident = async (req, res) => {
  try {
    const users = await Incident.find({})
    .populate("customer","name")
    .populate("property","property");
    res.json({ success: true, message: "Welcome admin", users });
  } catch (err) {
    res.status(500).json({ success: false, message: "Error fetching users" });
  }
};

export const updateAdminIncident= async (req, res) => {
  try {
    
    const { date,property, customer,dispatch,category,talkdown, priority,url ,security,reporter,summary,incidentId} = req.body; // <-- Changed this line

    // Check if a property with this email already exists
    let user = await Incident.findOne({ incidentId });

    if (user) {
      // Logic for UPDATING an existing property
      user.date= date || user.date;
      user.property = property || user.property;
      user.customer = customer || user.customer;
      user.dispatch =dispatch || user.dispatch;
      user.category=category || user.category;
      user.talkdown=talkdown || user.talkdown;
      user.reporter=reporter||user.reporter;
      user.security=security||user.security;
      user.url=url||user.url;
      user.priority=priority||user.priority;
      user.summary=summary||user.summary;
      
      await user.save();

      return res.json({ success: true, message: "Incident updated successfully", user });
    }

    
    const newUser = new Incident({
      date,
      property,
      customer, 
      dispatch,category,talkdown, priority,url ,security,reporter,summary,incidentId
    });
    await newUser.save();

    res.status(201).json({ success: true, message: "Incident created successfully", user: newUser });

  } catch (err) {
    console.error("Error in updateAdminProperty:", err); // Good to log the actual error
    res.status(400).json({ success: false, message: err.message });
  }
};
export const getAdminPlayback = async (req, res) => {
  try {
    const users = await Playback.find({})
    .populate("customer","name")
    .populate("property","property");
    res.json({ success: true, message: "Welcome admin", users });
  } catch (err) {
    console.error("Playback fetch error:", err);
    res.status(500).json({ success: false, message: "Error fetching users" });
  }
};
export const updateAdminPlayback = async (req,res)=>{
   try {
    
    const { date,enddate,property, customer,incidentId,category,priority,footage,url ,reporter,summary} = req.body; // <-- Changed this line

    // Check if a property with this email already exists
    let user = await Playback.findOne({ incidentId });

    if (user) {
      // Logic for UPDATING an existing property
      user.date= date || user.date;
      user.enddate=enddate ||user.enddate;
      user.property = property || user.property;
      user.customer = customer || user.customer;
      
      user.category=category || user.category;
      
      user.reporter=reporter||user.reporter;
      user.footage=footage||user.footage;
      user.url=url||user.url;
      user.priority=priority||user.priority;
      user.summary=summary||user.summary;
      
      await user.save();

      return res.json({ success: true, message: "playback updated successfully", user });
    }

    
    const newUser = new Playback({date,enddate,property, customer,incidentId,category,priority,footage,url ,reporter,summary});
    await newUser.save();

    res.status(201).json({ success: true, message: "playback created successfully", user: newUser });

  } catch (err) {
    console.error("Error in updateAdminProperty:", err); // Good to log the actual error
    res.status(400).json({ success: false, message: err.message });
  }
};
export const getDashboardData = async (req, res) => {
  try {
    const last30Days = new Date();
    last30Days.setDate(last30Days.getDate() - 30);

    // Helper function for aggregations
    const aggregateData = async (Model) => {
      return Model.aggregate([
        { $match: { date: { $gte: last30Days } } },
        {
          $group: {
            _id: { $dateToString: { format: "%Y-%m-%d", date: "$date" } },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]);
    };

    // Run all queries in parallel
    const [
      incidentData,
      playbackData,
      customerCount,
      propertyCount,
      userCount,
      incidentCount,
      playbackCount,
    ] = await Promise.all([
      aggregateData(Incident),
      aggregateData(Playback),
      customer.countDocuments(),
      Property.countDocuments(),
      User.countDocuments(),
      Incident.countDocuments(),
      Playback.countDocuments(),
    ]);

    // Return combined response
    res.json({
      success: true,
      counts: {
        customer: customerCount,
        property: propertyCount,
        user: userCount,
        incident: incidentCount,
        playback: playbackCount,
      },
      trends: {
        incidents: incidentData,
        playbacks: playbackData,
      },
    });
  } catch (err) {
    console.error("Error fetching dashboard data:", err);
    res.status(500).json({
      success: false,
      message: "Error fetching dashboard data",
    });
  }
};
export const editAdminProperty = async (req, res) => {
  try {
    const { property, customer, email, address, phone, zip, state, newEmail } = req.body;

    if (!email) {
      return res.status(400).json({ success: false, message: "Current email is required to identify the property" });
    }

    // 1. Find the existing property by current email
    const user = await Property.findOne({ email });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Customer with this email does not exist. Cannot update property.",
      });
    }

    // 2. If changing the email, check if the new email already exists
    if (newEmail && newEmail !== email) {
      const emailExists = await Property.findOne({ email: newEmail });
      if (emailExists) {
        return res.status(400).json({
          success: false,
          message: "New email already exists. Cannot update to this email.",
        });
      }
      user.email = newEmail;
    }

    // 3. Update other fields
    user.property = property || user.property;
    user.name = customer || user.name;
    user.address = address || user.address;
    user.phone = phone || user.phone;
    user.zip = zip || user.zip;
    user.state = state || user.state;

    await user.save();

    return res.json({
      success: true,
      message: "Property updated successfully",
      user,
    });

  } catch (err) {
    console.error("Error in editAdminProperty:", err);
    res.status(400).json({ success: false, message: err.message });
  }
};
export const editAdminIncident = async (req, res) => {
  try {
    const { date, property, customer, dispatch, category, talkdown, priority, url, security, reporter, summary, incidentId } = req.body;

    // Find incident by ID
    let incident = await Incident.findOne({ incidentId });

    if (!incident) {
      return res.status(404).json({
        success: false,
        message: "Incident not found",
      });
    }

    // Update fields
    incident.date = date || incident.date;
    incident.property = property || incident.property;
    incident.customer = customer || incident.customer;
    incident.dispatch = dispatch || incident.dispatch;
    incident.category = category || incident.category;
    incident.talkdown = talkdown || incident.talkdown;
    incident.reporter = reporter || incident.reporter;
    incident.security = security || incident.security;
    incident.url = url || incident.url;
    incident.priority = priority || incident.priority;
    incident.summary = summary || incident.summary;

    await incident.save();

    return res.json({
      success: true,
      message: "Incident updated successfully",
      incident,
    });

  } catch (err) {
    console.error("Error in editAdminIncident:", err);
    res.status(500).json({ success: false, message: "Server error", error: err.message });
  }
};
export const deleteAdminIncident = async (req, res) => {
  try {
    const { id } = req.params;

    // Delete user from database
    const deletedUser = await Incident.findByIdAndDelete(id);

    if (!deletedUser) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    res.status(200).json({ success: true, message: "User deleted successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
export const editAdminPlayback = async (req, res) => {
  try {
    const { date, enddate, property, customer, incidentId, category, priority, footage, url, reporter, summary } = req.body;

   
    let playback = await Playback.findOne({ incidentId });

    if (!playback) {
      return res.status(404).json({
        success: false,
        message: "Playback with this incidentId not found"
      });
    }

    
    playback.date = date || playback.date;
    playback.enddate = enddate || playback.enddate;
    playback.property = property || playback.property;
    playback.customer = customer || playback.customer;
    playback.category = category || playback.category;
    playback.reporter = reporter || playback.reporter;
    playback.footage = footage || playback.footage;
    playback.url = url || playback.url;
    playback.priority = priority || playback.priority;
    playback.summary = summary || playback.summary;

    await playback.save();

    return res.json({
      success: true,
      message: "Playback updated successfully",
      playback
    });

  } catch (err) {
    console.error("Error in editAdminPlayback:", err);
    res.status(500).json({ success: false, message: "Server error", error: err.message });
  }
};
export const deleteAdminPlayback = async (req, res) => {
  try {
    const { id } = req.params;

    
    const deletedUser = await Playback.findByIdAndDelete(id);

    if (!deletedUser) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    res.status(200).json({ success: true, message: "User deleted successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
export const AdminPlaybackComments = async (req, res) => {
  try {
    const { incidentId } = req.params;
    const playback = await Playback.findById(incidentId);

    if (!playback) {
      return res.status(404).json({ success: false, message: "Playback record not found" });
    }

    // Sort latest comments first
    const sortedComments = playback.comments.sort((a, b) => b.createdAt - a.createdAt);

    res.json({ success: true, comments: sortedComments });
  } catch (error) {
    console.error("Error fetching playback comments:", error);
    res.status(500).json({ success: false, message: "Server error while fetching comments" });
  }
};

//POST a new comment to a Playback
export const AddPlaybackComment = async (req, res) => {
  try {
    const { incidentId } = req.params;
    const { text, author, authorRole } = req.body;

    const playback = await Playback.findById(incidentId);
    if (!playback) {
      return res.status(404).json({ success: false, message: "Playback not found" });
    }

    playback.comments.unshift({
      text,
      author: author || "Staff",       // default to Staff if not provided
      authorRole: authorRole || "Staff"
    });

    await playback.save();

    res.json({ success: true, comments: playback.comments });
  } catch (error) {
    console.error("Error adding comment:", error);
    res.status(500).json({ success: false, message: "Server error while adding comment" });
  }
};

export const AdminIncidentComments = async (req, res) => {
  try {
    const { incidentId } = req.params;
    const incident = await Incident.findById(incidentId);

    if (!incident)
      return res.status(404).json({ success: false, message: "Incident not found" });

    // Sort comments newest first
    const sortedComments = [...incident.comments].sort(
      (a, b) => b.timestamp - a.timestamp
    );

    res.json({ success: true, comments: sortedComments });
  } catch (error) {
    console.error("Error fetching comments:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
export const AddIncidentComment = async (req, res) => {
  try {
    const { incidentId } = req.params;
    const { text, author, authorRole } = req.body;

    const incident = await Incident.findById(incidentId);
    if (!incident) {
      return res.status(404).json({ success: false, message: "Incident not found" });
    }

    incident.comments.unshift({
      text,
      author: author || "Admin",
      authorRole: authorRole || "Admin",
    });

    await incident.save();

    res.json({ success: true, comments: incident.comments });
  } catch (error) {
    console.error("Error adding comment:", error);
    res.status(500).json({ success: false, message: "Server error while adding comment" });
  }
};
export const BlockAdminCustomer =async (req, res) => {
  try {
    const { id } = req.params;
    const { state } = req.body; // "active" or "inactive"

    const updatedUser = await customer.findByIdAndUpdate(
      id,
      { state },
      { new: true }
    );

    if (!updatedUser) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    res.json({
      success: true,
      message: `Customer state updated to ${state}`,
      user: updatedUser,
    });
  } catch (error) {
    console.error("Error updating customer state:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
export const BlockAdminProperty =async (req, res) => {
  try {
    const { id } = req.params;
    const { state } = req.body; // "active" or "inactive"

    const updatedUser = await Property.findByIdAndUpdate(
      id,
      { state },
      { new: true }
    );

    if (!updatedUser) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    res.json({
      success: true,
      message: `Customer state updated to ${state}`,
      user: updatedUser,
    });
  } catch (error) {
    console.error("Error updating customer state:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
export const BlockAdminUser =async (req, res) => {
  try {
    const { id } = req.params;
    const { state } = req.body; // "active" or "inactive"

    const updatedUser = await User.findByIdAndUpdate(
      id,
      { state },
      { new: true }
    );

    if (!updatedUser) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    res.json({
      success: true,
      message: `Customer state updated to ${state}`,
      user: updatedUser,
    });
  } catch (error) {
    console.error("Error updating customer state:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
export const BlockAdminIncident =async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body; // "active" or "inactive"

    const updatedUser = await Incident.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    );

    if (!updatedUser) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    res.json({
      success: true,
      message: `Customer state updated to ${status}`,
      user: updatedUser,
    });
  } catch (error) {
    console.error("Error updating customer state:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
export const BlockAdminPlayback =async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body; // "active" or "inactive"

    const updatedUser = await Playback.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    );

    if (!updatedUser) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    res.json({
      success: true,
      message: `Customer state updated to ${status}`,
      user: updatedUser,
    });
  } catch (error) {
    console.error("Error updating customer state:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
//customer

export const customerIncidentComment = async (req, res) => {
  try {
    const { incidentId } = req.params;
    const { text, author, authorRole } = req.body;

    const incident = await Incident.findById(incidentId);
    if (!incident) {
      return res.status(404).json({ success: false, message: "Incident not found" });
    }

    incident.comments.unshift({
      text,
      author: author || "Customer",
      authorRole: authorRole || "Customer",
    });

    await incident.save();

    res.json({ success: true, comments: incident.comments });
  } catch (error) {
    console.error("Error adding comment:", error);
    res.status(500).json({ success: false, message: "Server error while adding comment" });
  }
};
export const customerPlaybackComment = async (req, res) => {
  try {
    const { incidentId } = req.params;
    const { text, author, authorRole } = req.body;

    const incident = await Playback.findById(incidentId);
    if (!incident) {
      return res.status(404).json({ success: false, message: "Incident not found" });
    }

    incident.comments.unshift({
      text,
      author: author || "Customer",
      authorRole: authorRole || "Customer",
    });

    await incident.save();

    res.json({ success: true, comments: incident.comments });
  } catch (error) {
    console.error("Error adding comment:", error);
    res.status(500).json({ success: false, message: "Server error while adding comment" });
  }
};
// Only show incidents for the logged-in user's customer
export const getCustomerIncidents = async (req, res) => {
  try {
    
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    // get reference
    const customerId = user.customer;
    if (!customerId) {
      return res.status(400).json({ success: false, message: "No customer assigned to user" });
    }

    
    const users = await Incident.find({ customer: customerId })
      .populate("customer", "name")
      .populate("property", "property");

    res.json({ success: true, users });
  } catch (err) {
    res.status(500).json({ success: false, message: "Error fetching incidents" });
  }
};
export const getCustomerPlayback = async (req, res) => {
  try {
    // 1. Find the user by their ID (req.customer)
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    // 2. Get the user's customer reference
    const customerId = user.customer;
    if (!customerId) {
      return res.status(400).json({ success: false, message: "No customer assigned to user" });
    }

    // 3. Find incidents for this customer
    const users = await Playback.find({ customer: customerId })
      .populate("customer", "name")
      .populate("property", "property");

    res.json({ success: true, users });
  } catch (err) {
    res.status(500).json({ success: false, message: "Error fetching incidents" });
  }
};

export const getCustomerProfile = async (req, res) => {
  try {
    const user = await User.findById(req.userId)
      .populate("customer", "name _id email")
      .select("-password");

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    res.json({
      success: true,
      user,
    });
  } catch (err) {
    console.error("Error fetching customer profile:", err);
    res.status(500).json({
      success: false,
      message: "Error fetching customer profile",
    });
  }
};
// Get properties for a specific customer
export const getPropertiesByCustomer = async (req, res) => {
  try {
    const { customerId } = req.params;
    if (!customerId) {
      return res.status(400).json({ success: false, message: "Customer ID is required" });
    }

    const properties = await Property.find({ name: customerId }).select("property _id");

    res.json({
      success: true,
      properties,
    });
  } catch (err) {
    console.error("Error fetching properties by customer:", err);
    res.status(500).json({
      success: false,
      message: "Error fetching properties by customer",
    });
  }
};
export const customerDashboardData = async (req, res) => {
  try {
    const user = await User.findById(req.userId).populate("customer", "_id name");
    if (!user || !user.customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not linked to this user",
      });
    }

    const customerId = user.customer._id;
    const last30Days = new Date();
    last30Days.setDate(last30Days.getDate() - 30);

    //  Helper function to aggregate data for last 30 days for this customer
    const aggregateData = async (Model) => {
      return Model.aggregate([
        { $match: { customer: customerId, date: { $gte: last30Days } } },
        {
          $group: {
            _id: { $dateToString: { format: "%Y-%m-%d", date: "$date" } },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]);
    };

    //  Run all queries in parallel (scoped to that customer)
    const [incidentData, playbackData, propertyCount, incidentCount, playbackCount] =
      await Promise.all([
        aggregateData(Incident),
        aggregateData(Playback),
        
        Property.countDocuments({ name: customerId }),
        Incident.countDocuments({ customer: customerId }),
        Playback.countDocuments({ customer: customerId }),
      ]);

    //  Respond with customer-specific data
    res.json({
      success: true,
      counts: {
        property: propertyCount,
        incident: incidentCount,
        playback: playbackCount,
      },
      trends: {
        incidents: incidentData,
        playbacks: playbackData,
      },
    });
  } catch (err) {
    console.error("Error fetching customer dashboard data:", err);
    res.status(500).json({
      success: false,
      message: "Error fetching dashboard data",
    });
  }
};

export const staffDashboardData = async (req, res) => {
  try {
    const user = await User.findById(req.userId).populate("customer", "_id name");
    if (!user || !user.customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not linked to this user",
      });
    }

    const customerId = user.customer._id;
    const last30Days = new Date();
    last30Days.setDate(last30Days.getDate() - 30);

    //  Helper function to aggregate data for last 30 days for this customer
    const aggregateData = async (Model) => {
      return Model.aggregate([
        { $match: { customer: customerId, date: { $gte: last30Days } } },
        {
          $group: {
            _id: { $dateToString: { format: "%Y-%m-%d", date: "$date" } },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]);
    };

    //  Run all queries in parallel (scoped to that customer)
    const [incidentData, playbackData, propertyCount, incidentCount, playbackCount] =
      await Promise.all([
        aggregateData(Incident),
        aggregateData(Playback),
        
        Property.countDocuments({ name: customerId }),
        Incident.countDocuments({ customer: customerId }),
        Playback.countDocuments({ customer: customerId }),
      ]);

    //  Respond with customer-specific data
    res.json({
      success: true,
      counts: {
        property: propertyCount,
        incident: incidentCount,
        playback: playbackCount,
      },
      trends: {
        incidents: incidentData,
        playbacks: playbackData,
      },
    });
  } catch (err) {
    console.error("Error fetching customer dashboard data:", err);
    res.status(500).json({
      success: false,
      message: "Error fetching dashboard data",
    });
  }
};
export const newPlaybackComment = async (req, res) => {
  try {
    const { incidentId } = req.params;
    const { text, author, authorRole } = req.body;

    const playback = await Playback.findById(incidentId);
    if (!playback) {
      return res.status(404).json({ success: false, message: "Playback not found" });
    }

    // Validate role
    const allowedRoles = ["Admin", "Customer", "Staff", "Supervisor"];
    const role = allowedRoles.includes(authorRole) ? authorRole : "Staff";

    // Push new comment at start
    playback.comments.unshift({
      text,
      author: author || role,
      authorRole: role,
    });

    await playback.save();

    res.json({ success: true, comments: playback.comments });
  } catch (error) {
    console.error("Error adding comment:", error);
    res.status(500).json({ success: false, message: "Server error while adding comment" });
  }
};

export const newIncidentComment = async (req, res) => {
  try {
    const { incidentId } = req.params;
    const { text, author, authorRole } = req.body;

    const playback = await Incident.findById(incidentId);
    if (!playback) {
      return res.status(404).json({ success: false, message: "Playback not found" });
    }

    // Validate role
    const allowedRoles = ["Admin", "Customer", "Staff", "Supervisor"];
    const role = allowedRoles.includes(authorRole) ? authorRole : "Staff";

    // Push new comment at start
    playback.comments.unshift({
      text,
      author: author || role,
      authorRole: role,
    });

    await playback.save();

    res.json({ success: true, comments: playback.comments });
  } catch (error) {
    console.error("Error adding comment:", error);
    res.status(500).json({ success: false, message: "Server error while adding comment" });
  }
};
export const updateAdminIncidents = async (req, res) => {
  try {
    const {
      date,
      property,
      customer,
      dispatch,
      category,
      talkdown,
      priority,
      url,
      security,
      reporter,
      summary,
      incidentId,
    } = req.body;

    const imagePath = req.file ? `/uploads/${req.file.filename}` : null; // <-- New line

    let user = await Incident.findOne({ incidentId });

    if (user) {
      user.date = date || user.date;
      user.property = property || user.property;
      user.customer = customer || user.customer;
      user.dispatch = dispatch || user.dispatch;
      user.category = category || user.category;
      user.talkdown = talkdown || user.talkdown;
      user.reporter = reporter || user.reporter;
      user.security = security || user.security;
      user.url = url || user.url;
      user.priority = priority || user.priority;
      user.summary = summary || user.summary;
      if (imagePath) user.image = imagePath;
      await user.save();

      return res.json({ success: true, message: "Incident updated successfully", user });
    }

    const newUser = new Incident({
      date,
      property,
      customer,
      dispatch,
      category,
      talkdown,
      priority,
      url,
      security,
      reporter,
      summary,
      incidentId,
      image: imagePath, // <-- Add image path
    });

    await newUser.save();

    res.status(201).json({ success: true, message: "Incident created successfully", user: newUser });
  } catch (err) {
    console.error("Error in updateAdminIncident:", err);
    res.status(400).json({ success: false, message: err.message });
  }
};
