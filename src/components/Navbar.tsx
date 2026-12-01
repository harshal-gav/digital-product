import Link from "next/link";
import { APP_CONFIG } from "@/config/app.config";
import { Sparkles, PlusCircle, FolderGit2 } from "lucide-react";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200 bg-white/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2.5 font-bold text-xl text-slate-900 tracking-tight">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center shadow-sm shadow-indigo-200">
              <Sparkles className="w-4 h-4" />
            </div>
            <span>{APP_CONFIG.name}</span>
          </Link>
          <span className="hidden sm:inline-block text-xs font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
            Topmate Creator Studio
          </span>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="text-sm font-medium text-slate-600 hover:text-slate-900 px-3 py-2 rounded-md hover:bg-slate-100 transition-colors flex items-center gap-1.5"
          >
            <FolderGit2 className="w-4 h-4 text-slate-500" />
            Dashboard
          </Link>
          <Link
            href="/new"
            className="inline-flex items-center gap-1.5 text-sm font-semibold bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 shadow-sm shadow-indigo-200 transition-all hover:shadow"
          >
            <PlusCircle className="w-4 h-4" />
            New Product
          </Link>
        </div>
      </div>
    </header>
  );
}
