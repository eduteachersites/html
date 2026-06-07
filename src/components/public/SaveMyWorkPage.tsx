import { useState, useRef } from "react";
import { PublicNavbar } from "./Navbar";
import { PublicFooter } from "./Footer";
import { Download, Upload, AlertTriangle, HardDrive, Shield, Clock } from "lucide-react";

const STORAGE_KEY = "simple-html-sites-v1";

export function SaveMyWorkPage() {
  const [importStatus, setImportStatus] = useState<"idle" | "success" | "error">("idle");
  const [exportStatus, setExportStatus] = useState<"idle" | "done">("idle");
  const fileInputRef = useRef<HTMLInputElement>(null);

  function handleExport() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        alert("No data found to export.");
        return;
      }
      const blob = new Blob([raw], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `good-old-html-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setExportStatus("done");
      setTimeout(() => setExportStatus("idle"), 3000);
    } catch {
      alert("Export failed.");
    }
  }

  function handleImportClick() {
    fileInputRef.current?.click();
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const text = ev.target?.result as string;
        JSON.parse(text); // validate
        localStorage.setItem(STORAGE_KEY, text);
        setImportStatus("success");
        setTimeout(() => setImportStatus("idle"), 4000);
      } catch {
        setImportStatus("error");
        setTimeout(() => setImportStatus("idle"), 4000);
      }
    };
    reader.readAsText(file);
    // reset input
    e.target.value = "";
  }

  const storageSize = (() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY) ?? "";
      return (new Blob([raw]).size / 1024).toFixed(1) + " KB";
    } catch {
      return "Unknown";
    }
  })();

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <PublicNavbar />
      <main className="max-w-2xl mx-auto px-6 py-20 w-full">
        <h1 className="text-4xl font-extrabold text-gray-900 mb-2">Data Management</h1>
        <p className="text-gray-500 text-sm mb-10">
          Manage your locally stored website projects
        </p>

        {/* Storage Info */}
        <div className="bg-gray-50 rounded-2xl border border-gray-200 overflow-hidden mb-8">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="font-bold text-gray-900">Storage Information</h2>
          </div>
          <div className="divide-y divide-gray-200">
            <div className="flex items-center gap-4 px-6 py-4">
              <HardDrive className="w-5 h-5 text-blue-500 flex-shrink-0" />
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Current Storage</p>
                <p className="text-sm font-semibold text-gray-900 mt-0.5">Local Browser Storage ({storageSize})</p>
              </div>
            </div>
            <div className="flex items-center gap-4 px-6 py-4">
              <Clock className="w-5 h-5 text-green-500 flex-shrink-0" />
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Data Persistence</p>
                <p className="text-sm font-semibold text-gray-900 mt-0.5">Stored locally on this device</p>
              </div>
            </div>
            <div className="flex items-center gap-4 px-6 py-4">
              <Shield className="w-5 h-5 text-purple-500 flex-shrink-0" />
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Privacy</p>
                <p className="text-sm font-semibold text-gray-900 mt-0.5">All data remains on your device only</p>
              </div>
            </div>
          </div>
          <div className="bg-amber-50 border-t border-amber-200 flex items-start gap-3 px-6 py-4">
            <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-amber-800">
              <span className="font-semibold">Clear History:</span> Your data will be erased if you clear your browser history. Please periodically export your data.
            </p>
          </div>
        </div>

        {/* Export */}
        <div className="bg-gray-50 rounded-2xl border border-gray-200 overflow-hidden mb-6">
          <div className="px-6 py-5">
            <h2 className="font-bold text-gray-900 mb-1">Export Data</h2>
            <p className="text-sm text-gray-500 mb-4">
              Download your data as a JSON file for backup:
            </p>
            <button
              onClick={handleExport}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold px-5 py-2.5 rounded-lg transition-colors text-sm"
            >
              <Download className="w-4 h-4" />
              {exportStatus === "done" ? "Downloaded!" : "Export"}
            </button>
          </div>
        </div>

        {/* Import */}
        <div className="bg-gray-50 rounded-2xl border border-gray-200 overflow-hidden mb-8">
          <div className="px-6 py-5">
            <h2 className="font-bold text-gray-900 mb-1">Import Data</h2>
            <p className="text-sm text-gray-500 mb-4">
              Restore data from a previously exported JSON file:
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              className="hidden"
              onChange={handleFileChange}
            />
            <button
              onClick={handleImportClick}
              className="flex items-center gap-2 bg-gray-800 hover:bg-gray-900 text-white font-semibold px-5 py-2.5 rounded-lg transition-colors text-sm"
            >
              <Upload className="w-4 h-4" />
              Import
            </button>
            {importStatus === "success" && (
              <p className="mt-3 text-sm text-green-600 font-medium">✓ Data imported successfully. Refresh the builder to see your projects.</p>
            )}
            {importStatus === "error" && (
              <p className="mt-3 text-sm text-red-600 font-medium">✗ Invalid file. Please select a valid JSON backup file.</p>
            )}
            <div className="mt-4 flex items-start gap-2 bg-amber-50 border border-amber-200 rounded-lg px-4 py-3">
              <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-amber-800">Warning: This will replace all current data</p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center text-xs text-gray-400 space-y-1">
          <p>© 2026 Good Old HTML Builder. All rights reserved.</p>
          <p>All data stored locally on your device.</p>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
