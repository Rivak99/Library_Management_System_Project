import Nav from "../components/Nav";
import { BookOpen, ShieldCheck, Clock, Sparkles, PhoneLog } from "lucide-react";

export default function AboutUs() {
  return (
    <div className="flex min-h-screen overflow-x-clip">
      <section className="shrink-0">
        <Nav />
      </section>

      <div className="min-w-0 w-full flex-1 px-4 py-5 font-sans sm:px-6 md:px-9 md:py-8">
        <div className="mx-auto max-w-5xl space-y-6 sm:space-y-8">
          <section className="overflow-hidden rounded-2xl bg-gradient-to-br from-[#355c9c] via-[#1d355c] to-[#162947] p-5 text-white shadow-md sm:p-8">
            <div className="max-w-2xl space-y-3 sm:space-y-4">
              <span className="inline-flex w-fit items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold uppercase text-blue-100 ring-1 ring-white/15">
                <Sparkles className="h-4 w-3.5 shrink-0" />
                About Riva&apos;s Library
              </span>

              <h1 className="text-2xl font-bold break-words text-white sm:text-3xl">
                A calm, organized space to discover and manage books.
              </h1>

              <p className="text-sm leading-relaxed break-words text-blue-100/90 sm:text-base">
                Riva&apos;s Library brings together books discovery, streamlined
                borrowing workflows, and personal account management in one
                place—so readers can focus on reading and administrators can
                keep records accurate.
              </p>
            </div>
          </section>

          <section className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2">
            <div className="h-full w-full rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition duration-200 hover:-translate-y-0.5 sm:p-6">
              <div className="mb-3 flex items-center gap-3 sm:mb-4">
                <div className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#eef3fa] text-[#23406e]">
                  <BookOpen className="h-5 w-5" />
                </div>
                <h2 className="text-lg font-bold text-blue sm:text-xl">
                  For Readers
                </h2>
              </div>
              <p className="text-sm leading-relaxed break-words text-blue sm:text-base">
                Explore available books, borrow books, stay updated with library
                announcements, and manage your personal profile.
              </p>
            </div>

            <div className="h-full w-full rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition duration-200 hover:-translate-y-0.5 sm:p-6">
              <div className="mb-3 flex items-center gap-3 sm:mb-4">
                <div className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#eef3fa] text-[#23406e]">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <h2 className="text-lg font-bold text-blue sm:text-xl">
                  For Administrators
                </h2>
              </div>
              <p className="text-sm leading-relaxed break-words text-blue sm:text-base">
                Maintain accurate book entries, oversee book issuance and
                returns, publish announcements, and keep member records
                organized with role-based access.
              </p>
            </div>
          </section>

          <section className="flex flex-col rounded-2xl border border-slate-200/80 bg-white p-5 leading-relaxed shadow-xs sm:p-6">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 font-semibold tracking-wider text-blue uppercase">
                <Clock className="h-5 w-5 shrink-0" />
                <h2 className="text-base font-bold sm:text-[18px]">
                  Get Started
                </h2>
              </div>
              <h3 className="text-sm font-semibold text-blue sm:text-base">
                Ready to explore the collection?
              </h3>
              <p className="text-sm break-words text-blue sm:text-base">
                Jump into your dashboard to browse available books or check your
                profile.
              </p>
            </div>
          </section>

          <section className="mb-6 flex flex-col gap-6 rounded-2xl border border-slate-200/80 bg-white p-5 leading-relaxed shadow-xs sm:mb-10 sm:p-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-blue uppercase">
                <PhoneLog className="h-5 w-5 shrink-0" />
                <h2 className="text-base font-bold text-blue sm:text-[18px]">
                  Contact us
                </h2>
              </div>

              <div className="text-sm font-bold break-words text-blue sm:text-base">
                Phone:{" "}
                <a
                  href="tel:+96170123456"
                  className="font-semibold underline-offset-2 hover:underline"
                >
                  +961-XX-XXXXXX
                </a>
              </div>

              <p className="text-sm font-bold break-all text-blue sm:text-base">
                Email:{" "}
                <a
                  href="mailto:library@example.com"
                  className="font-semibold underline-offset-2 hover:underline"
                >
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
