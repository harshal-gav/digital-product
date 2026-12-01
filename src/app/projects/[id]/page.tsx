"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import MarkdownPreview from "@/components/MarkdownPreview";
import VersionHistoryModal from "@/components/VersionHistoryModal";
import { StatusBadge, ProductTypeBadge } from "@/components/Badges";
import {
  ArrowLeft,
  AlertTriangle,
  RefreshCw,
  Sparkles,
  History,
  Download,
  Code,
  Check,
  Bold,
  Italic,
  Heading1,
  Heading2,
  List,
  ListOrdered,
  FileCode,
  Quote,
  Table,
  ZoomIn,
  ZoomOut,
  ShieldAlert,
} from "lucide-react";

interface Section {
  id: string;
  key: string;
  title: string;
  order: number;
  contentMarkdown: string;
  status: "unverified" | "reviewed";
  reviewFlags: string | null;
  isCode: boolean;
  codeTested: boolean;
  updatedAt: string;
}

interface ProjectData {
  id: string;
  title: string;
  type: string;
  targetRole: string;
  experienceLevel: string;
  industry: string;
  skills: string;
  language: string;
  brandName: string;
  accentColor: string;
  theme: "modern" | "executive" | "tech";
  status: "Draft" | "Needs review" | "Ready";
  sections: Section[];
  versions: Array<{
    id: string;
    versionNumber: number;
    description: string;
    createdAt: string;
  }>;
}

