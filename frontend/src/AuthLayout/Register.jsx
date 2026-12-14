import { useState } from 'react'
import { useAuth } from '../context/AuthContextValue.js'
import { NavLink, useNavigate } from 'react-router'
import Loader from "./Loader.jsx";

function Register() {
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);
  const navigate = useNavigate();
  const { register, loading } = useAuth()

  const handleSubmit = async (event) => {
    event.preventDefault()
    const formData = new FormData(event.target)
    
    const fullName = formData.get('name')
    const email = formData.get('email').trim()
    const password = formData.get('password').trim()
    const confirmPassword = formData.get('confirmPassword').trim()

    if(email === '' || password === '') {
      setError('Email and password are required')
      return
    }
    if(!email.endsWith('@gmail.com')) return setError('Enter valid email');

    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }
    
    try {
      setError(null);

      const data = await register(fullName, email, password);

      setMessage(data?.message || 'Registration successful');

      navigate('/dashboard', {replace: true});

    } catch (error) {
      error.message ? setError(error.message) : setError('Registeration failed!');
    }
  }

  if(loading) return <Loader />;

  return (
    <div className="form-wrap">
      <div className="mobile-brand">NORTHSTAR</div>
      <div className="form-heading">
        <p className="eyebrow">GET STARTED</p>
        <h2>Create your account</h2>
        <p>Save your favorites and checkout faster.</p>
      </div>

      <form onSubmit={handleSubmit}>
        <label>
          Full name
          <input name="name" type="text" placeholder="Alex Morgan" required />
        </label>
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
              placeholder="At least 6 characters"
              minLength="6"
              required
            />
            <button type="button" onClick={() => setShowPassword(!showPassword)}>
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </span>
        </label>
        <label>
          Confirm password
          <span className="password-field">
            <input
              name="confirmPassword"
              type={showConfirmPassword ? 'text' : 'password'}
              placeholder="Repeat your password"
              minLength="6"
              required
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            >
              {showConfirmPassword ? 'Hide' : 'Show'}
            </button>
          </span>
        </label>

        {error && <p className="mt-3 rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-sm text-red-400">{error}</p>}
        {message && <p className="mt-3 rounded-lg border border-green-500/20 bg-green-500/10 px-3 py-2 text-sm text-green-400">{message}</p>}

        <button className="submit-button" type="submit">
          Create account <span aria-hidden="true">-&gt;</span>
        </button>
      </form>

      <p className="switch-mode">
        Already have an account?{' '}

        <NavLink to="/login" className="text-button">
          <button type="button" className="text-button">
            Sign in
          </button>
        </NavLink>
        
      </p>
    </div>
  )
}

export default Register