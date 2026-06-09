import { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  forgotPasswordRequestApi,
  forgotPasswordVerifyApi,
  forgotPasswordResetApi,
} from '../../api/auth.api';
import { resolveApiError } from '../../utils/apiError';

const STEPS = {
  REQUEST: 1,
  VERIFY: 2,
  RESET: 3,
};

// ── Custom 6-digit OTP input (no external dependency) ──────────────────────
function OtpInput({ value, onChange, disabled }) {
  const inputsRef = useRef([]);
  const digits = Array.from({ length: 6 }, (_, i) => value[i] ?? '');

  const handleChange = (e, idx) => {
    const char = e.target.value.replace(/\D/g, '').slice(-1);
    const next = [...digits];
    next[idx] = char;
    onChange(next.join(''));
    if (char && idx < 5) inputsRef.current[idx + 1]?.focus();
  };

  const handleKeyDown = (e, idx) => {
    if (e.key === 'Backspace') {
      if (digits[idx]) {
        const next = [...digits];
        next[idx] = '';
        onChange(next.join(''));
      } else if (idx > 0) {
        inputsRef.current[idx - 1]?.focus();
      }
    } else if (e.key === 'ArrowLeft' && idx > 0) {
      inputsRef.current[idx - 1]?.focus();
    } else if (e.key === 'ArrowRight' && idx < 5) {
      inputsRef.current[idx + 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (pasted) {
      onChange(pasted.padEnd(6, '').slice(0, 6));
      const focusIdx = Math.min(pasted.length, 5);
      inputsRef.current[focusIdx]?.focus();
    }
    e.preventDefault();
  };

  return (
    <div className="flex justify-center gap-2">
      {digits.map((d, i) => (
        <input
          key={i}
          ref={(el) => (inputsRef.current[i] = el)}
          type="text"
          inputMode="numeric"
          maxLength={1}
          value={d}
          autoFocus={i === 0}
          disabled={disabled}
          onChange={(e) => handleChange(e, i)}
          onKeyDown={(e) => handleKeyDown(e, i)}
          onPaste={handlePaste}
          className="w-10 h-10 text-center text-sm font-semibold text-black bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-amber-300 focus:ring-1 focus:ring-amber-300 disabled:opacity-50"
        />
      ))}
    </div>
  );
}

// ── Main page ───────────────────────────────────────────────────────────────
export default function ForgotPassword() {
  const [step, setStep] = useState(STEPS.REQUEST);
  const [form, setForm] = useState({
    email: '',
    otp: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const onChangeField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (error) setError('');
  };

  const handleRequestOtp = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');
    try {
      await forgotPasswordRequestApi({ email: form.email.trim() });
      toast.success('OTP sent to your registered email');
      setStep(STEPS.VERIFY);
    } catch (err) {
      const { formMessage } = resolveApiError(err, 'Failed to send OTP');
      setError(formMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (form.otp.trim().length !== 6) {
      setError('Please enter the 6-digit OTP.');
      return;
    }
    setIsSubmitting(true);
    setError('');
    try {
      await forgotPasswordVerifyApi({ email: form.email.trim(), otp: form.otp.trim() });
      toast.success('OTP verified');
      setStep(STEPS.RESET);
    } catch (err) {
      const { formMessage } = resolveApiError(err, 'OTP verification failed');
      setError(formMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (form.newPassword !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setIsSubmitting(true);
    setError('');
    try {
      await forgotPasswordResetApi({
        email: form.email.trim(),
        newPassword: form.newPassword,
        confirmPassword: form.confirmPassword,
      });
      toast.success('Password updated successfully');
      navigate('/login');
    } catch (err) {
      const { formMessage } = resolveApiError(err, 'Password reset failed');
      setError(formMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="relative min-h-screen overflow-hidden flex items-center justify-center">
      {/* <video
        className="absolute inset-0 w-full h-full object-cover"
        src="/travel.mp4"
        autoPlay
        loop
        muted
        playsInline
      /> */}

      <img
  className="absolute inset-0 w-full h-full object-cover"
  src="/travel.png"
  alt="Travel background"
/>
      <div className="absolute inset-0 bg-black/40" />

      <div className="absolute top-0 left-0 z-10 p-10 md:p-14 max-w-xl">
        <span className="text-white text-2xl font-semibold tracking-tight block mb-8">Roamly</span>
      </div>

      <div className="absolute bottom-0 left-0 z-10 p-10 md:p-14 max-w-xl">
        <p className="text-4xl md:text-5xl font-bold leading-tight mb-4 text-white">
          Turn your dream
          <br />
          destinations into plans.
        </p>
        <p className="text-lg text-white/85">
          Join thousands of travelers who plan, track, and share their itineraries seamlessly.
        </p>
      </div>

      <div className="relative z-10 w-full flex items-center justify-end pr-8 md:pr-24 lg:pr-40">
        <div className="w-full max-w-md bg-white/97 backdrop-blur-md rounded-2xl shadow-2xl p-8 md:p-10">
          <h1 className="text-4xl font-bold text-amber-300 mb-2">Forgot Password</h1>
          <p className="text-white/85 text-sm mb-8">
            {step === STEPS.REQUEST && 'Get an OTP on your registered email to continue.'}
            {step === STEPS.VERIFY && 'Enter the OTP sent to your registered email.'}
            {step === STEPS.RESET && 'Set your new password securely.'}
          </p>

          {step === STEPS.REQUEST && (
            <form onSubmit={handleRequestOtp} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-white/85 mb-2">Email</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => onChangeField('email', e.target.value)}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm text-black focus:outline-none focus:border-amber-300 focus:ring-1 focus:ring-amber-300"
                  placeholder="Enter your account email"
                  disabled={isSubmitting}
                  required
                />
              </div>
              {error && <p className="text-red-500 text-xs">{error}</p>}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-amber-300 hover:bg-amber-400 disabled:opacity-60 py-3 rounded-xl text-black font-semibold text-sm transition-all"
              >
                {isSubmitting ? 'Sending OTP...' : 'Send OTP →'}
              </button>
            </form>
          )}

          {step === STEPS.VERIFY && (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-white/85 mb-2">Email OTP</label>
                <OtpInput
                  value={form.otp}
                  onChange={(val) => onChangeField('otp', val)}
                  disabled={isSubmitting}
                />
              </div>
              {error && <p className="text-red-500 text-xs">{error}</p>}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-amber-300 hover:bg-amber-400 disabled:opacity-60 py-3 rounded-xl text-black font-semibold text-sm transition-all"
              >
                {isSubmitting ? 'Verifying...' : 'Verify OTP →'}
              </button>
            </form>
          )}

          {step === STEPS.RESET && (
            <form onSubmit={handleResetPassword} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-white/85 mb-2">New Password</label>
                <input
                  type="password"
                  value={form.newPassword}
                  onChange={(e) => onChangeField('newPassword', e.target.value)}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm text-black focus:outline-none focus:border-amber-300 focus:ring-1 focus:ring-amber-300"
                  placeholder="Enter new password"
                  disabled={isSubmitting}
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-white/85 mb-2">Confirm Password</label>
                <input
                  type="password"
                  value={form.confirmPassword}
                  onChange={(e) => onChangeField('confirmPassword', e.target.value)}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm text-black focus:outline-none focus:border-amber-300 focus:ring-1 focus:ring-amber-300"
                  placeholder="Confirm new password"
                  disabled={isSubmitting}
                  required
                />
              </div>
              {error && <p className="text-red-500 text-xs">{error}</p>}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-amber-300 hover:bg-amber-400 disabled:opacity-60 py-3 rounded-xl text-black font-semibold text-sm transition-all"
              >
                {isSubmitting ? 'Saving...' : 'Save Password →'}
              </button>
            </form>
          )}

          <p className="text-center text-white/85 text-sm mt-5">
            Back to{' '}
            <Link to="/login" className="text-amber-300 font-medium hover:text-amber-400">
              Login
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}