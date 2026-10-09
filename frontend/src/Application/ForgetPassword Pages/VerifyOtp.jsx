import { useEffect, useState } from 'react';
import { NavLink, useLocation, useNavigate, Navigate } from 'react-router';
import { forgotPassword, verifyOtp } from '../../services/forgotpassService.js';

function VerifyOtp() {
  const location = useLocation();
  const navigate = useNavigate();
  const userEmail = location.state?.email;
  const OtpSentMessage = location.state?.message || 'your otp is sent if the account exist';

  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [countdown, setCountdown] = useState(30);
  const [AttemptsLeft, setAttemptsLeft] = useState(3);

  useEffect(() => {
      if (OtpSentMessage) {
        setMessage(OtpSentMessage);
      }
  }, [OtpSentMessage])
  
  
 useEffect(() => {
  const timer = setInterval(() => {
    setCountdown(current => {
      if (current <= 1) {
        clearInterval(timer);
        return 0;
      }

      return current - 1;
    });
  }, 1000);

  return () => clearInterval(timer);
}, []);
  
  
  if(!userEmail) return <Navigate to={'/forgot-password'} replace/>;
  
  const handleOtpChange = (event) => {
    const cleanedValue = event.target.value.replace(/\D/g, '').slice(0, 6);
    setOtp(cleanedValue);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!/^\d{6}$/.test(otp)) {
      setError('Please enter the 6-digit verification code.');
      setMessage('');
      return;
    }

    setError('');
    setMessage('');
    setLoading(true);

    try {
      const verifyOtpMessage = await verifyOtp(userEmail, otp);
      setMessage(verifyOtpMessage);

      navigate('/reset-password', {
        state: { email: userEmail, otpverified: true },
        replace: true,
      });

    } catch (error) {

      setError(error?.response?.data?.message || 'something went wrong!');
      setAttemptsLeft(current => Math.max(current - 1, 0));
      setOtp('');

    }finally{
      setLoading(false);
    }
  };

  const handleResendOtp = async() => {
    setError('');
    setOtp('');
    
    try {
      const resendOtpMessage = await forgotPassword(userEmail);

      if(resendOtpMessage){
        setMessage('A new verification code has been requested.');
      }
      
      setCountdown(30);
      setAttemptsLeft(3);
    } catch (error) {
      setError(error?.response?.data?.message || 'An error occured');
    }

  };

  return (
    <div className="form-wrap">
      <div className="mobile-brand">NORTHSTAR</div>
      <div className="form-heading">
        <p className="eyebrow">STEP 2 OF 3</p>
        <h2>Verify your email</h2>
        <p>
          Enter the 6-digit code we sent to <strong>{userEmail}</strong>.
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        <label>
          Verification code
          <input
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength="6"
            value={otp}
            onChange={handleOtpChange}
            placeholder="123456"
            autoComplete="one-time-code"
            required
          />
        </label>

        <div
          className="form-options"
          style={{
            justifyContent: 'flex-end',
            flexDirection: 'column',
            alignItems: 'flex-end',
          }}
        >
          <button
            type="button"
            className="text-button"
            onClick={handleResendOtp}
            disabled={countdown > 0}
            style={{
              opacity: countdown > 0 ? 0.6 : 1,
              cursor: countdown > 0 ? 'not-allowed' : 'pointer',
            }}
          >
            {countdown > 0
              ? `Resend code in 00:${String(countdown).padStart(2, '0')}`
              : 'Resend OTP'}
          </button>

          <p style={{ opacity: 0.6, fontSize: '0.8rem', margin: 0 }}>
            Attempts left: {AttemptsLeft}
          </p>
        </div>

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

        <button className="submit-button" type="submit" disabled={loading || AttemptsLeft ===0} >
          {loading ? 'Verifying...' : AttemptsLeft===0 ? 'Verification Locked' : <>Verify OTP <span aria-hidden="true">-&gt;</span></>}
          
        </button>
      </form>

      <p className="switch-mode">
        <NavLink to="/forgot-password" className="text-button">
          Back to Forgot Password
        </NavLink>
      </p>
    </div>
  );
}

export default VerifyOtp;
