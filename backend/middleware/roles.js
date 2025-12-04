
export const requireRole = (role) => {
  return (req, res, next) => {
    if (!req.role) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }
    if (req.role !== role) {
      return res.status(403).json({ success: false, message: "Forbidden" });
    }
    next();
  };
};


export const isAdmin = requireRole("admin");
export const isUser = requireRole("user");
export const isCustomer = requireRole("customer");
export const isSupervisor = requireRole("supervisor");
export const isStaff = requireRole("staff");
