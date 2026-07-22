import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { loginUser, clearMessages } from "../features/authSlice";
import { Cpu, Mail, Lock, AlertTriangle, Loader2 } from "lucide-react";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  
  const { loading, error, isAuthenticated, successMessage } = useSelector(
    (state) => state.auth
  );

  // Parse redirect location
  const from = location.state?.from?.pathname || "/";
  const params = new URLSearchParams(location.search);
  const sessionExpired = params.get("session_expired") === "true";

  useEffect(() => {
    dispatch(clearMessages());
  }, [dispatch]);

  useEffect(() => {
    if (isAuthenticated) {
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, from]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email || !password) return;
    dispatch(loginUser({ email, password }));
  };

  return (
    <div className="flex min-h-screen w-screen items-center justify-center bg-[#0b0f19] px-4 py-12">
      <div className="w-full max-w-md animate-fade-in">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-500/10 border border-primary-500/20 text-primary-500 mb-3">
            <Cpu className="h-7 w-7" />
          </div>
          <h2 className="text-3xl font-extrabold text-white tracking-tight">DocIntel AI</h2>
          <p className="text-sm text-slate-400 mt-1.5">Document Intelligence Platform</p>
        </div>

        {/* Form Container */}
        <div className="glass-panel rounded-2xl p-8 shadow-2xl border border-white/5">
          <h3 className="text-xl font-semibold text-white mb-6">Sign In</h3>

          {/* Feedback Messages */}
          {error && (
            <div className="flex items-center gap-3 rounded-lg bg-red-500/10 border border-red-500/20 p-3.5 text-xs text-red-400 mb-5">
              <AlertTriangle className="h-4.5 w-4.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {successMessage && (
            <div className="flex items-center gap-3 rounded-lg bg-green-500/10 border border-green-500/20 p-3.5 text-xs text-green-400 mb-5">
              <span>{successMessage}</span>
            </div>
          )}

          {sessionExpired && !error && (
            <div className="flex items-center gap-3 rounded-lg bg-amber-500/10 border border-amber-500/20 p-3.5 text-xs text-amber-400 mb-5">
              <AlertTriangle className="h-4.5 w-4.5 shrink-0" />
              <span>Your session has expired. Please log in again.</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email Field */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Email Address</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-500">
                  <Mail className="h-4.5 w-4.5" />
                </span>
                <input
                  type="email"
                  required
                  placeholder="name@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input-field w-full pl-10"
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Password</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-500">
                  <Lock className="h-4.5 w-4.5" />
                </span>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-field w-full pl-10"
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full flex items-center justify-center gap-2 py-3 mt-2"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4.5 w-4.5 animate-spin" />
                  <span>Signing In...</span>
                </>
              ) : (
                <span>Sign In</span>
              )}
            </button>
          </form>

          {/* Registration Redirect */}
          <div className="text-center mt-6">
            <p className="text-xs text-slate-400">
              Don&apos;t have an account?{" "}
              <Link
                to="/register"
                className="font-semibold text-primary-400 hover:text-primary-300 transition"
              >
                Create Account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
