"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Download,
  Package,
  Sparkles,
  Copy,
  Check,
  RefreshCw,
  Eye,
} from "lucide-react";
import { QualityGateReport, SellerAssetData } from "@/lib/types";

export default function ExportPage() {
  const params = useParams();
  const projectId = params.id as string;

  const [project, setProject] = useState<any>(null);
  const [report, setReport] = useState<QualityGateReport | null>(null);
  const [sellerAsset, setSellerAsset] = useState<SellerAssetData | null>(null);
  const [loading, setLoading] = useState(true);
  const [generatingAssets, setGeneratingAssets] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [isBulkApproving, setIsBulkApproving] = useState(false);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [projRes, qgRes, assetRes] = await Promise.all([
        fetch(`/api/projects/${projectId}`),
        fetch(`/api/projects/${projectId}/quality-gate`),
        fetch(`/api/projects/${projectId}/seller-assets`),
      ]);

      const projData = await projRes.json();
      const qgData = await qgRes.json();
      const assetData = await assetRes.json();

      if (projData.success) setProject(projData.project);
      if (qgData.success) setReport(qgData.report);
      if (assetData.success && assetData.asset) {
        setSellerAsset({
          titleOptions: JSON.parse(assetData.asset.titleOptions || "[]"),
          description: assetData.asset.description,
          whatIncluded: assetData.asset.whatIncluded,
          whoFor: assetData.asset.whoFor,
          whoNotFor: assetData.asset.whoNotFor,
          faq: JSON.parse(assetData.asset.faq || "[]"),
          priceMin: assetData.asset.priceMin,
          priceMax: assetData.asset.priceMax,
          promoPosts: JSON.parse(assetData.asset.promoPosts || "[]"),
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Bulk Approve Helper: marks all sections as reviewed and marks code tested
  async function handleBulkApproveAll() {
    if (!project) return;
    try {
      setIsBulkApproving(true);
      await Promise.all(
        project.sections.map((s: any) =>
          fetch(`/api/projects/${projectId}/sections/${s.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              status: "reviewed",
              codeTested: true,
            }),
          })
        )
      );
      await loadData();
    } catch (err) {
      console.error(err);
    } finally {
      setIsBulkApproving(false);
    }
  }

  // Generate or Refresh Seller Assets
  async function handleGenerateSellerAssets() {
    try {
      setGeneratingAssets(true);
      const res = await fetch(`/api/projects/${projectId}/seller-assets`, {
        method: "POST",
      });
      const data = await res.json();
      if (data.success && data.asset) {
        setSellerAsset({
          titleOptions: JSON.parse(data.asset.titleOptions || "[]"),
          description: data.asset.description,
          whatIncluded: data.asset.whatIncluded,
          whoFor: data.asset.whoFor,
          whoNotFor: data.asset.whoNotFor,
          faq: JSON.parse(data.asset.faq || "[]"),
          priceMin: data.asset.priceMin,
          priceMax: data.asset.priceMax,
          promoPosts: JSON.parse(data.asset.promoPosts || "[]"),
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setGeneratingAssets(false);
    }
  }

  function copyToClipboard(text: string, key: string) {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  }

  if (loading) {
    return (
      <div className="py-24 text-center">
        <div className="inline-block w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-3 text-sm text-slate-500">Checking Quality Gate & assets...</p>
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

  const isBlocked = report?.isExportBlocked ?? true;

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-20">
      {/* Header */}
      <div>
        <Link
          href={`/projects/${projectId}`}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 mb-3"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Workspace Editor
        </Link>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-200 pb-4">
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">
              Export & Quality Gate Hub
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Strict quality verification and one-click packaging for Topmate.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href={`/api/projects/${projectId}/export/pdf`}
              target="_blank"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg shadow-sm"
            >
              <Eye className="w-3.5 h-3.5 text-slate-500" />
              Preview PDF
            </Link>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* QUALITY GATE CHECKLIST */}
      {/* ========================================================================= */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2.5">
            <div
              className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                isBlocked ? "bg-red-50 text-red-600" : "bg-emerald-50 text-emerald-600"
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Pre-Export Quality Gate</h2>
              <p className="text-xs text-slate-500">
                All criteria must pass before final Topmate customer downloads are unlocked.
              </p>
            </div>
          </div>

          {isBlocked ? (
            <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-bold bg-red-100 text-red-800">
              Export Blocked
            </span>
          ) : (
            <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-bold bg-emerald-100 text-emerald-800">
              Quality Gate Passed
            </span>
          )}
        </div>

        {/* Checklist Rows */}
        <div className="space-y-3">
          {report?.items.map((item) => (
            <div
              key={item.id}
              className={`p-3.5 rounded-xl border flex items-start justify-between gap-3 text-xs ${
                item.passed
                  ? "bg-emerald-50/40 border-emerald-200 text-emerald-950"
                  : item.severity === "error"
                  ? "bg-red-50/50 border-red-200 text-red-950"
                  : "bg-amber-50/50 border-amber-200 text-amber-950"
              }`}
            >
              <div className="flex items-start gap-2.5">
                {item.passed ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                ) : item.severity === "error" ? (
                  <XCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                )}
                <div>
                  <h4 className="font-bold text-xs">{item.name}</h4>
                  <p className="mt-0.5 text-slate-600 leading-relaxed">{item.details}</p>
                </div>
              </div>

              <div>
                {item.passed ? (
                  <span className="font-semibold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded text-[11px]">
                    Passed
                  </span>
                ) : (
                  <span
                    className={`font-semibold px-2 py-0.5 rounded text-[11px] ${
                      item.severity === "error"
                        ? "text-red-700 bg-red-100"
                        : "text-amber-700 bg-amber-100"
                    }`}
                  >
                    {item.severity === "error" ? "Action Required" : "Flagged"}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Bulk Review Action if blocked */}
        {isBlocked && (
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
            <div className="text-xs text-slate-600">
              <span className="font-bold text-slate-800">Quick Verification:</span> If you have reviewed all technical answers, you can mark all sections as reviewed with one click.
            </div>
            <button
              onClick={handleBulkApproveAll}
              disabled={isBulkApproving}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg shadow-sm transition-all whitespace-nowrap"
            >
              {isBulkApproving ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  Approving...
                </>
              ) : (
                <>
                  <Check className="w-3.5 h-3.5" />
                  Mark All Reviewed & Unlock Export
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* DOWNLOAD PACKAGES */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Customer-Only ZIP (For Topmate Upload) */}
        <div
          className={`bg-white rounded-2xl border p-6 shadow-sm flex flex-col justify-between ${
            isBlocked ? "opacity-60 border-slate-200" : "border-emerald-300 ring-2 ring-emerald-500/20"
          }`}
        >
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800">
                Topmate Upload File
              </span>
              <Package className="w-5 h-5 text-emerald-600" />
            </div>

            <h3 className="text-lg font-bold text-slate-900">
              Customer-Only ZIP Download
            </h3>
            <p className="mt-1 text-xs text-slate-600 leading-relaxed">
              This is the exact file you upload to Topmate. Strictly isolated: never contains seller assets, internal notes, or review flags.
            </p>

            <div className="mt-4 space-y-1.5 text-xs text-slate-600">
              <div className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span>Designed Master Product PDF (A4, print-safe)</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span>Customer &apos;Start Here&apos; Quick Action PDF</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span>Editable DOCX Templates & Practice Sheets</span>
              </div>
              {project.type === "PLACEMENT_GUIDE" && (
                <div className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Interactive XLSX Application Tracker</span>
                </div>
              )}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100">
            {isBlocked ? (
              <button
                disabled
                className="w-full py-2.5 rounded-xl bg-slate-200 text-slate-500 text-xs font-bold cursor-not-allowed flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" />
                Locked by Quality Gate
              </button>
            ) : (
              <a
                href={`/api/projects/${projectId}/export/customer-zip`}
                download
                className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-sm transition-all hover:shadow"
              >
                <Download className="w-4 h-4" />
                Download Customer ZIP (Topmate Ready)
              </a>
            )}
          </div>
        </div>

        {/* Full Bundle ZIP (Creator Package with /seller Assets) */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-100 text-indigo-800">
                Complete Creator Package
              </span>
              <Sparkles className="w-5 h-5 text-indigo-600" />
            </div>

            <h3 className="text-lg font-bold text-slate-900">
              Full Bundle ZIP (/customer + /seller)
            </h3>
            <p className="mt-1 text-xs text-slate-600 leading-relaxed">
              Complete archive containing the verified <code>/customer</code> files plus all marketing & copy assets inside <code>/seller</code>.
            </p>

            <div className="mt-4 space-y-1.5 text-xs text-slate-600">
              <div className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-indigo-600" />
                <span>All Customer Files above</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-indigo-600" />
                <span>Topmate Listing Copy (3 titles, desc, FAQ)</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-indigo-600" />
                <span>1280x720 Topmate Cover PNG Image</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-indigo-600" />
                <span>Free Sample Preview PDF (~10% content)</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-indigo-600" />
                <span>3 Launch Social Posts (LinkedIn, X, WhatsApp)</span>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100">
            {isBlocked ? (
              <button
                disabled
                className="w-full py-2.5 rounded-xl bg-slate-200 text-slate-500 text-xs font-bold cursor-not-allowed flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" />
                Locked by Quality Gate
              </button>
            ) : (
              <a
                href={`/api/projects/${projectId}/export/full-zip`}
                download
                className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-sm transition-all hover:shadow"
              >
                <Download className="w-4 h-4" />
                Download Complete Creator Bundle ZIP
              </a>
            )}
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* SELLER ASSETS PREVIEW & 1-CLICK COPY */}
      {/* ========================================================================= */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Topmate Listing Copy & Marketing Assets
            </h3>
            <p className="text-xs text-slate-500">
              Copy-paste these fields directly into your Topmate dashboard.
            </p>
          </div>

          <button
            onClick={handleGenerateSellerAssets}
            disabled={generatingAssets}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${generatingAssets ? "animate-spin" : ""}`} />
            Regenerate Listing Copy
          </button>
        </div>

        {sellerAsset ? (
          <div className="space-y-6 text-xs">
            {/* Title Options */}
            <div>
              <label className="block font-bold text-slate-700 uppercase tracking-wider mb-2">
                Title Options (Choose 1 for Topmate):
              </label>
              <div className="space-y-2">
                {sellerAsset.titleOptions.map((title, i) => (
                  <div
                    key={i}
                    className="p-3 rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-between gap-3"
                  >
                    <span className="font-semibold text-slate-900">{title}</span>
                    <button
                      onClick={() => copyToClipboard(title, `title-${i}`)}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 hover:text-indigo-800"
                    >
                      {copiedKey === `title-${i}` ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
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
                ))}
              </div>
            </div>

            {/* Pricing Recommendation */}
            <div className="p-4 rounded-xl bg-amber-50/60 border border-amber-200">
              <span className="font-bold text-amber-900 uppercase tracking-wider text-[11px]">
                Suggested Price Range (Untested Estimate)
              </span>
              <div className="mt-1 text-lg font-black text-amber-950">
                ₹{sellerAsset.priceMin} – ₹{sellerAsset.priceMax} INR
              </div>
              <p className="mt-1 text-[11px] text-amber-800">
                *Untested estimate based on creator benchmarks. Start at ₹{sellerAsset.priceMin} for early reviews.
              </p>
            </div>

            {/* Description */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="font-bold text-slate-700 uppercase tracking-wider">
                  Topmate Product Description:
                </label>
                <button
                  onClick={() => copyToClipboard(sellerAsset.description, "desc")}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 hover:text-indigo-800"
                >
                  {copiedKey === "desc" ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  Copy Description
                </button>
              </div>
              <div className="p-3.5 rounded-lg border border-slate-200 bg-slate-50 text-slate-700 whitespace-pre-wrap leading-relaxed">
                {sellerAsset.description}
              </div>
            </div>

            {/* Promotional Posts */}
            <div>
              <label className="block font-bold text-slate-700 uppercase tracking-wider mb-2">
                Promotional Launch Posts:
              </label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {sellerAsset.promoPosts.map((post, i) => (
                  <div
                    key={i}
                    className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 flex flex-col justify-between"
                  >
                    <div>
                      <div className="font-bold text-slate-900 mb-1.5">{post.platform}</div>
                      <p className="text-[11px] text-slate-600 whitespace-pre-wrap line-clamp-6">
                        {post.content}
                      </p>
                    </div>
                    <button
                      onClick={() => copyToClipboard(post.content, `post-${i}`)}
                      className="mt-3 pt-2 border-t border-slate-200 inline-flex items-center justify-center gap-1 text-[11px] font-semibold text-indigo-600 hover:text-indigo-800"
                    >
                      {copiedKey === `post-${i}` ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      Copy Post
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="py-8 text-center text-xs text-slate-500">
            <button
              onClick={handleGenerateSellerAssets}
              className="px-4 py-2 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-700"
            >
              Generate Topmate Listing Copy & Marketing Package
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
