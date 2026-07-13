import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { ChevronLeft, LogOut, Terminal, User } from "lucide-react";

export const Header = ({ backTo }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <header className="border-b border-border bg-card/80 backdrop-blur-md sticky top-0 z-50 px-6 py-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        
        {/* Left Side: Go Back Button */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => {
              if (backTo) {
                navigate(backTo);
              } else {
                navigate(-1);
              }
            }}
            className="flex items-center gap-1.5 text-xs font-mono-data text-muted-foreground hover:text-primary transition-colors border border-border hover:border-primary/30 px-3 py-1.5"
            data-testid="header-back-btn"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            GO BACK
          </button>
        </div>

        {/* Center Name when back button is active */}
        {backTo && (
          <div className="hidden sm:block">
            <span className="font-heading font-black text-xs tracking-widest text-muted-foreground uppercase">
              SECURE COMMAND LAYER
            </span>
          </div>
        )}

        {/* Right Side: Profile & Logout */}
        {user && (
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2.5">
              {user.picture ? (
                <img
                  src={user.picture}
                  alt={user.name || "User"}
                  className="w-7 h-7 rounded-none border border-border"
                />
              ) : (
                <div className="w-7 h-7 bg-secondary border border-border flex items-center justify-center">
                  <User className="w-4 h-4 text-muted-foreground" />
                </div>
              )}
              <div className="hidden md:block text-left">
                <p className="text-xs font-heading font-bold leading-none">{user.name || "Forensic Agent"}</p>
                <p className="font-mono-data text-[9px] text-muted-foreground leading-none mt-1">{user.email}</p>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="p-1.5 text-muted-foreground hover:text-destructive hover:border-destructive/30 border border-border transition-colors"
              title="Logout Session"
              data-testid="logout-btn"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        )}

      </div>
    </header>
  );
};
