import { ReactNode } from 'react'
import Navbar from './Navbar'
import Footer from './Footer'
import EmergencyButton from './EmergencyButton'

interface LayoutProps {
  children: ReactNode
}

export default function Layout({ children }: LayoutProps) {
  return (
    <div className="min-h-screen flex flex-col bg-transparent">
      <Navbar />
      <main className="flex-grow">
        {children}
      </main>
      <Footer />
      <EmergencyButton />
    </div>
  )
}


