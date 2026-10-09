import { useState } from 'react';
import { NavLink, useNavigate, Navigate, useLocation } from 'react-router';
import { ResetPasswordService } from '../../services/forgotpassService';

function ResetPassword() {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const userEmail = location.state?.email;
  const OTPverified = location.state?.otpverified;

  if(!userEmail || !OTPverified) return <Navigate to='/forgot-password' replace/>;

  const handleSubmit = async (event) => {
    event.preventDefault();

    const trimmedPassword = password.trim();
    const trimmedConfirmPassword = confirmPassword.trim();

    if (!trimmedPassword || !trimmedConfirmPassword) {
      setError('Both password fields are required.');
      setMessage('');
      return;
    }

    if (trimmedPassword.length < 6) {
      setError('Password must be at least 6 characters long.');
      setMessage('');
      return;
    }

    if (trimmedPassword !== trimmedConfirmPassword) {
      setError('Passwords do not match.');
      setMessage('');
      return;
    }

    setError('');
    setMessage('');
    setLoading(true);

    try {
      const resetPasswordMessage = await ResetPasswordService(password);
      setMessage(resetPasswordMessage || 'Your password reset successfully.');

      await new Promise((resolve) => setTimeout(resolve, 900));
      navigate('/login', { replace: true });

    } catch (error) {
      console.log(error?.response?.data?.message)
      setError(error?.response?.data?.message || 'your password is not reset!')
      
    }finally{
      setLoading(false);
    }


  };

  return (
    <div className="form-wrap">
      <div className="mobile-brand">NORTHSTAR</div>
      <div className="form-heading">
        <p className="eyebrow">SECURITY</p>
        <h2>Create a new password</h2>
        <p>Choose a strong password to secure your account.</p>
      </div>

      <form onSubmit={handleSubmit}>
        <label>
          New password
          <span className="password-field">
            <input
              type={showPassword ? 'text' : 'password'}
              name="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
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
              type={showConfirmPassword ? 'text' : 'password'}
              name="confirmPassword"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              placeholder="Repeat your password"
              minLength="6"
              required
            />
            <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)}>
              {showConfirmPassword ? 'Hide' : 'Show'}
            </button>
          </span>
        </label>

        <p className="text-sm text-[#6b6865]">
          Password requirements: at least 6 characters.
        </p>

        {error && (
          <p className="mt-3 rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-sm text-red-400">
            {error}
          </p>
        )}
        {message && (
          <p className="mt-3 rounded-lg border border-green-500/20 bg-green-500/10 px-3 py-2 text-sm text-green-400">
            {message}
          </p>
        )}

        <button className="submit-button" type="submit" disabled={loading}>
          {loading ? 'Resetting...' : <>Reset Password <span aria-hidden="true">-&gt;</span></>}
        </button>
      </form>

      <p className="switch-mode">
        <NavLink to="/login" className="text-button">
          Back to Login
        </NavLink>
      </p>
    </div>
  );
}

export default ResetPassword;
