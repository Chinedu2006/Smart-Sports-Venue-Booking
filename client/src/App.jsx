import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import { FacilityDetailModal, PitchDetailModal } from './components/Shared.jsx';
import HomePage from './pages/HomePage.jsx';
import AboutPage from './pages/AboutPage.jsx';
import PitchesPage from './pages/PitchesPage.jsx';
import BookingPage from './pages/BookingPage.jsx';
import FacilitiesPage from './pages/FacilitiesPage.jsx';
import AuthPages from './pages/AuthPages.jsx';
import CustomerDashboard from './pages/CustomerDashboard.jsx';
import StaffDashboard from './pages/StaffDashboard.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';

function AppShell() {
  const {
    user, route, navigate, pitches, facilities, bookings, users, setUsers,
    auditLogs, setFacilities, toast, setToast, inspectedPitch, setInspectedPitch,
    inspectedFacility, setInspectedFacility, showToast, handleAuthenticate,
    handleCreateBooking, handleCustomerCancelBooking, handleAdminBookingDecision,
    handleSavePitch, handleProfileUpdate, selectedPitchId,
  } = useAuth();
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 flex flex-col font-sans transition-colors duration-200">
      <a href="#main-content" className="sr-only z-50 rounded bg-white px-4 py-3 text-slate-900 focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Skip to main content
      </a>
      <Navbar />
      {toast && <div className="fixed bottom-5 right-5 z-[100] max-w-sm w-full px-4"><div role={toast.type === 'error' ? 'alert' : 'status'} aria-live={toast.type === 'error' ? 'assertive' : 'polite'} className={`flex items-start gap-3 p-4 rounded-2xl shadow-xl border text-sm font-medium ${toast.type === 'error' ? 'bg-rose-950 text-rose-100 border-rose-800' : toast.type === 'info' ? 'bg-slate-900 text-slate-100 border-slate-700' : 'bg-teal-950 text-emerald-100 border-emerald-800'}`}>
        {toast.type === 'error' ? <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" /> : <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />}
        <span className="flex-1">{toast.message}</span><button type="button" onClick={() => setToast(null)} aria-label="Dismiss notification" className="text-white/60 hover:text-white"><X className="w-4 h-4" /></button>
      </div></div>}
      <main id="main-content" className="flex-1">
        {route === 'home' && <HomePage pitches={pitches} navigateTo={navigate} onInspectPitch={setInspectedPitch} />}
        {route === 'about' && <AboutPage />}
        {route === 'pitches' && <PitchesPage pitches={pitches} bookings={bookings} navigateTo={navigate} onInspectPitch={setInspectedPitch} />}
        {route === 'book' && <BookingPage pitches={pitches} bookings={bookings} currentUser={user} initialPitchId={selectedPitchId} onSubmitBooking={handleCreateBooking} navigateTo={navigate} />}
        {route === 'facilities' && <FacilitiesPage facilities={facilities} onInspectFacility={setInspectedFacility} />}
        {['login', 'register', 'forgot-password'].includes(route) && <AuthPages mode={route} onAuthenticate={handleAuthenticate} navigateTo={navigate} />}
        {route === 'dashboard' && user?.role === 'customer' && <CustomerDashboard currentUser={user} onProfileUpdate={handleProfileUpdate} bookings={bookings} pitches={pitches} onCancelBooking={handleCustomerCancelBooking} navigateTo={navigate} showToast={showToast} />}
        {route === 'staff' && user?.role === 'staff' && <StaffDashboard currentUser={user} pitches={pitches} onSavePitch={handleSavePitch} facilities={facilities} bookings={bookings} onInspectFacility={setInspectedFacility} showToast={showToast} />}
        {route === 'admin' && user?.role === 'admin' && <AdminDashboard currentUser={user} pitches={pitches} onSavePitch={handleSavePitch} facilities={facilities} setFacilities={setFacilities} bookings={bookings} users={users} setUsers={setUsers} auditLogs={auditLogs} onBookingDecision={handleAdminBookingDecision} showToast={showToast} />}
      </main>
      {inspectedPitch && <PitchDetailModal pitch={inspectedPitch} bookings={bookings} onClose={() => setInspectedPitch(null)} onBook={(pitchId) => { setInspectedPitch(null); navigate('book', pitchId); }} />}
      {inspectedFacility && <FacilityDetailModal facility={inspectedFacility} onClose={() => setInspectedFacility(null)} />}
      <Footer />
    </div>
  );
}

export default function App() { return <AuthProvider><AppShell /></AuthProvider>; }
