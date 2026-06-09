import { useGoogleLogin } from '@react-oauth/google';
import { useContext } from 'react';
import { AuthContext } from '../../context/AuthContext'; 
import toast from 'react-hot-toast';

const GoogleSignUpButton = () => {
  const { loginWithGoogle } = useContext(AuthContext); 

  const login = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      try {
        await loginWithGoogle(tokenResponse);
      } catch (error) {
        toast.error('Failed to sign in with Google');
        console.error(error);
      }
    },
    onError: (error) => {
      console.error('Google Login Failed:', error);
      toast.error('Google sign in failed');
    },
  });

  return (
    <button
      type="button"
      onClick={() => login()}
      className="flex items-center justify-center gap-3 border border-gray-200 hover:border-gray-300 py-3.5 rounded-2xl transition-colors w-full"
    >
      <img
        src="https://www.google.com/favicon.ico"
        alt="Google"
        className="w-5 h-5"
      />
      Sign up with Google
    </button>
  );
};

export default GoogleSignUpButton;