"use client"

import { useRef, useEffect, useMemo, useState } from "react"
import data from "./data/search.json";

export default function SearchPage() {
  const inputRef = useRef<HTMLInputElement | null>(null)
  const containerRef = useRef<HTMLDivElement | null>(null)
  const [query, setQuery] = useState("")
  const [tab, setTab] = useState<"all" | "files" | "people" | "chats">("all")
  const [open, setOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [showFiles, setShowFiles] = useState(true)
  const [showPeople, setShowPeople] = useState(true)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.key === "s" || e.key === "S") && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault()
        inputRef.current?.focus()
      }
      if (e.key === "Escape") {
        setOpen(false)
        setSettingsOpen(false)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (!containerRef.current) return
      if (!containerRef.current.contains(e.target as Node)) {
        if (query.trim() === "") setOpen(false)
        setSettingsOpen(false)
      }
    }
    document.addEventListener("mousedown", onDown)
    return () => document.removeEventListener("mousedown", onDown)
  }, [query])

  const q = query.trim().toLowerCase()

  const filtered = useMemo(() => {
    const match = (text: string) => text.toLowerCase().includes(q)
    const people = (data.people || []).filter(p => !q || match(p.name) || match(p.status))
    const files = (data.files || []).filter(f => !q || match(f.title) || match(f.location) || match(f.meta))
    const chats = (data.chats || []).filter(c => !q || match(c.name) || match(c.message))
    return { people, files, chats }
  }, [q])

  const countAll = filtered.people.length + filtered.files.length

  const highlight = (text: string) => {
    if (!q) return text
    const index = text.toLowerCase().indexOf(q)
    if (index === -1) return text
    const before = text.slice(0, index)
    const mid = text.slice(index, index + q.length)
    const after = text.slice(index + q.length)
    return (
      <span>
        {before}
        <mark className="bg-amber-200/70 rounded px-0.5">{mid}</mark>
        {after}
      </span>
    )
  }

  const clear = () => setQuery("")

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
        <div ref={containerRef} className="max-w-3xl mx-auto">
          <div className="rounded-[28px] bg-white/70 dark:bg-neutral-900/60 backdrop-blur-md border border-black/5 shadow-[0_8px_24px_rgba(0,0,0,0.08)] dark:shadow-[0_8px_24px_rgba(0,0,0,0.5)] px-4 sm:px-6 py-3 sm:py-4 flex items-center gap-3 sm:gap-4">
            {/* Left icon */}
            <div className="text-muted-foreground flex items-center justify-center">
              {query ? (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="w-5 h-5 animate-spin"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="9" className="opacity-20" />
                  <path d="M21 12a9 9 0 0 0-9-9" />
                </svg>
              ) : (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="w-5 h-5"
                  aria-hidden="true"
                >
                  <circle cx="11" cy="11" r="7"></circle>
                  <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                </svg>
              )}
            </div>

            {/* Input */}
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => setOpen(true)}
              className="flex-1 bg-transparent outline-none placeholder:text-muted-foreground/70 text-base sm:text-lg text-foreground"
              placeholder="Searching is easier"
              aria-label="Search"
            />

            {/* Quick access */}
            <div className="hidden sm:flex items-center gap-2 text-muted-foreground select-none">
              <kbd className="inline-flex items-center justify-center h-7 min-w-[28px] px-2 rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-neutral-800 shadow-[inset_0_-2px_0_rgba(0,0,0,0.05)] text-sm font-medium">S</kbd>
              <span className="text-sm">quick access</span>
            </div>

            {/* Clear */}
            {query && (
              <button onClick={clear} className="ml-2 text-sm text-muted-foreground hover:text-foreground">Clear</button>
            )}
          </div>

          {/* Tabs */}
          {(open || q) && (
          <div className="flex items-center gap-6 mt-6 text-sm">
            <button onClick={() => setTab("all")} className={`relative pb-2 ${tab === "all" ? "text-foreground" : "text-muted-foreground"}`}>
              All <span className="ml-1 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-muted px-1.5 text-xs">{countAll}</span>
              {tab === "all" && <span className="absolute left-0 -bottom-[1px] h-[2px] w-full bg-foreground rounded"></span>}
            </button>
            {showFiles && (
              <button onClick={() => setTab("files")} className={`relative pb-2 ${tab === "files" ? "text-foreground" : "text-muted-foreground"}`}>
                Files <span className="ml-1 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-muted px-1.5 text-xs">{filtered.files.length}</span>
                {tab === "files" && <span className="absolute left-0 -bottom-[1px] h-[2px] w-full bg-foreground rounded"></span>}
              </button>
            )}
            {showPeople && (
              <button onClick={() => setTab("people")} className={`relative pb-2 ${tab === "people" ? "text-foreground" : "text-muted-foreground"}`}>
                People <span className="ml-1 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-muted px-1.5 text-xs">{filtered.people.length}</span>
                {tab === "people" && <span className="absolute left-0 -bottom-[1px] h-[2px] w-full bg-foreground rounded"></span>}
              </button>
            )}
            <button onClick={() => setTab("chats")} className={`relative pb-2 ${tab === "chats" ? "text-foreground" : "text-muted-foreground"}`}>
                Chats <span className="ml-1 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-muted px-1.5 text-xs">{filtered.chats.length}</span>
                {tab === "chats" && <span className="absolute left-0 -bottom-[1px] h-[2px] w-full bg-foreground rounded"></span>}
              </button>
            <div className="ml-auto relative text-muted-foreground">
              <button onClick={() => setSettingsOpen(v => !v)} className="p-2 rounded-full hover:bg-muted" aria-label="Settings">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
                  <path d="M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z"/>
                  <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c0 .66.39 1.26 1 1.51.24.1.5.15.76.15H21a2 2 0 1 1 0 4h-.09c-.26 0-.52.05-.76.15-.61.25-1 .85-1 1.51Z"/>
                </svg>
              </button>
              {settingsOpen && (
                <div className="absolute right-0 top-9 z-10 w-56 rounded-2xl border bg-white shadow-lg p-3 space-y-2">
                  <div className="flex items-center justify-between px-2 py-2">
                    <div className="flex items-center gap-3 text-foreground">
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5 text-muted-foreground"><path d="M21 15V8a2 2 0 0 0-2-2h-6l-2-2H5a2 2 0 0 0-2 2v11"/></svg>
                      <span className="font-medium">Files</span>
                    </div>
                    <button onClick={() => { setShowFiles(v => { const nv=!v; if(!nv && tab==='files') setTab('all'); return nv; }); }} className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${showFiles ? 'bg-black' : 'bg-muted'}`} aria-label="Toggle Files">
                      <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${showFiles ? 'translate-x-6' : 'translate-x-1'}`}></span>
                    </button>
                  </div>
                  <div className="flex items-center justify-between px-2 py-2">
                    <div className="flex items-center gap-3 text-foreground">
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5 text-muted-foreground"><path d="M16 21v-2a4 4 0 0 0-8 0v2"/><circle cx="12" cy="7" r="4"/></svg>
                      <span className="font-medium">People</span>
                    </div>
                    <button onClick={() => { setShowPeople(v => { const nv=!v; if(!nv && tab==='people') setTab('all'); return nv; }); }} className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${showPeople ? 'bg-black' : 'bg-muted'}`} aria-label="Toggle People">
                      <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${showPeople ? 'translate-x-6' : 'translate-x-1'}`}></span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
          )}

          {/* Results */}
          {(open || q) && (
          <div className="mt-4 rounded-2xl border bg-white/70 dark:bg-neutral-900/60 backdrop-blur-md">
            {tab !== "people" && filtered.files.map(file => (
              <div key={file.id} className="px-5 py-4 border-b last:border-b-0">
                <div className="flex items-start gap-4">
                  <div className="h-9 w-9 rounded-lg bg-muted flex items-center justify-center text-muted-foreground">
                    {file.type === "image" ? (
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 16l5-5 4 4 5-5 4 4"/></svg>
                    ) : (
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M8 16l8-5-8-5v10z"/></svg>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-foreground truncate">{highlight(file.title)}</div>
                    <div className="text-sm text-muted-foreground truncate">
                      {file.location} • {file.meta}
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {tab !== "files" && filtered.people.map(person => (
              <div key={person.id} className="px-5 py-4 border-b last:border-b-0">
                <div className="flex items-start gap-4">
                  <img src={person.avatar} alt="" className="h-9 w-9 rounded-full object-cover" />
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-foreground truncate">{highlight(person.name)}</div>
                    <div className="text-sm text-muted-foreground truncate">{person.status}</div>
                  </div>
                </div>
              </div>
            ))}

            {countAll === 0 && (
              <div className="px-5 py-10 text-center text-muted-foreground">No results</div>
            )}
          </div>
          )}
        </div>
      </main>
    </div>
  )
}