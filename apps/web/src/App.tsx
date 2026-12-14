import { useEffect, useMemo, useRef, useState } from "react";
import { AudioLines, Check, ChevronDown, Clipboard, FileAudio, Languages, Mic, MicOff, Moon, Play, Settings2, ShieldCheck, Sparkles, Upload, Volume2, WandSparkles } from "lucide-react";

type Language = { code: string; name: string; native_name: string; direction: string };
type Transcript = { id: string; text: string; language: string; provider: string; is_demo: boolean; created_at: string };

const API = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";
const fallbackLanguages: Language[] = [
  { code: "en", name: "English", native_name: "English", direction: "ltr" },
  { code: "ta", name: "Tamil", native_name: "தமிழ்", direction: "ltr" },
  { code: "hi", name: "Hindi", native_name: "हिन्दी", direction: "ltr" },
  { code: "te", name: "Telugu", native_name: "తెలుగు", direction: "ltr" },
  { code: "kn", name: "Kannada", native_name: "ಕನ್ನಡ", direction: "ltr" },
];

export default function App() {
  const [languages, setLanguages] = useState<Language[]>(fallbackLanguages);
  const [language, setLanguage] = useState("en");
  const [transcript, setTranscript] = useState<Transcript | null>(null);
  const [status, setStatus] = useState("Ready when you are");
  const [busy, setBusy] = useState(false);
  const [recording, setRecording] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  const [elapsed, setElapsed] = useState(0);
  const recorder = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);
  const stream = useRef<MediaStream | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const selectedLanguage = useMemo(() => languages.find((item) => item.code === language), [languages, language]);

  useEffect(() => {
    fetch(`${API}/v1/languages`).then((r) => r.ok ? r.json() : Promise.reject())
      .then((data) => setLanguages(data.items)).catch(() => undefined);
    return () => { stream.current?.getTracks().forEach((track) => track.stop()); window.clearInterval(timer.current); };
  }, []);

  async function transcribe(file: File | Blob, filename: string) {
    setBusy(true); setError(""); setStatus("Transcribing audio…");
    try {
      const form = new FormData();
      form.append("file", file, filename);
      form.append("language", language);
      form.append("task", "transcribe");
      const response = await fetch(`${API}/v1/transcriptions`, { method: "POST", body: form });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Transcription failed");
      setTranscript(data); setStatus(data.is_demo ? "Demo provider response" : "Transcription complete");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to reach the voice service");
      setStatus("Could not transcribe");
    } finally { setBusy(false); }
  }

  async function startRecording() {
    setError("");
    if (!navigator.mediaDevices?.getUserMedia) { setError("Microphone access requires HTTPS or localhost in a supported browser."); return; }
    try {
      const audioStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.current = audioStream; chunks.current = [];
      const mime = MediaRecorder.isTypeSupported("audio/webm;codecs=opus") ? "audio/webm;codecs=opus" : "";
      const media = new MediaRecorder(audioStream, mime ? { mimeType: mime } : undefined);
      recorder.current = media;
      media.ondataavailable = (event) => { if (event.data.size) chunks.current.push(event.data); };
      media.onstop = async () => {
        audioStream.getTracks().forEach((track) => track.stop());
        stream.current = null;
        const blob = new Blob(chunks.current, { type: media.mimeType || "audio/webm" });
        if (blob.size) await transcribe(blob, "recording.webm");
      };
      media.start(300); setRecording(true); setElapsed(0); setStatus("Listening…");
      timer.current = window.setInterval(() => setElapsed((value) => value + 1), 1000);
    } catch { setError("Microphone permission was denied or no microphone is available."); }
  }

  function stopRecording() {
    if (recorder.current?.state === "recording") recorder.current.stop();
    setRecording(false); window.clearInterval(timer.current);
  }

  async function copyText() {
    if (!transcript?.text) return;
    await navigator.clipboard.writeText(transcript.text);
    setCopied(true); window.setTimeout(() => setCopied(false), 1600);
  }

  function formatTime(seconds: number) {
    return `${Math.floor(seconds / 60).toString().padStart(2, "0")}:${(seconds % 60).toString().padStart(2, "0")}`;
  }

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark"><AudioLines size={23} /></div><div><strong>elephant<span>ai</span></strong><small>VOICE STUDIO</small></div></div>
      <div className="workspace-label">WORKSPACE</div>
      <button className="nav-item active"><Mic size={17} /> Voice studio</button>
      <button className="nav-item" onClick={() => setTranscript(null)}><FileAudio size={17} /> Transcripts <span className="soon">NEW</span></button>
      <button className="nav-item"><WandSparkles size={17} /> AI writing</button>
      <div className="sidebar-bottom"><div className="privacy-card"><ShieldCheck size={18}/><div><b>Privacy-first by design</b><p>Audio is processed by your configured provider and temporary uploads are deleted.</p></div></div><button className="nav-item"><Settings2 size={17}/> Settings</button><div className="profile"><div className="avatar">E</div><div><b>Elephant workspace</b><small>Personal edition</small></div><ChevronDown size={15}/></div></div>
    </aside>
    <main className="main">
      <header className="topbar"><div><span className="crumb">Workspace</span><span className="slash">/</span><b>Voice studio</b></div><div className="top-actions"><span className="secure"><span/> Local-first mode</span><button className="icon-btn" aria-label="Theme"><Moon size={18}/></button><div className="avatar small">E</div></div></header>
      <section className="content">
        <div className="heading-row"><div><div className="eyebrow"><Sparkles size={14}/> YOUR VOICE, AMPLIFIED</div><h1>Good ideas sound better <em>out loud.</em></h1><p className="subhead">Speak naturally. Turn your thoughts into clear, useful text in seconds.</p></div><div className="status-pill"><span className="pulse"/> {status}</div></div>
        <div className="studio-grid">
          <section className="record-card">
            <div className="card-top"><div><span className="section-kicker">VOICE INPUT</span><h2>Start with your voice</h2></div><div className="live-tag"><span/> AUDIO READY</div></div>
            <div className={`mic-stage ${recording ? "is-recording" : ""}`}>
              <div className="orb-glow"/><div className="orb-ring ring-one"/><div className="orb-ring ring-two"/>
              <button className={`mic-button ${recording ? "recording" : ""}`} onClick={recording ? stopRecording : startRecording} disabled={busy} aria-label={recording ? "Stop recording" : "Start recording"}>
                {recording ? <MicOff size={28}/> : <Mic size={28}/>}
              </button>
              <div className="wave-bars">{Array.from({length: 37}, (_, i) => <i key={i} style={{"--i": i} as React.CSSProperties}/>)}</div>
              <div className="timer">{recording ? formatTime(elapsed) : "00:00"}</div>
              <p>{recording ? "Listening to your voice…" : "Tap the microphone to begin"}</p>
            </div>
            <div className="record-controls"><button className="primary-btn" onClick={recording ? stopRecording : startRecording} disabled={busy}>{recording ? <><MicOff size={16}/> Stop recording</> : <><Mic size={16}/> Start speaking</>}</button><span className="keyboard-hint">or upload an audio file</span><label className="upload-btn"><Upload size={16}/> Upload audio<input type="file" accept="audio/*,.wav,.mp3,.m4a,.ogg,.webm,.flac" onChange={(e) => { const file = e.target.files?.[0]; if (file) void transcribe(file, file.name); e.currentTarget.value = ""; }}/></label></div>
            <div className="card-foot"><span><ShieldCheck size={14}/> Your audio is not saved by this demo API</span><span>MP3 · WAV · M4A · WEBM</span></div>
          </section>
          <section className="settings-card">
            <div className="section-kicker">PERSONALISE</div><h2>Voice settings</h2><p className="muted">Choose how Elephant AI Voice understands you.</p>
            <label className="field-label"><Languages size={16}/> Spoken language</label>
            <select value={language} onChange={(e) => setLanguage(e.target.value)}>{languages.map((item) => <option key={item.code} value={item.code}>{item.name} · {item.native_name}</option>)}</select>
            <div className="setting-divider"/>
            <div className="setting-line"><div><b>Speech recognition</b><small>Automatic engine selection</small></div><span className="engine-badge">AUTO</span></div>
            <div className="setting-line"><div><b>AI text enhancement</b><small>Clean up and structure speech</small></div><span className="coming">COMING SOON</span></div>
            <div className="setting-divider"/>
            <div className="tip-box"><Sparkles size={17}/><p><b>Pro tip</b> Speak in complete thoughts. You can edit your transcript and copy it into any workflow.</p></div>
          </section>
        </div>
        <section className="transcript-card">
          <div className="transcript-head"><div><div className="section-kicker">YOUR OUTPUT</div><h2>Transcript</h2></div><div className="output-actions"><span className="language-chip">{selectedLanguage?.name || language}</span><button className="secondary-btn" onClick={copyText} disabled={!transcript?.text}>{copied ? <Check size={15}/> : <Clipboard size={15}/>} {copied ? "Copied" : "Copy text"}</button></div></div>
          {busy ? <div className="empty-state"><div className="spinner"/><b>Turning your voice into text…</b><p>This can take a moment depending on your speech model.</p></div> : transcript ? <div className="transcript-result"><div className="result-meta"><span><Check size={14}/> {transcript.is_demo ? "Demo response — not a real transcription" : "Transcription complete"}</span><span>{transcript.provider}</span></div><textarea aria-label="Transcript text" value={transcript.text} onChange={(e) => setTranscript({...transcript, text:e.target.value})}/></div> : <div className="empty-state"><div className="empty-icon"><Volume2 size={22}/></div><b>Your words will appear here</b><p>Record a voice note or upload an audio file to get started.</p><span className="empty-shortcut"><Play size={12}/> Ready for your first recording</span></div>}
          {error && <div className="error-message">{error}</div>}
        </section>
        <footer><span>© 2026 Elephant AI Voice</span><span>Built for clarity. Designed for privacy.</span></footer>
      </section>
    </main>
  </div>;
}
