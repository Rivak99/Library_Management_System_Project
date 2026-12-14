export default function Forbidden() {
  return (
    <div className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-x-clip bg-white px-4 py-8 md:justify-end md:bg-[#f4f2ff] md:bg-[url('/forbidden.jpg')] md:bg-cover md:bg-center md:px-8 md:py-12">
      <img
        src="/forbidden.jpg"
        alt="403 Forbidden"
        className="mb-6 w-full max-w-sm object-contain md:hidden"
      />

      <div className="mx-auto w-full max-w-2xl rounded-xl bg-[#f4f2ff]/90 px-5 py-6 text-center backdrop-blur-[2px] md:bg-white/80 md:px-8 md:py-7">
        <h1 className="font-serif text-xl font-bold leading-snug text-[rgb(38,29,121)] sm:text-2xl md:text-3xl lg:text-4xl">
          We&apos;re sorry, but you are not authorized to access this page.
        </h1>
        <p className="mt-3 font-serif text-base font-bold leading-relaxed text-[rgba(38,29,121,0.85)] sm:mt-4 sm:text-lg md:text-xl">
          &ldquo;Please return your overdue book to resolve the current
          restriction on your account.&rdquo;
        </p>
      </div>
    </div>
  );
}