export default function WorkspaceEditorPage() {
  const params = useParams();
  const projectId = params.id as string;

  const [project, setProject] = useState<ProjectData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeSectionId, setActiveSectionId] = useState<string | null>(null);

  // Editor State
  const [content, setContent] = useState("");
  const [sectionTitle, setSectionTitle] = useState("");
  const [saveStatus, setSaveStatus] = useState<"saved" | "saving" | "unsaved">("saved");
  const [theme, setTheme] = useState<"modern" | "executive" | "tech">("modern");
  const [zoomLevel, setZoomLevel] = useState<number>(100);

  // Action Loading states
  const [isRewriting, setIsRewriting] = useState(false);
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [isRunningReview, setIsRunningReview] = useState(false);
  const [versionModalOpen, setVersionModalOpen] = useState(false);

  // Autosave timer ref
  const autosaveTimerRef = useRef<NodeJS.Timeout | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const loadProject = useCallback(async () => {
    try {
      const res = await fetch(`/api/projects/${projectId}`);
      const data = await res.json();
      if (data.success) {
        setProject(data.project);
        setTheme(data.project.theme || "modern");
        if (data.project.sections.length > 0) {
          const targetSec = activeSectionId
            ? data.project.sections.find((s: Section) => s.id === activeSectionId) || data.project.sections[0]
            : data.project.sections[0];
          setActiveSectionId(targetSec.id);
          setContent(targetSec.contentMarkdown);
          setSectionTitle(targetSec.title);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [projectId, activeSectionId]);

  useEffect(() => {
    loadProject();
  }, [loadProject]);

  const activeSection = project?.sections.find((s) => s.id === activeSectionId);

  // Switch Active Section
  function handleSelectSection(sec: Section) {
    if (activeSectionId === sec.id) return;
    // Flush pending save if needed
    if (saveStatus === "unsaved" && activeSectionId) {
      saveSection(activeSectionId, content, sectionTitle);
    }
    setActiveSectionId(sec.id);
    setContent(sec.contentMarkdown);
    setSectionTitle(sec.title);
    setSaveStatus("saved");
  }

  // Save Section to DB
  async function saveSection(sectionId: string, markdown: string, title?: string) {
    setSaveStatus("saving");
    try {
      const res = await fetch(`/api/projects/${projectId}/sections/${sectionId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contentMarkdown: markdown,
          ...(title && { title }),
        }),
      });
      const data = await res.json();
      if (data.success) {
        setProject((prev) => {
          if (!prev) return null;
          return {
            ...prev,
            sections: prev.sections.map((s) =>
              s.id === sectionId ? { ...s, contentMarkdown: markdown, ...(title && { title }) } : s
            ),
          };
        });
        setSaveStatus("saved");
      }
    } catch (err) {
      console.error(err);
      setSaveStatus("unsaved");
    }
  }

  // Handle Textarea Change with Debounced Autosave (1.5 seconds)
  function handleContentChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
    const val = e.target.value;
    setContent(val);
    setSaveStatus("unsaved");

    if (autosaveTimerRef.current) {
      clearTimeout(autosaveTimerRef.current);
    }

    autosaveTimerRef.current = setTimeout(() => {
      if (activeSectionId) {
        saveSection(activeSectionId, val, sectionTitle);
      }
    }, 1500);
  }

  // Toggle Section Review Status
  async function toggleReviewStatus() {
    if (!activeSection) return;
    const newStatus = activeSection.status === "reviewed" ? "unverified" : "reviewed";
    try {
      const res = await fetch(`/api/projects/${projectId}/sections/${activeSection.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await res.json();
      if (data.success) {
        setProject((prev) => {
          if (!prev) return null;
          return {
            ...prev,
            sections: prev.sections.map((s) =>
              s.id === activeSection.id ? { ...s, status: newStatus } : s
            ),
          };
        });
      }
    } catch (err) {
      console.error(err);
    }
  }

  // Toggle Code Tested
  async function toggleCodeTested() {
    if (!activeSection) return;
    const newTested = !activeSection.codeTested;
    try {
      const res = await fetch(`/api/projects/${projectId}/sections/${activeSection.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ codeTested: newTested }),
      });
      const data = await res.json();
      if (data.success) {
        setProject((prev) => {
          if (!prev) return null;
          return {
            ...prev,
            sections: prev.sections.map((s) =>
              s.id === activeSection.id ? { ...s, codeTested: newTested } : s
            ),
          };
        });
      }
    } catch (err) {
      console.error(err);
    }
  }

  // AI Rewrite Action ("shorter", "more_detail", "simpler_english")
  async function handleRewrite(action: "shorter" | "more_detail" | "simpler_english") {
    if (!activeSection) return;
    try {
      setIsRewriting(true);
      const res = await fetch(`/api/projects/${projectId}/rewrite-section`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sectionId: activeSection.id,
          action,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setContent(data.section.contentMarkdown);
        setProject((prev) => {
          if (!prev) return null;
          return {
            ...prev,
            sections: prev.sections.map((s) =>
              s.id === activeSection.id
                ? { ...s, contentMarkdown: data.section.contentMarkdown, status: "unverified" }
                : s
            ),
          };
        });
        setSaveStatus("saved");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsRewriting(false);
    }
  }

  // Regenerate Single Section
  async function handleRegenerateSection() {
    if (!activeSection) return;
    const confirm = window.confirm(
      `Regenerate "${activeSection.title}" with AI? Existing content in this section will be replaced, while all other sections remain untouched.`
    );
    if (!confirm) return;

    try {
      setIsRegenerating(true);
      const res = await fetch(`/api/projects/${projectId}/generate-section`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sectionId: activeSection.id,
          description: activeSection.title,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setContent(data.section.contentMarkdown);
        setProject((prev) => {
          if (!prev) return null;
          return {
            ...prev,
            sections: prev.sections.map((s) =>
              s.id === activeSection.id
                ? { ...s, contentMarkdown: data.section.contentMarkdown, status: "unverified" }
                : s
            ),
          };
        });
        setSaveStatus("saved");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsRegenerating(false);
    }
  }

  // Run 2nd Review Pass
  async function handleRunReviewPass() {
    try {
      setIsRunningReview(true);
      const res = await fetch(`/api/projects/${projectId}/review-pass`, {
        method: "POST",
      });
      const data = await res.json();
      if (data.success) {
        await loadProject();
        alert(`Review Pass Complete!\n${data.report.overallAssessment}`);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsRunningReview(false);
    }
  }

  // Toolbar Insert Helper
  function insertMarkdown(prefix: string, suffix: string = "") {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = content.substring(start, end);
    const replacement = `${prefix}${selectedText || "text"}${suffix}`;

    const newContent = content.substring(0, start) + replacement + content.substring(end);
    setContent(newContent);
    setSaveStatus("unsaved");

    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + prefix.length, start + replacement.length - suffix.length);
    }, 10);
  }

  if (loading) {
    return (
      <div className="py-24 text-center">
        <div className="inline-block w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-3 text-sm text-slate-500">Loading workspace editor...</p>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="py-20 text-center">
        <p className="text-red-600 font-bold">Project not found</p>
        <Link href="/" className="mt-4 inline-block text-indigo-600 text-sm font-semibold">
          Return to Dashboard
        </Link>
      </div>
    );
  }

  const reviewedCount = project.sections.filter((s) => s.status === "reviewed").length;
  const totalCount = project.sections.length;
  const parsedFlags = activeSection?.reviewFlags
    ? JSON.parse(activeSection.reviewFlags)
    : [];

  return (
    <div className="flex flex-col h-[calc(100vh-6rem)] -my-4 -mx-4 sm:-mx-6 lg:-mx-8">
      {/* ========================================================================= */}
      {/* WORKSPACE TOP HEADER */}
      {/* ========================================================================= */}
      <div className="bg-white border-b border-slate-200 px-6 py-2.5 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-md transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>

          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-slate-900 leading-tight">
                {project.title}
              </h2>
              <ProductTypeBadge type={project.type} />
              <StatusBadge status={project.status} />
            </div>
            <p className="text-[11px] text-slate-500">
              Role: <span className="font-semibold">{project.targetRole}</span> • {project.experienceLevel} • {reviewedCount}/{totalCount} sections reviewed
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setVersionModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
          >
            <History className="w-3.5 h-3.5 text-slate-500" />
            Versions ({project.versions.length})
          </button>

          <button
            onClick={handleRunReviewPass}
            disabled={isRunningReview}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-lg transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
            {isRunningReview ? "Auditing..." : "Run Review Pass"}
          </button>

          <Link
            href={`/projects/${project.id}/export`}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-bold bg-slate-900 hover:bg-black text-white rounded-lg shadow-sm transition-all"
          >
            <Download className="w-3.5 h-3.5" />
            Quality Gate & Export
          </Link>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* THREE PANE WORKSPACE BODY */}
      {/* ========================================================================= */}
      <div className="flex-1 flex overflow-hidden">
        {/* ========================================================================= */}
        {/* PANE 1: LEFT SECTION NAVIGATOR */}
        {/* ========================================================================= */}
        <div className="w-72 bg-white border-r border-slate-200 flex flex-col flex-shrink-0">
          <div className="p-3 border-b border-slate-100 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Sections ({project.sections.length})
            </span>
            <span className="text-[11px] text-slate-400">
              {reviewedCount} Reviewed
            </span>
          </div>

          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {project.sections.map((sec, idx) => {
              const isActive = sec.id === activeSectionId;
              const isReviewed = sec.status === "reviewed";
              const flags = sec.reviewFlags ? JSON.parse(sec.reviewFlags) : [];

              return (
                <button
                  key={sec.id}
                  onClick={() => handleSelectSection(sec)}
                  className={`w-full text-left p-2.5 rounded-lg text-xs transition-all flex items-start gap-2.5 ${
                    isActive
                      ? "bg-indigo-50/80 text-indigo-950 font-semibold ring-1 ring-indigo-300"
                      : "text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0 mt-0.5 ${
                      isReviewed
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {isReviewed ? <Check className="w-3 h-3" /> : idx + 1}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="truncate font-medium">{sec.title}</div>
                    <div className="flex items-center gap-1.5 mt-1 text-[10px]">
                      <span
                        className={`px-1.5 py-0.2 rounded font-medium ${
                          isReviewed
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {isReviewed ? "Reviewed" : "Unverified"}
                      </span>

                      {sec.isCode && (
                        <span className="px-1.5 py-0.2 rounded bg-purple-50 text-purple-700 flex items-center gap-0.5">
                          <Code className="w-2.5 h-2.5" />
                          Code
                        </span>
                      )}

                      {flags.length > 0 && (
                        <span className="px-1.5 py-0.2 rounded bg-red-100 text-red-800 font-bold">
                          {flags.length} flag(s)
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* ========================================================================= */}
        {/* PANE 2: CENTER RICH MARKDOWN EDITOR */}
        {/* ========================================================================= */}
        <div className="flex-1 bg-white flex flex-col min-w-0 border-r border-slate-200">
          {/* Editor Header Bar */}
          <div className="p-3 border-b border-slate-200 bg-slate-50/60 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 flex-1 min-w-0">
              <input
                type="text"
                value={sectionTitle}
                onChange={(e) => {
                  setSectionTitle(e.target.value);
                  setSaveStatus("unsaved");
                  if (activeSectionId) {
                    saveSection(activeSectionId, content, e.target.value);
                  }
                }}
                className="text-sm font-bold text-slate-900 bg-transparent border-b border-transparent hover:border-slate-300 focus:border-indigo-500 focus:outline-none flex-1 truncate px-1"
              />

              {/* Status Toggle Button */}
              <button
                type="button"
                onClick={toggleReviewStatus}
                className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-md border transition-all ${
                  activeSection?.status === "reviewed"
                    ? "bg-emerald-100 text-emerald-800 border-emerald-300"
                    : "bg-amber-100 text-amber-800 border-amber-300 hover:bg-emerald-50"
                }`}
              >
                {activeSection?.status === "reviewed" ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    Marked Reviewed
                  </>
                ) : (
                  <>
                    <AlertTriangle className="w-3.5 h-3.5" />
                    Mark as Reviewed
                  </>
                )}
              </button>

              {/* Code Tested Toggle if isCode */}
              {activeSection?.isCode && (
                <button
                  type="button"
                  onClick={toggleCodeTested}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-md border transition-all ${
                    activeSection.codeTested
                      ? "bg-purple-100 text-purple-800 border-purple-300"
                      : "bg-slate-100 text-slate-700 border-slate-300 hover:bg-purple-50"
                  }`}
                >
                  <Code className="w-3.5 h-3.5" />
                  {activeSection.codeTested ? "Code Tested" : "Flag for Code Test"}
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[11px] text-slate-400">
                {saveStatus === "saving"
                  ? "Saving..."
                  : saveStatus === "unsaved"
                  ? "Unsaved changes"
                  : "Saved"}
              </span>
            </div>
          </div>

          {/* Markdown Formatting Toolbar */}
          <div className="px-3 py-1.5 border-b border-slate-200 bg-slate-50 flex items-center justify-between text-xs text-slate-600">
            <div className="flex items-center gap-1">
              <button
                onClick={() => insertMarkdown("**", "**")}
                title="Bold"
                className="p-1.5 hover:bg-slate-200 rounded text-slate-700"
              >
                <Bold className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => insertMarkdown("*", "*")}
                title="Italic"
                className="p-1.5 hover:bg-slate-200 rounded text-slate-700"
              >
                <Italic className="w-3.5 h-3.5" />
              </button>
              <span className="w-px h-4 bg-slate-200 mx-1"></span>
              <button
                onClick={() => insertMarkdown("\n## ", "\n")}
                title="Heading 2"
                className="p-1.5 hover:bg-slate-200 rounded text-slate-700 font-bold"
              >
                <Heading1 className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => insertMarkdown("\n### ", "\n")}
                title="Heading 3"
                className="p-1.5 hover:bg-slate-200 rounded text-slate-700 font-bold"
              >
                <Heading2 className="w-3.5 h-3.5" />
              </button>
              <span className="w-px h-4 bg-slate-200 mx-1"></span>
              <button
                onClick={() => insertMarkdown("\n- ")}
                title="Bullet List"
                className="p-1.5 hover:bg-slate-200 rounded text-slate-700"
              >
                <List className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => insertMarkdown("\n1. ")}
                title="Numbered List"
                className="p-1.5 hover:bg-slate-200 rounded text-slate-700"
              >
                <ListOrdered className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => insertMarkdown("\n```typescript\n", "\n```\n")}
                title="Code Block"
                className="p-1.5 hover:bg-slate-200 rounded text-slate-700"
              >
                <FileCode className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => insertMarkdown("\n> ")}
                title="Blockquote"
                className="p-1.5 hover:bg-slate-200 rounded text-slate-700"
              >
                <Quote className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() =>
                  insertMarkdown(
                    "\n| Column 1 | Column 2 |\n| :--- | :--- |\n| Item 1 | Item 2 |\n"
                  )
                }
                title="Table"
                className="p-1.5 hover:bg-slate-200 rounded text-slate-700"
              >
                <Table className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* AI Assistant Quick Actions */}
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-semibold text-indigo-600 flex items-center gap-1 mr-1">
                <Sparkles className="w-3 h-3" />
                AI Actions:
              </span>
              <button
                disabled={isRewriting}
                onClick={() => handleRewrite("shorter")}
                className="px-2 py-0.5 rounded bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-[11px] font-medium transition-colors disabled:opacity-50"
              >
                Shorter
              </button>
              <button
                disabled={isRewriting}
                onClick={() => handleRewrite("more_detail")}
                className="px-2 py-0.5 rounded bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-[11px] font-medium transition-colors disabled:opacity-50"
              >
                More Detail
              </button>
              <button
                disabled={isRewriting}
                onClick={() => handleRewrite("simpler_english")}
                className="px-2 py-0.5 rounded bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-[11px] font-medium transition-colors disabled:opacity-50"
              >
                Simpler English
              </button>
              <button
                disabled={isRegenerating}
                onClick={handleRegenerateSection}
                title="Regenerate only this section with AI"
                className="p-1 rounded bg-slate-200 hover:bg-slate-300 text-slate-700 text-[11px] transition-colors ml-1"
              >
                <RefreshCw className={`w-3 h-3 ${isRegenerating ? "animate-spin" : ""}`} />
              </button>
            </div>
          </div>

          {/* Active Review Flags Banner if any */}
          {parsedFlags.length > 0 && (
            <div className="bg-red-50 border-b border-red-200 px-4 py-2 space-y-1">
              <div className="text-xs font-bold text-red-800 flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5" />
                Review Pass Issues ({parsedFlags.length})
              </div>
              {parsedFlags.map((flag: any, fi: number) => (
                <div key={fi} className="text-xs text-red-700 leading-snug">
                  • <strong>{flag.message}</strong>
                  {flag.suggestion && (
                    <span className="text-slate-600 italic ml-1">
                      (Suggestion: {flag.suggestion})
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Main Markdown Textarea */}
          <div className="flex-1 p-4 overflow-y-auto">
            <textarea
              ref={textareaRef}
              value={content}
              onChange={handleContentChange}
              placeholder="Section Markdown content..."
              className="w-full h-full resize-none font-mono text-xs leading-relaxed text-slate-800 focus:outline-none bg-transparent"
            ></textarea>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* PANE 3: RIGHT LIVE A4 PAGE PREVIEW */}
        {/* ========================================================================= */}
        <div className="w-[480px] lg:w-[540px] bg-slate-100 border-l border-slate-200 flex flex-col flex-shrink-0">
          {/* Preview Controls Bar */}
          <div className="p-3 border-b border-slate-200 bg-white flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-700">Live A4 Preview</span>
              <select
                value={theme}
                onChange={(e) => setTheme(e.target.value as any)}
                className="text-xs border border-slate-200 rounded px-2 py-0.5 bg-slate-50"
              >
                <option value="modern">Modern Minimal</option>
                <option value="executive">Executive Serif</option>
                <option value="tech">Tech Slate</option>
              </select>
            </div>

            <div className="flex items-center gap-1 text-slate-500">
              <button
                onClick={() => setZoomLevel((z) => Math.max(75, z - 15))}
                className="p-1 hover:bg-slate-100 rounded"
                title="Zoom Out"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="font-mono text-[11px] w-9 text-center">{zoomLevel}%</span>
              <button
                onClick={() => setZoomLevel((z) => Math.min(130, z + 15))}
                className="p-1 hover:bg-slate-100 rounded"
                title="Zoom In"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Preview Scroll Container */}
          <div className="flex-1 overflow-y-auto p-4 flex justify-center bg-slate-200/60">
            <div
              style={{
                transform: `scale(${zoomLevel / 100})`,
                transformOrigin: "top center",
                transition: "transform 0.15s ease",
              }}
            >
              <MarkdownPreview
                content={content}
                theme={theme}
                accentColor={project.accentColor}
                brandName={project.brandName}
                title={project.title}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Version History Modal */}
      <VersionHistoryModal
        isOpen={versionModalOpen}
        projectId={project.id}
        versions={project.versions}
        onClose={() => setVersionModalOpen(false)}
        onVersionRestored={loadProject}
        onSnapshotCreated={loadProject}
      />
    </div>
  );
}
