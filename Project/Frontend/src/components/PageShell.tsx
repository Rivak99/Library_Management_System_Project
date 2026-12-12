import type { ReactNode } from "react";
import Nav from "./Nav";

interface PageShellProps {
  badge: string;
  title: string;
  description: string;

  children: ReactNode;
}

export default function PageShell({
  badge,
  title,
  description,

  children,
}: PageShellProps) {
  return (
    <div className="flex min-h-screen text-slate-900">
      <section className="sbl-09">
        <Nav />
      </section>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 font-sans sm:px-8 sm:py-8">
        <header className="mb-7 flex flex-col justify-between gap-4 border-b border-slate-200/80 pb-5 sm:flex-row sm:items-end">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-blue-700">
              <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
              {badge}
            </div>
            <h1 className="mt-2.5 bg-linear-to-r from-slate-900 via-slate-800 to-blue-700 bg-clip-text text-3xl font-extrabold tracking-tight text-transparent sm:text-4xl">
              {title}
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-500">
              {description}
            </p>
          </div>
        </header>

        {children}
      </main>
    </div>
  );
}
