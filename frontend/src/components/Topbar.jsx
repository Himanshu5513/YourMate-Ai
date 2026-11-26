import Icon from './Icon'

export default function Topbar({ view, setMobileNav, darkMode, toggleTheme, user }) {
  const breadcrumb = view === 'home' ? 'Overview' : view === 'chat' ? 'AI tutor' : view === 'study' ? 'Study studio' : 'PDF library'
  return (
    <header className="sticky top-0 z-20 flex h-[58px] items-center border-b border-[#e8e8eb] bg-white/95 px-4 text-[#292a32] backdrop-blur dark:border-[#393a41] dark:bg-[#222328]/95 dark:text-[#e7e7eb] md:px-7">
      <button className="mr-3 grid size-9 place-items-center rounded-lg md:hidden" aria-label="Open menu" onClick={() => setMobileNav(true)}><Icon name="menu" /></button>
      <div className="flex min-w-0 items-center gap-2.5 text-sm text-[#757780] dark:text-[#b4b5bd]"><span className="hidden sm:inline">Workspace</span><span className="hidden text-[#c5c6cb] dark:text-[#666872] sm:inline">/</span><strong className="truncate font-semibold text-[#303139] dark:text-[#e7e7eb]">{breadcrumb}</strong></div>
      <div className="ml-auto flex items-center gap-3"><span className="hidden items-center gap-2 text-xs text-[#777984] dark:text-[#b4b5bd] sm:flex"><span className="size-1.5 rounded-full bg-[#6dbb89]" /> Your space is ready</span><button className="grid size-9 place-items-center rounded-lg text-[#686a73] hover:bg-[#e9e9ec] dark:text-[#d9d3f0] dark:hover:bg-white/10" onClick={toggleTheme} title={`Switch to ${darkMode ? 'light' : 'dark'} mode`} aria-label={`Switch to ${darkMode ? 'light' : 'dark'} mode`}><Icon name={darkMode ? 'sun' : 'moon'} /></button><div className="grid size-8 place-items-center rounded-full bg-[#747581] text-xs font-semibold text-white">{(user.name || user.email || 'S').charAt(0).toUpperCase()}</div></div>
    </header>
  )
}
