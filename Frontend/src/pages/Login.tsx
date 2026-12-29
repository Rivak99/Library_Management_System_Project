import { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../Context";
import Credentials from "../components/Credentials";
import AuthInput from "../components/AuthInput";
import { VITE_URL } from "../config";
export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [usernameError, setUsernameError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const navigate = useNavigate();
  const { setRole } = useContext(AuthContext);

  const handleLogin = async () => {
    setUsernameError(null);
    setPasswordError(null);

    if (!username) {
      setUsernameError("Username is required");
    }
    if (!password) {
      setPasswordError("Password is required");
    }
    if (!username || !password) return;

    try {
      const response = await fetch(`${VITE_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        setPasswordError(data.message || "Wrong username or password");
        return;
      }
      // check the value of the role if true / we take it from the backend
      const role =
        data.role !== undefined && data.role !== null
          ? Number(data.role)
          : null;
      setRole(role);

      if (data.status === "active") {
        navigate(role === 0 ? "/AdminDashboard" : "/UsersDashboard");
      } else if (data.status === "suspended") {
        navigate("/Forbidden");
      }
    } catch (error) {
      console.error("Login error:", error);
      setPasswordError("Network error. Please try again.");
    }
  };

  return (
    <Credentials
      title="Welcome to Riva's Library"
      subHeader="Hope you enjoy your time !"
      footerText="Don't have an account?"
      footerLinkText="Register"
      footerLinkTo="/signup"
    >
      <AuthInput
        id="username"
        name="username"
        type="text"
        placeholder="Username"
        iconClass="fa fa-user"
        value={username}
        onChange={(value) => {
          setUsername(value);
          // clears the old error message as soon as the user starts typing a new value, so the error doesn't stay stuck on screen while they fix it.
          if (usernameError) setUsernameError(null);
        }}
        error={usernameError}
      />

      <AuthInput
        id="password"
        name="password"
        type="password"
        placeholder="Password"
        iconClass="fa fa-lock"
        value={password}
        onChange={(value) => {
          setPassword(value);
          if (passwordError) setPasswordError(null);
        }}
        error={passwordError}
      />
      <button
        type="button"
        className="mx-auto mt-1 h-7 w-24 cursor-pointer rounded-md border-none bg-[#182d47] px-3 font-serif text-xs font-bold tracking-[0.5px] text-white transition-transform duration-300 hover:scale-105 active:translate-y-[5px] sm:h-8.75 sm:w-25 sm:px-0 sm:text-[14px] sm:hover:scale-110"
        onClick={handleLogin}
      >
        Login
      </button>
    </Credentials>
  );
}
