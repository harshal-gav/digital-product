"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { APP_CONFIG } from "@/config/app.config";
import { StatusBadge, ProductTypeBadge } from "@/components/Badges";
import ConfirmModal from "@/components/ConfirmModal";
import {
  PlusCircle,
  Copy,
  Trash2,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  AlertCircle,
  Sparkles,
  ArrowRight,
  BookOpen,
} from "lucide-react";

interface ProjectItem {
  id: string;
  title: string;
  type: string;
  targetRole: string;
  experienceLevel: string;
  industry: string;
  skills: string;
  brandName: string;
  status: "Draft" | "Needs review" | "Ready";
  totalSections: number;
  reviewedSections: number;
  updatedAt: string;
}

export default function DashboardPage() {
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("ALL");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  // Deletion modal state
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [projectToDelete, setProjectToDelete] = useState<ProjectItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [duplicatingId, setDuplicatingId] = useState<string | null>(null);

  useEffect(() => {
    loadProjects();
  }, []);

  async function loadProjects() {
    try {
      setLoading(true);
      const res = await fetch("/api/projects");
      const data = await res.json();
      if (data.success) {
        setProjects(data.projects);
      }
    } catch (err) {
      console.error("Failed to load projects", err);
    } finally {
      setLoading(false);
    }
  }

  async function handleDuplicate(id: string, e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    try {
      setDuplicatingId(id);
      const res = await fetch(`/api/projects/${id}/duplicate`, {
        method: "POST",
      });
      const data = await res.json();
      if (data.success) {
        await loadProjects();
      }
    } catch (err) {
      console.error("Failed to duplicate", err);
    } finally {
      setDuplicatingId(null);
    }
  }

  function promptDelete(project: ProjectItem, e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    setProjectToDelete(project);
    setDeleteModalOpen(true);
  }

  async function confirmDelete() {
    if (!projectToDelete) return;
    try {
      setIsDeleting(true);
      const res = await fetch(`/api/projects/${projectToDelete.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.success) {
        setProjects((prev) => prev.filter((p) => p.id !== projectToDelete.id));
        setDeleteModalOpen(false);
        setProjectToDelete(null);
      }
    } catch (err) {
      console.error("Failed to delete", err);
    } finally {
      setIsDeleting(false);
    }
  }

  // Filtered projects
  const filteredProjects = projects.filter((p) => {
    const matchesSearch =
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      p.targetRole.toLowerCase().includes(search.toLowerCase()) ||
      p.industry.toLowerCase().includes(search.toLowerCase());

    const matchesType = typeFilter === "ALL" || p.type === typeFilter;
    const matchesStatus = statusFilter === "ALL" || p.status === statusFilter;

    return matchesSearch && matchesType && matchesStatus;
  });

  const totalCount = projects.length;
  const draftCount = projects.filter((p) => p.status === "Draft").length;
  const reviewCount = projects.filter((p) => p.status === "Needs review").length;
  const readyCount = projects.filter((p) => p.status === "Ready").length;

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            Creator Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Create, audit, and package premium career digital kits ready for Topmate.
          </p>
        </div>
        <Link
          href="/new"
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold shadow-sm shadow-indigo-200 transition-all hover:shadow"
        >
          <PlusCircle className="w-5 h-5" />
          Create New Product
        </Link>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Total Products
            </span>
            <BookOpen className="w-4 h-4 text-slate-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">{totalCount}</div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Drafts
            </span>
            <Clock className="w-4 h-4 text-slate-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-700">{draftCount}</div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-amber-600 uppercase tracking-wider">
              Needs Review
            </span>
            <AlertCircle className="w-4 h-4 text-amber-500" />
          </div>
          <div className="mt-2 text-2xl font-bold text-amber-600">{reviewCount}</div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-emerald-600 uppercase tracking-wider">
              Export Ready
            </span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="mt-2 text-2xl font-bold text-emerald-600">{readyCount}</div>
        </div>
      </div>

      {/* Controls & Filters */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by role, title, industry..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-slate-50/50"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <Filter className="w-4 h-4 text-slate-400" />
            <span>Type:</span>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="text-sm border border-slate-200 rounded-lg px-2.5 py-1.5 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="ALL">All Types</option>
              <option value="INTERVIEW_PREP">Interview Prep Kit</option>
              <option value="RESUME_KIT">AI Resume Kit</option>
              <option value="PLACEMENT_GUIDE">Placement Guide</option>
            </select>
          </div>

          <div className="flex items-center gap-2 text-sm text-slate-600">
            <span>Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="text-sm border border-slate-200 rounded-lg px-2.5 py-1.5 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="ALL">All Statuses</option>
              <option value="Draft">Draft</option>
              <option value="Needs review">Needs review</option>
              <option value="Ready">Ready</option>
            </select>
          </div>
        </div>
      </div>

      {/* Projects Grid / List */}
      {loading ? (
        <div className="py-20 text-center">
          <div className="inline-block w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="mt-3 text-sm text-slate-500">Loading your career products...</p>
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="bg-white rounded-2xl border-2 border-dashed border-slate-200 p-12 text-center">
          <div className="w-14 h-14 bg-indigo-50 text-indigo-600 rounded-2xl mx-auto flex items-center justify-center mb-4">
            <Sparkles className="w-7 h-7" />
          </div>
          <h3 className="text-lg font-bold text-slate-900">No career products found</h3>
          <p className="mt-1 text-sm text-slate-600 max-w-md mx-auto">
            {search || typeFilter !== "ALL" || statusFilter !== "ALL"
              ? "No products matched your search or filters. Try adjusting your query."
              : `Create your first Interview Prep Kit, AI Resume Kit, or Placement Guide using ${APP_CONFIG.name}.`}
          </p>
          <div className="mt-6">
            <Link
              href="/new"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 shadow-sm transition-all"
            >
              <PlusCircle className="w-4 h-4" />
              Build a Career Product
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map((p) => {
            const reviewProgress =
              p.totalSections > 0
                ? Math.round((p.reviewedSections / p.totalSections) * 100)
                : 0;

            return (
              <div
                key={p.id}
                className="bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all flex flex-col justify-between overflow-hidden group"
              >
                <div className="p-5">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <ProductTypeBadge type={p.type} />
                    <StatusBadge status={p.status} />
                  </div>

                  <Link href={`/projects/${p.id}`} className="block group-hover:text-indigo-600 transition-colors">
                    <h3 className="font-bold text-base text-slate-900 leading-snug line-clamp-2">
                      {p.title}
                    </h3>
                  </Link>

                  <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-600">
                    <span className="font-medium text-slate-900">Role:</span>
                    <span className="bg-slate-100 px-2 py-0.5 rounded">{p.targetRole}</span>
                    <span className="text-slate-400">•</span>
                    <span>{p.experienceLevel}</span>
                    <span className="text-slate-400">•</span>
                    <span>{p.industry}</span>
                  </div>

                  {/* Progress Indicator */}
                  <div className="mt-4 pt-3 border-t border-slate-100">
                    <div className="flex items-center justify-between text-xs text-slate-500 mb-1.5">
                      <span>Review Gate</span>
                      <span className="font-semibold text-slate-700">
                        {p.reviewedSections} / {p.totalSections} sections reviewed ({reviewProgress}%)
                      </span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                      <div
                        className={`h-full transition-all ${
                          reviewProgress === 100
                            ? "bg-emerald-500"
                            : reviewProgress > 50
                            ? "bg-indigo-600"
                            : "bg-amber-500"
                        }`}
                        style={{ width: `${reviewProgress}%` }}
                      ></div>
                    </div>
                  </div>
                </div>

                {/* Footer Card Actions */}
                <div className="bg-slate-50/75 px-5 py-3 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs text-slate-500">
                    Edited {new Date(p.updatedAt).toLocaleDateString()}
                  </span>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={(e) => handleDuplicate(p.id, e)}
                      disabled={duplicatingId === p.id}
                      title="Duplicate project"
                      className="p-1.5 text-slate-500 hover:text-slate-700 hover:bg-slate-200/60 rounded-md transition-colors"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                    <button
                      onClick={(e) => promptDelete(p, e)}
                      title="Delete project"
                      className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <Link
                      href={`/projects/${p.id}`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800 ml-2"
                    >
                      Open
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={deleteModalOpen}
        title="Delete Project?"
        message={`Are you sure you want to permanently delete "${projectToDelete?.title}"? All generated sections, review states, and snapshots will be removed. This cannot be undone.`}
        confirmLabel={isDeleting ? "Deleting..." : "Delete Permanently"}
        isDestructive={true}
        onConfirm={confirmDelete}
        onCancel={() => {
          setDeleteModalOpen(false);
          setProjectToDelete(null);
        }}
      />
    </div>
  );
}
