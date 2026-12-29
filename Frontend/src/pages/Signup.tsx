import { useState } from "react";
import Credentials from "../components/Credentials";
import AuthInput from "../components/AuthInput";
import { VITE_URL } from "../config";
export default function Signup() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [usernameError, setUsernameError] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSignup = async () => {
    setSuccess(null);
    setUsernameError(null);
    setEmailError(null);
    setPasswordError(null);

    let hasError = false;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!username) {
      setUsernameError("Username is required");
      hasError = true;
    } else if (username.length < 3) {
      setUsernameError("Username must be at least 3 characters");
      hasError = true;
    } else if (username.length > 20) {
      setUsernameError("Username must be 20 characters max");
      hasError = true;
    }

    if (!email) {
      setEmailError("Email is required");
      hasError = true;
    } else if (!emailRegex.test(email)) {
      setEmailError("Please enter a valid email address");
      hasError = true;
    } else if (email.length < 10) {
      setEmailError("Email must be at least 10 characters");
      hasError = true;
    } else if (email.length > 30) {
      setEmailError("Email must be 30 characters max");
      hasError = true;
    }

    if (!password) {
      setPasswordError("Password is required");
      hasError = true;
    } else if (password.length < 5) {
      setPasswordError("Password must be at least 5 characters");
      hasError = true;
    } else if (password.length > 15) {
      setPasswordError("Password must be 15 characters max");
      hasError = true;
    }
    // if there is an error the code stops here and don't send the request
    if (hasError) return;

    try {
      const response = await fetch(`${VITE_URL}/api/auth/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        const message = (
          data.message ||
          data.error ||
          "Failed to create account"
        ).toLowerCase();
        // check the conditions to know if isDuplicate is true or false
        const isDuplicate =
          response.status === 409 ||
          data.code === "ER_DUP_ENTRY" ||
          message.includes("duplicate") ||
          message.includes("already") ||
          message.includes("taken") ||
          message.includes("exists");

        if (data.field === "username" || message.includes("username")) {
          setUsernameError(
            isDuplicate
              ? "username is taken"
              : data.message || data.error || "Failed to create account",
          );
        } else {
          setEmailError(
            isDuplicate
              ? "email is taken"
              : data.message || data.error || "Failed to create account",
          );
        }
        return;
      }

      setSuccess("Account created successfully!");
      setUsername("");
      setEmail("");
      setPassword("");
    } catch (err) {
      setEmailError(
        err instanceof Error ? err.message : "Something went wrong",
      );
    }
  };

  return (
    <Credentials
      title="Welcome to Riva's Library"
      subHeader="Hope you enjoy your time !"
      footerText="Already have an account?"
      footerLinkText="Login"
      footerLinkTo="/login"
    >
      <AuthInput
        id="username"
        name="username"
        type="text"
        placeholder="Username"
        iconClass="fa fa-user"
        value={username}
        onChange={(val) => {
          setUsername(val);
          if (usernameError) setUsernameError(null);
        }}
        error={usernameError}
      />
      <AuthInput
        id="email"
        name="email"
        type="email"
        placeholder="Email"
        iconClass="fa fa-envelope"
        value={email}
        onChange={(val) => {
          setEmail(val);
          if (emailError) setEmailError(null);
        }}
        error={emailError}
      />
      <AuthInput
        id="password"
        name="password"
        type="password"
        placeholder="Password"
        iconClass="fa fa-lock"
        value={password}
        onChange={(val) => {
          setPassword(val);
          if (passwordError) setPasswordError(null);
        }}
        error={passwordError}
      />

      {success && <p className="text-base text-blue-900">{success}</p>}
      <button
        type="button"
        onClick={handleSignup}
        className="mx-auto mt-1.5 h-7 cursor-pointer rounded-md border-none bg-[#1e3a5f] px-3.5 font-serif text-xs font-bold tracking-[0.5px] text-white transition-transform duration-300 hover:scale-105 active:translate-y-[5px] sm:mt-2 sm:h-[40px] sm:w-[150px] sm:px-0 sm:text-[15px]"
      >
        Create Account
      </button>
    </Credentials>
  );
}
// { success && <p means if success not null render the pragraph on the screen }
