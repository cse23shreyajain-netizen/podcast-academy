"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { requestPasswordReset, resetPassword } from "../../services/authService";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import Alert from "../../components/ui/Alert";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [step, setStep] = useState("request");
  const [message, setMessage] = useState({ type: "", text: "" });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const requestCode = async (event) => {
    event.preventDefault();
    setMessage({ type: "", text: "" });
    const validationErrors = {};
    if (!/^\S+@\S+\.\S+$/.test(email)) validationErrors.email = "Enter a valid email";
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length) return;

    setSubmitting(true);
    try {
      const response = await requestPasswordReset({ email });
      setStep("reset");
      setMessage({ type: "success", text: response.data.message });
    } catch (error) {
      setMessage({ type: "error", text: error.message });
    } finally {
      setSubmitting(false);
    }
  };

  const submitReset = async (event) => {
    event.preventDefault();
    setMessage({ type: "", text: "" });
    const validationErrors = {};
    if (!/^\d{6}$/.test(code)) validationErrors.code = "Enter the 6-digit code from your email";
    if (newPassword.length < 8) validationErrors.newPassword = "Password must be at least 8 characters";
    else if (!/[A-Za-z]/.test(newPassword) || !/\d/.test(newPassword)) {
      validationErrors.newPassword = "Password needs a letter and a number";
    } else if (new TextEncoder().encode(newPassword).length > 72) {
      validationErrors.newPassword = "Password must be no more than 72 bytes";
    }
    if (confirmPassword !== newPassword) {
      validationErrors.confirmPassword = "Passwords do not match";
    }
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length) return;

    setSubmitting(true);
    try {
      const response = await resetPassword({ email, code, newPassword });
      setMessage({ type: "success", text: response.data.message });
      setTimeout(() => router.replace("/login"), 1200);
    } catch (error) {
      setMessage({
        type: "error",
        text: error.errors?.[0]?.message || error.message,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <h1 className="font-display text-3xl font-bold">Reset your password</h1>
      <p className="mt-2 text-sm text-muted">
        {step === "request"
          ? "Enter your account email and we’ll send a one-time reset code. You can request another code after one minute."
          : `Enter the code sent to ${email} and choose a new password.`}
      </p>

      {step === "request" ? (
        <form onSubmit={requestCode} noValidate className="mt-8 space-y-4">
          <Alert type={message.type || "error"}>{message.text}</Alert>
          <Input
            label="Email"
            id="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            error={errors.email}
          />
          <Button type="submit" loading={submitting} className="w-full">
            Send reset code
          </Button>
        </form>
      ) : (
        <form onSubmit={submitReset} noValidate className="mt-8 space-y-4">
          <Alert type={message.type || "error"}>{message.text}</Alert>
          <Input
            label="6-digit reset code"
            id="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            value={code}
            onChange={(event) => setCode(event.target.value)}
            error={errors.code}
          />
          <Input
            label="New password"
            id="newPassword"
            type="password"
            autoComplete="new-password"
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
            error={errors.newPassword}
          />
          <Input
            label="Confirm new password"
            id="confirmPassword"
            type="password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            error={errors.confirmPassword}
          />
          <Button type="submit" loading={submitting} className="w-full">
            Reset password
          </Button>
          <button
            type="button"
            className="w-full text-sm font-semibold underline"
            onClick={() => {
              setStep("request");
              setMessage({ type: "", text: "" });
              setErrors({});
            }}
          >
            Use a different email
          </button>
        </form>
      )}

      <p className="mt-6 text-center text-sm">
        <Link href="/login" className="font-semibold underline">Back to login</Link>
      </p>
    </div>
  );
}
