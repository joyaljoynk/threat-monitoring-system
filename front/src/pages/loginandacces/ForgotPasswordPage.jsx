import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useAuthStore } from "@/store/authStore";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const { forgotPassword, message } = useAuthStore();
  const navigate = useNavigate();
  async function onSubmit(e) {
    e.preventDefault();
    await forgotPassword(email);
  }

  return (
    <Card className="card">
      <CardHeader className="card-header">
        <CardTitle className="card-title">Forgot Password</CardTitle>
        <CardDescription className="card-description">
          Enter your email to reset your password.
        </CardDescription>
      </CardHeader>
      <CardContent className="card-content">
        <form onSubmit={onSubmit} className="form-space">
          <Input
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="input-wrapper"
          />
          <button type="submit" className="button-full">
            Reset Password
          </button>
        </form>
      </CardContent>
      <CardFooter className="card-footer">
        {message && <p className="success-message">{message}</p>}
        <button variant="link" className="button-link" onClick={() => navigate("/login")}>
          Back  
        </button>
      </CardFooter>
    </Card>
  );
}
