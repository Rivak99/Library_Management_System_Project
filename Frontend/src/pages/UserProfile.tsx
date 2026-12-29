import { useEffect, useState } from "react";
import Nav from "../components/Nav";
import { VITE_URL } from "../config";
export default function MyProfile() {
  const [id, setId] = useState<number | null>(null);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  async function fetchProfile() {
    try {
      const res = await fetch(`${VITE_URL}/api/auth/profile`, {
        method: "GET",
        credentials: "include",
      });
      const data = await res.json();

      if (res.ok) {
        setId(data.id ?? null);
        setUsername(data.username || "");
        setEmail(data.email || "");
      } else if (res.status === 401) {
        setIsError(true);
        setMessage("Please log in to view and update your profile.");
      }
    } catch (err) {
      console.error("Failed to load profile:", err);
    }
  }

  useEffect(() => {
    fetchProfile();
  }, []);

  async function handleUpdateProfile() {
    setMessage("");
    setIsError(false);

    if (!username || username.length < 3) {
      setIsError(true);
      setMessage("Username must be at least 3 characters");
      return;
    }

    if (!email || !email.includes("@")) {
      setIsError(true);
      setMessage("Please enter a valid email address");
      return;
    }

    if (!password || password.length < 5) {
      setIsError(true);
      setMessage("Password must be at least 5 characters");
      return;
    }

    try {
      const res = await fetch(`{VITE_URL}/api/auth/updateprofile`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ id, username, email, password }),
      });

      const data = await res.json();

      if (res.status === 200) {
        const updatedUsername = data.username ?? username;
        const updatedEmail = data.email ?? email;

        setUsername(updatedUsername);
        setEmail(updatedEmail);
        setPassword("");
        setIsError(false);
        setMessage(data.message || "Profile updated");
        return;
      }

      setIsError(true);
      setMessage(data.message || "Couldn't update user profile");
    } catch {
      setIsError(true);
      setMessage("Network error");
    }
  }

  const avatarInitial = (username || "U").trim().charAt(0).toUpperCase();

  return (
    <div className="flex min-h-screen overflow-x-clip text-blue">
      <section className="shrink-0">
        <Nav />
      </section>

      <main className="min-w-0 flex-1 px-4 py-6 font-sans sm:px-8 sm:py-8 md:px-10">
        <div className="mx-auto max-w-4xl">
          <header className="mb-6 border-b border-blue-100 pb-5 sm:mb-7">
            <div className="inline-flex items-center gap-2 rounded-full bg-blue-100 px-3 py-1 text-[11px] font-bold tracking-[0.14em] text-blue uppercase">
              <span className="h-1.5 w-1.5 rounded-full bg-blue" />
              Account Settings
            </div>
            <h1 className="mt-2.5 bg-blue bg-clip-text text-2xl font-extrabold tracking-tight break-words text-transparent sm:text-3xl md:text-4xl">
              Hello{username ? `, ${username}` : ""}
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-blue">
              Update your username, email address, and password for your library
              account.
            </p>
          </header>

          <section className="w-full max-w-lg overflow-hidden rounded-2xl border border-blue-200/80 bg-white shadow-sm">
            <div className="flex items-center gap-3.5 border-b border-blue-500/20 bg-blue px-4 py-4 text-white sm:gap-4 sm:px-6 sm:py-5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/30 bg-white/15 text-base font-bold text-white shadow-xs sm:h-12 sm:w-12">
                {avatarInitial}
              </div>
              <div className="min-w-0">
                <h2 className="text-base font-bold text-white">My Profile</h2>
                <p className="truncate text-xs text-blue-100">
                  {email || "Manage your account credentials"}
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-4 p-4 sm:p-6 md:p-7">
              <div>
                <label
                  htmlFor="username"
                  className="mb-1.5 block text-xs font-semibold tracking-wider text-blue uppercase"
                >
                  Username
                </label>
                <div className="relative">
                  <i
                    className="fa fa-user pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-sm text-blue"
                    aria-hidden="true"
                  />
                  <input
                    id="username"
                    type="text"
                    placeholder="Username"
                    name="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="h-11 w-full rounded-xl border border-slate-300 bg-blue-50/30 pr-4 pl-10 text-sm text-blue placeholder-slate-400 transition focus:border-blue focus:bg-white focus:ring-4 focus:ring-blue-500/15 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="mb-1.5 block text-xs font-semibold tracking-wider text-blue uppercase"
                >
                  Email
                </label>
                <div className="relative">
                  <i
                    className="fa fa-envelope pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-sm text-blue"
                    aria-hidden="true"
                  />
                  <input
                    id="email"
                    type="email"
                    placeholder="Email"
                    name="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="h-11 w-full rounded-xl border border-slate-300 bg-blue-50/30 pr-4 pl-10 text-sm text-blue placeholder-slate-400 transition focus:border-blue focus:bg-white focus:ring-4 focus:ring-blue-500/15 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="mb-1.5 block text-xs font-semibold tracking-wider text-blue uppercase"
                >
                  Password
                </label>
                <div className="relative">
                  <i
                    className="fa fa-lock pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-sm text-blue"
                    aria-hidden="true"
                  />
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Password"
                    name="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="h-11 w-full rounded-xl border border-slate-300 bg-blue-50/30 pr-11 pl-10 text-sm text-blue placeholder-slate-400 transition focus:border-blue focus:bg-white focus:ring-4 focus:ring-blue-500/15 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer rounded-lg p-1 text-blue transition hover:bg-blue-100/70 hover:text-blue"
                  >
                    <i
                      className={`fa ${showPassword ? "fa-eye-slash" : "fa-eye"} text-sm`}
                      aria-hidden="true"
                    />
                  </button>
                </div>
              </div>

              <div className="flex justify-center pt-2">
                <button
                  type="button"
                  onClick={handleUpdateProfile}
                  className="h-11 w-full cursor-pointer rounded-xl bg-blue px-7 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-900 active:scale-[0.99] sm:w-auto sm:min-w-47.5"
                >
                  Update Profile
                </button>
              </div>

              {message && (
                <p
                  role="status"
                  className={`rounded-xl border px-4 py-2.5 text-center text-sm font-medium ${
                    isError
                      ? "border-rose-200 bg-rose-50 text-rose-700"
                      : "border-emerald-200 bg-emerald-50 text-emerald-700"
                  }`}
                >
                  {message}
                </p>
              )}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
