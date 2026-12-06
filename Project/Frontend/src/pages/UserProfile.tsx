import { useEffect, useState } from "react";
import Nav from "../components/Nav";

export default function MyProfile() {
  const [id, setId] = useState<number | null>(null);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [displayName, setDisplayName] = useState("");
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await fetch("http://localhost:4000/api/auth/profile", {
          method: "GET",
          credentials: "include",
        });
        const data = await res.json();

        if (res.ok) {
          setId(data.id ?? null);
          setUsername(data.username || "");
          setEmail(data.email || "");
          if (data.username) {
            setDisplayName(data.username);
          }
        } else if (res.status === 401) {
          setIsError(true);
          setMessage("Please log in to view and update your profile.");
        }
      } catch (err) {
        console.error("Failed to load profile:", err);
      }
    };

    fetchProfile();
  }, []);

  const handleUpdateProfile = async () => {
    setMessage("");
    setIsError(false);

    const trimmedUsername = username.trim();
    const trimmedEmail = email.trim();

    if (!trimmedUsername || trimmedUsername.length < 3) {
      setIsError(true);
      setMessage("Username must be at least 3 characters");
      return;
    }

    if (!trimmedEmail || !trimmedEmail.includes("@")) {
      setIsError(true);
      setMessage("Please enter a valid email address");
      return;
    }

    if (!password.trim() || password.length < 5) {
      setIsError(true);
      setMessage("Password must be at least 5 characters");
      return;
    }

    try {
      const res = await fetch("http://localhost:4000/api/auth/updateprofile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          id,
          username: trimmedUsername,
          email: trimmedEmail,
          password,
        }),
      });

      const data = await res.json();

      if (res.status === 200) {
        const updatedUsername = data.username ?? trimmedUsername;
        const updatedEmail = data.email ?? trimmedEmail;

        setUsername(updatedUsername);
        setEmail(updatedEmail);
        setDisplayName(updatedUsername);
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
  };

  const avatarInitial = (displayName || username || "U")
    .trim()
    .charAt(0)
    .toUpperCase();

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      <section className="sbl-09">
        <Nav />
      </section>

      <main className="w-full max-w-5xl flex-1 px-4 py-6 font-sans sm:px-8 sm:py-8">
        <header className="mb-7 border-b border-blue-100 pb-5">
          <div className="inline-flex items-center gap-2 rounded-full bg-blue-100 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-blue-700">
            <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
            Account Settings
          </div>
          <h1 className="mt-2.5 bg-gradient-to-r from-slate-900 via-blue-800 to-blue-600 bg-clip-text text-3xl font-extrabold tracking-tight text-transparent sm:text-4xl">
            Hello{displayName ? `, ${displayName}` : ""}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-600">
            Update your username, email address, and password for your library
            account.
          </p>
        </header>

        <section className="w-full max-w-xl overflow-hidden rounded-2xl border border-blue-200/80 bg-white shadow-sm">
          <div className="flex items-center gap-4 border-b border-blue-500/20 bg-gradient-to-r from-blue-700 via-blue-600 to-sky-600 px-6 py-5 text-white">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/30 bg-white/15 text-base font-bold text-white shadow-xs">
              {avatarInitial}
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-bold text-white">My Profile</h2>
              <p className="truncate text-xs text-blue-100">
                {email || "Manage your account credentials"}
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-4 p-6 sm:p-7">
            <div>
              <label
                htmlFor="username"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-700"
              >
                Username
              </label>
              <div className="relative">
                <i
                  className="fa fa-user pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-blue-500"
                  aria-hidden="true"
                />
                <input
                  id="username"
                  type="text"
                  placeholder="Username"
                  name="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="h-11 w-full rounded-xl border border-slate-300 bg-blue-50/30 pl-10 pr-4 text-sm text-slate-900 placeholder-slate-400 transition focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/15"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-700"
              >
                Email
              </label>
              <div className="relative">
                <i
                  className="fa fa-envelope pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-blue-500"
                  aria-hidden="true"
                />
                <input
                  id="email"
                  type="email"
                  placeholder="Email"
                  name="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-11 w-full rounded-xl border border-slate-300 bg-blue-50/30 pl-10 pr-4 text-sm text-slate-900 placeholder-slate-400 transition focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/15"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-700"
              >
                Password
              </label>
              <div className="relative">
                <i
                  className="fa fa-lock pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-blue-500"
                  aria-hidden="true"
                />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Password"
                  name="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-11 w-full rounded-xl border border-slate-300 bg-blue-50/30 pl-10 pr-11 text-sm text-slate-900 placeholder-slate-400 transition focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/15"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer rounded-lg p-1 text-slate-500 transition hover:bg-blue-100/70 hover:text-blue-700"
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
                className="h-11 min-w-[190px] cursor-pointer rounded-xl bg-blue-600 px-7 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-700 active:scale-[0.99]"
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
      </main>
    </div>
  );
}
