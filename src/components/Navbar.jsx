import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useTheme } from '../hooks/useTheme';
import { Button } from './ui/button';
import { Menu, X, User, LogOut, LayoutDashboard, Moon, Sun, Shield } from 'lucide-react';
import { useState } from 'react';

export default function Navbar() {
  const { currentUser, isAdmin, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  return (
    <nav className="bg-white dark:bg-gray-800 shadow-md sticky top-0 z-40 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <span className="text-2xl font-bold text-primary dark:text-blue-400">🛍️ Smart Shop</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-6">
            <Link to="/" className="text-gray-700 dark:text-gray-300 hover:text-primary dark:hover:text-blue-400 transition">
              Home
            </Link>
            <Link to="/products" className="text-gray-700 dark:text-gray-300 hover:text-primary dark:hover:text-blue-400 transition">
              Products
            </Link>
            <Link to="/announcements" className="text-gray-700 dark:text-gray-300 hover:text-primary dark:hover:text-blue-400 transition">
              Announcements
            </Link>
            
            {currentUser ? (
              <>
                <Link to="/my-orders" className="text-gray-700 dark:text-gray-300 hover:text-primary dark:hover:text-blue-400 transition">
                  My Orders
                </Link>
                {isAdmin && (
                  <Link to="/admin">
                    <Button variant="default" size="sm" className="gap-2">
                      <Shield className="w-4 h-4" />
                      Admin Panel
                    </Button>
                  </Link>
                )}
                
                {/* Theme Toggle */}
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={toggleTheme}
                  className="text-gray-700 dark:text-gray-300"
                >
                  {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                </Button>
                
                <div className="flex items-center gap-3">
                  <span className="text-sm text-gray-600 dark:text-gray-400 flex items-center gap-2">
                    <User className="w-4 h-4" />
                    {currentUser.email}
                  </span>
                  <Button variant="outline" size="sm" onClick={handleLogout}>
                    <LogOut className="w-4 h-4 mr-1" />
                    Logout
                  </Button>
                </div>
              </>
            ) : (
              <>
                {/* Theme Toggle for non-logged in users */}
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={toggleTheme}
                  className="text-gray-700 dark:text-gray-300"
                >
                  {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                </Button>
                <Link to="/login">
                  <Button>Login</Button>
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center gap-2">
            {/* Theme Toggle Mobile */}
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              className="text-gray-700 dark:text-gray-300"
            >
              {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </Button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="text-gray-700 dark:text-gray-300 hover:text-primary dark:hover:text-blue-400"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="md:hidden pb-6 space-y-3 bg-white dark:bg-gray-800 border-t dark:border-gray-700">
            <Link
              to="/"
              className="block py-3 px-2 text-gray-700 dark:text-gray-300 hover:text-primary dark:hover:text-blue-400 transition"
              onClick={() => setMobileMenuOpen(false)}
            >
              Home
            </Link>
            <Link
              to="/products"
              className="block py-3 px-2 text-gray-700 dark:text-gray-300 hover:text-primary dark:hover:text-blue-400 transition"
              onClick={() => setMobileMenuOpen(false)}
            >
              Products
            </Link>
            <Link
              to="/announcements"
              className="block py-3 px-2 text-gray-700 dark:text-gray-300 hover:text-primary dark:hover:text-blue-400 transition"
              onClick={() => setMobileMenuOpen(false)}
            >
              Announcements
            </Link>
            
            {currentUser ? (
              <>
                <Link
                  to="/my-orders"
                  className="block py-3 px-2 text-gray-700 dark:text-gray-300 hover:text-primary dark:hover:text-blue-400 transition"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  My Orders
                </Link>
                {isAdmin && (
                  <Link
                    to="/admin"
                    className="block py-3 px-2"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <div className="flex items-center gap-2 text-primary dark:text-blue-400 font-semibold">
                      <Shield className="w-4 h-4" />
                      Admin Panel
                    </div>
                  </Link>
                )}
                <div className="pt-3 border-t dark:border-gray-700 px-2">
                  <p className="text-sm text-gray-600 dark:text-gray-400 py-2">{currentUser.email}</p>
                  <Button variant="outline" size="sm" onClick={handleLogout} className="w-full">
                    <LogOut className="w-4 h-4 mr-1" />
                    Logout
                  </Button>
                </div>
              </>
            ) : (
              <div className="px-2">
                <Link to="/login" onClick={() => setMobileMenuOpen(false)}>
                  <Button className="w-full mt-2">Login</Button>
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}

