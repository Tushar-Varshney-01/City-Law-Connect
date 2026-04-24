import { Link } from 'react-router-dom'
import { FileText, Clock, CheckCircle, AlertCircle, Plus } from 'lucide-react'
import { format } from 'date-fns'
import { useAuth } from '../contexts/AuthContext'
import { getLawyerById, listAppointmentsForClient } from '../lib/localData'

type CaseItem = {
  id: string
  title: string
  lawyer: string
  status: 'active' | 'pending' | 'completed' | 'closed'
  category: string
  lastUpdated: string
  nextAction?: string
}

export default function CasesPage() {
  const { user } = useAuth()
  const email = user?.email ?? ''

  const appointments = email ? listAppointmentsForClient(email) : []

  const cases: CaseItem[] = appointments.map((a) => {
    const lawyer = getLawyerById(a.lawyerId)
    const status: CaseItem['status'] =
      a.status === 'confirmed' || a.status === 'pending' ? 'active' : a.status === 'completed' ? 'completed' : 'closed'

    return {
      id: a.id,
      title: `Consultation — ${lawyer?.specialization?.[0] ?? 'Legal Services'}`,
      lawyer: lawyer?.name ?? 'Lawyer',
      status,
      category: lawyer?.specialization?.[0] ?? 'General',
      lastUpdated: a.createdAt,
      nextAction: `${a.date} at ${a.time} (${a.consultationType})`,
    }
  })

  const getStatusColor = (status: CaseItem['status']) => {
    switch (status) {
      case 'active':
        return 'bg-blue-100 text-blue-800'
      case 'pending':
        return 'bg-yellow-100 text-yellow-800'
      case 'completed':
        return 'bg-green-100 text-green-800'
      case 'closed':
        return 'bg-secondary-soft text-secondary-strong'
      default:
        return 'bg-secondary-soft text-secondary-strong'
    }
  }

  const getStatusIcon = (status: CaseItem['status']) => {
    switch (status) {
      case 'active':
        return <Clock className="w-4 h-4" />
      case 'pending':
        return <AlertCircle className="w-4 h-4" />
      case 'completed':
        return <CheckCircle className="w-4 h-4" />
      default:
        return <FileText className="w-4 h-4" />
    }
  }

  const activeCases = cases.filter(c => c.status === 'active')
  const pendingCases = cases.filter(c => c.status === 'pending')
  const completedCases = cases.filter(c => c.status === 'completed')

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-primary mb-2">My Cases</h1>
          <p className="text-secondary">
            Track and manage all your legal cases in one place
          </p>
        </div>
        <Link to="/chat" className="btn-primary flex items-center space-x-2">
          <Plus size={20} />
          <span>New Consultation</span>
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-secondary text-sm mb-1">Active Cases</p>
              <p className="text-3xl font-bold text-primary">{activeCases.length}</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
              <Clock className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-secondary text-sm mb-1">Pending</p>
              <p className="text-3xl font-bold text-primary">{pendingCases.length}</p>
            </div>
            <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
              <AlertCircle className="w-6 h-6 text-yellow-600" />
            </div>
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-secondary text-sm mb-1">Completed</p>
              <p className="text-3xl font-bold text-primary">{completedCases.length}</p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Cases List */}
      <div className="space-y-4">
        {cases.map((caseItem) => (
          <Link
            key={caseItem.id}
            to={`/cases/${caseItem.id}`}
            className="card hover:shadow-lg transition-shadow block"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-2">
                  <h3 className="text-xl font-bold">{caseItem.title}</h3>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold flex items-center space-x-1 ${getStatusColor(caseItem.status)}`}>
                    {getStatusIcon(caseItem.status)}
                    <span>{caseItem.status.toUpperCase()}</span>
                  </span>
                </div>
                <div className="space-y-1">
                  <p className="text-secondary">
                    <span className="font-medium">Lawyer:</span> {caseItem.lawyer}
                  </p>
                  <p className="text-secondary">
                    <span className="font-medium">Category:</span> {caseItem.category}
                  </p>
                  <p className="text-secondary">
                    <span className="font-medium">Last Updated:</span>{' '}
                    {format(new Date(caseItem.lastUpdated), 'MMMM d, yyyy')}
                  </p>
                  {caseItem.nextAction && (
                    <p className="text-accent font-medium mt-2">
                      Next: {caseItem.nextAction}
                    </p>
                  )}
                </div>
              </div>
              <div className="ml-4">
                <span className="text-accent">View Details →</span>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {cases.length === 0 && (
        <div className="text-center py-12">
          <FileText className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
          <p className="text-xl text-secondary mb-4">No cases yet</p>
          <Link to="/chat" className="btn-primary">
            Start Your First Consultation
          </Link>
        </div>
      )}
    </div>
  )
}


