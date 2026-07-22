import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { changePassword, clearMessages } from "../features/authSlice";
import { User, Lock, CheckCircle2, AlertTriangle, Loader2 } from "lucide-react";

const Profile = () => {
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [localError, setLocalError] = useState("");

  const dispatch = useDispatch();
  const { user, loading, error, successMessage } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(clearMessages());
  }, [dispatch]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setLocalError("");

    if (!oldPassword || !newPassword || !confirmPassword) {
      setLocalError("All fields are required.");
      return;
    }

    if (newPassword.length < 6) {
      setLocalError("New password must be at least 6 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setLocalError("Confirm password does not match new password.");
      return;
    }

    dispatch(changePassword({ old_password: oldPassword, new_password: newPassword }));
    
    // Clear inputs
    setOldPassword("");
    setNewPassword("");
    setConfirmPassword("");
  };

  return (
    <div className="space-y-8 max-w-4xl">
      {/* Title Header */}
      <div>
        <h2 className="text-3xl font-bold text-white tracking-tight">Profile & Settings</h2>
        <p className="text-slate-400 text-sm mt-1">
          Manage your account profile configuration, check user permissions, and update password parameters.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {/* User Card */}
        <div className="glass-panel rounded-2xl p-6 border border-white/5 flex flex-col items-center justify-center text-center shadow-lg h-fit">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary-500/10 border border-primary-500/20 text-primary-500 mb-4">
            <User className="h-8 w-8" />
          </div>
          <h3 className="font-bold text-white text-lg">{user?.email || "User Profile"}</h3>
          <p className="text-xs text-slate-500 mt-1 uppercase tracking-widest font-semibold">{user?.role || "user"}</p>
          
          <div className="w-full mt-6 border-t border-white/5 pt-4 text-left text-xs space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-500">Account Status:</span>
              <span className="text-green-400 font-semibold">Active</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Security Clearance:</span>
              <span className="text-primary-400 font-semibold uppercase">{user?.role}</span>
            </div>
          </div>
        </div>

        {/* Change Password Form */}
        <div className="glass-panel rounded-2xl p-6 border border-white/5 shadow-lg md:col-span-2">
          <h3 className="text-lg font-bold text-white mb-6">Change Password</h3>

          {/* Feedback messages */}
          {(localError || error) && (
            <div className="flex items-center gap-3 rounded-lg bg-red-500/10 border border-red-500/20 p-4 text-xs text-red-400 mb-6">
              <AlertTriangle className="h-5 w-5 shrink-0" />
              <span>{localError || error}</span>
            </div>
          )}

          {successMessage && (
            <div className="flex items-center gap-3 rounded-lg bg-green-500/10 border border-green-500/20 p-4 text-xs text-green-400 mb-6">
              <CheckCircle2 className="h-5 w-5 shrink-0" />
              <span>{successMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Old Password */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Current Password</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-500">
                  <Lock className="h-4.5 w-4.5" />
                </span>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  className="input-field w-full pl-10"
                />
              </div>
            </div>

            {/* New Password */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">New Password</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-500">
                  <Lock className="h-4.5 w-4.5" />
                </span>
                <input
                  type="password"
                  required
                  placeholder="At least 6 characters"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="input-field w-full pl-10"
                />
              </div>
            </div>

            {/* Confirm New Password */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Confirm New Password</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-500">
                  <Lock className="h-4.5 w-4.5" />
                </span>
                <input
                  type="password"
                  required
                  placeholder="Re-enter new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="input-field w-full pl-10"
                />
              </div>
            </div>

            {/* Action Submit */}
            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full flex items-center justify-center gap-2 py-3 mt-4"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4.5 w-4.5 animate-spin" />
                  <span>Updating Password...</span>
                </>
              ) : (
                <span>Update Password</span>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Profile;
