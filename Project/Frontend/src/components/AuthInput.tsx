import { useState } from "react";
import "./Credentials.css";

interface AuthInputProps {
  id: string;
  name: string;
  type: "text" | "email" | "password";
  placeholder: string;
  iconClass: string;
  value: string;
  onChange: (value: string) => void;
  error?: string | null;
}

export default function AuthInput({
  id,
  name,
  type,
  placeholder,
  iconClass,
  value,
  onChange,
  error,
}: AuthInputProps) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === "password";
  const resolvedType = isPassword && showPassword ? "text" : type;

  return (
    <div className="w-full">
      <div className="input-container ml-auto mr-auto">
        <i className={`${iconClass} icon`} aria-hidden="true" />
        <input
          id={id}
          name={name}
          className="input-field"
          type={resolvedType}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
        {isPassword && (
          <button
            type="button"
            className="cursor-pointer"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            <i
              id="toggler"
              className={`far ${showPassword ? "fa-eye-slash" : "fa-eye"}`}
            />
          </button>
        )}
      </div>
      {error && (
        <p className="mt-1 ml-[40px] self-start text-base text-blue-900">
          {error}
        </p>
      )}
    </div>
  );
}
