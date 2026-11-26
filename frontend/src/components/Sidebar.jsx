import Icon from './Icon'

export default function Sidebar({ mobileNav, setMobileNav, view, chooseView, chats, chatId, openChat, deleteChat, deletingChatId, documents, user, logout, startNewChat }) {
  return (
    <>
      {mobileNav && <button className="fixed inset-0 z-30 bg-black/25 md:hidden" aria-label="Close navigation" onClick={() => setMobileNav(false)} />}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-[260px] -translate-x-full flex-col border-r border-[#e8e8eb] bg-[#f8f8f9] px-3.5 py-[18px] text-[#292a32] transition-transform dark:border-[#393a41] dark:bg-[#222328] dark:text-[#e7e7eb] md:translate-x-0 ${mobileNav ? 'translate-x-0' : ''}`}>
        <div className="flex items-center gap-2.5 text-lg font-bold">
          <span className="grid size-[34px] place-items-center rounded-[10px] bg-violet text-white"><Icon name="spark" size={19} /></span><span>YourMate<span className="text-violet"> AI</span></span>
          <button className="ml-auto grid size-8 place-items-center rounded-lg md:hidden" onClick={() => setMobileNav(false)} aria-label="Close menu"><Icon name="close" /></button>
        </div>
        <button className="mt-7 mb-5 flex w-full items-center gap-2.5 rounded-[10px] border border-[#e1e1e5] bg-white px-3 py-3 text-left text-sm text-[#41424b] hover:bg-[#efeff1] dark:border-[#41424c] dark:bg-[#2a2b31] dark:text-[#e1e1e6] dark:hover:bg-[#35363d]" onClick={startNewChat}><Icon name="plus" /> New conversation <span className="ml-auto text-xs text-[#9c9da4]">⌘ K</span></button>
        <div className="px-2 pb-2 text-xs font-semibold text-[#797b84] dark:text-[#aeb0b9]">YOUR SPACE</div>
        <nav className="grid gap-[3px]" aria-label="Main navigation">
          {[['home', 'home', 'Overview'], ['chat', 'chat', 'AI tutor'], ['study', 'book', 'Study studio'], ['library', 'file', 'PDF library']].map(([key, icon, label]) => (
            <button key={key} className={`flex items-center gap-3 rounded-lg px-2.5 py-2.5 text-left text-sm hover:bg-[#efeff1] dark:hover:bg-[#35363d] ${view === key ? 'bg-[#ebebee] font-semibold text-[#292a32] dark:bg-[#34313f] dark:text-[#e8e1ff]' : 'text-[#4c4d55] dark:text-[#c2c3ca]'}`} onClick={() => chooseView(key)}>
              <Icon name={icon} />{label}
              {key === 'library' && documents.length > 0 && <span className="ml-auto text-xs text-[#777984]">{documents.length}</span>}
            </button>
          ))}
        </nav>
        <div className="mt-8 min-h-0 flex-1 overflow-y-auto">
          <div className="flex items-center justify-between px-2 pb-2.5 text-xs font-semibold text-[#797b84] dark:text-[#aeb0b9]"><span>RECENT CHATS</span><button aria-label="New chat" onClick={startNewChat}><Icon name="plus" size={15} /></button></div>
          {chats.length ? chats.map((chat) => (
            <div key={chat._id} className="flex items-center">
              <button className={`relative min-w-0 flex-1 truncate rounded-md px-2 py-2 pr-2 pl-6 text-left text-sm text-[#555660] hover:bg-[#efeff1] dark:text-[#c2c3ca] dark:hover:bg-[#35363d] ${chatId === chat._id && view === 'chat' ? 'bg-[#ececef] dark:bg-[#34313f]' : ''}`} onClick={() => openChat(chat._id)}>
                <span className="absolute top-1/2 left-3 size-1.5 -translate-y-1/2 rounded-full bg-[#aaa9b1]" />{chat.title || 'Untitled conversation'}
              </button>
              <button className="grid size-8 shrink-0 place-items-center rounded-md text-[#777984] disabled:opacity-50" onClick={() => deleteChat(chat._id)} disabled={deletingChatId === chat._id} title="Delete conversation" aria-label={`Delete ${chat.title || 'conversation'}`}><Icon name="trash" size={15} /></button>
            </div>
          )) : <p className="px-2 text-sm leading-relaxed text-[#777984] dark:text-[#aeb0b9]">Your conversations will appear here.</p>}
        </div>
        <div className="mt-auto border-t border-[#e6e6e9] pt-3 dark:border-[#393a41]">
          <div className="flex items-center gap-2.5 px-1 py-2"><div className="grid size-9 shrink-0 place-items-center rounded-full bg-[#747581] text-sm font-semibold text-white">{(user.name || user.email || 'S').charAt(0).toUpperCase()}</div><div className="grid min-w-0 gap-1"><strong className="truncate text-sm text-[#3e3f47] dark:text-[#e1e1e6]">{user.name || 'Student'}</strong><span className="truncate text-xs text-[#777984] dark:text-[#aeb0b9]">{user.email}</span></div><button className="ml-auto grid size-8 place-items-center rounded-lg hover:bg-black/5 dark:text-[#dedee4] dark:hover:bg-white/10" onClick={logout} title="Sign out" aria-label="Sign out"><Icon name="logout" size={17} /></button></div>
        </div>
      </aside>
    </>
  )
}
