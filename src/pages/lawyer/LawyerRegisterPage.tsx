import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { User, Mail, MapPin, Lock, Eye, EyeOff, BadgeCheck, Landmark } from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import ScalesIcon from '../../components/ScalesIcon'
import { supabase } from '../../lib/supabase'


export default function LawyerRegisterPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    state: '',
    city: '',
    experience: '',
    fee: '',
    enrollmentNumber: '',
    stateBarCouncil: '',
  })
  const LAW_OPTIONS = [
    "Criminal Law",
    "Family Law",
    "Civil Law",
    "Corporate Law",
    "Tenant Rights",
    "Contract Law"
  ];
  const BAR_COUNCIL_OPTIONS = [
    "Bar Council of Delhi",
    "Bar Council of Maharashtra & Goa",
    "Bar Council of Karnataka",
    "Bar Council of Tamil Nadu",
    "Bar Council of Uttar Pradesh",
    "Bar Council of Rajasthan",
    "Bar Council of West Bengal",
    "Bar Council of Punjab & Haryana",
    "Bar Council of Gujarat",
    "Bar Council of Kerala",
  ];
  const [loading, setLoading] = useState(false)
  const { signOut } = useAuth()
  const navigate = useNavigate()
  const [specialization, setSpecialization] = useState<string | null>(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)


  useEffect(() => {
    const close = () => setShowDropdown(false)
    window.addEventListener("click", close)
    return () => window.removeEventListener("click", close)
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match')
      return
    }

    if (formData.password.length < 6) {
      toast.error('Password must be at least 6 characters')
      return
    }

    if (!specialization) {
      toast.error("Please select specialization")
      return
    }

    if (parseInt(formData.experience) < 0) {
      toast.error("Experience cannot be negative");
      return;
    }

    if (!formData.enrollmentNumber.trim()) {
      toast.error("Enrollment number is required")
      return
    }

    if (!/^[A-Za-z0-9\/-]+$/.test(formData.enrollmentNumber.trim())) {
      toast.error("Enrollment number must be alphanumeric (e.g., DL/1234/2020)")
      return
    }

    if (!formData.stateBarCouncil) {
      toast.error("Please select your State Bar Council")
      return
    }

    if (!formData.state || !formData.city) {
      toast.error("Please select city and state")
      return
    }

    if (!formData.experience || !formData.fee) {
      toast.error("Please fill experience and fee")
      return
    }

    setLoading(true)
    try {
      // ✅ Step 1: Create user
      const { data, error } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
      })
      if (error) throw error

      const user = data.user

      if (!user) {
        throw new Error("Signup failed: user not returned (check email confirmation)")
      }

      if (error) throw error



      // ✅ Step 3: Update profile
      const { error: profileError } = await supabase.from('profiles').insert([
        {
          id: user.id,
          full_name: formData.name,
          email: formData.email,
          state: formData.state,   // ✅ FIXED
          city: formData.city,     // ✅ FIXED
          role: 'lawyer'
        }
      ])

      if (profileError) throw profileError

      // ✅ Step 4: Insert into lawyers table
      const { error: lawyerError } = await supabase.from('lawyers').insert([
        {
          id: user?.id,
          display_name: formData.name,
          location: `${formData.city}, ${formData.state}`,
          specializations: [specialization],
          years_experience: parseInt(formData.experience),
          consultation_fee: parseFloat(formData.fee),
          enrollment_number: formData.enrollmentNumber.trim(),
          state_bar_council: formData.stateBarCouncil,
          verified: false,
          verified_status: 'pending'
        }
      ])

      if (lawyerError) throw lawyerError

      // Force login after signup (no direct dashboard access)
      await signOut()
      toast.success('Lawyer account created! Please sign in to continue.')
      navigate('/lawyer/login')
    } catch (error: any) {
      toast.error(error?.message || 'Failed to create lawyer account')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-transparent py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center space-x-3 mb-6">
            <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center shadow-md shadow-primary/30">
              <ScalesIcon className="w-7 h-7 text-white" />
            </div>
            <div className="text-2xl font-bold text-foreground">CityLawConnect</div>
          </div>
          <h2 className="text-2xl font-bold text-primary">Lawyer Registration</h2>
          <p className="text-sm text-secondary mt-1">Create your professional account</p>
        </div>

        <div className="card p-8">
          <form className="space-y-5" onSubmit={handleSubmit}>
            <div>
              <label className="block text-sm font-medium text-secondary mb-2">Full Name</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <User className="h-5 w-5 text-muted-foreground" />
                </div>
                <input
                  type="text"
                  required
                  placeholder="Jane Advocate"
                  className="input-field pl-10"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-secondary mb-2">Work Email</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-muted-foreground" />
                </div>
                <input
                  type="email"
                  required
                  placeholder="name@lawfirm.com"
                  className="input-field pl-10"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-secondary mb-2">
                State
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <MapPin className="h-5 w-5 text-muted-foreground" />
                </div>

                <input
                  type="text"
                  placeholder="Enter your state"
                  className="input-field pl-10"
                  value={formData.state}
                  onChange={(e) =>
                    setFormData({ ...formData, state: e.target.value })
                  }
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-secondary mb-2">
                City
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <MapPin className="h-5 w-5 text-muted-foreground" />
                </div>

                <input
                  type="text"
                  placeholder="Select your city"
                  className="input-field pl-10"
                  value={formData.city}
                  onChange={(e) =>
                    setFormData({ ...formData, city: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="relative">
              <label className="block text-sm font-medium mb-2">
                Specialization
              </label>

              {/* INPUT BOX */}
              <div
                className="flex min-h-[45px] w-full cursor-pointer flex-wrap gap-2 rounded-2xl border border-border/60 bg-white/85 p-2 shadow-sm transition-all duration-200 focus-within:border-primary/40 focus-within:ring-2 focus-within:ring-primary/20"
                onClick={(e) => {
                  e.stopPropagation()
                  setShowDropdown(true)
                }}
              >
                {specialization ? (
                  <span className="text-black text-sm flex items-center gap-2">
                    {specialization}
                    <button
                      className="text-secondary hover:text-foreground"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSpecialization(null);
                      }}
                    >

                    </button>
                  </span>
                ) : (
                  <span className="text-muted-foreground">Select specialization...</span>
                )}
              </div>

              {/* DROPDOWN */}
              {showDropdown && (
                <div
                  className="absolute z-10 mt-1 max-h-40 w-full overflow-y-auto rounded-xl border border-border/60 bg-white shadow-lg"
                  onClick={(e) => e.stopPropagation()}
                >
                  {LAW_OPTIONS.map((option) => (
                    <div
                      key={option}
                      className="p-2 hover:bg-primary-soft cursor-pointer"
                      onClick={() => {
                        setSpecialization(option);
                        setShowDropdown(false); // close after select
                      }}
                    >
                      {option}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-secondary mb-2">
                Enrollment Number
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <BadgeCheck className="h-5 w-5 text-muted-foreground" />
                </div>
                <input
                  type="text"
                  required
                  placeholder="e.g. DL/1234/2020"
                  className="input-field pl-10"
                  value={formData.enrollmentNumber}
                  onChange={(e) =>
                    setFormData({ ...formData, enrollmentNumber: e.target.value })
                  }
                />
              </div>
              <p className="mt-1 text-xs text-secondary">
                This will be used to verify your lawyer credentials
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-secondary mb-2">
                State Bar Council
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Landmark className="h-5 w-5 text-muted-foreground" />
                </div>
                <select
                  required
                  value={formData.stateBarCouncil}
                  onChange={(e) =>
                    setFormData({ ...formData, stateBarCouncil: e.target.value })
                  }
                  className="input-field pl-10"
                >
                  <option value="">Select State Bar Council</option>
                  {BAR_COUNCIL_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-secondary mb-2">
                Years of Experience
              </label>

              <input
                type="number"
                min="0"
                max="60"
                placeholder="e.g. 5"
                className="input-field"
                value={formData.experience}
                onChange={(e) => {
                  const value = Math.max(0, Number(e.target.value));
                  setFormData({ ...formData, experience: value.toString() });
                }}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-secondary mb-2">
                Consultation Fee (₹/hr)
              </label>

              <input
                type="number"
                placeholder="e.g. 1000"
                className="input-field"
                value={formData.fee}
                onChange={(e) =>
                  setFormData({ ...formData, fee: e.target.value })
                }
              />
            </div>


            <div>
              <label className="block text-sm font-medium text-secondary mb-2">Password</label>
              <div className="relative">
                {/* LEFT ICON */}
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-muted-foreground" />
                </div>

                {/* INPUT */}
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="Password"
                  className="input-field pl-10 pr-10"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                />

                {/* EYE ICON */}
                <div
                  className="absolute inset-y-0 right-0 pr-3 flex items-center cursor-pointer"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5 text-secondary" />
                  ) : (
                    <Eye className="h-5 w-5 text-secondary" />
                  )}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-secondary mb-2">Confirm Password</label>
              <div className="relative">
                {/* LEFT ICON */}
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-muted-foreground" />
                </div>

                {/* INPUT */}
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  required
                  placeholder="Confirm Password"
                  className="input-field pl-10 pr-10"
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                />

                {/* EYE ICON */}
                <div
                  className="absolute inset-y-0 right-0 pr-3 flex items-center cursor-pointer"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-5 w-5 text-secondary" />
                  ) : (
                    <Eye className="h-5 w-5 text-secondary" />
                  )}
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full"
            >
              {loading ? 'Creating Account...' : 'Create Lawyer Account'}
            </button>

            <div className="text-center">
              <p className="text-sm text-secondary">
                Already have a lawyer account?{' '}
                <Link to="/lawyer/login" className="text-accent hover:text-accent-dark font-medium">
                  Sign in
                </Link>
              </p>
              <p className="text-xs text-secondary mt-2">
                Not a lawyer?{' '}
                <Link to="/auth/register" className="text-accent hover:text-accent-dark font-medium">
                  Create a user account
                </Link>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

