import React, { useState } from "react";
import { History, X, RotateCcw, Plus, Clock } from "lucide-react";

interface VersionItem {
  id: string;
  versionNumber: number;
  description: string;
  createdAt: string;
}

interface VersionHistoryModalProps {
  isOpen: boolean;
  projectId: string;
  versions: VersionItem[];
  onClose: () => void;
  onVersionRestored: () => void;
  onSnapshotCreated: () => void;
}

export default function VersionHistoryModal({
  isOpen,
  projectId,
  versions,
  onClose,
  onVersionRestored,
  onSnapshotCreated,
}: VersionHistoryModalProps) {
  const [description, setDescription] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isRestoringId, setIsRestoringId] = useState<string | null>(null);

  if (!isOpen) return null;

  async function handleCreateSnapshot(e: React.FormEvent) {
    e.preventDefault();
    try {
      setIsSaving(true);
      const res = await fetch(`/api/projects/${projectId}/versions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description: description || "Manual snapshot" }),
      });
      const data = await res.json();
      if (data.success) {
        setDescription("");
        onSnapshotCreated();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  }

  async function handleRestore(versionId: string, versionNumber: number) {
    const confirm = window.confirm(
      `Are you sure you want to restore Version ${versionNumber}? Current unsaved changes will be replaced with this snapshot.`
    );
    if (!confirm) return;

    try {
      setIsRestoringId(versionId);
      const res = await fetch(
        `/api/projects/${projectId}/versions/${versionId}/restore`,
        { method: "POST" }
      );
      const data = await res.json();
      if (data.success) {
        onVersionRestored();
        onClose();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsRestoringId(null);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 relative max-h-[85vh] flex flex-col">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <History className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Version History</h3>
              <p className="text-xs text-slate-500">Restore or snapshot your project content</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-md text-slate-400 hover:text-slate-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Create Snapshot Form */}
        <form onSubmit={handleCreateSnapshot} className="pt-4 pb-3 flex items-center gap-2">
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Snapshot note (e.g. Before shortening section 2)..."
            className="flex-1 px-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50"
          >
            <Plus className="w-3.5 h-3.5" />
            Save Snapshot
          </button>
        </form>

        {/* Version List */}
        <div className="flex-1 overflow-y-auto space-y-2 py-2">
          {versions.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-400">
              No saved versions yet. Save a snapshot above to preserve milestones.
            </div>
          ) : (
            versions.map((ver) => (
              <div
                key={ver.id}
                className="p-3 rounded-xl border border-slate-200 hover:border-slate-300 bg-slate-50/50 flex items-center justify-between transition-all"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-900">
                      v{ver.versionNumber}
                    </span>
                    <span className="text-xs text-slate-600">{ver.description}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-400 mt-0.5">
                    <Clock className="w-3 h-3" />
                    <span>{new Date(ver.createdAt).toLocaleString()}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleRestore(ver.id, ver.versionNumber)}
                  disabled={isRestoringId === ver.id}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-md border border-indigo-200 transition-colors"
                >
                  <RotateCcw className="w-3 h-3" />
                  {isRestoringId === ver.id ? "Restoring..." : "Restore"}
                </button>
              </div>
            ))
          )}
        </div>

        <div className="pt-3 border-t border-slate-100 text-right">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
