import "../Forbidden.css";

export default function Forbidden() {
  return (
    <div
      className="w-screen h-screen bg-no-repeat"
      overflow-hidden
      style={{
        position: "relative",
        backgroundImage: "url('./public/forbidden.jpg')",
        backgroundSize: "100% 100%",
      }}
    >
      <div className="forbidden-container">
        <h1 className="forbidden-h1">
          We're sorry, but you are not authorized to access this page.
        </h1>
        <br />
        <p className="forbidden-message ">
          "Please return your overdue book to resolve the current restriction on
          your account."
        </p>
      </div>
    </div>
  );
}
