import { Link, Outlet } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useEffect, useState } from 'react';

export default function AppLayout() {
  const { logout, user } = useAuth();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 20);
    };

    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className="min-h-screen bg-white">
      <header
          className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 font-bold
          ${
            scrolled
              ? 'bg-transparent backdrop-blur-md shadow-md  text-yellow-500'
              : 'bg-transparent text-yellow-500'
          }`}
        >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
        <h1 className="text-4xl shiny-gold">Roamly</h1>
          <nav className="flex gap-5 text-lg">
            <Link to="/dashboard">Dashboard</Link>
            {/* <Link to="/itinerary/new">Itineraries</Link> */}
            <p >Profile</p>
            {user?.role === 'owner' && <Link to="/admin">Admin</Link>}
            {user?.role === 'owner' && <Link to="/team">Team</Link>}
          </nav>
          <button onClick={logout} 
            className={`rounded-lg text-lg px-3 py-1`}
                      // ${
                      //   scrolled
                      //     ? ' border border-yellow-500 bg-yellow-500'
                      //     : 'shiny-gold'
                      // }

          >Log Out</button>
        </div>
      </header>
      <main className="w-full h-full">
        <Outlet />
      </main>
    </div>
  );
}
