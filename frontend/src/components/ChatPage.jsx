import Icon from './Icon'

export default function ChatPage({ chatInput, setChatInput, sendMessage, busy, startNewChat, messages, chatEndRef }) {
  return (
    <section className="mx-auto flex min-h-[calc(100vh-140px)] w-full max-w-[800px] flex-col">
      <div className="flex justify-end pb-3">
        <button
          className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm text-[#555660] hover:bg-[#efeff1] dark:text-[#d3d3d9] dark:hover:bg-[#303138]"
          onClick={startNewChat}
        >
          <Icon name="plus" size={16} />
          New chat
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-1 py-5 md:px-4">
        {!messages.length && (
          <div className="flex h-full min-h-[360px] flex-col items-center justify-center text-center">
            <h1 className="mb-2 text-3xl font-semibold tracking-tight">What would you like to study?</h1>
            <p className="text-sm text-[#777984] dark:text-[#b4b5bd]">
              Ask about a topic, concept, or question you’re learning.
            </p>
          </div>
        )}

        {messages.map((message, index) => (
          <div
            key={`${index}-${message.role}`}
            className={`mx-auto mb-6 flex max-w-[720px] ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <p
              className={`max-w-[85%] whitespace-pre-wrap wrap-anywhere text-base leading-7 ${
                message.role === 'user'
                  ? 'rounded-3xl bg-[#f2f2f4] px-4 py-3 text-[#292a32] dark:bg-[#363740] dark:text-[#ededf0]'
                  : 'py-2 text-[#292a32] dark:text-[#ededf0]'
              }`}
            >
              {message.content || (busy === 'chat' && index === messages.length - 1 ? (
                <span className="inline-flex items-center gap-1.5 py-2" role="status" aria-label="AI is typing">
                  <i className="block size-2 rounded-full bg-current motion-safe:animate-bounce [animation-delay:-0.3s]" />
                  <i className="block size-2 rounded-full bg-current motion-safe:animate-bounce [animation-delay:-0.15s]" />
                  <i className="block size-2 rounded-full bg-current motion-safe:animate-bounce" />
                </span>
              ) : '')}
            </p>
          </div>
        ))}
        <div ref={chatEndRef} />
      </div>

      <form
        className="mx-auto flex w-full max-w-[760px] items-end gap-2 rounded-[26px] border border-[#d8d9de] bg-white px-4 py-3 shadow-sm focus-within:border-[#b7abd9] dark:border-[#41424c] dark:bg-[#2a2b31] dark:shadow-none"
        onSubmit={sendMessage}
      >
        <textarea
          className="block max-h-48 min-h-[44px] min-w-0 flex-1 resize-none bg-transparent py-2 text-[#35363e] outline-none focus-visible:outline-none placeholder:text-[#858791] dark:text-[#ededf0] dark:placeholder:text-[#a4a5ae]"
          value={chatInput}
          onChange={(event) => setChatInput(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.shiftKey) {
              event.preventDefault()
              event.currentTarget.form.requestSubmit()
            }
          }}
          placeholder="Message YourMate AI"
          rows="1"
          disabled={busy === 'chat'}
        />
        <button
          className="grid size-9 shrink-0 place-items-center rounded-full bg-[#282930] text-white disabled:bg-[#c6c7cc] dark:bg-[#b6a4fb] dark:text-[#211d2b] dark:disabled:bg-[#655f73]"
          aria-label="Send message"
          disabled={!chatInput.trim() || busy === 'chat'}
        >
          <Icon name="send" size={16} />
        </button>
      </form>
    </section>
  )
}
