import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const auth = useAuth();
  const { user, logoutUser } = auth || { user: null, logoutUser: () => {} };
  const navigate = useNavigate();

  const handleLogout = () => {
    logoutUser();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-800 bg-slate-900/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-tr from-brand-600 to-brand-400 text-white shadow shadow-brand-500/20">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z" />
            </svg>
          </div>
          <span className="text-lg font-bold tracking-tight text-white">
            Inventory <span className="text-brand-400">MS</span>
          </span>
        </div>

        <nav className="hidden md:flex items-center space-x-1">
          <NavLink
            to="/"
            className={({ isActive }) =>
              `rounded-lg px-4 py-2 text-sm font-medium transition duration-200 ${
                isActive
                  ? 'bg-slate-800 text-white shadow-sm'
                  : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'
              }`
            }
          >
            Dashboard
          </NavLink>
          <NavLink
            to="/products"
            className={({ isActive }) =>
              `rounded-lg px-4 py-2 text-sm font-medium transition duration-200 ${
                isActive
                  ? 'bg-slate-800 text-white shadow-sm'
                  : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'
              }`
            }
          >
            Products
          </NavLink>
          <NavLink
            to="/orders"
            className={({ isActive }) =>
              `rounded-lg px-4 py-2 text-sm font-medium transition duration-200 ${
                isActive
                  ? 'bg-slate-800 text-white shadow-sm'
                  : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'
              }`
            }
          >
            Orders
          </NavLink>
        </nav>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3 text-right">
            <div className="hidden sm:block">
              <p className="text-sm font-semibold text-white">{user?.username}</p>
              <p className="text-xs text-slate-400">{user?.role}</p>
            </div>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-slate-800 text-sm font-bold text-brand-400 ring-2 ring-slate-700/50 select-none">
              {user?.username?.[0]?.toUpperCase()}
            </span>
          </div>

          <button
            onClick={handleLogout}
            className="rounded-lg border border-slate-700 bg-slate-800/50 px-3.5 py-1.5 text-xs font-semibold text-white shadow transition duration-200 hover:bg-slate-800 hover:border-slate-600 focus:outline-none"
          >
            Logout
          </button>
        </div>
      </div>
      
      <div className="flex md:hidden border-t border-slate-800 bg-slate-900/50 px-4 py-2 justify-around">
        <NavLink
          to="/"
          className={({ isActive }) =>
            `text-xs font-medium px-3 py-1.5 rounded-md ${isActive ? 'bg-slate-800 text-white' : 'text-slate-400'}`
          }
        >
          Dashboard
        </NavLink>
        <NavLink
          to="/products"
          className={({ isActive }) =>
            `text-xs font-medium px-3 py-1.5 rounded-md ${isActive ? 'bg-slate-800 text-white' : 'text-slate-400'}`
          }
        >
          Products
        </NavLink>
        <NavLink
          to="/orders"
          className={({ isActive }) =>
            `text-xs font-medium px-3 py-1.5 rounded-md ${isActive ? 'bg-slate-800 text-white' : 'text-slate-400'}`
          }
        >
          Orders
        </NavLink>
      </div>
    </header>
  );
}
