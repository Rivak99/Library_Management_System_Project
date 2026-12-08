export default function Forbidden() {
  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[url('./public/forbidden.jpg')] bg-[length:100%_100%] bg-no-repeat">
      <div className="absolute top-[60%] w-full text-center text-[rgb(38,29,121)]">
        <h1 className="font-serif text-3xl font-bold text-[rgb(38,29,121)]">
          We're sorry, but you are not authorized to access this page.
        </h1>
        <br />
        <p className="font-serif text-[25px] font-bold text-[rgba(38,29,121,0.85)]">
          "Please return your overdue book to resolve the current restriction on
          your account."
        </p>
      </div>
    </div>
  );
}
