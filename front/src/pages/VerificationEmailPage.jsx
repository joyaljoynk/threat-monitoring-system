import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/store/authStore";
import { useToast } from "@/hooks/use-toast";

export default function VerificationEmailPage() {
  const [value, setValue] = useState("");
  const navigate = useNavigate();
  const location = useLocation();
  const { verifyEmail, isLoading, error, user } = useAuthStore();
  const { toast } = useToast();

  const handleSubmit = async () => {
    await verifyEmail(value);

    if (error) {
      toast({
        title: "Verification Failed",
        description: error,
        variant: "destructive",
      });
      return;
    }

    toast({
      title: "Email Verified",
      description: "Your email has been verified successfully",
    });

    // Redirect based on role
    switch (user?.role) {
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
        navigate("/");
    }
  };

  return (
    <div className="verification-container flex flex-col items-center justify-center gap-6 p-6">
      <h2 className="text-xl font-semibold">Verify Your Email</h2>
      <p className="text-sm text-gray-500 mb-2">
        Enter the 6-digit code sent to your email.
      </p>

      <InputOTP maxLength={6} value={value} onChange={setValue}>
        <InputOTPGroup>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <InputOTPSlot key={i} index={i} />
          ))}
        </InputOTPGroup>
      </InputOTP>

      <Button
        onClick={handleSubmit}
        disabled={isLoading || value.length !== 6}
        className="w-full"
      >
        {isLoading ? "Verifying..." : "Verify Email Now"}
      </Button>
    </div>
  );
}
