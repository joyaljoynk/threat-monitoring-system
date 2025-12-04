export const requireState = (state) => {
  return (req, res, next) => {
    if (!req.state) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }
    if (req.state !== state) {
      return res.status(403).json({ success: false, message: "Forbidden" });
    }
    next();
  };
};
export const isActive = requireState("active");