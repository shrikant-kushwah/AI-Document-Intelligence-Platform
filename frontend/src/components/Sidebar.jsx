import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { LayoutDashboard, UploadCloud, FileText, Settings, Cpu, X } from "lucide-react";

const Sidebar = ({ isOpen, setIsOpen }) => {
  const navigate = useNavigate();

  const menuItems = [
    { name: "Dashboard", path: "/", icon: LayoutDashboard },
    { name: "Upload File", path: "/upload", icon: UploadCloud },
    { name: "Documents", path: "/documents", icon: FileText },
    { name: "Profile & Settings", path: "/profile", icon: Settings },
  ];

  return (
    <>
      {/* Mobile Drawer Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-white/5 bg-[#0b0f19] px-5 py-6 transition-transform duration-300 lg:static lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div
            onClick={() => {
              navigate("/");
              setIsOpen(false);
            }}
            className="flex cursor-pointer items-center gap-3"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-500/10 border border-primary-500/20 text-primary-500">
              <Cpu className="h-6 w-6" />
            </div>
            <div>
              <h2 className="font-bold text-white tracking-wide">DocIntel AI</h2>
              <p className="text-[10px] font-medium text-slate-500 uppercase tracking-widest">SaaS PLATFORM</p>
            </div>
          </div>
          {/* Close button on Mobile */}
          <button
            onClick={() => setIsOpen(false)}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/5 hover:text-white lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 space-y-1.5">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.name}
                to={item.path}
                onClick={() => setIsOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3.5 rounded-xl px-4 py-3 text-sm font-medium transition duration-200 ${
                    isActive
                      ? "bg-primary-500 text-white shadow-md shadow-primary-500/20"
                      : "text-slate-400 hover:bg-white/5 hover:text-white"
                  }`
                }
              >
                <Icon className="h-5 w-5" />
                {item.name}
              </NavLink>
            );
          })}
        </nav>

        {/* Footer info */}
        <div className="border-t border-white/5 pt-4 text-center">
          <p className="text-[11px] text-slate-500 font-medium">&copy; 2026 AI DocIntel Platform</p>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
