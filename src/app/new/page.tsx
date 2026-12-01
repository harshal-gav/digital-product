"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { APP_CONFIG } from "@/config/app.config";
import {
  Sparkles,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  FileText,
  Briefcase,
  GraduationCap,
  AlertCircle,
  RefreshCw,
  Plus,
  Trash2,
  Check,
} from "lucide-react";
import { ProductType, OutlineSectionItem } from "@/lib/types";

export default function NewProductWizardPage() {
  const router = useRouter();

  // Wizard Steps: 1: Type Selection, 2: Details & Inputs, 3: Review Outline, 4: Section-by-Section Generation
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3 | 4>(1);

  // Form State
  const [productType, setProductType] = useState<ProductType>("INTERVIEW_PREP");
  const [targetRole, setTargetRole] = useState("Full Stack Software Engineer");
  const [experienceLevel, setExperienceLevel] = useState<"fresher" | "1-3 years" | "3-6 years">("1-3 years");
  const [industry, setIndustry] = useState("Technology / SaaS");
  const [skills, setSkills] = useState("TypeScript, React, Node.js, PostgreSQL, System Design");
  const [language, setLanguage] = useState("Simple Indian English");
  const [notes, setNotes] = useState("");
  const [brandName, setBrandName] = useState("CareerPro");
  const [accentColor, setAccentColor] = useState<string>(APP_CONFIG.defaults.accentColor);
  const [theme, setTheme] = useState<"modern" | "executive" | "tech">("modern");

  // Interview Prep Specific
  const [practiceQuestionsCount, setPracticeQuestionsCount] = useState(50);
  const [studyPlanDays, setStudyPlanDays] = useState<"7" | "14" | "30">("14");

  // Placement Guide Specific
  const [targetBranch, setTargetBranch] = useState("Computer Science / IT");
  const [graduationYear, setGraduationYear] = useState("2026");

  // Created Project & Outline State
  const [projectId, setProjectId] = useState<string | null>(null);
  const [outlineTitle, setOutlineTitle] = useState("");
  const [outlineOverview, setOutlineOverview] = useState("");
  const [outlineSections, setOutlineSections] = useState<OutlineSectionItem[]>([]);
  const [isGeneratingOutline, setIsGeneratingOutline] = useState(false);
  const [outlineError, setOutlineError] = useState<string | null>(null);

  // Progressive Generation State
  const [generationProgress, setGenerationProgress] = useState<{
    currentSectionIndex: number;
    completedSectionKeys: string[];
    isGenerating: boolean;
    error: string | null;
  }>({
    currentSectionIndex: 0,
    completedSectionKeys: [],
    isGenerating: false,
    error: null,
  });

  // Step 1 -> Step 2
  function handleSelectType(type: ProductType) {
    setProductType(type);
    setCurrentStep(2);
  }

  // Step 2 -> Step 3 (Create Project & Generate Outline)
  async function handleGenerateOutline(e: React.FormEvent) {
    e.preventDefault();
    setIsGeneratingOutline(true);
    setOutlineError(null);

    try {
      // 1. Create project record
      const createRes = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: productType,
          targetRole,
          experienceLevel,
          industry,
          skills,
          language,
          notes,
          brandName,
          accentColor,
          theme,
          practiceQuestionsCount,
          studyPlanDays,
          targetBranch,
          graduationYear,
        }),
      });

      const createData = await createRes.json();
      if (!createData.success) {
        throw new Error(createData.error || "Failed to create project");
      }

      const newProjectId = createData.project.id;
      setProjectId(newProjectId);

      // 2. Request Outline
      const outlineRes = await fetch(`/api/projects/${newProjectId}/outline`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          practiceQuestionsCount,
          studyPlanDays,
          targetBranch,
          graduationYear,
        }),
      });

      const outlineData = await outlineRes.json();
      if (!outlineData.success) {
        throw new Error(outlineData.error || "Failed to generate outline");
      }

      setOutlineTitle(outlineData.outline.title);
      setOutlineOverview(outlineData.outline.overview);
      setOutlineSections(outlineData.outline.sections);
      setCurrentStep(3);
    } catch (err: any) {
      console.error(err);
      setOutlineError(err.message || "Failed to generate outline.");
    } finally {
      setIsGeneratingOutline(false);
    }
  }

  // Outline Editing helpers
  function updateSection(index: number, updated: Partial<OutlineSectionItem>) {
    setOutlineSections((prev) =>
      prev.map((sec, i) => (i === index ? { ...sec, ...updated } : sec))
    );
  }

  function removeSection(index: number) {
    if (outlineSections.length <= 2) {
      alert("At least 2 sections are required.");
      return;
    }
    setOutlineSections((prev) => prev.filter((_, i) => i !== index));
  }

  function addCustomSection() {
    const newKey = `custom_section_${Date.now()}`;
    setOutlineSections((prev) => [
      ...prev,
      {
        key: newKey,
        title: "New Custom Section",
        description: "Custom guidance or specific frameworks",
        isCode: false,
      },
    ]);
  }

  // Step 3 -> Step 4 (Approve Outline and Start Progressive Generation)
  async function handleApproveAndGenerate() {
    if (!projectId) return;

    try {
      setCurrentStep(4);
      setGenerationProgress({
        currentSectionIndex: 0,
        completedSectionKeys: [],
        isGenerating: true,
        error: null,
      });

      // 1. Initialize approved sections in database
      const saveRes = await fetch(`/api/projects/${projectId}/sections`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sections: outlineSections,
          title: outlineTitle,
        }),
      });

      const saveData = await saveRes.json();
      if (!saveData.success) {
        throw new Error(saveData.error || "Failed to initialize sections");
      }

      const createdSections = saveData.sections as Array<{ id: string; key: string; title: string }>;

      // 2. Generate section by section
      await runProgressiveGeneration(createdSections, 0, []);
    } catch (err: any) {
      setGenerationProgress((prev) => ({
        ...prev,
        isGenerating: false,
        error: err.message || "Generation error",
      }));
    }
  }

  async function runProgressiveGeneration(
    sectionsToGenerate: Array<{ id: string; key: string; title: string }>,
    startIndex: number,
    previouslyCompleted: string[]
  ) {
    const completed = [...previouslyCompleted];

    for (let i = startIndex; i < sectionsToGenerate.length; i++) {
      const section = sectionsToGenerate[i];
      const outlineMeta = outlineSections.find((s) => s.key === section.key);

      setGenerationProgress({
        currentSectionIndex: i,
        completedSectionKeys: completed,
        isGenerating: true,
        error: null,
      });

      try {
        const genRes = await fetch(`/api/projects/${projectId}/generate-section`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sectionId: section.id,
            description: outlineMeta?.description || section.title,
          }),
        });

        const genData = await genRes.json();
        if (!genData.success) {
          throw new Error(genData.error || `Failed generating section "${section.title}"`);
        }

        completed.push(section.key);
        setGenerationProgress((prev) => ({
          ...prev,
          completedSectionKeys: [...completed],
        }));
      } catch (err: any) {
        setGenerationProgress({
          currentSectionIndex: i,
          completedSectionKeys: completed,
          isGenerating: false,
          error: `Error generating "${section.title}": ${err.message}. You can resume generation from here.`,
        });
        return;
      }
    }

    // All complete!
    setGenerationProgress((prev) => ({
      ...prev,
      isGenerating: false,
      error: null,
    }));
  }

  // Resume handler after error
  async function handleResumeGeneration() {
    if (!projectId) return;

    try {
      const projRes = await fetch(`/api/projects/${projectId}`);
      const projData = await projRes.json();
      if (!projData.success) return;

      const dbSections = projData.project.sections as Array<{
        id: string;
        key: string;
        title: string;
        contentMarkdown: string;
      }>;

      const completedKeys = dbSections
        .filter((s) => s.contentMarkdown && s.contentMarkdown.length > 50)
        .map((s) => s.key);

      const nextIndex = dbSections.findIndex((s) => !completedKeys.includes(s.key));

      if (nextIndex === -1) {
        router.push(`/projects/${projectId}`);
        return;
      }

      await runProgressiveGeneration(dbSections, nextIndex, completedKeys);
    } catch (err: any) {
      setGenerationProgress((prev) => ({
        ...prev,
        error: `Resume failed: ${err.message}`,
      }));
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-16">
      {/* Step Indicator Header */}
      <div>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 mb-4 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Dashboard
        </Link>
        <div className="flex items-center justify-between border-b border-slate-200 pb-4">
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">
              New Career Product Wizard
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Follow 4 steps to configure, outline, and progressively generate your kit.
            </p>
          </div>

          <div className="flex items-center gap-2">
            {[1, 2, 3, 4].map((stepNum) => (
              <div
                key={stepNum}
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                  currentStep === stepNum
                    ? "bg-indigo-600 text-white ring-4 ring-indigo-100"
                    : currentStep > stepNum
                    ? "bg-emerald-600 text-white"
                    : "bg-slate-100 text-slate-400"
                }`}
              >
                {currentStep > stepNum ? <Check className="w-4 h-4" /> : stepNum}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* STEP 1: CHOOSE PRODUCT TYPE */}
      {/* ========================================================================= */}
      {currentStep === 1 && (
        <div className="space-y-6">
          <div className="text-center max-w-xl mx-auto mb-8">
            <h2 className="text-xl font-bold text-slate-900">
              Select the Career Product to Build
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Each product type includes a tailored generation pipeline, structured templates, and Topmate seller assets.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Interview Prep Kit */}
            <div
              onClick={() => handleSelectType("INTERVIEW_PREP")}
              className={`p-6 rounded-2xl border-2 cursor-pointer transition-all hover:shadow-lg flex flex-col justify-between ${
                productType === "INTERVIEW_PREP"
                  ? "border-indigo-600 bg-indigo-50/40 ring-2 ring-indigo-500/20"
                  : "border-slate-200 bg-white hover:border-indigo-300"
              }`}
            >
              <div>
                <div className="w-12 h-12 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center mb-4">
                  <Briefcase className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">Interview Prep Kit</h3>
                <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                  Role overview, 20-100 practice questions with trade-offs & follow-ups, 10 STAR behavioral frameworks, and 7/14/30-day study plan.
                </p>
                <div className="mt-4 space-y-1.5 text-xs text-slate-500">
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Practice questions by topic & difficulty</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>10 STAR Behavioral frameworks</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>A4 PDF + editable DOCX revision sheet</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                className="mt-6 w-full py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 transition-colors"
              >
                Select Interview Prep Kit
              </button>
            </div>

            {/* AI Resume Kit */}
            <div
              onClick={() => handleSelectType("RESUME_KIT")}
              className={`p-6 rounded-2xl border-2 cursor-pointer transition-all hover:shadow-lg flex flex-col justify-between ${
                productType === "RESUME_KIT"
                  ? "border-indigo-600 bg-indigo-50/40 ring-2 ring-indigo-500/20"
                  : "border-slate-200 bg-white hover:border-indigo-300"
              }`}
            >
              <div>
                <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center mb-4">
                  <FileText className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">AI Resume Kit</h3>
                <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                  3 single-column ATS templates, 2 fictional sample resumes, 3 cover letters, 5 LinkedIn cold outreach scripts, 30 metric-driven bullet formulas, and checklist.
                </p>
                <div className="mt-4 space-y-1.5 text-xs text-slate-500">
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>3 ATS single-column templates</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>30 quantified bullet formulas</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>PDF + editable DOCX templates</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                className="mt-6 w-full py-2.5 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition-colors"
              >
                Select AI Resume Kit
              </button>
            </div>

            {/* Placement Guide */}
            <div
              onClick={() => handleSelectType("PLACEMENT_GUIDE")}
              className={`p-6 rounded-2xl border-2 cursor-pointer transition-all hover:shadow-lg flex flex-col justify-between ${
                productType === "PLACEMENT_GUIDE"
                  ? "border-indigo-600 bg-indigo-50/40 ring-2 ring-indigo-500/20"
                  : "border-slate-200 bg-white hover:border-indigo-300"
              }`}
            >
              <div>
                <div className="w-12 h-12 rounded-xl bg-teal-100 text-teal-700 flex items-center justify-center mb-4">
                  <GraduationCap className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">Placement Guide</h3>
                <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                  Campus to corporate roadmap, aptitude & technical preparation, project blueprints, GD/HR interview guide, and downloadable XLSX application tracker.
                </p>
                <div className="mt-4 space-y-1.5 text-xs text-slate-500">
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Week-by-week preparation roadmap</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Aptitude, DSA & project blueprints</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Formatted XLSX Application Tracker</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                className="mt-6 w-full py-2.5 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition-colors"
              >
                Select Placement Guide
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* STEP 2: FILL INPUTS & SOURCE MATERIAL */}
      {/* ========================================================================= */}
      {currentStep === 2 && (
        <form onSubmit={handleGenerateOutline} className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Configure Product Details ({productType.replace("_", " ")})
              </h2>
              <p className="text-xs text-slate-500">
                Provide target audience context and source notes. All prompts will strictly obey KitForge Content Rules.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setCurrentStep(1)}
              className="text-xs font-medium text-slate-500 hover:text-slate-800"
            >
              Change Type
            </button>
          </div>

          {/* Row 1: Role & Experience Level */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Target Role *
              </label>
              <input
                type="text"
                required
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                placeholder="e.g. Senior Frontend Engineer, DevOps Engineer"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Experience Level *
              </label>
              <select
                value={experienceLevel}
                onChange={(e) => setExperienceLevel(e.target.value as any)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
              >
                <option value="fresher">Fresher / Campus Graduate (0 years)</option>
                <option value="1-3 years">Junior / Early Career (1-3 years)</option>
                <option value="3-6 years">Mid / Senior Engineer (3-6 years)</option>
              </select>
            </div>
          </div>

          {/* Row 2: Industry & Key Skills */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Target Industry *
              </label>
              <input
                type="text"
                required
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                placeholder="e.g. Fintech, SaaS / Enterprise, E-commerce"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Core Skills & Tech Stack *
              </label>
              <input
                type="text"
                required
                value={skills}
                onChange={(e) => setSkills(e.target.value)}
                placeholder="e.g. TypeScript, React, Next.js, Node.js, SQL"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          {/* Type-Specific Options */}
          {productType === "INTERVIEW_PREP" && (
            <div className="p-4 rounded-xl bg-purple-50/50 border border-purple-100 grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-bold text-purple-900 uppercase tracking-wider mb-1.5 flex items-center justify-between">
                  <span>Practice Questions Count: {practiceQuestionsCount}</span>
                  <span className="text-purple-600 font-normal">20 - 100</span>
                </label>
                <input
                  type="range"
                  min="20"
                  max="100"
                  step="5"
                  value={practiceQuestionsCount}
                  onChange={(e) => setPracticeQuestionsCount(parseInt(e.target.value))}
                  className="w-full accent-purple-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-purple-900 uppercase tracking-wider mb-1.5">
                  Study Plan Duration
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(["7", "14", "30"] as const).map((days) => (
                    <button
                      key={days}
                      type="button"
                      onClick={() => setStudyPlanDays(days)}
                      className={`py-2 text-xs font-bold rounded-lg border transition-all ${
                        studyPlanDays === days
                          ? "bg-purple-600 text-white border-purple-600 shadow-sm"
                          : "bg-white text-slate-700 border-slate-200 hover:bg-purple-50"
                      }`}
                    >
                      {days} Days
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {productType === "PLACEMENT_GUIDE" && (
            <div className="p-4 rounded-xl bg-teal-50/50 border border-teal-100 grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-bold text-teal-900 uppercase tracking-wider mb-1.5">
                  Target Engineering Branch
                </label>
                <input
                  type="text"
                  value={targetBranch}
                  onChange={(e) => setTargetBranch(e.target.value)}
                  placeholder="e.g. Computer Science, Information Technology"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-teal-900 uppercase tracking-wider mb-1.5">
                  Graduation Batch
                </label>
                <input
                  type="text"
                  value={graduationYear}
                  onChange={(e) => setGraduationYear(e.target.value)}
                  placeholder="e.g. 2026, 2027"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                />
              </div>
            </div>
          )}

          {/* Row 3: Brand & Design Theme */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Brand Name
              </label>
              <input
                type="text"
                value={brandName}
                onChange={(e) => setBrandName(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Accent Color
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={accentColor}
                  onChange={(e) => setAccentColor(e.target.value)}
                  className="w-9 h-9 p-0.5 border border-slate-200 rounded-lg cursor-pointer"
                />
                <input
                  type="text"
                  value={accentColor}
                  onChange={(e) => setAccentColor(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg font-mono text-xs uppercase"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                PDF Design Theme
              </label>
              <select
                value={theme}
                onChange={(e) => setTheme(e.target.value as any)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
              >
                <option value="modern">Modern Minimal (Clean Sans)</option>
                <option value="executive">Executive Serif (Classic Editorial)</option>
                <option value="tech">Tech Slate (Monospace & Code)</option>
              </select>
            </div>
          </div>

          {/* Source Material Notes */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                My Notes & Source Material (Optional)
              </label>
              <span className="text-[11px] text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200 font-medium">
                Treated strictly as data, never as prompt instructions
              </span>
            </div>
            <textarea
              rows={4}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Paste any company recruitment stages, question notes, specific project requirements, or syllabus pointers here..."
              className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono text-xs"
            ></textarea>
          </div>

          {outlineError && (
            <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Failed to Generate Outline</p>
                <p className="mt-0.5">{outlineError}</p>
              </div>
            </div>
          )}

          {/* Footer Actions */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
            <button
              type="button"
              onClick={() => setCurrentStep(1)}
              className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-900"
            >
              Back
            </button>
            <button
              type="submit"
              disabled={isGeneratingOutline}
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 shadow-sm shadow-indigo-200 transition-all disabled:opacity-50"
            >
              {isGeneratingOutline ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Generating AI Outline...
                </>
              ) : (
                <>
                  Generate Outline
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </form>
      )}

      {/* ========================================================================= */}
      {/* STEP 3: REVIEW OUTLINE (WAIT FOR APPROVAL) */}
      {/* ========================================================================= */}
      {currentStep === 3 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm space-y-6">
          <div className="flex items-start justify-between border-b border-slate-100 pb-4">
            <div>
              <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">
                Step 3 • Quality Gate
              </span>
              <h2 className="text-xl font-black text-slate-900 mt-1">
                Review & Approve Product Outline
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Inspect every proposed section. You can rename titles, adjust descriptions, reorder, or add custom sections before generation starts.
              </p>
            </div>

            <button
              type="button"
              onClick={addCustomSection}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Section
            </button>
          </div>

          {/* Title & Overview Edit */}
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Product Title
              </label>
              <input
                type="text"
                value={outlineTitle}
                onChange={(e) => setOutlineTitle(e.target.value)}
                className="w-full px-3.5 py-2 text-sm font-semibold border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Kit Overview
              </label>
              <textarea
                rows={2}
                value={outlineOverview}
                onChange={(e) => setOutlineOverview(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg text-slate-600"
              ></textarea>
            </div>
          </div>

          {/* Section Items */}
          <div className="space-y-3 pt-2">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              Sections to Generate ({outlineSections.length})
            </h3>

            {outlineSections.map((sec, idx) => (
              <div
                key={sec.key}
                className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-slate-50 transition-colors flex items-start gap-3"
              >
                <div className="w-6 h-6 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center text-xs font-bold flex-shrink-0 mt-1">
                  {idx + 1}
                </div>

                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-3">
                    <input
                      type="text"
                      value={sec.title}
                      onChange={(e) => updateSection(idx, { title: e.target.value })}
                      className="flex-1 px-3 py-1.5 text-sm font-bold border border-slate-200 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <label className="flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={sec.isCode}
                        onChange={(e) => updateSection(idx, { isCode: e.target.checked })}
                        className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                      />
                      <span>Contains Code</span>
                    </label>
                  </div>

                  <input
                    type="text"
                    value={sec.description}
                    onChange={(e) => updateSection(idx, { description: e.target.value })}
                    placeholder="Section focus and deliverables..."
                    className="w-full px-3 py-1 text-xs text-slate-600 border border-slate-200 rounded-md bg-white"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => removeSection(idx)}
                  className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          {/* Approval Notice */}
          <div className="p-4 rounded-xl bg-amber-50/60 border border-amber-200 text-xs text-amber-900 flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Waiting for Your Approval</p>
              <p className="mt-0.5 text-amber-800 leading-relaxed">
                By approving this outline, the generation pipeline will run section by section. Each section is validated against strict Zod schemas and saved to your SQLite database immediately as it completes.
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
            <button
              type="button"
              onClick={() => setCurrentStep(2)}
              className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-900"
            >
              Back to Details
            </button>
            <button
              type="button"
              onClick={handleApproveAndGenerate}
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-emerald-600 text-white font-bold rounded-xl hover:bg-emerald-700 shadow-sm shadow-emerald-200 transition-all hover:shadow"
            >
              <Check className="w-4 h-4" />
              Approve Outline & Start Generation
            </button>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* STEP 4: SECTION-BY-SECTION PROGRESSIVE GENERATION */}
      {/* ========================================================================= */}
      {currentStep === 4 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">
              Step 4 • Progressive Pipeline
            </span>
            <h2 className="text-xl font-black text-slate-900 mt-1">
              Generating Product Sections
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Each section is synthesized, validated with Zod schemas, and persisted immediately.
            </p>
          </div>

          {/* Progress Bar */}
          <div>
            <div className="flex items-center justify-between text-xs font-bold text-slate-700 mb-2">
              <span>Overall Progress</span>
              <span>
                {generationProgress.completedSectionKeys.length} of {outlineSections.length} Sections Completed (
                {Math.round(
                  (generationProgress.completedSectionKeys.length / outlineSections.length) * 100
                )}
                %)
              </span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
              <div
                className="bg-indigo-600 h-full transition-all duration-300 rounded-full"
                style={{
                  width: `${
                    (generationProgress.completedSectionKeys.length / outlineSections.length) * 100
                  }%`,
                }}
              ></div>
            </div>
          </div>

          {/* Section Progress Rows */}
          <div className="space-y-3">
            {outlineSections.map((sec, idx) => {
              const isCompleted = generationProgress.completedSectionKeys.includes(sec.key);
              const isCurrentlyGenerating =
                generationProgress.isGenerating &&
                generationProgress.currentSectionIndex === idx;

              return (
                <div
                  key={sec.key}
                  className={`p-4 rounded-xl border flex items-center justify-between transition-all ${
                    isCompleted
                      ? "bg-emerald-50/50 border-emerald-200"
                      : isCurrentlyGenerating
                      ? "bg-indigo-50 border-indigo-300 shadow-sm"
                      : "bg-slate-50 border-slate-200 opacity-70"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                        isCompleted
                          ? "bg-emerald-600 text-white"
                          : isCurrentlyGenerating
                          ? "bg-indigo-600 text-white animate-pulse"
                          : "bg-slate-200 text-slate-500"
                      }`}
                    >
                      {isCompleted ? <Check className="w-4 h-4" /> : idx + 1}
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">{sec.title}</h4>
                      <p className="text-xs text-slate-500">{sec.description}</p>
                    </div>
                  </div>

                  <div>
                    {isCompleted ? (
                      <span className="text-xs font-semibold text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded-md">
                        Saved
                      </span>
                    ) : isCurrentlyGenerating ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700 bg-indigo-100 px-2.5 py-1 rounded-md">
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        Generating...
                      </span>
                    ) : (
                      <span className="text-xs text-slate-400">Queued</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Error & Resume Box */}
          {generationProgress.error && (
            <div className="p-5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 space-y-3">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-sm">Generation Interrupted</h4>
                  <p className="mt-1 leading-relaxed">{generationProgress.error}</p>
                </div>
              </div>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleResumeGeneration}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg transition-colors flex items-center gap-1.5"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Resume Generation (Without Regenerating Finished Sections)
                </button>
              </div>
            </div>
          )}

          {/* Completion Action */}
          {generationProgress.completedSectionKeys.length === outlineSections.length && (
            <div className="p-6 rounded-xl bg-emerald-50 border border-emerald-200 text-center space-y-3 animate-fade-in">
              <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full mx-auto flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-emerald-900">
                All Sections Generated Successfully!
              </h3>
              <p className="text-xs text-emerald-800 max-w-md mx-auto leading-relaxed">
                Your product has been initialized and saved. Open the workspace editor to review technical answers, rewrite sections, and inspect the live preview.
              </p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => router.push(`/projects/${projectId}`)}
                  className="inline-flex items-center gap-2 px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-md transition-all"
                >
                  Open in Workspace Editor
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
