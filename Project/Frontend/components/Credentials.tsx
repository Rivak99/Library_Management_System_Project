import "./Credentials.css";
import { useState } from "react";
import { Link } from "react-router-dom";

interface CredentialsProps {
  title: string;
  subHeader: string;
  loginHeader?: string;
  footerText: string;
  footerLinkText: string;
  footerLinkTo: string;
  bgImage?: string;
  username: string;
  password: string;
  onUsernameChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  usernameError?: string | null;
  passwordError?: string | null;
  children: React.ReactNode;
}

export default function Credentials({
  title = "Welcome to Riva's Library",
  subHeader = "Hope you enjoy your time !",
  loginHeader = "Enter your credentials :",
  footerText,
  footerLinkText,
  footerLinkTo,
  bgImage = "/library.jpg",
  username,
  password,
  onPasswordChange,
  onUsernameChange,
  usernameError,
  passwordError,
  children,
}: CredentialsProps) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div
      className="w-screen h-screen bg-no-repeat flex justify-center items-center"
      style={{
        backgroundImage: `url("${bgImage}")`,
        backgroundSize: "100% 100%",
      }}
    >
      <main className="container">
        <div className="container-header"></div>
        <p className="header">{title}</p>
        <p className="sub-header">{subHeader}</p>
        <p className="login-header">{loginHeader}</p>

        <div className="w-full">
          <div className="input-container ml-auto! mr-auto!">
            <i className="fa fa-user icon" aria-hidden="true"></i>
            <input
              id="username"
              className="input-field"
              type="text"
              placeholder="Username"
              name="username"
              value={username}
              onChange={(e) => onUsernameChange(e.target.value)}
            />
          </div>
          {usernameError && (
            <p className="text-blue-900 text-base  ml-[40px] self-start mt-[4px]!">
              {usernameError}
            </p>
          )}
        </div>

        <div className="w-full">
          <div className="input-container ml-auto mr-auto">
            <i className="fa fa-lock icon" aria-hidden="true"></i>
            <input
              className="input-field"
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              name="password"
              value={password}
              onChange={(e) => onPasswordChange(e.target.value)}
            />
            <span
              className="cursor-pointer"
              onClick={() => setShowPassword(!showPassword)}
            >
              <i
                id="toggler"
                className={`far ${showPassword ? "fa-eye-slash" : "fa-eye"}`}
              ></i>
            </span>
          </div>
        </div>

        {passwordError && (
          <p className="text-blue-900 text-base ml-[40px] self-start">
            {passwordError}
          </p>
        )}
        {children}
        <p className="footer">
          {footerText} <Link to={footerLinkTo}>{footerLinkText}</Link>
        </p>
      </main>
    </div>
  );
}
