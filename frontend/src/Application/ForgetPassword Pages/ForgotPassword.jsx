import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router';
import { forgotPassword } from '../../services/forgotpassService';

function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();

    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      setError('Email is required.');
      setMessage('');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail) || !trimmedEmail.endsWith('@gmail.com')) {
      setError('Enter a valid Gmail address.');
      setMessage('');
      return;
    }

    setError('');
    setMessage('');
    setLoading(true);

    await new Promise((resolve) => setTimeout(resolve, 900));

    // TODO: Replace simulated submission with POST /api/auth/forgot-password
    try {
      const verifiedEmailMessage = await forgotPassword(trimmedEmail)

      if(verifiedEmailMessage){

        navigate('/verify-otp', {
          state: { 
            email: trimmedEmail, 
            message: verifiedEmailMessage 
            },
          replace: true,
        });
      }else{
        setError('something went wrong!');
      }
      
    } catch (error) {
      console.log(error?.response?.data?.message);
      setError(error?.response?.data?.message || "something went wrong!");
    }

    

    setLoading(false);
  };

  return (
    <div className="form-wrap">
      <div className="mobile-brand">NORTHSTAR</div>
      <div className="form-heading">
        <p className="eyebrow">ACCOUNT RECOVERY</p>
        <h2>Forgot your password?</h2>
        <p>Enter your email address and we will help you get back in.</p>
      </div>

      <form onSubmit={handleSubmit}>
        <label>
          Email address
          <input
            type="email"
            name="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            autoComplete="email"
            required
          />
        </label>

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
          {loading ? 'Sending code...' : <>Send OTP <span aria-hidden="true">-&gt;</span></>}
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

export default ForgotPassword;
