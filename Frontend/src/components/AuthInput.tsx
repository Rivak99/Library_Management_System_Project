import { useState } from "react";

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
  // if type is password the isPassword is true else false
  const isPassword = type === "password";
  const resolvedType = isPassword && showPassword ? "text" : type;

  return (
    <div className="w-full">
      <div className="input-container mx-auto w-full font-mono sm:w-[82%]">
        <i className={`${iconClass} icon`} aria-hidden="true" />
        <input
          id={id}
          name={name}
          className="input-field min-w-0"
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
        <p className="mx-auto mt-1 w-full text-left text-xs text-blue-900 sm:w-[82%] sm:text-sm">
          {error}
        </p>
      )}
    </div>
  );
}
//prev and !prev work together to flip a boolean (true / false) to its opposite
