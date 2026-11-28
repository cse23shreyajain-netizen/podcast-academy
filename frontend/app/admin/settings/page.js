"use client";

import { useState } from "react";
import { changePassword } from "../../../services/userService";
import Alert from "../../../components/ui/Alert";
import Button from "../../../components/ui/Button";
import Input from "../../../components/ui/Input";

const emptyPassword = {
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
};

export default function AdminSettingsPage() {
  const [password, setPassword] = useState(emptyPassword);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState({ type: "", text: "" });
  const [saving, setSaving] = useState(false);

  const updatePassword = async (event) => {
    event.preventDefault();
    setMessage({ type: "", text: "" });

    const validationErrors = {};
    if (!password.currentPassword) {
      validationErrors.currentPassword = "Current password is required";
    }
    if (password.newPassword.length < 8) {
      validationErrors.newPassword = "Password must be at least 8 characters";
    } else if (!/[A-Za-z]/.test(password.newPassword) || !/\d/.test(password.newPassword)) {
      validationErrors.newPassword = "Password needs a letter and a number";
    }
    if (password.confirmPassword !== password.newPassword) {
      validationErrors.confirmPassword = "Passwords do not match";
    }

    setErrors(validationErrors);
    if (Object.keys(validationErrors).length) return;

    setSaving(true);
    try {
      await changePassword({
        currentPassword: password.currentPassword,
        newPassword: password.newPassword,
      });
      setPassword(emptyPassword);
      setErrors({});
      setMessage({ type: "success", text: "Password updated." });
    } catch (error) {
      setMessage({
        type: "error",
        text: error.errors?.[0]?.message || error.message,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-xl">
      <h1 className="font-display text-3xl font-bold">Admin settings</h1>
      <section className="mt-6 rounded-xl border border-ink/10 bg-white p-6">
        <h2 className="font-display text-lg font-semibold">Change password</h2>
        <form onSubmit={updatePassword} noValidate className="mt-4 space-y-4">
          <Alert type={message.type || "error"}>{message.text}</Alert>
          <Input
            label="Current password"
            id="currentPassword"
            type="password"
            autoComplete="current-password"
            value={password.currentPassword}
            onChange={(event) =>
              setPassword({ ...password, currentPassword: event.target.value })
            }
            error={errors.currentPassword}
          />
          <Input
            label="New password"
            id="newPassword"
            type="password"
            autoComplete="new-password"
            value={password.newPassword}
            onChange={(event) =>
              setPassword({ ...password, newPassword: event.target.value })
            }
            error={errors.newPassword}
          />
          <Input
            label="Confirm new password"
            id="confirmPassword"
            type="password"
            autoComplete="new-password"
            value={password.confirmPassword}
            onChange={(event) =>
              setPassword({ ...password, confirmPassword: event.target.value })
            }
            error={errors.confirmPassword}
          />
          <Button type="submit" loading={saving}>
            Update password
          </Button>
        </form>
      </section>
    </div>
  );
}
