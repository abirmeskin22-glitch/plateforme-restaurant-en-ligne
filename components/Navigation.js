import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Logo from './Logo';
import { Menu, X, LogOut, User } from 'lucide-react';

export default function Navigation() {
  const router = useRouter();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userRole, setUserRole] = useState(null);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    window.addEventListener('scroll', handleScroll);
    
    // Vérifier si l'utilisateur est connecté
    const checkAuth = () => {
      if (typeof window !== 'undefined') {
        const token = localStorage.getItem('token');
        if (token) {
          try {
            const payload = JSON.parse(atob(token.split('.')[1]));
            setIsLoggedIn(true);
            setUserRole(payload.role);
          } catch (e) {
            setIsLoggedIn(false);
          }
        }
      }
    };
    
    checkAuth();
    
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLinkClick = (e, href) => {
    if (href.startsWith('#')) {
      e.preventDefault();
      const element = document.querySelector(href);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    }
    setIsMobileMenuOpen(false);
  };

  const handleLogout = () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token');
      document.cookie = 'token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
      setIsLoggedIn(false);
      setUserRole(null);
      router.push('/');
    }
  };

  const getDashboardLink = () => {
    if (userRole === 'client') return '/dashboard/client';
    if (userRole === 'livreur') return '/dashboard/livreur';
    if (userRole === 'restaurant') return '/dashboard/restaurant';
    return '/login';
  };

  const navLinks = [
    { href: '/', label: 'Accueil' },
    { href: '/#story', label: 'Notre Histoire' },
    { href: '/menu', label: 'Menu' },
    { href: '/#reviews', label: 'Avis' },
    { href: '/#contact', label: 'Contact' },
  ];

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-white/95 backdrop-blur-md shadow-lg'
          : 'bg-transparent'
      }`}
    >
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <Logo />

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => handleLinkClick(e, link.href)}
                className={`relative text-lg font-medium transition-colors duration-200 ${
                  isScrolled ? 'text-custom-grey' : 'text-white'
                } hover:text-accent-red after:absolute after:bottom-0 after:left-0 after:w-0 after:h-0.5 after:bg-accent-red after:transition-all after:duration-200 hover:after:w-full`}
              >
                {link.label}
              </a>
            ))}
            {isLoggedIn ? (
              <>
                <Link
                  href={getDashboardLink()}
                  className={`relative text-lg font-medium transition-colors duration-200 ${
                    isScrolled ? 'text-custom-grey' : 'text-white'
                  } hover:text-accent-red flex items-center space-x-1`}
                >
                  <User className="w-5 h-5" />
                  <span>Dashboard</span>
                </Link>
                <button
                  onClick={handleLogout}
                  className={`relative text-lg font-medium transition-colors duration-200 ${
                    isScrolled ? 'text-custom-grey' : 'text-white'
                  } hover:text-accent-red flex items-center space-x-1`}
                >
                  <LogOut className="w-5 h-5" />
                  <span>Déconnexion</span>
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className={`relative text-lg font-medium transition-colors duration-200 ${
                    isScrolled ? 'text-custom-grey' : 'text-white'
                  } hover:text-accent-red`}
                >
                  Connexion
                </Link>
                <Link
                  href="/signup"
                  className={`bg-accent-red text-white px-4 py-2 rounded-lg font-medium transition-all duration-200 hover:bg-accent-red/90`}
                >
                  Inscription
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden text-custom-grey focus:outline-none"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label="Toggle menu"
          >
            {isMobileMenuOpen ? (
              <X className="w-6 h-6" />
            ) : (
              <Menu className="w-6 h-6" />
            )}
          </button>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden mt-4 pb-4 transition-all duration-300">
            <div className="flex flex-col space-y-4">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => handleLinkClick(e, link.href)}
                  className="text-lg font-medium text-custom-grey hover:text-accent-red transition-colors duration-200"
                >
                  {link.label}
                </a>
              ))}
              {isLoggedIn ? (
                <>
                  <Link
                    href={getDashboardLink()}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="text-lg font-medium text-custom-grey hover:text-accent-red transition-colors duration-200 flex items-center space-x-2"
                  >
                    <User className="w-5 h-5" />
                    <span>Dashboard</span>
                  </Link>
                  <button
                    onClick={() => {
                      handleLogout();
                      setIsMobileMenuOpen(false);
                    }}
                    className="text-lg font-medium text-custom-grey hover:text-accent-red transition-colors duration-200 flex items-center space-x-2 text-left"
                  >
                    <LogOut className="w-5 h-5" />
                    <span>Déconnexion</span>
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="text-lg font-medium text-custom-grey hover:text-accent-red transition-colors duration-200"
                  >
                    Connexion
                  </Link>
                  <Link
                    href="/signup"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="bg-accent-red text-white px-4 py-2 rounded-lg font-medium text-center transition-all duration-200 hover:bg-accent-red/90"
                  >
                    Inscription
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}

