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
    <div className="flex h-screen flex-row overflow-hidden text-blue">
      <aside className="h-full shrink-0">
        <Nav />
      </aside>

      <main className="h-full min-w-0 flex-1 overflow-y-auto font-sans">
        <div className="mx-auto w-full max-w-6xl px-3 py-5 sm:px-8 sm:py-8">
          <header className="mb-6 flex flex-col justify-between gap-4 border-b border-slate-200/80 pb-5 sm:mb-7 sm:flex-row sm:items-end">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-blue-200 px-3.5 py-1 text-xs font-bold uppercase tracking-[0.14em] text-blue">
                <span className="h-1.5 w-1.5 rounded-full bg-blue" />
                {badge}
              </div>
              <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-blue sm:text-4xl">
                {title}
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
                {description}
              </p>
            </div>
          </header>

          {children}
        </div>
      </main>
    </div>
  );
}
