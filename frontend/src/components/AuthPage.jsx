import Icon from './Icon'

export default function AuthPage({ authMode, setAuthMode, darkMode, toggleTheme, error, setError, busy, authenticate }) {
  return (
    <main className={`relative grid min-h-screen place-items-center px-4 py-20 sm:px-6 ${darkMode ? 'bg-[#1b1c20]' : 'bg-[#faf9fc]'}`}>
      <div className="absolute top-4 left-4 flex items-center gap-2.5 text-lg font-bold sm:top-6 sm:left-6"><span className="grid size-9 place-items-center rounded-[10px] bg-violet text-white"><Icon name="spark" size={20} /></span><span className={darkMode ? 'text-[#ededf0]' : 'text-[#292a32]'}>YourMate <span className="text-violet">AI</span></span></div>
      <button className="absolute top-4 right-4 grid size-9 place-items-center rounded-lg text-[#686a73] hover:bg-black/5 sm:top-6 sm:right-6" onClick={toggleTheme} title={`Switch to ${darkMode ? 'light' : 'dark'} mode`} aria-label={`Switch to ${darkMode ? 'light' : 'dark'} mode`}><Icon name={darkMode ? 'sun' : 'moon'} /></button>
      <section className={`w-full max-w-[760px] rounded-2xl border p-5 shadow-sm sm:p-8 md:p-12 ${darkMode ? 'border-[#393a41] bg-[#24252a]' : 'border-[#e7e7ea] bg-white'}`}>
        <div className="mx-auto max-w-[420px]">
          <h1 className={`text-[28px] font-semibold tracking-tight sm:text-[32px] ${darkMode ? 'text-[#ededf0]' : 'text-[#292a32]'}`}>{authMode === 'login' ? 'Welcome back.' : 'Make room to grow.'}</h1>
          <p className={`mt-2 mb-6 text-base ${darkMode ? 'text-[#b4b5bd]' : 'text-[#777984]'}`}>{authMode === 'login' ? 'Your next big idea is just one question away.' : 'Create your account and make learning yours.'}</p>
          {error && <div className="mb-4 rounded-lg border border-[#efc5c0] bg-[#fff7f6] px-4 py-3 text-sm text-[#a13d35]">{error}</div>}
          <form className="grid gap-4" onSubmit={authenticate}>
            {authMode === 'register' && <label className={`grid gap-2 text-sm font-semibold ${darkMode ? 'text-[#d3d3d9]' : 'text-[#292a32]'}`}>Your name<input className={`rounded-lg border px-3.5 py-3 outline-none ${darkMode ? 'border-[#44454d] bg-[#2a2b31] text-[#ededf0] placeholder:text-[#a4a5ae]' : 'border-[#dfe0e4] bg-white text-[#292a32]'}`} name="name" placeholder="Alex Morgan" autoComplete="name" required /></label>}
            <label className={`grid gap-2 text-sm font-semibold ${darkMode ? 'text-[#d3d3d9]' : 'text-[#292a32]'}`}>Email address<input className={`rounded-lg border px-3.5 py-3 outline-none ${darkMode ? 'border-[#44454d] bg-[#2a2b31] text-[#ededf0] placeholder:text-[#a4a5ae]' : 'border-[#dfe0e4] bg-white text-[#292a32]'}`} name="email" type="email" placeholder="you@example.com" autoComplete="email" required /></label>
            <label className={`grid gap-2 text-sm font-semibold ${darkMode ? 'text-[#d3d3d9]' : 'text-[#292a32]'}`}>Password<input className={`rounded-lg border px-3.5 py-3 outline-none ${darkMode ? 'border-[#44454d] bg-[#2a2b31] text-[#ededf0] placeholder:text-[#a4a5ae]' : 'border-[#dfe0e4] bg-white text-[#292a32]'}`} name="password" type="password" placeholder="At least 6 characters" autoComplete={authMode === 'login' ? 'current-password' : 'new-password'} minLength="6" required /></label>
            <button className="mt-2 flex min-h-11 items-center justify-center gap-2 rounded-lg bg-violet px-4 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60" disabled={busy === 'auth'}>{busy === 'auth' ? 'One moment…' : authMode === 'login' ? 'Sign in' : 'Create account'}<Icon name="arrow" /></button>
          </form>
          <p className={`mt-5 text-center text-sm ${darkMode ? 'text-[#b4b5bd]' : 'text-[#777984]'}`}>{authMode === 'login' ? 'New around here?' : 'Already have an account?'} <button className="font-semibold text-violet" onClick={() => { setAuthMode(authMode === 'login' ? 'register' : 'login'); setError('') }}>{authMode === 'login' ? 'Create an account' : 'Sign in'}</button></p>
          <p className="mt-4 text-center text-sm text-[#777984]">A calm space for your brightest ideas.</p>
        </div>
      </section>
    </main>
  )
}
