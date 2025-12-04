import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useParams } from "react-router-dom";
import { useAuthStore } from "@/store/authStore";
import { LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function ResetPasswordPage() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const { token } = useParams();
  const { resetPassword, message } = useAuthStore();
  const navigate = useNavigate();
  
  async function onSubmit(e) {
    e.preventDefault();
    if (password !== confirmPassword) {
      alert("Passwords do not match");
      return;
    }
    await resetPassword(token, password);
  }
  const logout = useAuthStore((state) => state.logout);
 const handleLogout = async () => {
    try {
      await logout(); 
      navigate("/login"); 
    } catch (error) {
      console.error("Logout failed", error);
    }
  };
  
  return (
    <Card className="card">
      <CardHeader className="card-header">
        <CardTitle className="card-title">Reset Password</CardTitle>
        <CardDescription className="card-description">
          Enter your new password.
        </CardDescription>
      </CardHeader>
      <CardContent className="card-content">
        <form onSubmit={onSubmit} className="form-space">
          <Input
            placeholder="Enter your password"
            type="password"
            value={password}
            className="input-wrapper"
            onChange={(e) => setPassword(e.target.value)}
          />
          <Input
            placeholder="Confirm password"
            type="password"
            className="input-wrapper"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
          {message && <p className="success-message">{message}</p>}
          <Button type="submit" className="button-full">
            Reset Password
          </Button>
        </form>
      </CardContent>
      <CardFooter className="card-footer">
        <Button variant="link" className="button-link" onClick={() => {handleLogout()}}>
          Back to Login
        </Button>
      </CardFooter>
    </Card>
  );
}
