import "./App.css";
import { AuthProvider } from "./Context";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import AdminDashboard from "./pages/AdminDashboard";
import UsersDashboard from "./pages/UsersDashboard";
import UserProfile from "./pages/UserProfile";
import ManageUsers from "./pages/ManageUsers";
import Forbidden from "./pages/Forbidden";
import AboutUs from "./pages/AboutUs";
import UsersAnnouncements from "./pages/UsersAnnouncements";
import AdminAnnouncements from "./pages/AdminAnnouncements";
import BorrowedBooks from "./pages/BorrowedBooks";
import BooksRequests from "./pages/BooksRequests";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Navigate to="/Login" />} />
          <Route path="/Login" element={<Login />} />
          <Route path="/Signup" element={<Signup />} />
          <Route path="/Forbidden" element={<Forbidden />} />
          <Route path="/AdminDashboard" element={<AdminDashboard />} />
          <Route path="/UsersDashboard" element={<UsersDashboard />} />
          <Route path="/UserProfile" element={<UserProfile />} />
          <Route path="/ManageUsers" element={<ManageUsers />} />
          <Route path="/AboutUs" element={<AboutUs />} />
          <Route path="/UsersAnnouncements" element={<UsersAnnouncements />} />
          <Route path="/AdminAnnouncements" element={<AdminAnnouncements />} />
          <Route path="/BorrowedBooks" element={<BorrowedBooks />} />
          <Route path="/BooksRequests" element={<BooksRequests />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}
