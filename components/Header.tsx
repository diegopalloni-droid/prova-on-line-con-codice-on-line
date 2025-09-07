import React from 'react';
import { useAuth } from '../context/AuthContext';
import ArrowLeftOnRectangleIcon from './icons/ArrowLeftOnRectangleIcon';
import { Link, NavLink } from 'react-router-dom';
import { UserRole } from '../types';

const NavItem: React.FC<{ to: string; children: React.ReactNode }> = ({ to, children }) => (
    <NavLink
        to={to}
        className={({ isActive }) =>
            `px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                isActive
                    ? 'bg-green-100 text-green-900 shadow-sm'
                    : 'text-gray-600 hover:bg-green-50 hover:text-green-800'
            }`
        }
    >
        {children}
    </NavLink>
);


const Header: React.FC = () => {
    const { user, logout } = useAuth();

    const renderNavLinks = () => {
        if (!user) return null;

        const links = [];

        // All authenticated users with a role can see the warehouse
        if ([UserRole.Manager, UserRole.Sales, UserRole.Warehouse].includes(user.role)) {
            links.push(<NavItem key="magazzino" to="/magazzino">Magazzino</NavItem>);
        }
        // Only Sales and Manager can see Sales page
        if ([UserRole.Manager, UserRole.Sales].includes(user.role)) {
            links.push(<NavItem key="vendite" to="/vendite">Forza Vendita</NavItem>);
        }
        // Only Manager can see Manager page
        if (user.role === UserRole.Manager) {
            links.push(<NavItem key="responsabile" to="/responsabile">Analisi</NavItem>);
        }
        
        return <div className="hidden md:flex items-center space-x-2 lg:space-x-4">{links}</div>;
    };

    return (
        <header className="bg-white/60 backdrop-blur-md shadow-sm sticky top-0 z-50 transition-colors duration-300">
            <nav className="container mx-auto px-6 py-3 flex justify-between items-center">
                <div className="flex items-center gap-4 lg:gap-8">
                    <Link to="/" className="text-xl lg:text-2xl font-bold text-green-900">
                        CGS Sementi
                    </Link>
                    {renderNavLinks()}
                </div>
              
                {user ? (
                  <div className="flex items-center gap-4">
                      <span className="text-gray-700 hidden sm:block">
                          Benvenuto, <span className="font-semibold text-green-900">{user.username}</span>
                      </span>
                      <button
                        onClick={logout}
                        className="flex items-center px-4 py-2 bg-green-50 text-green-800 font-semibold rounded-full shadow-sm hover:bg-green-100 transition-all duration-300 transform hover:scale-105"
                      >
                          <ArrowLeftOnRectangleIcon />
                          <span className="hidden sm:inline">Logout</span>
                      </button>
                  </div>
                ) : (
                    <Link to="/login" className="px-6 py-2 bg-green-600 text-white font-bold rounded-full shadow-lg hover:bg-green-700 transition-all duration-300 transform hover:scale-105">
                        Login
                    </Link>
                )}
            </nav>
        </header>
    );
};

export default Header;