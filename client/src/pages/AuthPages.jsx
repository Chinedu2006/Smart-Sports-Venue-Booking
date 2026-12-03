import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

export default function AuthPages({ mode, onAuthenticate, navigateTo }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [resetSent, setResetSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (mode === 'forgot-password') {
      if (!email.trim()) {
        setError('Please enter your registered email address.');
        return;
      }
      setResetSent(true);
      return;
    }

    if (mode === 'register') {
      if (!fullName.trim() || !email.trim() || password.length < 6) {
        setError('Please complete all required fields (password minimum 6 characters).');
        return;
      }
    }

    setSubmitting(true);
    try {
      await onAuthenticate(mode, {
        ...(mode === 'register' ? { fullName: fullName.trim(), phone: phone.trim() } : {}),
        email: email.trim(),
        password,
      });
    } catch (authError) {
      setError(authError.message || 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-md px-4 py-10 sm:py-14">
      <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900 sm:p-8">
        <div className="mb-6 flex items-center gap-3">
          <img
            src="/unn-logo.png"
            alt="University of Nigeria, Nsukka"
            className="h-10 w-10 object-contain rounded-full bg-white p-0.5 shadow-sm"
          />
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
              {mode === 'login' && 'Franco Sports'}
              {mode === 'register' && 'Franco Sports'}
              {mode === 'forgot-password' && 'Reset Your Password'}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              University of Nigeria, Nsukka
            </p>
          </div>
        </div>
        <div className="mb-6">
          <h2 id="auth-form-heading" className="text-lg font-bold text-slate-900 dark:text-white">
            {mode === 'login' && 'Sign In to Franco Sports'}
            {mode === 'register' && 'Create Customer Account'}
            {mode === 'forgot-password' && 'Reset Your Password'}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {mode === 'login' && 'Sign in with your Customer, Staff, or Administrator credentials.'}
            {mode === 'register' &&
              'Public registration creates a Customer profile for requesting football pitches.'}
            {mode === 'forgot-password' &&
              'Enter your university or registered email to receive a password recovery link.'}
          </p>
        </div>

        {resetSent && mode === 'forgot-password' ? (
          <div role="status" className="border-y border-slate-200 py-4 text-sm leading-relaxed text-slate-700 dark:border-slate-700 dark:text-slate-200">
            Password recovery is not managed through this portal. Please contact the Sports Management Office for assistance.
            <button
              type="button"
              onClick={() => {
                setResetSent(false);
                navigateTo('login');
              }}
              className="mt-4 w-full py-2.5 rounded-xl bg-teal-700 text-white font-semibold text-xs"
            >
              Return to Log In
            </button>
          </div>
        ) : (
          <form onSubmit={handleAuthSubmit} aria-labelledby="auth-form-heading" aria-busy={submitting} className="space-y-4">
            {mode === 'register' && (
              <>
                <div>
                  <label htmlFor="register-full-name" className="block text-xs font-semibold mb-1.5">Full Name *</label>
                  <input
                    id="register-full-name"
                    type="text"
                    autoComplete="name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter your full name"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="register-phone" className="block text-xs font-semibold mb-1.5">Phone Number</label>
                  <input
                    id="register-phone"
                    type="tel"
                    autoComplete="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Enter contact phone number"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                  />
                </div>
              </>
            )}

            <div>
              <label htmlFor="auth-email" className="block text-xs font-semibold mb-1.5">Email Address *</label>
              <input
                id="auth-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? 'auth-error' : undefined}
                placeholder="Enter your email address"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                required
              />
            </div>

            {mode !== 'forgot-password' && (
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="auth-password" className="block text-xs font-semibold">Password *</label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => navigateTo('forgot-password')}
                      className="text-xs font-semibold text-teal-700 dark:text-emerald-400 hover:underline"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                    minLength={mode === 'register' ? 6 : undefined}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    aria-invalid={Boolean(error)}
                    aria-describedby={error ? 'auth-error' : undefined}
                    placeholder="Enter your password"
                    className="w-full px-3.5 py-2.5 pr-11 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((visible) => !visible)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    aria-pressed={showPassword}
                    className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                  >
                    {showPassword
                      ? <EyeOff className="w-4 h-4" aria-hidden="true" />
                      : <Eye className="w-4 h-4" aria-hidden="true" />}
                  </button>
                </div>
              </div>
            )}

            {error && (
              <div id="auth-error" role="alert" aria-live="assertive" className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300 font-semibold">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-xl bg-teal-700 hover:bg-teal-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white font-bold text-sm transition"
            >
              {mode === 'login' && (submitting ? 'Signing In...' : 'Sign In')}
              {mode === 'register' && (submitting ? 'Creating Account...' : 'Register Customer Account')}
              {mode === 'forgot-password' && 'Send Recovery Link'}
            </button>
          </form>
        )}

        <div className="mt-6 text-center text-xs text-slate-500">
          {mode === 'login' ? (
            <>
              Don&apos;t have an account?{' '}
              <button
                type="button"
                onClick={() => navigateTo('register')}
                className="font-bold text-teal-700 dark:text-emerald-400 hover:underline"
              >
                Register here
              </button>
            </>
          ) : (
            <>
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => navigateTo('login')}
                className="font-bold text-teal-700 dark:text-emerald-400 hover:underline"
              >
                Sign in
              </button>
            </>
          )}
        </div>
        {mode === 'login' && (
          <p className="mt-5 text-center text-[11px] text-slate-400 dark:text-slate-500">
            Developed by Chinedu Gabriel Ebubechukwu
          </p>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// 9. CUSTOMER DASHBOARD (BOOKING SUMMARY, HISTORY, CANCEL PENDING, PROFILE)
// ============================================================================
