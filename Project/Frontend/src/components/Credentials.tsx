import "./Credentials.css";
import { Link } from "react-router-dom";

interface CredentialsProps {
  title?: string;
  subHeader?: string;
  loginHeader?: string;
  footerText: string;
  footerLinkText: string;
  footerLinkTo: string;
  bgImage?: string;
  children?: React.ReactNode;
}

export default function Credentials({
  title = "Welcome to Riva's Library",
  subHeader = "Hope you enjoy your time !",
  loginHeader = "Enter your credentials :",
  footerText,
  footerLinkText,
  footerLinkTo,
  bgImage = "/library.jpg",
  children,
}: CredentialsProps) {
  return (
    <div
      className="flex h-screen w-screen items-center justify-center bg-no-repeat"
      style={{
        backgroundImage: `url("${bgImage}")`,
        backgroundSize: "100% 100%",
      }}
    >
      <main className="container">
        <div className="container-header" />
        <p className="header">{title}</p>
        <p className="sub-header">{subHeader}</p>
        <p className="login-header">{loginHeader}</p>

        {children}

        <p className="footer">
          {footerText} <Link to={footerLinkTo}>{footerLinkText}</Link>
        </p>
      </main>
    </div>
  );
}
