import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { Menu, X, User, LogOut } from 'lucide-react'
import { useState } from 'react'

export default function Navigation() {
  const { user, signOut, role } = useAuth()
  const navigate = useNavigate()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const handleSignOut = async () => {
    await signOut()
    navigate('/')
  }

  return (
    <>
      <div className="h-1 w-full bg-gradient-to-r from-primary via-primary-strong to-accent"></div>
      
      <nav className="border-b border-border/70 bg-white/85 shadow-lg backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow-md shadow-primary/30">
                <span className="text-white font-bold text-lg">CL</span>
              </div>
              <div className="text-lg font-semibold tracking-tight text-foreground">CityLaw Connect</div>
            </Link>

          {/* Desktop Navigation */}
          {user && (
            <div className="hidden md:flex items-center space-x-6">
              {role === 'lawyer' ? (
                <Link to="/lawyer/dashboard" className="text-secondary hover:text-primary transition-colors">
                  Lawyer Dashboard
                </Link>
              ) : (
                <Link to="/dashboard" className="text-secondary hover:text-primary transition-colors">
                  Dashboard
                </Link>
              )}
              <Link to="/lawyers" className="text-secondary hover:text-primary transition-colors">
                Find Lawyers
              </Link>
              <Link to="/chat" className="text-secondary hover:text-primary transition-colors">
                Legal Chat
              </Link>
              <Link to="/resources" className="text-secondary hover:text-primary transition-colors">
                Resources
              </Link>
              <Link to="/cases" className="text-secondary hover:text-primary transition-colors">
                My Cases
              </Link>
              {role === 'admin' && (
                <Link to="/admin" className="text-secondary hover:text-primary transition-colors">
                  Admin
                </Link>
              )}
            </div>
          )}

          {/* User Menu */}
          <div className="hidden md:flex items-center space-x-4">
            {user ? (
              <>
                <Link
                  to="/profile"
                  className="flex items-center space-x-2 text-secondary hover:text-primary transition-colors"
                >
                  <User size={20} />
                  <span>Profile</span>
                </Link>
                <button
                  onClick={handleSignOut}
                  className="flex items-center space-x-2 text-secondary hover:text-primary transition-colors"
                >
                  <LogOut size={20} />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <>
                <Link to="/auth/login" className="text-secondary hover:text-primary transition-colors">
                  Login
                </Link>
                <Link to="/auth/register" className="btn-primary px-5 py-2 text-sm">
                  Get Started
                </Link>
                <Link
                  to="/lawyer/login"
                  className="text-secondary hover:text-primary transition-colors"
                >
                  Lawyer Login
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            className="md:hidden text-primary"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation */}
      {mobileMenuOpen && user && (
        <div className="md:hidden bg-white border-t">
          <div className="px-4 pt-2 pb-4 space-y-2">
            <Link
              to={role === 'lawyer' ? '/lawyer/dashboard' : '/dashboard'}
              className="block py-2 text-secondary hover:text-primary transition-colors"
              onClick={() => setMobileMenuOpen(false)}
            >
              {role === 'lawyer' ? 'Lawyer Dashboard' : 'Dashboard'}
            </Link>
            <Link
              to="/lawyers"
              className="block py-2 text-secondary hover:text-primary transition-colors"
              onClick={() => setMobileMenuOpen(false)}
            >
              Find Lawyers
            </Link>
            <Link
              to="/chat"
              className="block py-2 text-secondary hover:text-primary transition-colors"
              onClick={() => setMobileMenuOpen(false)}
            >
              Legal Chat
            </Link>
            <Link
              to="/resources"
              className="block py-2 text-secondary hover:text-primary transition-colors"
              onClick={() => setMobileMenuOpen(false)}
            >
              Resources
            </Link>
            <Link
              to="/cases"
              className="block py-2 text-secondary hover:text-primary transition-colors"
              onClick={() => setMobileMenuOpen(false)}
            >
              My Cases
            </Link>
            <Link
              to="/profile"
              className="block py-2 text-secondary hover:text-primary transition-colors"
              onClick={() => setMobileMenuOpen(false)}
            >
              Profile
            </Link>
            {role === 'admin' && (
              <Link
                to="/admin"
                className="block py-2 text-secondary hover:text-primary transition-colors"
                onClick={() => setMobileMenuOpen(false)}
              >
                Admin
              </Link>
            )}
            <button
              onClick={() => {
                handleSignOut()
                setMobileMenuOpen(false)
              }}
              className="block w-full text-left py-2 text-secondary hover:text-primary transition-colors"
            >
              Logout
            </button>
          </div>
        </div>
      )}
    </nav>
    </>
  )
}

