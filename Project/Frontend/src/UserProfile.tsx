import { useEffect, useState } from "react";
import Nav from "../components/Nav";
import "./UserProfile.css";

export default function MyProfile() {
  const [id, setId] = useState<number | null>(null);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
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

  return (
    <div className="flex">
      <section className="sbl-09">
        <Nav />
      </section>
      <main className="flex flex-col items-center">
        <h1 className="text-[#1e4375] ml-[50px] mt-[50px] text-3xl font-bold font-['Times_New_Roman',Times,serif]">
          Hello {displayName} here you can update your profile
        </h1>
        <br />
        <br />
        <div className="box">
          <h2> My Profile</h2>
          <div className="input-container m-4 ">
            <i className="fa fa-user icon" aria-hidden="true"></i>
            <input
              id="username"
              className="input-field"
              type="text"
              placeholder="Username"
              name="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </div>
          <div className="input-container m-4">
            <i className="fa fa-envelope icon" aria-hidden="true"></i>
            <input
              className="input-field "
              type="email"
              placeholder="Email"
              name="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="input-container m-4">
            <i className="fa fa-lock icon" aria-hidden="true"></i>
            <input
              className="input-field"
              id="password"
              type="password"
              placeholder="Password"
              name="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <button
            className="update "
            type="button"
            onClick={handleUpdateProfile}
          >
            Update Profile
          </button>

          {message && (
            <p
              className={`mt-1.5 text-base font-helvetica  ${isError ? "text-blue-900" : "text-blue-700"}`}
            >
              {message}
            </p>
          )}
        </div>
      </main>
    </div>
  );
}
