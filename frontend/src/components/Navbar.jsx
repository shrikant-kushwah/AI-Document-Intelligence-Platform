import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { logout } from "../features/authSlice";
import { Menu, LogOut, User, Cpu } from "lucide-react";

const Navbar = ({ setSidebarOpen }) => {
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
  };

  return (
    <>
      <header className="sticky top-0 z-40 flex h-16 w-full items-center justify-between border-b border-white/5 bg-[#0b0f19]/60 px-4 backdrop-blur-md md:px-8">
        {/* Mobile Toggle & Logo */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => setSidebarOpen(true)}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/5 hover:text-white lg:hidden"
          >
            <Menu className="h-6 w-6" />
          </button>
          <div className="flex items-center gap-2 lg:hidden">
            <Cpu className="h-6 w-6 text-primary-500" />
            <span className="font-semibold text-white">AI DocIntel</span>
          </div>
        </div>

        {/* Center/Welcome info on Desktop */}
        <div className="hidden lg:block">
          <h1 className="text-sm font-medium text-slate-400">
            Welcome back, <span className="text-white">{user?.email || "User"}</span>
          </h1>
        </div>

        {/* User profile actions */}
        <div className="flex items-center gap-4">
          {/* User Role Badge */}
          {user?.role && (
            <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wider ${
              user.role === "admin" 
                ? "bg-red-500/10 text-red-400 border border-red-500/20" 
                : "bg-primary-500/10 text-primary-400 border border-primary-500/20"
            }`}>
              {user.role}
            </span>
          )}

          {/* Profile Page button */}
          <button
            onClick={() => navigate("/profile")}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-slate-300 transition hover:bg-white/10 hover:text-white"
            title="Profile Settings"
          >
            <User className="h-4.5 w-4.5" />
          </button>

          {/* Logout button */}
          <button
            onClick={() => setLogoutModalOpen(true)}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-red-500/15 bg-red-500/5 text-red-400 transition hover:bg-red-500/20 hover:text-red-300"
            title="Sign Out"
          >
            <LogOut className="h-4.5 w-4.5" />
          </button>
        </div>
      </header>

      {/* Logout Confirmation Modal */}
      {logoutModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
          <div className="glass-panel w-full max-w-md rounded-2xl p-6 shadow-2xl border border-white/10 animate-fade-in text-left">
            <h3 className="text-lg font-bold text-white mb-2">Confirm Sign Out</h3>
            <p className="text-sm text-slate-400 mb-6 leading-relaxed font-normal">
              Are you sure you want to sign out of your account? You will need to enter your credentials to log back in.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setLogoutModalOpen(false)}
                className="btn-secondary py-2 px-4 text-xs font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleLogout}
                className="bg-red-600 hover:bg-red-500 text-white rounded-lg py-2 px-4 text-xs font-semibold shadow-md shadow-red-600/10 transition"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;
