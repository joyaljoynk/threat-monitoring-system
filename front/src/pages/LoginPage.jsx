import { useState } from "react";
import { motion } from "framer-motion";
import { Mail, Lock } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useAuthStore } from "@/store/authStore";
import { useNavigate } from "react-router-dom";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { login, user, checkAuth } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
  e.preventDefault();

  
  const result = await login(email, password);

// If verification required, redirect
  if (result && result.requiresVerification) {
    navigate("/verify-email");
    return;
  }

  //refresh user info from backend
  await checkAuth();

  //redirect based on updated user
  if (!user) return; // still null -> login failed

  switch (user.role) {
    case "admin":
      navigate("/admin-dashboard");
      break;
    case "user":
      navigate("/user-dashboard");
      break;
    case "customer":
      navigate("/customer-dashboard");
      break;
    case "supervisor":
      navigate("/supervisor-dashboard");
      break;
    case "staff":
      navigate("/staff-dashboard");
      break;
    default:
      navigate("/"); // fallback
  }
};

  const inputVariants = {
    focus: { scale: 1.05, transition: { duration: 0.3 } },
  };

  return (
    <div className="login-container">
      <motion.div
        initial={{ opacity: 0, y: -50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="login-card"
      >
        <h1>Login</h1>
        <form onSubmit={handleSubmit} className="login-form">
          <div>
            <Label htmlFor="email">Email</Label>
            <motion.div whileFocus="focus" variants={inputVariants}>
              <div className="input-wrapper">
                <Mail className="input-icon" size={18} />
                <Input
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input-with-icon"
                  required
                />
              </div>
            </motion.div>
          </div>

          <div>
            <Label htmlFor="password">Password</Label>
            <motion.div whileFocus="focus" variants={inputVariants}>
              <div className="input-wrapper">
                <Lock className="input-icon" size={18} />
                <Input
                  id="password"
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-with-icon"
                  required
                />
              </div>
            </motion.div>
          </div>

          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Button type="submit" className="button-full">
              Login
            </Button>
          </motion.div>
        </form>
      </motion.div>
    </div>
  );
}
