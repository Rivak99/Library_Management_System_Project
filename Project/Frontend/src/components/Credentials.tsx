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
    <div className="relative flex min-h-screen w-full items-center justify-center overflow-x-hidden px-4 py-4 [&_.icon]:absolute [&_.icon]:top-1/2 [&_.icon]:left-2.5 [&_.icon]:-translate-y-1/2 [&_.icon]:text-xs sm:[&_.icon]:left-3 sm:[&_.icon]:text-sm [&_.icon]:text-[#aaa] [&_.input-container]:relative [&_.input-container]:w-full sm:[&_.input-container]:w-[82%] [&_.input-field]:w-full [&_.input-field]:rounded-[4px] [&_.input-field]:border [&_.input-field]:border-[#ccc] [&_.input-field]:bg-white/85 [&_.input-field]:py-1.5 [&_.input-field]:pr-8 [&_.input-field]:pl-8 [&_.input-field]:text-xs sm:[&_.input-field]:py-2.5 sm:[&_.input-field]:pr-9 sm:[&_.input-field]:pl-9 sm:[&_.input-field]:text-sm [&_.input-field]:text-[#2c4b7c] [&_.input-field:focus]:border-2 [&_.input-field:focus]:border-[#2c4b7c] [&_.input-field:focus]:text-[#2c4b7c] [&_.input-field:focus]:outline-none [&_#toggler]:absolute [&_#toggler]:top-1/2 [&_#toggler]:right-2.5 [&_#toggler]:-translate-y-1/2 [&_#toggler]:cursor-pointer [&_#toggler]:text-xs sm:[&_#toggler]:right-3 sm:[&_#toggler]:text-sm [&_#toggler]:text-[#aaa]">
      <img
        src={bgImage}
        alt=""
        className="absolute inset-0 -z-10 h-full w-full object-cover"
      />

      <main className="relative flex w-full max-w-[270px] flex-col items-center gap-2 overflow-hidden rounded-[10px] bg-white/85 px-3.5 pt-6 pb-4 font-serif shadow-[0_10px_25px_rgba(20,7,68,0.527)] transition-transform duration-500 ease-in-out hover:-translate-y-1.25 hover:shadow-[0_14px_30px_rgba(20,7,68,0.548)] sm:max-w-[400px] sm:gap-3 sm:px-6 sm:pt-11 sm:pb-6">
        <div className="absolute top-0 left-0 h-2 w-full bg-linear-to-r from-[#2c4b7c] via-[#3a5e8c] to-[#1e3a5f] sm:h-2.5" />

        <p className="text-center font-serif text-base font-bold text-[#2c4b7c] sm:text-[24px]">
          {title}
        </p>

        <p className="mb-1 text-center text-xs italic text-[rgba(128,128,128,0.89)] sm:mb-4 sm:text-[18px]">
          {subHeader}
        </p>

        <p className="mb-0.5 self-start font-serif text-sm font-bold text-[#2c4b7c] sm:mb-1 sm:ml-6 sm:text-[20px]">
          {loginHeader}
        </p>

        <div className="flex w-full flex-col gap-2 sm:gap-3">{children}</div>

        <p className="mt-1.5 self-end text-right text-[11px] text-[#1e3a5f] sm:mt-3 sm:text-[15px]">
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
