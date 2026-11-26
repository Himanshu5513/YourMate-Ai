import Icon from './Icon'
import StudyResult from './StudyResult'

export default function StudyPage(props) {
  const { studyMode, setStudyMode, setStudyResult, setError, studyTopic, setStudyTopic, studyLevel, setStudyLevel, studyCount, setStudyCount, runStudyTool, busy, studyResult } = props
  return (
    <section>
      <div className="mb-6"><span className="text-xs font-semibold tracking-wide text-[#777984] dark:text-[#aeb0b9]">YOUR PERSONAL STUDY DESK</span><h1 className="mt-2 mb-2 text-3xl font-semibold tracking-tight">Study studio <span className="text-violet">✳</span></h1><p className="text-[#777984] dark:text-[#b4b5bd]">Turn “I’m not sure” into “I’ve got this.”</p></div>
      <div>
        <div className="overflow-hidden rounded-xl border border-[#e5e5e8] bg-white dark:border-[#41424c] dark:bg-[#24252a]">
          <div className="flex gap-1 border-b border-[#e9e9ec] bg-[#fafafa] p-2 dark:border-[#393a41] dark:bg-[#202125]" role="tablist" aria-label="Study tools">{[['explain', 'Explain'], ['flashcards', 'Flashcards']].map(([key, label], index) => <button key={key} role="tab" aria-selected={studyMode === key} className={`flex min-h-10 items-center gap-2 rounded-md px-3 py-2 text-sm ${studyMode === key ? 'bg-[#efecf8] font-semibold text-[#4c3a86] dark:bg-[#39334a] dark:text-[#e3d9ff]' : 'text-[#565760] dark:text-[#c2c3ca]'}`} onClick={() => { setStudyMode(key); setStudyResult(null); setError('') }}><span className="text-xs text-[#777984] dark:text-[#aeb0b9]">0{index + 1}</span>{label}</button>)}</div>
          <form className="p-4 sm:p-6" onSubmit={runStudyTool}>
            <span className="text-xs font-semibold tracking-wide text-[#777984] dark:text-[#aeb0b9]">{studyMode === 'explain' ? 'MAKE A CONCEPT CLICK' : 'REMEMBER IT FOR REAL'}</span>
            <h2 className="mt-2 mb-5 text-xl font-semibold sm:text-2xl">{studyMode === 'explain' ? 'What would you like explained?' : 'What are we making cards about?'}</h2>
            <label className="grid gap-2 text-xs font-semibold text-[#656771] dark:text-[#c2c3ca]">TOPIC OR QUESTION<input className="mt-1 rounded-lg border border-[#dfe0e4] bg-white px-3.5 py-3 text-[#34353d] outline-none placeholder:text-[#898b94] dark:border-[#44454d] dark:bg-[#2a2b31] dark:text-[#ededf0] dark:placeholder:text-[#a4a5ae]" value={studyTopic} onChange={(event) => setStudyTopic(event.target.value)} placeholder={studyMode === 'explain' ? 'e.g. How does the water cycle work?' : 'e.g. The French Revolution'} required /></label>
            {studyMode === 'explain' && <label className="mt-4 grid max-w-[360px] gap-2 text-xs font-semibold text-[#656771] dark:text-[#c2c3ca]">LEARNING LEVEL<select className="rounded-lg border border-[#dfe0e4] bg-white px-3.5 py-3 text-[#34353d] outline-none dark:border-[#44454d] dark:bg-[#2a2b31] dark:text-[#ededf0]" value={studyLevel} onChange={(event) => setStudyLevel(event.target.value)}><option value="beginner">Beginner — start with the basics</option><option value="intermediate">Intermediate — I know a little</option><option value="advanced">Advanced — go deeper</option></select></label>}
            {studyMode === 'flashcards' && <label className="mt-4 grid max-w-[360px] gap-2 text-xs font-semibold text-[#656771] dark:text-[#c2c3ca]">NUMBER OF CARDS<select className="rounded-lg border border-[#dfe0e4] bg-white px-3.5 py-3 text-[#34353d] outline-none dark:border-[#44454d] dark:bg-[#2a2b31] dark:text-[#ededf0]" value={studyCount} onChange={(event) => setStudyCount(event.target.value)}>{[4, 6, 8, 12].map((count) => <option key={count} value={count}>{count} cards</option>)}</select></label>}
            <button className="mt-5 flex min-h-11 items-center gap-2 rounded-lg bg-violet px-4 text-sm font-semibold text-white disabled:opacity-60 dark:bg-[#b6a4fb] dark:text-[#211d2b]" disabled={busy === 'study'}>{busy === 'study' ? 'Thinking it through…' : <><Icon name="spark" size={17} /> {studyMode === 'explain' ? 'Explain this' : 'Make flashcards'} <Icon name="arrow" size={16} /></>}</button>
          </form>
          {studyResult && <StudyResult mode={studyMode} result={studyResult} />}
        </div>
      </div>
    </section>
  )
}
