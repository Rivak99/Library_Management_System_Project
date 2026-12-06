import "../index.css";
import Nav from "../components/Nav";

import { BookOpen, ShieldCheck, Clock, Sparkles, PhoneLog } from "lucide-react";
export default function AboutUs() {
  return (
    <div className="flex">
      <section className="sbl-09">
        <Nav />
      </section>
      <div className="  w-full  font-sans ml-4 mt-4">
        <div className="mx-auto max-w-5xl space-y-8">
          <section className=" overflow-hidden rounded-2xl p-8 bg-gradient-to-br from-[#355c9c] via-[#1d355c] to-[#162947] p-8 text-white shadow-md">
            <div className="  max-w-2xl space-y-4">
              <span className="inline-flex items-center gap-2 w-[25%] rounded-full bg-white/10  text-xs font-semibold uppercase  text-blue-100 ring-1 ring-white/15">
                <Sparkles className="h-4 w-3.5" />
                About Riva&apos;s Library
              </span>

              <h1 className="text-3xl font-bold text-white">
                A calm, organized space to discover and manage books.
              </h1>

              <p className=" text-base text-blue-100/90 ">
                Riva&apos;s Library brings together books discovery, streamlined
                borrowing workflows, and personal account management in one
                place—so readers can focus on reading and administrators can
                keep records accurate.
              </p>
            </div>
          </section>
          <br />

          <section className="grid gap-6 grid-cols-2">
            <div className="rounded-2xl border border-slate-200/80 bg-white p-6!  shadow-xs transition duration-200 hover:-translate-y-0.5">
              <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#eef3fa] text-[#23406e]">
                <BookOpen className="h-5 w-5" />
              </div>
              <h2 className="text-xl font-bold ml-[10px] inline-block  text-[#23406e]">
                For Readers
              </h2>
              <p className=" text-base  text-slate-600">
                Explore available books, borrow books, stay updated with library
                announcements, and manage your personal profile.
              </p>
            </div>

            <div className="rounded-2xl border w-full h-full border-slate-200/80 bg-white p-6! shadow-xs transition duration-200 hover:-translate-y-0.5 ">
              <div className=" inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#eef3fa] text-[#23406e]">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <h2 className="text-xl font-bold inline-block  ml-[10px] text-[#23406e]">
                For Administrators
              </h2>
              <p className="mt-2 text-base  text-slate-600">
                Maintain accurate book entries, oversee book issuance and
                returns, publish announcements, and keep member records
                organized with role-based access.
              </p>
            </div>
          </section>

          <br />
          <section className="flex flex-col leading-loose rounded-2xl border border-slate-200/80 bg-white p-6! shadow-xs">
            <div className="space-y-1">
              <div className="flex items-center gap-2  font-semibold uppercase tracking-wider text-[#23406e]">
                <Clock className="h-5.5 w-5.5" />
                <h4 className="text-[18px] font-bold"> Get Started</h4>
              </div>
              <h4 className=" text-[#23406e]">
                Ready to explore the collection?
              </h4>
              <p className=" text-slate-600">
                Jump into your dashboard to browse available books or check your
                profile.
              </p>
            </div>
          </section>
          <br />
          <section className=" mb-10 flex flex-col leading-loose gap-6 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#23406e]">
                <PhoneLog className="h-5.5 w-5.5" />
                <h4 className="text-[#23406e] text-[18px] font-bold">
                  Contact us
                </h4>
              </div>

              <div className="font-bold text-[#23406e]">
                Phone:{" "}
                <a href="tel:+96170123456" className=" text-[#23406e]">
                  +961-XX-XXXXXX
                </a>
              </div>

              <p className="font-bold text-[#23406e]">
                Email :
                <a
                  href="mailto:library@example.com"
                  className=" text-[#23406e]"
                >
                  {" "}
                  library@gmail.com
                </a>
              </p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
