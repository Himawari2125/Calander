
import { useState } from "react";
import { supabase } from "../lib/supabase";
import {
  CalendarDays,
  Lock,
  User,
  Eye,
  EyeOff,
} from "lucide-react";

// Internal identity used by Supabase.
// Users only see and enter their username.
const getInternalEmail = (username) =>
  `${username.toLowerCase()}@accounts.calander.invalid`;

function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();

    setMessage("");
    setError("");

    const cleanUsername = username.trim().toLowerCase();

    if (!/^[a-z0-9_]{3,20}$/.test(cleanUsername)) {
      setError(
        "Username must be 3–20 characters and contain only letters, numbers or underscores."
      );
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (!isLogin && password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const internalEmail = getInternalEmail(cleanUsername);

      if (isLogin) {
        const { error: loginError } =
          await supabase.auth.signInWithPassword({
            email: internalEmail,
            password,
          });

        if (loginError) throw loginError;
      } else {
        const { data, error: signupError } =
          await supabase.auth.signUp({
            email: internalEmail,
            password,
            options: {
              data: {
                username: cleanUsername,
              },
            },
          });

        if (signupError) throw signupError;

        if (!data.session) {
          setMessage(
            "Account created. Email confirmation must be disabled in Supabase for this username-only setup. Please contact the administrator."
          );
        } else {
          setMessage("Account created successfully! You can now use CALANDER.");
        }
      }
    } catch (err) {
      console.error("Authentication error:", err);

      if (err.message?.toLowerCase().includes("already registered")) {
        setError("This username is already registered.");
      } else if (
        err.message?.toLowerCase().includes("invalid login credentials")
      ) {
        setError("Incorrect username or password.");
      } else {
        setError(err.message || "Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const switchMode = () => {
    setIsLogin((previous) => !previous);
    setPassword("");
    setConfirmPassword("");
    setError("");
    setMessage("");
  };

  const inputStyle = {
    width: "100%",
    boxSizing: "border-box",
    padding: "13px 42px 13px 42px",
    border: "1px solid var(--border, #ddd)",
    borderRadius: "9px",
    background: "var(--background, white)",
    color: "var(--text-primary, #222)",
    fontSize: "14px",
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px",
        background: "var(--background, #f5f6fa)",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "420px",
          padding: "36px",
          borderRadius: "18px",
          background: "var(--surface, white)",
          border: "1px solid var(--border, #e5e7eb)",
          boxShadow: "0 12px 35px rgba(0,0,0,0.08)",
        }}
      >
        <div style={{ textAlign: "center", marginBottom: "28px" }}>
          <CalendarDays
            size={42}
            color="var(--primary, #6366f1)"
          />

          <h1 style={{ margin: "12px 0 6px" }}>
            CALANDER
          </h1>

          <p style={{ color: "var(--text-secondary, #777)" }}>
            {isLogin
              ? "Welcome back! Login to continue."
              : "Create your account and organize your life."}
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <label
            htmlFor="auth-username"
            style={{ display: "block", marginBottom: "8px" }}
          >
            Username
          </label>

          <div style={{ position: "relative", marginBottom: "20px" }}>
            <User
              size={18}
              style={{
                position: "absolute",
                left: "12px",
                top: "13px",
                color: "#888",
              }}
            />

            <input
              id="auth-username"
              type="text"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              placeholder="Enter username"
              autoComplete="username"
              minLength={3}
              maxLength={20}
              pattern="[A-Za-z0-9_]{3,20}"
              title="Use 3–20 letters, numbers or underscores."
              required
              style={inputStyle}
            />
          </div>

          <label
            htmlFor="auth-password"
            style={{ display: "block", marginBottom: "8px" }}
          >
            Password
          </label>

          <div style={{ position: "relative", marginBottom: "20px" }}>
            <Lock
              size={18}
              style={{
                position: "absolute",
                left: "12px",
                top: "13px",
                color: "#888",
              }}
            />

            <input
              id="auth-password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter password"
              required
              minLength={8}
              autoComplete={isLogin ? "current-password" : "new-password"}
              style={inputStyle}
            />

            <button
              type="button"
              onClick={() => setShowPassword((previous) => !previous)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              style={{
                position: "absolute",
                right: "10px",
                top: "10px",
                border: "none",
                background: "transparent",
                color: "#888",
                cursor: "pointer",
              }}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          {!isLogin && (
            <>
              <label
                htmlFor="auth-confirm-password"
                style={{ display: "block", marginBottom: "8px" }}
              >
                Confirm password
              </label>

              <div style={{ position: "relative", marginBottom: "20px" }}>
                <Lock
                  size={18}
                  style={{
                    position: "absolute",
                    left: "12px",
                    top: "13px",
                    color: "#888",
                  }}
                />

                <input
                  id="auth-confirm-password"
                  type="password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  placeholder="Confirm password"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  style={inputStyle}
                />
              </div>
            </>
          )}

          {error && (
            <p role="alert" style={{ color: "#dc2626", fontSize: "14px" }}>
              {error}
            </p>
          )}

          {message && (
            <p role="status" style={{ color: "#16a34a", fontSize: "14px" }}>
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              width: "100%",
              padding: "13px",
              border: "none",
              borderRadius: "9px",
              background: "var(--primary, #6366f1)",
              color: "white",
              fontWeight: "600",
              cursor: loading ? "wait" : "pointer",
              marginTop: "8px",
            }}
          >
            {loading
              ? "Please wait..."
              : isLogin
                ? "Login"
                : "Create Account"}
          </button>
        </form>

        <p style={{ textAlign: "center", marginTop: "24px" }}>
          {isLogin
            ? "Don't have an account?"
            : "Already have an account?"}{" "}
          <button
            type="button"
            onClick={switchMode}
            style={{
              border: "none",
              background: "none",
              color: "var(--primary, #6366f1)",
              fontWeight: "600",
              cursor: "pointer",
            }}
          >
            {isLogin ? "Register" : "Login"}
          </button>
        </p>
      </div>
    </div>
  );
}

export default Auth;
