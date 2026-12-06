import "./Nav.css";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../Context";
import { useContext, useEffect, useState } from "react";

const SIDEBAR_COLLAPSED_KEY = "sbl09_collapsed";

export default function Nav() {
  const { role, setRole } = useContext(AuthContext);
  const navigate = useNavigate();

  const [isCollapsed, setIsCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem(SIDEBAR_COLLAPSED_KEY) === "true";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(SIDEBAR_COLLAPSED_KEY, String(isCollapsed));
    } catch {
      // ignore storage errors
    }
  }, [isCollapsed]);

  const handleLogout = async () => {
    try {
      await fetch("http://localhost:4000/api/auth/logout", {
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

  return (
    <aside className="sbl-09__rail">
      <input
        type="checkbox"
        id="sbl09-c"
        className="sbl-09__state"
        checked={isCollapsed}
        onChange={(e) => setIsCollapsed(e.target.checked)}
      />
      <label htmlFor="sbl09-c" className="sbl-09__fold w-[50px]">
        <i className="fa fa-bars"></i>
        <span className="sbl-09__txt"></span>
      </label>
      <div className="sbl-09__brand">
        <span className="sbl-09__word">
          <img
            className="w-[200px] h-[150px] mt-[-20px]"
            src="../public/logo4.png"
            alt="Library Logo"
          />
        </span>
      </div>
      <nav className="sbl-09__nav" aria-label="Main">
        {role === 1 && (
          <>
            <Link to="/UsersDashboard">
              <i className="fa fa-dashboard"></i>
              <span className="sbl-09__txt">Dashboard</span>
            </Link>
            <Link to="/BorrowedBooks">
              <i className="fa fa-book"></i>
              <span className="sbl-09__txt">Borrowed books</span>
            </Link>
            <Link to="/UserProfile">
              <i className="fa fa-users"></i>
              <span className="sbl-09__txt">My Profile</span>
            </Link>
            <Link to="/UsersAnnouncements">
              <i className="fa fa-bell"></i>
              <span className="sbl-09__txt">Announcements</span>
            </Link>
          </>
        )}

        {role === 0 && (
          <>
            <Link to="/AdminDashboard">
              <i className="fa fa-dashboard"></i>
              <span className="sbl-09__txt">Dashboard</span>
            </Link>
            <Link to="/BooksRequests">
              <i className="fa fa-book"></i>
              <span className="sbl-09__txt">Books Requests</span>
            </Link>
            <Link to="/ManageUsers">
              <i className="fa fa-users"></i>
              <span className="sbl-09__txt">Manage users</span>
            </Link>
            <Link to="/AdminAnnouncements">
              <i className="fa fa-bell"></i>
              <span className="sbl-09__txt">Announcements</span>
            </Link>
          </>
        )}

        <Link to="/AboutUs">
          <i className="fa fa-info-circle"></i>
          <span className="sbl-09__txt">About us</span>
        </Link>
        <footer className="sbl-09__logout">
          <Link to="/Login" onClick={handleLogout}>
            <i className="fa fa-sign-out"></i>
            <span className="sbl-09__txt">Logout</span>
          </Link>
        </footer>
      </nav>
    </aside>
  );
}
