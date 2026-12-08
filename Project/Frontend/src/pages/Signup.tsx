import { useState } from "react";
import Credentials from "../components/Credentials";
import AuthInput from "../components/AuthInput";

export default function Signup() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [pass_Error, setPasswordError] = useState<string | null>(null);
  const [user_Error, setUsernameError] = useState<string | null>(null);
  const [email_Error, setEmailError] = useState<string | null>(null);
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

    if (hasError) {
      return;
    }

    try {
      const response = await fetch("http://localhost:4000/api/auth/signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: username,
          email: email,
          password,
        }),
      });

      const Text = await response.text();
      let data: {
        message?: string;
        error?: string;
        field?: string;
        code?: string;
      } = {};

      try {
        data = Text ? JSON.parse(Text) : {};
      } catch {
        throw new Error(
          `Server error (${response.status}): unexpected response format`,
        );
      }

      if (!response.ok) {
        const Msg = (
          data.message ||
          data.error ||
          "Failed to create account"
        ).toLowerCase();

        const isDuplicate =
          response.status === 409 ||
          data.code === "ER_DUP_ENTRY" ||
          Msg.includes("duplicate") ||
          Msg.includes("already") ||
          Msg.includes("taken") ||
          Msg.includes("exists");

        if (data.field === "email" || Msg.includes("email")) {
          setEmailError(
            isDuplicate
              ? "email is taken"
              : data.message || data.error || "Failed to create account",
          );
        } else if (data.field === "username" || Msg.includes("username")) {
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
    } catch (err: any) {
      setEmailError(err?.message || "Something went wrong");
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
          if (user_Error) setUsernameError(null);
        }}
        error={user_Error}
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
          if (email_Error) setEmailError(null);
        }}
        error={email_Error}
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
          if (pass_Error) setPasswordError(null);
        }}
        error={pass_Error}
      />

      {success && <p className="text-base text-blue-900">{success}</p>}

      <button
        type="button"
        onClick={handleSignup}
        className="mt-2 h-[40px] w-[200px] cursor-pointer rounded-[6px] border-none bg-[#1e3a5f] font-serif text-[16px] font-bold tracking-[0.5px] text-white transition-transform duration-300 hover:scale-105 active:translate-y-[5px]"
      >
        Create Account
      </button>
    </Credentials>
  );
}
