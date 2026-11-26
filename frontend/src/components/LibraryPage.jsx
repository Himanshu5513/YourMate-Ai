import Icon from './Icon'

export default function LibraryPage({
  fileInputRef,
  uploadPdf,
  busy,
  documents,
  selectedDoc,
  setSelectedDoc,
  setPdfAnswer,
  deletePdf,
  pdfAnswer,
  pdfQuestion,
  setPdfQuestion,
  askPdf,
}) {
  const selectedDocument = documents.find((doc) => doc._id === selectedDoc)

  return (
    <section>
      <div className="mb-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="text-xs font-semibold tracking-wide text-[#777984] dark:text-[#aeb0b9]">YOUR NOTES, A LITTLE MORE USEFUL</span>
          <h1 className="mt-2 mb-2 text-3xl font-semibold tracking-tight">PDF library</h1>
          <p className="text-[#777984] dark:text-[#b4b5bd]">Bring your reading. Ask the questions you actually have.</p>
        </div>
        <button
          className="flex min-h-11 shrink-0 items-center gap-2 rounded-lg bg-violet px-4 text-sm font-semibold text-white disabled:opacity-60 dark:bg-[#b6a4fb] dark:text-[#211d2b]"
          onClick={() => fileInputRef.current?.click()}
          disabled={busy === 'upload'}
        >
          <Icon name="upload" size={17} />
          {busy === 'upload' ? 'Uploading…' : 'Upload a PDF'}
        </button>
        <input ref={fileInputRef} type="file" accept=".pdf,application/pdf" hidden onChange={uploadPdf} />
      </div>

      {!documents.length ? (
        <div className="flex min-h-[480px] flex-col items-center justify-center rounded-xl border border-dashed border-[#dfe0e4] p-8 text-center dark:border-[#41424c]">
          <div className="mb-4 grid size-14 place-items-center rounded-xl border border-[#eadbd7] bg-[#fff7f5] text-[#a7493a]">
            <Icon name="file" size={27} />
          </div>
          <h2 className="mb-2 text-xl font-semibold">Your library starts here.</h2>
          <p className="max-w-[520px] text-sm leading-7 text-[#777984] dark:text-[#b4b5bd]">
            Upload a class handout, a chapter, or any text-based PDF. Then ask questions and get answers from your document.
          </p>
          <button
            className="mt-5 flex min-h-11 items-center gap-2 rounded-lg bg-violet px-4 text-sm font-semibold text-white dark:bg-[#b6a4fb] dark:text-[#211d2b]"
            onClick={() => fileInputRef.current?.click()}
          >
            <Icon name="upload" size={17} />
            Choose a PDF
          </button>
          <span className="mt-3 text-xs text-[#777984] dark:text-[#aeb0b9]">
            PDF files · Scanned image-only files may not be readable
          </span>
        </div>
      ) : (
        <div className="grid min-h-[480px] overflow-hidden rounded-xl border border-[#e5e5e8] bg-white dark:border-[#41424c] dark:bg-[#24252a] lg:grid-cols-[240px_minmax(0,1fr)]">
          <div className="max-h-60 overflow-y-auto border-b border-[#e8e8eb] bg-[#fafafa] p-4 dark:border-[#393a41] dark:bg-[#202125] lg:max-h-none lg:overflow-visible lg:border-r lg:border-b-0">
            <div className="mb-3 flex justify-between text-xs font-semibold text-[#797b84] dark:text-[#aeb0b9]">
              <span>YOUR DOCUMENTS</span>
              <span>{documents.length} FILE{documents.length === 1 ? '' : 'S'}</span>
            </div>
            {documents.map((doc) => (
              <div
                key={doc._id}
                className={`mb-1.5 flex items-center rounded-lg border p-2 ${
                  selectedDoc === doc._id
                    ? 'border-[#dedee3] bg-white dark:border-[#4a4656] dark:bg-[#2a2b31]'
                    : 'border-transparent'
                }`}
              >
                <button
                  className="flex min-w-0 flex-1 items-center gap-2 text-left"
                  onClick={() => {
                    setSelectedDoc(doc._id)
                    setPdfAnswer(null)
                  }}
                >
                  <span className="grid size-10 shrink-0 place-items-center rounded-md border border-[#eadbd7] text-[10px] font-bold text-[#a7493a]">
                    PDF
                  </span>
                  <span className="grid min-w-0 gap-1">
                    <strong className="truncate text-sm">{doc.filename}</strong>
                    <small className="truncate text-xs text-[#737580] dark:text-[#aeb0b9]">
                      {doc.pages || '—'} pages · Added {new Date(doc.createdAt).toLocaleDateString()}
                    </small>
                  </span>
                </button>
                <button
                  className="ml-1 grid size-8 shrink-0 place-items-center rounded-lg text-[#777984] dark:text-[#b4b5bd]"
                  onClick={() => deletePdf(doc._id)}
                  aria-label={`Delete ${doc.filename}`}
                  title="Delete PDF"
                >
                  <Icon name="trash" size={16} />
                </button>
              </div>
            ))}
            <button
              className="mt-2 flex items-center gap-2 rounded-lg px-2 py-2 text-sm text-[#62636d] dark:text-[#c2c3ca]"
              onClick={() => fileInputRef.current?.click()}
            >
              <Icon name="plus" size={16} />
              Add another PDF
            </button>
          </div>

          <div className="flex min-w-0 flex-col">
            <div className="flex items-center gap-3 border-b border-[#ececef] p-4 dark:border-[#393a41]">
              <span className="grid size-10 place-items-center rounded-lg bg-[#f1edf9] text-violet dark:bg-[#39334a]">
                <Icon name="file" size={19} />
              </span>
              <div className="min-w-0">
                <span className="text-xs font-semibold text-[#777984] dark:text-[#aeb0b9]">ASK YOUR DOCUMENT</span>
                <h2 className="truncate text-lg font-semibold">{selectedDocument?.filename || 'Select a document'}</h2>
              </div>
            </div>

            <div className="min-h-[300px] flex-1 overflow-y-auto p-4 sm:p-5">
              {pdfAnswer ? (
                <div className="mx-auto max-w-[680px] space-y-6">
                  <div className="flex justify-end">
                    <p className="max-w-[85%] rounded-3xl bg-[#f2f2f4] px-4 py-3 text-[#292a32] dark:bg-[#363740] dark:text-[#ededf0]">
                      {pdfAnswer.question}
                    </p>
                  </div>
                  <div className="text-base leading-7">
                    <span className="flex items-center gap-2 text-xs font-semibold text-[#777984] dark:text-[#aeb0b9]">
                      <Icon name="spark" size={15} />
                      HERE’S WHAT I FOUND
                    </span>
                    {pdfAnswer.answer ? (
                      <>
                        <p className="mt-3 whitespace-pre-wrap">{pdfAnswer.answer}</p>
                        {pdfAnswer.sources?.length > 0 && (
                          <div className="mt-4">
                            <strong className="text-sm">From your document</strong>
                            {pdfAnswer.sources.map((source, index) => (
                              <blockquote
                                key={index}
                                className="mt-2 border-l-2 border-[#d8d2e8] pl-3 text-sm text-[#686a73] dark:border-[#5b5073] dark:text-[#c2c3ca]"
                              >
                                {source}
                              </blockquote>
                            ))}
                          </div>
                        )}
                      </>
                    ) : busy === 'pdf-question' ? (
                      <span className="mt-3 inline-flex items-center gap-1.5 py-2" role="status" aria-label="AI is typing">
                        <i className="block size-2 rounded-full bg-current motion-safe:animate-bounce [animation-delay:-0.3s]" />
                        <i className="block size-2 rounded-full bg-current motion-safe:animate-bounce [animation-delay:-0.15s]" />
                        <i className="block size-2 rounded-full bg-current motion-safe:animate-bounce" />
                      </span>
                    ) : null}
                  </div>
                </div>
              ) : (
                <div className="flex min-h-[330px] flex-col items-center justify-center text-center">
                  <div className="mb-4 grid size-12 place-items-center rounded-full bg-[#f5f3fa] text-violet dark:bg-[#292631]">
                    <Icon name="spark" size={24} />
                  </div>
                  <h3 className="mb-2 text-lg font-semibold">Read between the pages.</h3>
                  <p className="max-w-[380px] text-sm text-[#777984] dark:text-[#b4b5bd]">
                    Ask about a key idea, find a definition, or get a tricky paragraph explained.
                  </p>
                </div>
              )}
            </div>

            <form
              className="m-4 flex gap-2 rounded-xl border border-[#d8d9de] p-2 dark:border-[#41424c] dark:bg-[#2a2b31]"
              onSubmit={askPdf}
            >
              <input
                className="min-w-0 flex-1 bg-transparent text-[#34353d] outline-none placeholder:text-[#858791] dark:text-[#ededf0] dark:placeholder:text-[#a4a5ae]"
                value={pdfQuestion}
                onChange={(event) => setPdfQuestion(event.target.value)}
                placeholder="Ask something about this PDF…"
                disabled={!selectedDoc || busy === 'pdf-question'}
              />
              <button
                className="grid size-[38px] shrink-0 place-items-center rounded-full bg-[#282930] text-white disabled:bg-[#c6c7cc] dark:bg-[#b6a4fb] dark:text-[#211d2b] dark:disabled:bg-[#655f73]"
                aria-label="Ask question"
                disabled={!selectedDoc || !pdfQuestion.trim() || busy === 'pdf-question'}
              >
                {busy === 'pdf-question' ? '…' : <Icon name="send" size={17} />}
              </button>
            </form>
          </div>
        </div>
      )}

      {documents.length > 0 && (
        <div className="mt-4 flex items-center gap-2 text-xs text-[#777984] dark:text-[#aeb0b9]">
          <Icon name="spark" size={14} />
          Answers are grounded in the selected document. If it’s not in the PDF, YourMate AI will say so.
        </div>
      )}
    </section>
  )
}
