import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContextValue.js'
import { NavLink, useNavigate, useSearchParams } from 'react-router'
import Loader from "./Loader.jsx";
import { GOOGLE_AUTH_URL } from "../config/apiConfig.js";

function Login() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [showPassword, setShowPassword] = useState(false)
  const [message, setMessage] = useState(null)
  const [error, setError] = useState(() => searchParams.get('error'));
  const [loginLoading, setLoginLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  useEffect(() => {
    if (!searchParams.has('error')) return;

    // Keep the message in component state while removing it from the URL.
    const params = new URLSearchParams(searchParams);
    params.delete('error');
    setSearchParams(params, { replace: true });
  }, [searchParams, setSearchParams]);

  const handleGoogleLogin = () => {
    window.location.assign(GOOGLE_AUTH_URL);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError(null);
    setMessage(null);
    setLoginLoading(true);

    const formData = new FormData(event.target);

    const email = formData.get("email").trim();
    const password = formData.get("password").trim();
    const rememberMe = formData.get("remember") === 'on';

    if (email === "" || password === "") {
      setError("Email and password are required");
      setLoginLoading(false);
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      setError("Please enter a valid email address");
      setLoginLoading(false);
      return;
    }

    try {
      const data = await login(email, password, rememberMe);

      setMessage(data?.message || "Login successful");

      if (data?.user?.role === "admin") {
        navigate("/admin", { replace: true });
      } else {
        navigate("/dashboard", { replace: true });
      }
    } catch (error) {
      const backendErrorMessage =
        error?.message || "Something went wrong";

      console.log(backendErrorMessage);

      if (
        backendErrorMessage.toLowerCase() ===
        "user does not exist"
      ) {
        navigate("/register", { replace: true });
        return;
      }

      setError(backendErrorMessage);
    } finally {
      setLoginLoading(false);
    }
  };

  if (loginLoading) return <Loader />;

  return (
    <div className="form-wrap">
      <div className="mobile-brand">NORTHSTAR</div>
      <div className="form-heading">
        <p className="eyebrow">WELCOME BACK</p>
        <h2>Sign in to Northstar</h2>
        <p>Pick up where you left off.</p>
      </div>

      <form onSubmit={handleSubmit}>
        <label>
          Email address
          <input name="email" type="email" placeholder="you@example.com" required />
        </label>
        <label>
          Password
          <span className="password-field">
            <input
              name="password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter your password"
              minLength="6"
              required
            />
            <button type="button" onClick={() => setShowPassword(!showPassword)}>
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </span>
        </label>

        <div className="form-options">
          <label className="checkbox-label">
            <input type="checkbox" name="remember" />
            Remember me
          </label>
          <NavLink to="/forgot-password" className="text-button">
            Forgot password?
          </NavLink>
        </div>

        {error && <p className="mt-3 rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-sm text-red-400">{error}</p>}
        {message && <p className="mt-3 rounded-lg border border-green-500/20 bg-green-500/10 px-3 py-2 text-sm text-green-400">{message}</p>}

        <button className="submit-button" type="submit">
          Sign in <span aria-hidden="true">-&gt;</span>
        </button>
      </form>

      <div className="my-6 flex items-center gap-4">
        <div className="h-px flex-1 bg-gray-300" />

        <span className="text-xs font-medium text-gray-500">
          OR
        </span>

        <div className="h-px flex-1 bg-gray-300" />
      </div>

      <button
        type="button"
        onClick={handleGoogleLogin}
        className="flex h-12 w-full items-center justify-center gap-3 rounded-lg border border-gray-300 bg-white px-4 text-sm font-semibold text-gray-800 shadow-sm transition-all duration-200 hover:border-gray-400 hover:bg-gray-50 hover:shadow-md active:scale-[0.99] focus:outline-none focus:ring-2 focus:ring-blue-500/40"
      >
        <svg
          className="h-5 w-5 shrink-0"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            fill="#4285F4"
            d="M21.35 12.23c0-.79-.07-1.55-.22-2.28H12v4.31h5.22a4.46 4.46 0 0 1-1.94 2.93v2.44h3.14c1.84-1.7 2.93-4.2 2.93-7.4Z"
          />
          <path
            fill="#34A853"
            d="M12 21.67c2.63 0 4.83-.87 6.44-2.34l-3.14-2.44c-.87.58-1.98.93-3.3.93-2.54 0-4.7-1.72-5.48-4.03H3.28v2.51A9.73 9.73 0 0 0 12 21.67Z"
          />
          <path
            fill="#FBBC05"
            d="M6.52 13.79A5.85 5.85 0 0 1 6.22 12c0-.62.11-1.22.3-1.79V7.7H3.28A9.73 9.73 0 0 0 2.25 12c0 1.57.38 3.06 1.03 4.3l3.24-2.51Z"
          />
          <path
            fill="#EA4335"
            d="M12 6.18c1.43 0 2.7.49 3.71 1.45l2.78-2.78C16.83 3.29 14.63 2.33 12 2.33a9.73 9.73 0 0 0-8.72 5.37l3.24 2.51C7.3 7.9 9.46 6.18 12 6.18Z"
          />
        </svg>

        <span>Continue with Google</span>
      </button>

      <p className="switch-mode">
        Don't have an account?{' '}

        <NavLink to="/register" className="text-button">
          <button type="button" className="text-button">
            Create one
          </button>
        </NavLink>

      </p>
    </div>
  )
}

export default Login