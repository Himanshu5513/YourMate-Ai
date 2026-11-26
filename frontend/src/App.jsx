import { useCallback, useEffect, useRef, useState } from 'react'
import Icon from './components/Icon'
import AuthPage from './components/AuthPage'
import Sidebar from './components/Sidebar'
import Topbar from './components/Topbar'
import HomePage from './components/HomePage'
import ChatPage from './components/ChatPage'
import StudyPage from './components/StudyPage'
import LibraryPage from './components/LibraryPage'

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/$/, '')
const TOKEN_STORAGE_KEY = 'yourmate-ai-token'
const THEME_STORAGE_KEY = 'yourmate-ai-theme'

function readRenamedStorageValue(key, legacyKey) {
  const value = localStorage.getItem(key) || localStorage.getItem(legacyKey) || ''
  if (value) localStorage.setItem(key, value)
  localStorage.removeItem(legacyKey)
  return value
}


async function api(path, { token, ...options } = {}) {
  const headers = new Headers(options.headers || {})
  if (token) headers.set('Authorization', `Bearer ${token}`)
  if (options.body && !(options.body instanceof FormData)) headers.set('Content-Type', 'application/json')
  const response = await fetch(`${API_URL}${path}`, { ...options, headers })
  const payload = await response.json().catch(() => ({}))
  if (!response.ok || payload.success === false) {
    throw new Error(payload.message || `Request failed (${response.status})`)
  }
  return payload.data
}

