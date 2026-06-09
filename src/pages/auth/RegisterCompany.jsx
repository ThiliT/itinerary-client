import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { registerCompanyApi } from '../../api/auth.api';
import { useAuth } from '../../hooks/useAuth';
import { resolveApiError } from '../../utils/apiError';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEye, faEyeSlash } from '@fortawesome/free-solid-svg-icons';

export default function RegisterCompany() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [form, setForm] = useState({
    companyName: '',
    ownerName: '',
    email: '',
    password: '',
    confirmPassword: '',
    country: '',
    phone: '',
  });

  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const onChangeField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) setFieldErrors((prev) => ({ ...prev, [field]: '' }));
    if (error) setError('');
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setFieldErrors({});
    if (form.password !== form.confirmPassword) {
      setFieldErrors({ confirmPassword: 'Passwords do not match.' });
      return;
    }

    setIsSubmitting(true);

    try {
      const data = await registerCompanyApi({
        ...form,
        email: form.email.trim(),
      });
      login({ token: data.token, tokenExpiresAt: data.tokenExpiresAt, user: data.user });
      toast.success('Company created successfully');
      navigate('/dashboard');
    } catch (err) {
      const { formMessage, fieldErrors: nextFieldErrors } = resolveApiError(err, 'Registration failed');
      setFieldErrors(nextFieldErrors);
      setError(formMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  // return (
  //   <main className="min-h-screen bg-gradient-to-br from-cyan-50 to-white flex items-center justify-center p-6">
  //     <div className="w-full max-w-[1080px] bg-white rounded-3xl shadow-2xl overflow-hidden grid md:grid-cols-2">
        
  //       {/* Left Side - Image (unchanged) */}
  //       <div className="relative h-[650px] md:h-auto bg-gradient-to-br from-emerald-900 to-teal-900 overflow-hidden">
  //         <img
  //           src="https://images.unsplash.com/photo-1506905925346-21bda4d32df4"
  //           alt="Mountain road"
  //           className="absolute inset-0 w-full h-full object-cover"
  //         />
  //         <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-black/40 to-black/70" />

  //         <div className="absolute top-8 left-8 flex items-center gap-3">
  //           <span className="text-white text-2xl font-semibold tracking-tight">Roamly</span>
  //         </div>

  //         <div className="absolute bottom-12 left-8 right-8 text-white">
  //           <p className="text-4xl md:text-5xl font-bold leading-tight mb-6">
  //             Turn your dream<br />destinations into plans.
  //           </p>
  //           <p className="text-lg opacity-90 max-w-md">
  //             Join thousands of travelers who plan, track, and share their itineraries seamlessly.
  //           </p>
  //         </div>
  //       </div>

  //       {/* Right Side - Form */}
  //       <div className="flex flex-col justify-center p-6 md:p-8 max-h-screen overflow-hidden">
  //         <div className="max-w-md mx-auto w-full">
  //           <h1 className="text-4xl font-semibold text-gray-900 mb-1">Create company account</h1>
  //           <p className="text-gray-600 mb-4">Set up your company workspace and owner account.</p>

  //           <form onSubmit={submit} className="space-y-3">
  //             <div className="grid grid-cols-1 gap-2"> 

  //               {/* Company Name */}
  //               <div>
  //                 <label className="block text-sm font-medium text-gray-700 mb-1">
  //                   Company Name
  //                 </label>
  //                 <input
  //                   type="text"
  //                   value={form.companyName}
  //                   onChange={(e) => onChangeField('companyName', e.target.value)}
  //                   className={`w-full px-5 py-3 bg-gray-50 border rounded-2xl focus:outline-none focus:ring-1 ${
  //                     fieldErrors.companyName
  //                       ? 'border-red-400 focus:border-red-500 focus:ring-red-400'
  //                       : 'border-gray-200 focus:border-emerald-500 focus:ring-emerald-500'
  //                   }`}
  //                   placeholder="Your Company Name"
  //                   required
  //                   disabled={isSubmitting}
  //                 />
  //                 {fieldErrors.companyName && <p className="mt-1 text-red-600 text-xs">{fieldErrors.companyName}</p>}
  //               </div>

  //               {/* Owner Name */}
  //               <div>
  //                 <label className="block text-sm font-medium text-gray-700 mb-1">
  //                   Full Name
  //                 </label>
  //                 <input
  //                   type="text"
  //                   value={form.ownerName}
  //                   onChange={(e) => onChangeField('ownerName', e.target.value)}
  //                   className={`w-full px-5 py-3 bg-gray-50 border rounded-2xl focus:outline-none focus:ring-1 ${
  //                     fieldErrors.ownerName
  //                       ? 'border-red-400 focus:border-red-500 focus:ring-red-400'
  //                       : 'border-gray-200 focus:border-emerald-500 focus:ring-emerald-500'
  //                   }`}
  //                   placeholder="Full Name"
  //                   required
  //                   disabled={isSubmitting}
  //                 />
  //                 {fieldErrors.ownerName && <p className="mt-1 text-red-600 text-xs">{fieldErrors.ownerName}</p>}
  //               </div>

  //               {/* Email */}
  //               <div>
  //                 <label className="block text-sm font-medium text-gray-700 mb-1">
  //                   Email
  //                 </label>
  //                 <input
  //                   type="email"
  //                   value={form.email}
  //                   onChange={(e) => onChangeField('email', e.target.value)}
  //                   className={`w-full px-5 py-3 bg-gray-50 border rounded-2xl focus:outline-none focus:ring-1 ${
  //                     fieldErrors.email
  //                       ? 'border-red-400 focus:border-red-500 focus:ring-red-400'
  //                       : 'border-gray-200 focus:border-emerald-500 focus:ring-emerald-500'
  //                   }`}
  //                   placeholder="Email"
  //                   required
  //                   disabled={isSubmitting}
  //                 />
  //                 {fieldErrors.email && <p className="mt-1 text-red-600 text-xs">{fieldErrors.email}</p>}
  //               </div>

  //               {/* Phone */}
  //               <div>
  //                 <label className="block text-sm font-medium text-gray-700 mb-1">
  //                   Contact Number
  //                 </label>
  //                 <input
  //                   type="tel"
  //                   value={form.phone}
  //                   onChange={(e) => onChangeField('phone', e.target.value)}
  //                   className={`w-full px-5 py-3 bg-gray-50 border rounded-2xl focus:outline-none focus:ring-1 ${
  //                     fieldErrors.phone
  //                       ? 'border-red-400 focus:border-red-500 focus:ring-red-400'
  //                       : 'border-gray-200 focus:border-emerald-500 focus:ring-emerald-500'
  //                   }`}
  //                   placeholder="Contact Number"
  //                   disabled={isSubmitting}
  //                 />
  //                 {fieldErrors.phone && <p className="mt-1 text-red-600 text-xs">{fieldErrors.phone}</p>}
  //               </div>

  //               {/* Password */}
  //               <div>
  //                 <label className="block text-sm font-medium text-gray-700 mb-1">
  //                   Password
  //                 </label>
  //                 <div className="relative">
  //                   <input
  //                     type={showPassword ? "text" : "password"}
  //                     value={form.password}
  //                     onChange={(e) => onChangeField('password', e.target.value)}
  //                     className={`w-full px-5 py-3 bg-gray-50 border rounded-2xl focus:outline-none focus:ring-1 ${
  //                       fieldErrors.password
  //                         ? 'border-red-400 focus:border-red-500 focus:ring-red-400'
  //                         : 'border-gray-200 focus:border-emerald-500 focus:ring-emerald-500'
  //                     }`}
  //                     placeholder="Create a strong password"
  //                     required
  //                     disabled={isSubmitting}
  //                   />
  //                   <button
  //                     type="button"
  //                     onClick={() => setShowPassword(!showPassword)}
  //                     className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
  //                   >
  //                     <FontAwesomeIcon icon={showPassword ? faEyeSlash : faEye} />
  //                   </button>
  //                 </div>
  //                 {fieldErrors.password && <p className="mt-1 text-red-600 text-xs">{fieldErrors.password}</p>}
  //               </div>

  //               {/* Confirm Password */}
  //               <div>
  //                 <label className="block text-sm font-medium text-gray-700 mb-1">
  //                   Confirm Password
  //                 </label>
  //                 <div className="relative">
  //                   <input
  //                     type={showConfirmPassword ? "text" : "password"}
  //                     value={form.confirmPassword}
  //                     onChange={(e) => onChangeField('confirmPassword', e.target.value)}
  //                     className={`w-full px-5 py-3 bg-gray-50 border rounded-2xl focus:outline-none focus:ring-1 ${
  //                       fieldErrors.confirmPassword
  //                         ? 'border-red-400 focus:border-red-500 focus:ring-red-400'
  //                         : 'border-gray-200 focus:border-emerald-500 focus:ring-emerald-500'
  //                     }`}
  //                     placeholder="Confirm your password"
  //                     required
  //                     disabled={isSubmitting}
  //                   />
  //                   <button
  //                     type="button"
  //                     onClick={() => setShowConfirmPassword(!showConfirmPassword)}
  //                     className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
  //                   >
  //                     <FontAwesomeIcon icon={showConfirmPassword ? faEyeSlash : faEye} />
  //                   </button>
  //                 </div>
  //                 {fieldErrors.confirmPassword && (
  //                   <p className="mt-1 text-red-600 text-xs">{fieldErrors.confirmPassword}</p>
  //                 )}
  //               </div>
  //             </div>

  //             {error && <p className="text-red-600 text-sm text-center mt-2">{error}</p>}

  //             {/* Submit Button */}
  //             <button
  //               type="submit"
  //               disabled={isSubmitting}
  //               className="w-full bg-emerald-800 hover:bg-emerald-700 disabled:opacity-60 disabled:cursor-not-allowed transition-all py-3.5 rounded-2xl text-white font-semibold text-lg shadow-md shadow-emerald-500/30 mt-2"
  //             >
  //               {isSubmitting ? 'Creating account...' : 'Create Account →'}
  //             </button>

  //             {/* Login Link */}
  //             <p className="text-center text-gray-600 mt-4">
  //               Already have an account?{' '}
  //               <Link to="/login" className="text-emerald-800 font-medium hover:underline">
  //                 Log in
  //               </Link>
  //             </p>
  //           </form>
  //         </div>
  //       </div>
  //     </div>
  //   </main>
  // );
  return (
    <main className="relative min-h-screen overflow-hidden flex items-center justify-center">
  
      {/* Background Video */}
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
      {/* Overlay */}
      <div className="absolute inset-0 bg-black/40" />
  
      {/* Logo */}
      <div className="absolute top-0 left-0 z-10 p-10 md:p-14 max-w-xl">
        <span className="text-white text-2xl font-semibold tracking-tight block mb-8">
          Roamly
        </span>
      </div>
  
      {/* Left Text */}
      <div className="absolute bottom-0 left-0 z-10 p-10 md:p-14 max-w-xl">
        <p className="text-4xl md:text-5xl font-bold leading-tight mb-4 text-white">
          Turn your dream<br />destinations into plans.
        </p>
        <p className="text-lg text-white/85">
          Join thousands of travelers who plan, track, and share their itineraries seamlessly.
        </p>
      </div>
  
      {/* Right Form Card */}
      <div className="relative z-10 w-full flex items-center justify-end pr-8 md:pr-24 lg:pr-40">
        <div className="w-full max-w-md bg-white/97 backdrop-blur-md rounded-2xl shadow-2xl p-6 md:p-8">
  
          <h1 className="text-4xl font-bold text-amber-300 mb-1">
            Create Company
          </h1>
          <p className="text-white/85 text-sm mb-6">
            Set up your company workspace and owner account.
          </p>
  
          <form onSubmit={submit} className="space-y-2.5">
  
            {/* Company Name */}
            <div>
              <label className="block text-xs font-medium text-white/85 mb-1">
                Company Name
              </label>
              <input
                type="text"
                value={form.companyName}
                onChange={(e) => onChangeField('companyName', e.target.value)}
                className={`w-full px-4 py-3 bg-gray-50 border rounded-xl text-sm text-black focus:outline-none ${
                  fieldErrors.companyName
                    ? 'border-red-400 focus:ring-1 focus:ring-red-400'
                    : 'border-gray-200 focus:ring-1 focus:ring-amber-300'
                }`}
                placeholder="Your company name"
                disabled={isSubmitting}
              />
              {fieldErrors.companyName && (
                <p className="mt-1 text-red-500 text-xs">{fieldErrors.companyName}</p>
              )}
            </div>
  
            {/* Owner Name */}
            <div>
              <label className="block text-xs font-medium text-white/85 mb-1">
                Owner Name
              </label>
              <input
                type="text"
                value={form.ownerName}
                onChange={(e) => onChangeField('ownerName', e.target.value)}
                className={`w-full px-4 py-3 bg-gray-50 border rounded-xl text-sm text-black focus:outline-none ${
                  fieldErrors.ownerName
                    ? 'border-red-400 focus:ring-1 focus:ring-red-400'
                    : 'border-gray-200 focus:ring-1 focus:ring-amber-300'
                }`}
                placeholder="Full name"
                disabled={isSubmitting}
              />
              {fieldErrors.ownerName && (
                <p className="mt-1 text-red-500 text-xs">{fieldErrors.ownerName}</p>
              )}
            </div>
  
            {/* Email */}
            <div>
              <label className="block text-xs font-medium text-white/85 mb-1">
                Email
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => onChangeField('email', e.target.value)}
                className={`w-full px-4 py-3 bg-gray-50 border rounded-xl text-sm text-black focus:outline-none ${
                  fieldErrors.email
                    ? 'border-red-400 focus:ring-1 focus:ring-red-400'
                    : 'border-gray-200 focus:ring-1 focus:ring-amber-300'
                }`}
                placeholder="Enter email"
                disabled={isSubmitting}
              />
              {fieldErrors.email && (
                <p className="mt-1 text-red-500 text-xs">{fieldErrors.email}</p>
              )}
            </div>
  
            {/* Phone */}
            <div>
              <label className="block text-xs font-medium text-white/85 mb-1">
                Contact Number
              </label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => onChangeField('phone', e.target.value)}
                className={`w-full px-4 py-3 bg-gray-50 border rounded-xl text-sm text-black focus:outline-none ${
                  fieldErrors.phone
                    ? 'border-red-400 focus:ring-1 focus:ring-red-400'
                    : 'border-gray-200 focus:ring-1 focus:ring-amber-300'
                }`}
                placeholder="Phone number"
                disabled={isSubmitting}
              />
              {fieldErrors.phone && (
                <p className="mt-1 text-red-500 text-xs">{fieldErrors.phone}</p>
              )}
            </div>
  
            {/* Password */}
            <div>
              <label className="block text-xs font-medium text-white/85 mb-1">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                  onChange={(e) => onChangeField('password', e.target.value)}
                  className={`w-full pl-4 pr-10 py-3 bg-gray-50 border rounded-xl text-sm text-black focus:outline-none ${
                    fieldErrors.password
                      ? 'border-red-400 focus:ring-1 focus:ring-red-400'
                      : 'border-gray-200 focus:ring-1 focus:ring-amber-300'
                  }`}
                  placeholder="Create password"
                  disabled={isSubmitting}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                >
                  <FontAwesomeIcon icon={showPassword ? faEyeSlash : faEye} />
                </button>
              </div>
              {fieldErrors.password && (
                <p className="text-red-500 text-xs">{fieldErrors.password}</p>
              )}
            </div>
  
            {/* Confirm Password */}
            <div>
              <label className="block text-xs font-medium text-white/85 mb-1">
                Confirm Password
              </label>
              <div className="relative">
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={form.confirmPassword}
                  onChange={(e) => onChangeField('confirmPassword', e.target.value)}
                  className={`w-full pl-4 pr-10 py-3 bg-gray-50 border rounded-xl text-sm text-black focus:outline-none ${
                    fieldErrors.confirmPassword
                      ? 'border-red-400 focus:ring-1 focus:ring-red-400'
                      : 'border-gray-200 focus:ring-1 focus:ring-amber-300'
                  }`}
                  placeholder="Confirm password"
                  disabled={isSubmitting}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                >
                  <FontAwesomeIcon icon={showConfirmPassword ? faEyeSlash : faEye} />
                </button>
              </div>
              {fieldErrors.confirmPassword && (
                <p className="text-red-500 text-xs">{fieldErrors.confirmPassword}</p>
              )}
            </div>
  
            {/* General Error */}
            {error && <p className="text-red-500 text-xs">{error}</p>}
  
            {/* Submit */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-amber-300 hover:bg-amber-400 disabled:opacity-60 py-3 rounded-xl text-black font-semibold text-sm transition-all mt-3"
            >
              {isSubmitting ? 'Creating...' : 'Create Account →'}
            </button>
  
            {/* Login Link */}
            <p className="text-center text-white/85 text-sm mt-4">
              Already have an account?{' '}
              <Link
                to="/login"
                className="text-amber-300 font-medium hover:text-amber-400"
              >
                Log in
              </Link>
            </p>
  
          </form>
        </div>
      </div>
    </main>
  );
}