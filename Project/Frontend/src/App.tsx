import "./App.css";
import { AuthProvider } from "./Context";
import Login from "./Login";
import Signup from "./Signup";
import AdminDashboard from "./AdminDashboard";
import UsersDashboard from "./UsersDashboard";
import UserProfile from "./UserProfile";
import ManageUsers from "./ManageUsers";
import Forbidden from "./Forbidden";
import AboutUs from "./AboutUs";
import UsersAnnouncements from "./UsersAnnouncements";
import AdminAnnouncements from "./AdminAnnouncements";
import BorrowedBooks from "./BorrowedBooks";
import BooksRequests from "./BooksRequests";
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
