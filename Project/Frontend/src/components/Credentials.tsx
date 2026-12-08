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
    <div className="relative flex h-screen w-screen items-center justify-center overflow-hidden">
      <img
        src={bgImage}
        alt=""
        className="absolute inset-0 -z-10 h-full w-full object-fill"
      />

      <main className="relative flex h-[550px] min-h-[500px] w-[400px] flex-col items-center justify-between overflow-hidden rounded-[10px] bg-white/80 pt-[50px] font-serif shadow-[0_10px_25px_rgba(20,7,68,0.527)] transition-transform duration-500 ease-in-out hover:-translate-y-[5px] hover:shadow-[0_14px_30px_rgba(20,7,68,0.548)] [&_.icon]:absolute [&_.icon]:top-1/2 [&_.icon]:left-[10px] [&_.icon]:-translate-y-1/2 [&_.icon]:text-[#aaa] [&_.input-container]:relative [&_.input-container]:w-[80%] [&_.input-field]:w-full [&_.input-field]:rounded-[4px] [&_.input-field]:border [&_.input-field]:border-[#ccc] [&_.input-field]:bg-white/80 [&_.input-field]:py-[10px] [&_.input-field]:pr-[10px] [&_.input-field]:pl-[35px] [&_.input-field]:text-[#2c4b7c] [&_.input-field:focus]:border-2 [&_.input-field:focus]:border-[#2c4b7c] [&_.input-field:focus]:text-[#2c4b7c] [&_.input-field:focus]:outline-none [&_#toggler]:absolute [&_#toggler]:top-1/2 [&_#toggler]:right-[10px] [&_#toggler]:-translate-y-1/2 [&_#toggler]:cursor-pointer [&_#toggler]:text-[#aaa]">
        <div className="absolute top-0 left-0 h-[10px] w-full bg-gradient-to-r from-[#2c4b7c] via-[#3a5e8c] to-[#1e3a5f]" />

        <p className="font-serif text-[25px] font-bold text-[#2c4b7c]">
          {title}
        </p>

        <p className="mb-[60px] text-[20px] italic text-[rgba(128,128,128,0.89)]">
          {subHeader}
        </p>

        <p className="mb-[20px] self-start pl-[35px] font-serif text-[22px] font-bold text-[#2c4b7c]">
          {loginHeader}
        </p>

        {children}

        <p className="mt-[20px] mr-[20px] mb-[20px] self-end text-[16px] text-[#1e3a5f]">
          {footerText}{" "}
          <Link
            to={footerLinkTo}
            className="font-bold text-[#182d47] no-underline"
          >
            {footerLinkText}
          </Link>
        </p>
      </main>
    </div>
  );
}
