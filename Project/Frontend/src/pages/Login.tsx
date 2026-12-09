import { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../Context";

import Credentials from "../components/Credentials";
import AuthInput from "../components/AuthInput";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [usernameError, setUsernameError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const navigate = useNavigate();
  const { setRole } = useContext(AuthContext);

  const handleUsernameChange = (value: string) => {
    setUsername(value);
    if (usernameError) setUsernameError(null);
  };

  const handlePasswordChange = (value: string) => {
    setPassword(value);
    if (passwordError) setPasswordError(null);
  };

  const handleLogin = async () => {
    let hasError = false;

    if (!username) {
      setUsernameError("Username is required");
      hasError = true;
    } else {
      setUsernameError(null);
    }

    if (!password) {
      setPasswordError("Password is required");
      hasError = true;
    } else {
      setPasswordError(null);
    }

    if (hasError) return;

    setPasswordError(null);

    try {
      const response = await fetch("http://localhost:4000/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          username: username,
          password,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        setPasswordError(data.message || "Wrong username or password");
        return;
      }

      const account_status = data.status;
      const role = Number(data.role);
      setRole(
        data?.role !== undefined && data?.role !== null
          ? Number(data.role)
          : null,
      );

      if (account_status == "active") {
        if (role === 0) {
          navigate("/AdminDashboard");
        } else if (role === 1) {
          navigate("/UsersDashboard");
        } else {
          navigate("/UsersDashboard");
        }
      } else if (account_status == "suspended") {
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
        onChange={handleUsernameChange}
        error={usernameError}
      />

      <AuthInput
        id="password"
        name="password"
        type="password"
        placeholder="Password"
        iconClass="fa fa-lock"
        value={password}
        onChange={handlePasswordChange}
        error={passwordError}
      />

      <button
        type="button"
        className="h-[35px] w-[100px] cursor-pointer rounded-[6px] border-none bg-[#182d47] font-serif text-[16px] font-bold tracking-[0.5px] text-white transition-transform duration-300 hover:scale-110 active:translate-y-[5px]"
        onClick={handleLogin}
      >
        Login
      </button>
    </Credentials>
  );
}
