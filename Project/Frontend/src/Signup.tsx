import { useState } from "react";
import "./Signup.css";
import Credentials from "../components/Credentials";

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
    const trimmedUsername = username.trim();
    const trimmedEmail = email.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!trimmedUsername) {
      setUsernameError("Username is required");
      hasError = true;
    } else if (trimmedUsername.length < 3) {
      setUsernameError("Username must be at least 3 characters");
      hasError = true;
    } else if (trimmedUsername.length > 20) {
      setUsernameError("Username must be 20 characters max");
      hasError = true;
    }

    if (!trimmedEmail) {
      setEmailError("Email is required");
      hasError = true;
    } else if (!emailRegex.test(trimmedEmail)) {
      setEmailError("Please enter a valid email address");
      hasError = true;
    } else if (trimmedEmail.length < 10) {
      setEmailError("Email must be at least 10 characters");
      hasError = true;
    } else if (trimmedEmail.length > 30) {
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
          username: trimmedUsername,
          email: trimmedEmail,
          password,
        }),
      });

      const rawText = await response.text();
      let data: {
        message?: string;
        error?: string;
        field?: string;
        code?: string;
      } = {};

      try {
        data = rawText ? JSON.parse(rawText) : {};
      } catch {
        throw new Error(
          `Server error (${response.status}): unexpected response format`,
        );
      }

      if (!response.ok) {
        const rawMessage = (
          data.message ||
          data.error ||
          "Failed to create account"
        ).toLowerCase();

        const isDuplicate =
          response.status === 409 ||
          data.code === "ER_DUP_ENTRY" ||
          rawMessage.includes("duplicate") ||
          rawMessage.includes("already") ||
          rawMessage.includes("taken") ||
          rawMessage.includes("exists");

        if (data.field === "email" || rawMessage.includes("email")) {
          setEmailError(
            isDuplicate
              ? "email is taken"
              : data.message || data.error || "Failed to create account",
          );
        } else if (
          data.field === "username" ||
          rawMessage.includes("username")
        ) {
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
      username={username}
      onUsernameChange={(val) => {
        setUsername(val);
        if (user_Error) setUsernameError(null);
      }}
      password={password}
      onPasswordChange={(val) => {
        setPassword(val);
        if (pass_Error) setPasswordError(null);
      }}
      usernameError={user_Error}
      passwordError={pass_Error}
    >
      <div className="w-full">
        <div className="input-container ml-auto mr-auto">
          <i className="fa fa-envelope icon" aria-hidden="true"></i>
          <input
            className="input-field "
            type="email"
            placeholder="Email"
            name="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (email_Error) setEmailError(null);
            }}
          />
        </div>
      </div>

      {email_Error && (
        <p className="text-blue-900 self-start ml-[40px] text-base ">
          {email_Error}
        </p>
      )}
      {success && <p className="text-blue-900  text-base ">{success}</p>}

      <button type="button" onClick={handleSignup} className="btn-Signup mt-2">
        Create Account
      </button>
    </Credentials>
  );
}
