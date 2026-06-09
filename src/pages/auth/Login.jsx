import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { GoogleLogin } from '@react-oauth/google';
import { googleLoginApi, loginApi } from '../../api/auth.api';
import { useAuth } from '../../hooks/useAuth';
import { resolveApiError } from '../../utils/apiError';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEye, faEyeSlash } from '@fortawesome/free-solid-svg-icons';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '', rememberMe: false });
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isGoogleSubmitting, setIsGoogleSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const onChangeField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) setFieldErrors((prev) => ({ ...prev, [field]: '' }));
    if (error) setError('');
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setFieldErrors({});

    setIsSubmitting(true);

    try {
      const data = await loginApi({
        email: form.email.trim(),
        password: form.password,
        rememberMe: form.rememberMe,
      });
      login({ token: data.token, tokenExpiresAt: data.tokenExpiresAt, user: data.user });
      toast.success('Login successful');
      navigate('/dashboard');
    } catch (err) {
      const { formMessage, fieldErrors: nextFieldErrors } = resolveApiError(err, 'Login failed');
      setFieldErrors(nextFieldErrors);
      setError(formMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    if (!credentialResponse?.credential) return;
    setError('');
    setFieldErrors({});
    setIsGoogleSubmitting(true);
    try {
      const data = await googleLoginApi({
        credential: credentialResponse.credential,
        rememberMe: form.rememberMe,
      });
      login({ token: data.token, tokenExpiresAt: data.tokenExpiresAt, user: data.user });
      toast.success('Login successful');
      navigate('/dashboard');
    } catch (err) {
      const { formMessage } = resolveApiError(err, 'Google login failed');
      setError(formMessage);
    } finally {
      setIsGoogleSubmitting(false);
    }
  };

  return (
    <main className="relative min-h-screen overflow-hidden flex items-center justify-center">

  {/* <video
    className="absolute inset-0 w-full h-full object-cover"
    src="/travel.mp4"
    autoPlay loop muted playsInline
  /> */}

  <img
  className="absolute inset-0 w-full h-full object-cover"
  src="/travel.png"
  alt="Travel background"
/>

  <div className="absolute inset-0 bg-black/40" />
  <div className="absolute top-0 left-0 z-10 p-10 md:p-14 max-w-xl">
    <span className="text-white text-2xl font-semibold tracking-tight block mb-8">
      Roamly
    </span>
  </div>

  <div className="absolute bottom-0 left-0 z-10 p-10 md:p-14 max-w-xl">
  <p className="text-4xl md:text-5xl font-bold leading-tight mb-4 text-white">
      Turn your dream<br />destinations into plans.
    </p>
    <p className="text-lg text-white/85">
      Join thousands of travelers who plan, track, and share their itineraries seamlessly.
    </p>
  </div>

<div className="relative z-10 w-full flex items-center justify-end pr-8 md:pr-24 lg:pr-40">
  <div className="w-full max-w-md bg-white/97 backdrop-blur-md rounded-2xl shadow-2xl p-8 md:p-10">

    <h1 className="text-4xl font-bold text-amber-300 mb-2">Welcome Back</h1>
    <p className="text-white/85 text-sm mb-8">
      Please enter your details to sign in.
    </p>

    <form onSubmit={submit} className="space-y-4 md:space-y-5">

      <div>
        <label className="block text-xs font-medium text-white/85 mb-2">Email</label>
        <input
          type="text"
          value={form.email}
          onChange={(e) => onChangeField('email', e.target.value)}
          className={`w-full px-4 py-3 bg-gray-50 border rounded-xl text-sm focus:outline-none transition-all text-black ${
            fieldErrors.email
              ? 'border-red-400 focus:border-red-500 focus:ring-1 focus:ring-red-400'
              : 'border-gray-200 focus:border-amber-300 focus:ring-1 focus:ring-amber-300'
          }`}
          placeholder="Enter your email"
          disabled={isSubmitting}
        />
        {fieldErrors.email && <p className="mt-1 text-red-500 text-xs">{fieldErrors.email}</p>}
      </div>

      <div>
        <label className="block text-xs font-medium text-white/85 mb-1">Password</label>
        <div className="relative">
          <input
            type={showPassword ? 'text' : 'password'}
            value={form.password}
            onChange={(e) => onChangeField('password', e.target.value)}
            className={`w-full pl-4 pr-10 py-3 bg-gray-50 border rounded-xl text-sm focus:outline-none transition-all text-black ${
              fieldErrors.password
                ? 'border-red-400 focus:border-red-500 focus:ring-1 focus:ring-red-400'
                : 'border-gray-200 focus:border-amber-300 focus:ring-1 focus:ring-amber-300'
            }`}
            placeholder="Enter your password"
            disabled={isSubmitting}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            <FontAwesomeIcon icon={showPassword ? faEyeSlash : faEye} />
          </button>
        </div>
        {fieldErrors.password && <p className="text-red-500 text-xs">{fieldErrors.password}</p>}
      </div>

      {error && <p className="text-red-500 text-xs">{error}</p>}

      <div className="flex items-center justify-between text-sm mt-2">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            className="w-4 h-4 accent-amber-300"
            checked={form.rememberMe}
            onChange={(e) => onChangeField('rememberMe', e.target.checked)}
            disabled={isSubmitting || isGoogleSubmitting}
          />
          <span className="text-white/85">Remember me</span>
        </label>
        <Link to="/forgot-password" className="text-amber-300 hover:text-amber-400">
          Forgot password?
        </Link>
      </div>

      <button
        type="submit"
        disabled={isSubmitting || isGoogleSubmitting}
        className="w-full bg-amber-300 hover:bg-amber-400 disabled:opacity-60 disabled:cursor-not-allowed py-3 rounded-xl text-black font-semibold text-sm transition-all mt-3"
      >
        {isSubmitting ? 'Signing in...' : 'Login →'}
      </button>

      <div className="relative flex items-center my-5">
        <div className="flex-grow border-t border-gray-200"></div>
        <span className="mx-4 text-xs text-white/85 whitespace-nowrap">
          OR CONTINUE WITH
        </span>
        <div className="flex-grow border-t border-gray-200"></div>
      </div>

      <div className="mt-2 flex justify-center">
        <GoogleLogin
          onSuccess={handleGoogleSuccess}
          onError={() => setError('Google sign-in failed. Please try again.')}
          text="signup_with"
          shape="pill"
          width="320"
          disabled={isSubmitting || isGoogleSubmitting}
        />
      </div>

      <p className="text-center text-white/85 text-sm mt-4">
        Don't have an account?{' '}
        <Link
          to="/register-company"
          className="text-amber-300 font-medium hover:text-amber-400"
        >
          Create an account
        </Link>
      </p>

    </form>
  </div>
</div>
</main>
  );
}