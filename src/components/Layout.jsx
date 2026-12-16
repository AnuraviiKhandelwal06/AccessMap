import Footer from './Footer'
import Navbar from './Navbar'

export default function Layout({ page, onNavigate, children }) {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar page={page} onNavigate={onNavigate} />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  )
}