function App() {
  const [token, setToken] = useState(() => readRenamedStorageValue(TOKEN_STORAGE_KEY, 'studyai-token'))
  const [user, setUser] = useState(null)
  const [authMode, setAuthMode] = useState('login')
  const [view, setView] = useState('home')
  const [chats, setChats] = useState([])
  const [documents, setDocuments] = useState([])
  const [chatId, setChatId] = useState('')
  const [chatMode, setChatMode] = useState('general')
  const [messages, setMessages] = useState([])
  const [chatInput, setChatInput] = useState('')
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const [mobileNav, setMobileNav] = useState(false)
  const [darkMode, setDarkMode] = useState(() => readRenamedStorageValue(THEME_STORAGE_KEY, 'studyai-theme') === 'dark')
  const [deletingChatId, setDeletingChatId] = useState('')
  const [studyMode, setStudyMode] = useState('explain')
  const [studyTopic, setStudyTopic] = useState('')
  const [studyLevel, setStudyLevel] = useState('beginner')
  const [studyCount, setStudyCount] = useState(8)
  const [studyResult, setStudyResult] = useState(null)
  const [selectedDoc, setSelectedDoc] = useState('')
  const [pdfQuestion, setPdfQuestion] = useState('')
  const [pdfAnswer, setPdfAnswer] = useState(null)
  const chatEndRef = useRef(null)
  const fileInputRef = useRef(null)

  const loadWorkspace = useCallback(async (authToken) => {
    const [chatResult, pdfResult] = await Promise.allSettled([
      api('/api/chat', { token: authToken }),
      api('/api/pdf', { token: authToken }),
    ])
    if (chatResult.status === 'fulfilled') setChats(chatResult.value || [])
    if (pdfResult.status === 'fulfilled') {
      setDocuments(pdfResult.value || [])
      setSelectedDoc((current) => current || pdfResult.value?.[0]?._id || '')
    }
    if (chatResult.status === 'rejected' && pdfResult.status === 'rejected') {
      setError(chatResult.reason.message)
    }
  }, [])

  useEffect(() => {
    if (!token) return undefined
    let active = true
    api('/api/auth/me', { token }).then((currentUser) => {
      if (!active) return
      setUser(currentUser)
      loadWorkspace(token)
    }).catch(() => {
      if (!active) return
      localStorage.removeItem(TOKEN_STORAGE_KEY)
      setToken('')
      setUser(null)
      setError('Your session expired. Please sign in again.')
    })
    return () => { active = false }
  }, [token, loadWorkspace])

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages])

  const openChat = async (id) => {
    setError('')
    setMobileNav(false)
    setBusy('open-chat')
    try {
      const chat = await api(`/api/chat/${id}`, { token })
      const mode = chat.mode === 'general' ? 'general' : 'tutor'
      setChatId(chat._id)
      setChatMode(mode)
      setMessages(chat.messages || [])
      setChatInput('')
      setView(mode === 'general' ? 'home' : 'chat')
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setBusy('')
    }
  }

  const deleteChat = async (id) => {
    if (!window.confirm('Delete this conversation? This cannot be undone.')) return
    setError('')
    setDeletingChatId(id)
    try {
      await api(`/api/chat/${id}`, { token, method: 'DELETE' })
      setChats((current) => current.filter((chat) => chat._id !== id))
      if (chatId === id) {
        setChatId('')
        setMessages([])
      }
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setDeletingChatId('')
    }
  }

  const startNewChat = () => {
    setChatId('')
    setChatMode('tutor')
    setMessages([])
    setChatInput('')
    setView('chat')
    setMobileNav(false)
    setError('')
  }

  const sendMessage = async (event) => {
    event.preventDefault()
    const message = chatInput.trim()
    if (!message || busy === 'chat') return
    const mode = view === 'home' ? 'general' : 'tutor'
    const activeChatId = chatMode === mode ? chatId : ''
    setError('')
    setChatInput('')
    setBusy('chat')
    setChatMode(mode)
    if (!activeChatId) setChatId('')
    setMessages((current) => [
      ...(chatMode === mode ? current : []),
      { role: 'user', content: message },
      { role: 'assistant', content: '' },
    ])
    try {
      const response = await fetch(`${API_URL}/api/chat/stream`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ message, mode, ...(activeChatId ? { chatId: activeChatId } : {}) }),
      })
      if (!response.ok) {
        const payload = await response.json().catch(() => ({}))
        throw new Error(payload.message || `Request failed (${response.status})`)
      }
      if (!response.body) throw new Error('Streaming is not supported by this browser.')
      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''
      let receivedChatId = chatId
      const handleEvent = (eventText) => {
        const data = eventText.split('\n').find((line) => line.startsWith('data:'))?.slice(5).trim()
        if (!data) return
        const eventData = JSON.parse(data)
        if (eventData.type === 'chunk') {
          setMessages((current) => current.map((item, index) => index === current.length - 1
            ? { ...item, content: item.content + eventData.text } : item))
        } else if (eventData.type === 'done') {
          receivedChatId = eventData.chatId
        } else if (eventData.type === 'error') {
          throw new Error(eventData.message || 'YourMate AI could not respond.')
        }
      }
      while (true) {
        const { value, done } = await reader.read()
        buffer += decoder.decode(value || new Uint8Array(), { stream: !done })
        const events = buffer.split('\n\n')
        buffer = events.pop() || ''
        events.forEach(handleEvent)
        if (done) break
      }
      if (buffer.trim()) handleEvent(buffer)
      if (receivedChatId) setChatId(receivedChatId)
      await loadWorkspace(token)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setBusy('')
    }
  }

  const runStudyTool = async (event) => {
    event.preventDefault()
    setError('')
    setStudyResult(null)
    setBusy('study')
    try {
      const route = `/api/study/${studyMode}`
      const body = studyMode === 'explain'
        ? { topic: studyTopic, level: studyLevel }
        : { topic: studyTopic, count: Number(studyCount) }
      const result = await api(route, { token, method: 'POST', body: JSON.stringify(body) })
      setStudyResult(result)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setBusy('')
    }
  }

  const uploadPdf = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      setError('Choose a PDF file to upload.')
      event.target.value = ''
      return
    }
    setError('')
    setBusy('upload')
    try {
      const formData = new FormData()
      formData.append('file', file)
      const result = await api('/api/pdf/upload', { token, method: 'POST', body: formData })
      const updated = await api('/api/pdf', { token })
      setDocuments(updated || [])
      setSelectedDoc(result.id)
      setView('library')
      setPdfAnswer(null)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setBusy('')
      event.target.value = ''
    }
  }

  const askPdf = async (event) => {
    event.preventDefault()
    const question = pdfQuestion.trim()
    if (!selectedDoc || !question || busy === 'pdf-question') return
    setError('')
    setPdfQuestion('')
    setPdfAnswer({ question, answer: '', sources: [] })
    setBusy('pdf-question')
    try {
      const answer = await api(`/api/pdf/${selectedDoc}/ask`, {
        token, method: 'POST', body: JSON.stringify({ question }),
      })
      setPdfAnswer({ ...answer, question })
    } catch (requestError) {
      setPdfAnswer(null)
      setError(requestError.message)
    } finally {
      setBusy('')
    }
  }

  const deletePdf = async (id) => {
    setError('')
    try {
      await api(`/api/pdf/${id}`, { token, method: 'DELETE' })
      setDocuments((current) => current.filter((doc) => doc._id !== id))
      setSelectedDoc((current) => current === id ? documents.find((doc) => doc._id !== id)?._id || '' : current)
      setPdfAnswer(null)
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  const authenticate = async (event) => {
    event.preventDefault()
    setError('')
    setBusy('auth')
    const form = new FormData(event.currentTarget)
    const credentials = Object.fromEntries(form.entries())
    try {
      const data = await api(`/api/auth/${authMode === 'register' ? 'register' : 'login'}`, {
        method: 'POST', body: JSON.stringify(credentials),
      })
      localStorage.setItem(TOKEN_STORAGE_KEY, data.token)
      setUser(data.user)
      setToken(data.token)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setBusy('')
    }
  }

  const logout = () => {
    localStorage.removeItem(TOKEN_STORAGE_KEY)
    setToken('')
    setUser(null)
    setMessages([])
    setChats([])
    setDocuments([])
  }

  const toggleTheme = () => {
    const nextTheme = darkMode ? 'light' : 'dark'
    localStorage.setItem(THEME_STORAGE_KEY, nextTheme)
    setDarkMode(nextTheme === 'dark')
  }

  const chooseView = (nextView) => {
    const nextMode = nextView === 'home' ? 'general' : nextView === 'chat' ? 'tutor' : null
    if (nextMode && nextMode !== chatMode) {
      setChatId('')
      setChatMode(nextMode)
      setMessages([])
      setChatInput('')
    }
    setView(nextView)
    setError('')
    setMobileNav(false)
  }

  if (!token || !user) {
    return (
      <AuthPage authMode={authMode} setAuthMode={setAuthMode} darkMode={darkMode} toggleTheme={toggleTheme} error={error} setError={setError} busy={busy} authenticate={authenticate} />
    )
  }

  return (
    <div className={`min-h-screen bg-[#faf9fc] text-[#292a32] dark:bg-[#1b1c20] dark:text-[#e7e7eb] ${darkMode ? 'dark [color-scheme:dark]' : '[color-scheme:light]'}`}>
      <Sidebar mobileNav={mobileNav} setMobileNav={setMobileNav} view={view} chooseView={chooseView} chats={chats} chatId={chatId} openChat={openChat} deleteChat={deleteChat} deletingChatId={deletingChatId} documents={documents} user={user} logout={logout} startNewChat={startNewChat} />

      <main className="min-w-0 md:ml-[260px]">
        <Topbar view={view} setMobileNav={setMobileNav} darkMode={darkMode} toggleTheme={toggleTheme} user={user} />

        <div className="mx-auto max-w-[1120px] px-4 py-8 md:px-9 md:py-9">
          {error && <div className="mb-5 flex items-center justify-between gap-3 rounded-lg border border-[#efc5c0] bg-[#fff7f6] px-4 py-3 text-sm text-[#a13d35] dark:border-[#70443f] dark:bg-[#382725] dark:text-[#ffc1b8]"><span>{error}</span><button onClick={() => setError('')} aria-label="Dismiss error"><Icon name="close" size={16} /></button></div>}

          {view === 'home' && <HomePage chatInput={chatInput} setChatInput={setChatInput} sendMessage={sendMessage} busy={busy} messages={messages} chatEndRef={chatEndRef} />}
          {view === 'chat' && <ChatPage chatInput={chatInput} setChatInput={setChatInput} sendMessage={sendMessage} busy={busy} startNewChat={startNewChat} messages={messages} chatEndRef={chatEndRef} />}
          {view === 'study' && <StudyPage studyMode={studyMode} setStudyMode={setStudyMode} setStudyResult={setStudyResult} setError={setError} studyTopic={studyTopic} setStudyTopic={setStudyTopic} studyLevel={studyLevel} setStudyLevel={setStudyLevel} studyCount={studyCount} setStudyCount={setStudyCount} runStudyTool={runStudyTool} busy={busy} studyResult={studyResult} />}
          {view === 'library' && <LibraryPage fileInputRef={fileInputRef} uploadPdf={uploadPdf} busy={busy} documents={documents} selectedDoc={selectedDoc} setSelectedDoc={setSelectedDoc} setPdfAnswer={setPdfAnswer} deletePdf={deletePdf} pdfAnswer={pdfAnswer} pdfQuestion={pdfQuestion} setPdfQuestion={setPdfQuestion} askPdf={askPdf} />}
        </div>
      </main>
    </div>
  )
}

export default App
