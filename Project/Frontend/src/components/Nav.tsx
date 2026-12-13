import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../Context";
import { useContext, useEffect, useState } from "react";

const SIDEBAR_COLLAPSED_KEY = "collapsed";
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

export default function Nav() {
  const { role, setRole } = useContext(AuthContext);
  const navigate = useNavigate();

  const [isCollapsed, setIsCollapsed] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(SIDEBAR_COLLAPSED_KEY);
      if (saved !== null) return saved === "true";
      return typeof window !== "undefined" ? window.innerWidth < 768 : false;
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(SIDEBAR_COLLAPSED_KEY, String(isCollapsed));
    } catch {}
  }, [isCollapsed]);

  const handleLogout = async () => {
    try {
      await fetch(`${API_URL}/api/auth/logout`, {
        method: "POST",
        credentials: "include",
      });
    } catch (err) {
      console.error("Logout error:", err);
    } finally {
      setRole(null);
      navigate("/Login");
    }
  };

  const linkClass = isCollapsed
    ? "flex items-center justify-center w-9 h-9 p-0 rounded-[6px] font-medium text-xs sm:text-[14px] leading-none text-white no-underline cursor-pointer whitespace-nowrap transition-colors duration-200 ease-in-out hover:text-[rgba(18,0,121,0.863)] hover:bg-[#f1eded] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[rgba(18,0,121,0.863)] focus-visible:outline-offset-2"
    : "grid grid-cols-[18px_1fr] sm:grid-cols-[20px_1fr] items-center p-1.5 sm:p-1 gap-3 sm:gap-[16px] min-h-[40px] w-auto rounded-[6px] font-medium text-xs sm:text-[14px] leading-none text-white no-underline cursor-pointer whitespace-nowrap transition-colors duration-200 ease-in-out hover:text-[rgba(18,0,121,0.863)] hover:bg-[#f1eded] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[rgba(18,0,121,0.863)] focus-visible:outline-offset-2";

  const labelTextClass = `text-sm sm:text-[18px] transition-opacity duration-180 ease-in-out ${
    isCollapsed
      ? "opacity-0 w-0 overflow-hidden delay-0"
      : "opacity-100 delay-120"
  }`;

  const iconClass = "text-base sm:text-[22px] leading-none";

  return (
    <aside
      className={`sticky top-0 flex flex-col ${
        isCollapsed ? "gap-4 items-center" : "gap-[2px]"
      } bg-[#2c4b7c] py-3 px-2 sm:py-4 sm:px-[10px] min-h-dvh shrink-0 self-stretch box-border overflow-x-hidden font-sans transition-[width] duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] ${
        isCollapsed
          ? "w-[52px] sm:w-[68px]"
          : "w-[195px] sm:w-[240px] md:w-[280px]"
      }`}
    >
      <input
        type="checkbox"
        id="sbl09-c"
        className="peer absolute opacity-0 w-px h-px pointer-events-none"
        checked={isCollapsed}
        onChange={(e) => setIsCollapsed(e.target.checked)}
      />

      <label
        htmlFor="sbl09-c"
        className={
          isCollapsed
            ? "flex items-center justify-center w-9 h-9 p-0 rounded-[10px] font-medium text-[14px] leading-none text-[#f1eeee]/87 no-underline cursor-pointer whitespace-nowrap transition-colors duration-200 ease-in-out mt-0 hover:text-[rgba(18,0,121,0.863)] hover:bg-[#f1eded] peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-[rgba(18,0,121,0.863)] peer-focus-visible:outline-offset-2"
            : "grid grid-cols-[18px_1fr] sm:grid-cols-[20px_1fr] items-center min-h-[36px] sm:min-h-[38px] w-full sm:w-[50px] px-2.5 sm:px-[14px] rounded-[10px] font-medium text-[14px] leading-none text-[#f1eeee]/87 no-underline cursor-pointer whitespace-nowrap transition-colors duration-200 ease-in-out mt-0 hover:text-[rgba(18,0,121,0.863)] hover:bg-[#f1eded] peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-[rgba(18,0,121,0.863)] peer-focus-visible:outline-offset-2"
        }
      >
        <i
          className={`fa fa-bars ${iconClass} transition-transform duration-200 ${
            isCollapsed ? "rotate-180" : ""
          }`}
        ></i>
        <span className={labelTextClass}></span>
      </label>

      {!isCollapsed && (
        <div className="flex justify-center">
          <img
            className="w-[125px] h-[94px] sm:w-[200px] sm:h-[150px] mt-1 sm:mt-[-20px] object-contain"
            src="/logo4.png"
            alt="Library Logo"
          />
        </div>
      )}

      <nav
        className={`flex flex-col flex-1 ${
          isCollapsed ? "gap-5 mt-10 items-center" : "gap-2 sm:gap-[10px]"
        }`}
        aria-label="Main"
      >
        {role === 1 && (
          <>
            <Link to="/UsersDashboard" className={linkClass}>
              <i className={`fa fa-dashboard ${iconClass}`}></i>
              <span className={labelTextClass}>Dashboard</span>
            </Link>
            <Link to="/BorrowedBooks" className={linkClass}>
              <i className={`fa fa-book ${iconClass}`}></i>
              <span className={labelTextClass}>Borrowed books</span>
            </Link>
            <Link to="/UserProfile" className={linkClass}>
              <i className={`fa fa-users ${iconClass}`}></i>
              <span className={labelTextClass}>My Profile</span>
            </Link>
            <Link to="/UsersAnnouncements" className={linkClass}>
              <i className={`fa fa-bell ${iconClass}`}></i>
              <span className={labelTextClass}>Announcements</span>
            </Link>
          </>
        )}

        {role === 0 && (
          <>
            <Link to="/AdminDashboard" className={linkClass}>
              <i className={`fa fa-dashboard ${iconClass}`}></i>
              <span className={labelTextClass}>Dashboard</span>
            </Link>
            <Link to="/BooksRequests" className={linkClass}>
              <i className={`fa fa-book ${iconClass}`}></i>
              <span className={labelTextClass}>Books Requests</span>
            </Link>
            <Link to="/ManageUsers" className={linkClass}>
              <i className={`fa fa-users ${iconClass}`}></i>
              <span className={labelTextClass}>Manage users</span>
            </Link>
            <Link to="/AdminAnnouncements" className={linkClass}>
              <i className={`fa fa-bell ${iconClass}`}></i>
              <span className={labelTextClass}>Announcements</span>
            </Link>
          </>
        )}

        <Link to="/AboutUs" className={linkClass}>
          <i className={`fa fa-info-circle ${iconClass}`}></i>
          <span className={labelTextClass}>About us</span>
        </Link>

        <footer className="mt-auto">
          <Link to="/Login" onClick={handleLogout} className={linkClass}>
            <i className={`fa fa-sign-out ${iconClass}`}></i>
            <span className={labelTextClass}>Logout</span>
          </Link>
        </footer>
      </nav>
    </aside>
  );
}
