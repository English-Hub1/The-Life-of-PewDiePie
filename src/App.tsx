import { useMemo, useState } from 'react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Copy,
  Check,
  Download,
  FileText,
  Headphones,
  Image as ImageIcon,
  Search,
  Sparkles,
} from 'lucide-react';
import youtubeMetadataRaw from '../YouTube/YouTube metadata.txt?raw';
import workflowRaw from '../.github/workflows/audiobook-video-text-overlay.yml?raw';

const chapterModules = import.meta.glob('/src/content/chapters/*.txt', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

const ttsPartModules = import.meta.glob('/YouTube/Audiobooks/parts/*.txt', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

interface ChapterItem {
  id: string;
  title: string;
  partLabel: string;
  content: string;
  words: number;
}

const AUDIOBOOK_COVERS = [
  {
    part: 1,
    title: 'The Life of PewDiePie Audiobook-part 1',
    subtitle: 'Preface, Origins in Gothenburg & Rise of the Bros (Ch. 1–7)',
    image: '/src/assets/images/audiobook_part_1_1797086390382.jpg',
    fileName: 'The Life of PewDiePie Audiobook-part 1.txt',
  },
  {
    part: 2,
    title: 'The Life of PewDiePie Audiobook-part 2',
    subtitle: 'Reinvention, Book Club, T-Series & 100M Subscribers (Ch. 8–20)',
    image: '/src/assets/images/audiobook_part_2_1797086392529.jpg',
    fileName: 'The Life of PewDiePie Audiobook-part 2.txt',
  },
  {
    part: 3,
    title: 'The Life of PewDiePie Audiobook-part 3',
    subtitle: 'Japan, Fatherhood, Creator Craft & Discipline (Ch. 21–36)',
    image: '/src/assets/images/audiobook_part_3_1797086391172.jpg',
    fileName: 'The Life of PewDiePie Audiobook-part 3.txt',
  },
  {
    part: 4,
    title: 'The Life of PewDiePie Audiobook-part 4',
    subtitle: 'Gaming History, Milestones, Case Studies & Glossary (Ch. 37–58)',
    image: '/src/assets/images/audiobook_part_4_1797086390784.jpg',
    fileName: 'The Life of PewDiePie Audiobook-part 4.txt',
  },
];

function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

function downloadTextFile(filename: string, content: string) {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

export default function App() {
  const chapters = useMemo<ChapterItem[]>(() => {
    const entries = Object.entries(chapterModules).sort(([a], [b]) => a.localeCompare(b));
    let currentPart = 'Frontmatter';
    return entries.map(([path, raw]) => {
      const lines = raw.split(/\r?\n/);
      const partLine = lines.find((l) => /^PART [IVXLC]+:/i.test(l.trim()));
      if (partLine) {
        currentPart = partLine.trim();
      }
      const chLine = lines.find((l) => /^CHAPTER \d+:/i.test(l.trim()));
      const isFront = path.includes('ch00_frontmatter');
      const title = isFront
        ? 'Preface & Table of Contents'
        : chLine
        ? chLine.trim()
        : path.split('/').pop() || 'Chapter';
      return {
        id: path,
        title,
        partLabel: isFront ? 'Frontmatter' : currentPart,
        content: raw.trim(),
        words: countWords(raw),
      };
    });
  }, []);

  const totalBookWords = useMemo(
    () => chapters.reduce((sum, ch) => sum + ch.words, 0),
    [chapters]
  );

  const fullManuscript = useMemo(
    () => chapters.map((ch) => ch.content).join('\n\n\n') + '\n',
    [chapters]
  );

  const ttsParts = useMemo(() => {
    return AUDIOBOOK_COVERS.map((cover) => {
      const matchedEntry = Object.entries(ttsPartModules).find(([p]) =>
        p.endsWith(cover.fileName)
      );
      const raw = matchedEntry ? matchedEntry[1] : '';
      return {
        ...cover,
        raw,
        words: countWords(raw),
      };
    });
  }, []);

  const [activeTab, setActiveTab] = useState<'reader' | 'audiobooks' | 'covers' | 'workflow'>('reader');
  const [selectedChapterIdx, setSelectedChapterIdx] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredChapters = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return chapters.map((ch, idx) => ({ ch, idx }));
    return chapters
      .map((ch, idx) => ({ ch, idx }))
      .filter(
        ({ ch }) =>
          ch.title.toLowerCase().includes(q) ||
          ch.partLabel.toLowerCase().includes(q) ||
          ch.content.toLowerCase().includes(q)
      );
  }, [chapters, searchQuery]);

  const activeChapter = chapters[selectedChapterIdx] || chapters[0];

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Ignore clipboard failures in restricted frames
    }
  };

  return (
    <div className="min-h-screen bg-[#0b0b0e] text-[#f3f1ec] flex flex-col">
      {/* Top Editorial Header */}
      <header className="border-b border-white/10 bg-[#111116]/95 sticky top-0 z-30 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <img
              src="/src/assets/images/marketing_cover_1797086390549.jpg"
              alt="The Life of PewDiePie Marketing Cover"
              referrerPolicy="no-referrer"
              className="w-11 h-14 object-cover rounded border border-amber-400/40 shadow"
            />
            <div>
              <h1 className="text-lg sm:text-xl font-bold tracking-tight text-white">
                The Life of PewDiePie <span className="text-amber-400 font-medium text-sm ml-1">Expanded Edition</span>
              </h1>
              <p className="text-xs sm:text-sm text-zinc-400">
                By Walusimbi Leon &middot; {totalBookWords.toLocaleString()} words &middot; 12 Parts &middot; 58 Chapters
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setActiveTab('reader')}
              className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition cursor-pointer ${
                activeTab === 'reader'
                  ? 'bg-red-600 text-white shadow'
                  : 'bg-white/5 text-zinc-300 hover:bg-white/10'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              Read Book
            </button>
            <button
              onClick={() => setActiveTab('audiobooks')}
              className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition cursor-pointer ${
                activeTab === 'audiobooks'
                  ? 'bg-red-600 text-white shadow'
                  : 'bg-white/5 text-zinc-300 hover:bg-white/10'
              }`}
            >
              <Headphones className="w-4 h-4" />
              Audiobook Parts
            </button>
            <button
              onClick={() => setActiveTab('covers')}
              className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition cursor-pointer ${
                activeTab === 'covers'
                  ? 'bg-red-600 text-white shadow'
                  : 'bg-white/5 text-zinc-300 hover:bg-white/10'
              }`}
            >
              <ImageIcon className="w-4 h-4" />
              Covers
            </button>
            <button
              onClick={() => setActiveTab('workflow')}
              className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition cursor-pointer ${
                activeTab === 'workflow'
                  ? 'bg-red-600 text-white shadow'
                  : 'bg-white/5 text-zinc-300 hover:bg-white/10'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              YouTube &amp; Kokoro
            </button>
            <button
              onClick={() => downloadTextFile('manuscript.txt', fullManuscript)}
              className="px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold bg-amber-500/15 text-amber-300 border border-amber-400/30 hover:bg-amber-500/25 flex items-center gap-1.5 transition cursor-pointer"
            >
              <Download className="w-4 h-4" />
              manuscript.txt
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
        {activeTab === 'reader' && activeChapter && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Chapter Navigation Sidebar */}
            <aside className="lg:col-span-4 bg-[#14141a] border border-white/10 rounded-xl p-4 lg:sticky lg:top-24">
              <div className="relative mb-3">
                <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search chapters or keywords..."
                  className="w-full bg-black/40 border border-white/10 rounded-lg pl-9 pr-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-red-500"
                />
              </div>
              <div className="max-h-[65vh] overflow-y-auto space-y-1 pr-1">
                {filteredChapters.map(({ ch, idx }) => {
                  const isActive = idx === selectedChapterIdx;
                  return (
                    <button
                      key={ch.id}
                      onClick={() => setSelectedChapterIdx(idx)}
                      className={`w-full text-left px-3 py-2.5 rounded-lg transition cursor-pointer ${
                        isActive
                          ? 'bg-red-600/20 border border-red-500/40 text-white'
                          : 'hover:bg-white/5 text-zinc-300 border border-transparent'
                      }`}
                    >
                      <div className="text-[11px] uppercase tracking-wider text-amber-400/90 font-semibold truncate">
                        {ch.partLabel}
                      </div>
                      <div className="text-sm font-medium leading-snug mt-0.5">{ch.title}</div>
                      <div className="text-xs text-zinc-500 mt-0.5">{ch.words.toLocaleString()} words</div>
                    </button>
                  );
                })}
              </div>
            </aside>

            {/* Editorial Reading Pane */}
            <article className="lg:col-span-8 bg-[#14141a] border border-white/10 rounded-xl p-6 sm:p-10 shadow-xl">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-5 mb-6 border-b border-white/10">
                <div>
                  <span className="text-xs uppercase tracking-widest text-amber-400 font-semibold">
                    {activeChapter.partLabel}
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-bold text-white mt-1">
                    {activeChapter.title}
                  </h2>
                </div>
                <span className="text-xs font-medium px-3 py-1.5 rounded-md bg-white/5 text-zinc-300 border border-white/10">
                  {activeChapter.words.toLocaleString()} words
                </span>
              </div>

              <div className="font-serif-book text-lg leading-relaxed text-zinc-200 whitespace-pre-wrap space-y-4">
                {activeChapter.content}
              </div>

              <div className="mt-10 pt-6 border-t border-white/10 flex items-center justify-between gap-4">
                <button
                  disabled={selectedChapterIdx === 0}
                  onClick={() => setSelectedChapterIdx((i) => Math.max(0, i - 1))}
                  className="px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 disabled:opacity-40 text-sm font-medium flex items-center gap-1.5 cursor-pointer disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Previous
                </button>
                <span className="text-xs text-zinc-400">
                  Section {selectedChapterIdx + 1} of {chapters.length}
                </span>
                <button
                  disabled={selectedChapterIdx === chapters.length - 1}
                  onClick={() => setSelectedChapterIdx((i) => Math.min(chapters.length - 1, i + 1))}
                  className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-500 disabled:opacity-40 text-sm font-medium text-white flex items-center gap-1.5 cursor-pointer disabled:cursor-not-allowed"
                >
                  Next
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </article>
          </div>
        )}

        {activeTab === 'audiobooks' && (
          <div className="space-y-6">
            <div className="bg-[#14141a] border border-white/10 rounded-xl p-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold text-white">4-Part Kokoro TTS Audiobook Splits</h2>
                <p className="text-sm text-zinc-400 mt-1">
                  Balanced 4-way splits cleaned for Kokoro TTS (<code className="text-amber-300">af_heart</code>,{' '}
                  <code className="text-amber-300">SPEED=0.85</code>, <code className="text-amber-300">BITRATE=128k</code>) with divider symbols removed.
                </p>
              </div>
              <div className="text-sm text-zinc-300 bg-white/5 border border-white/10 rounded-lg px-4 py-2">
                Total Spoken Words:{' '}
                <span className="font-bold text-amber-400">
                  {ttsParts.reduce((sum, p) => sum + p.words, 0).toLocaleString()}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {ttsParts.map((part) => (
                <div
                  key={part.part}
                  className="bg-[#14141a] border border-white/10 rounded-xl overflow-hidden flex flex-col"
                >
                  <img
                    src={part.image}
                    alt={part.title}
                    referrerPolicy="no-referrer"
                    className="w-full aspect-video object-cover border-b border-white/10"
                  />
                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-lg font-bold text-white">{part.title}</h3>
                        <span className="text-xs font-semibold text-amber-400 bg-amber-500/10 border border-amber-400/20 px-2.5 py-1 rounded">
                          {part.words.toLocaleString()} words
                        </span>
                      </div>
                      <p className="text-sm text-zinc-400 mt-1">{part.subtitle}</p>
                      <p className="text-xs text-zinc-500 mt-3 line-clamp-3 font-serif-book">
                        {part.raw.slice(0, 260)}...
                      </p>
                    </div>
                    <div className="flex items-center gap-2 pt-2">
                      <button
                        onClick={() => downloadTextFile(part.fileName, part.raw)}
                        className="flex-1 px-3 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Download TTS Script
                      </button>
                      <button
                        onClick={() => handleCopy(`tts-${part.part}`, part.raw)}
                        className="px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                      >
                        {copiedId === `tts-${part.part}` ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            Copy
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'covers' && (
          <div className="space-y-8">
            <div className="bg-[#14141a] border border-white/10 rounded-xl p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-4">
                <img
                  src="/src/assets/images/marketing_cover_1797086390549.jpg"
                  alt="Marketing cover for The Life of PewDiePie by Walusimbi Leon"
                  referrerPolicy="no-referrer"
                  className="w-full rounded-lg border border-white/15 shadow-2xl"
                />
              </div>
              <div className="md:col-span-8 space-y-3">
                <span className="text-xs uppercase tracking-widest text-amber-400 font-semibold">
                  Root Book Artwork &middot; Marketing cover.jpg
                </span>
                <h2 className="text-3xl font-bold text-white">
                  The Life of PewDiePie (Expanded Edition)
                </h2>
                <p className="text-zinc-300">
                  Author: <span className="font-semibold text-white">Walusimbi Leon</span>
                </p>
                <p className="text-sm text-zinc-400 leading-relaxed max-w-2xl">
                  Designed in matte obsidian, crimson topographic waves, and warm gold detailing—bridging the harbor cranes of Gothenburg, a vintage studio microphone, and Japanese maple silhouettes. Saved at root as <code className="text-amber-300">/Marketing cover.jpg</code>.
                </p>
              </div>
            </div>

            <div>
              <h3 className="text-xl font-bold text-white mb-4">
                Static Video Cover Photos (<code className="text-sm text-amber-300">YouTube/Audiobooks/Photos/</code>)
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {AUDIOBOOK_COVERS.map((cover) => (
                  <div
                    key={cover.part}
                    className="bg-[#14141a] border border-white/10 rounded-xl overflow-hidden"
                  >
                    <img
                      src={cover.image}
                      alt={cover.title}
                      referrerPolicy="no-referrer"
                      className="w-full aspect-video object-cover"
                    />
                    <div className="p-4">
                      <div className="font-semibold text-white">{cover.title}.jpg</div>
                      <div className="text-xs text-zinc-400 mt-0.5">{cover.subtitle}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'workflow' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section className="bg-[#14141a] border border-white/10 rounded-xl p-5 flex flex-col">
              <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-white/10">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-amber-400" />
                  <h2 className="font-bold text-white">YouTube/YouTube metadata.txt</h2>
                </div>
                <button
                  onClick={() => handleCopy('yt-meta', youtubeMetadataRaw)}
                  className="px-3 py-1.5 rounded bg-white/5 hover:bg-white/10 text-xs font-medium flex items-center gap-1.5 cursor-pointer"
                >
                  {copiedId === 'yt-meta' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Copy Metadata
                    </>
                  )}
                </button>
              </div>
              <pre className="text-xs text-zinc-300 bg-black/40 border border-white/10 rounded-lg p-4 overflow-auto max-h-[65vh] whitespace-pre-wrap leading-relaxed">
                {youtubeMetadataRaw}
              </pre>
            </section>

            <section className="bg-[#14141a] border border-white/10 rounded-xl p-5 flex flex-col">
              <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-white/10">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-red-400" />
                  <h2 className="font-bold text-white">.github/workflows/audiobook-video-text-overlay.yml</h2>
                </div>
                <button
                  onClick={() => handleCopy('gh-wf', workflowRaw)}
                  className="px-3 py-1.5 rounded bg-white/5 hover:bg-white/10 text-xs font-medium flex items-center gap-1.5 cursor-pointer"
                >
                  {copiedId === 'gh-wf' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Copy Workflow
                    </>
                  )}
                </button>
              </div>
              <pre className="text-xs text-zinc-300 bg-black/40 border border-white/10 rounded-lg p-4 overflow-auto max-h-[65vh] whitespace-pre font-mono leading-relaxed">
                {workflowRaw}
              </pre>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
