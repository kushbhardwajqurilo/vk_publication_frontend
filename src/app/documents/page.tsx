"use client";

import React, { useEffect, useState } from "react";
import { FileText, Lock, Upload, Download, Eye } from "lucide-react";
import { EpubViewer } from "@/components/EpubViewer";
import { mediaService, ProtectedDocument } from "@/services/mediaService";

export default function DocumentsPage() {
  const [documents, setDocuments] = useState<ProtectedDocument[]>([]);
  const [selectedDoc, setSelectedDoc] = useState<ProtectedDocument | null>(null);
  const [title, setTitle] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [allowDownload, setAllowDownload] = useState(false);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  async function loadDocuments() {
    const res = await mediaService.listDocuments();
    if (res.ok && res.data) {
      setDocuments(res.data.documents);
    } else if (res.message) {
      setStatus(res.message);
    }
  }

  useEffect(() => {
    void loadDocuments();
  }, []);

  async function handleUpload(e: React.FormEvent) {
    e.preventDefault();
    if (!file || !title.trim()) {
      setStatus("Please provide a title and select a PDF file.");
      return;
    }

    setLoading(true);
    setStatus(null);

    try {
      const presignRes = await mediaService.getPresignedUpload();
      if (!presignRes.ok || !presignRes.data) {
        setStatus(presignRes.message || "Could not get upload signature.");
        return;
      }

      const publicId = await mediaService.uploadPdfToCloudinary(
        file,
        presignRes.data.upload
      );

      const fileType = file.name.toLowerCase().endsWith(".epub") ? "epub" : "pdf";
      const registerRes = await mediaService.registerDocument({
        title: title.trim(),
        publicId,
        fileType,
        allowDownload
      });

      if (!registerRes.ok) {
        setStatus(registerRes.message || "Failed to register document.");
        return;
      }

      setTitle("");
      setFile(null);
      setAllowDownload(false);
      setStatus("PDF uploaded and protected successfully.");
      await loadDocuments();
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100 p-6 md:p-10">
      <div className="max-w-5xl mx-auto space-y-8">
        <header className="flex items-center justify-between border-b border-zinc-800 pb-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Protected PDF Vault</h1>
            <p className="text-sm text-zinc-400">
              Upload PDFs via Cloudinary presigned URLs with read-only streaming.
            </p>
          </div>
        </header>

        <section className="bg-zinc-900/70 border border-zinc-800 rounded-xl p-6">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Upload className="w-5 h-5 text-red-500" />
            Upload Protected PDF
          </h2>

          <form onSubmit={handleUpload} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-zinc-300 mb-1">Document Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Movie Script or Ticket Policy"
                  className="w-full rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm focus:outline-none focus:border-red-500"
                />
              </div>

              <div>
                <label className="block text-sm text-zinc-300 mb-1">PDF or EPUB File</label>
                <input
                  type="file"
                  accept=".pdf,.epub,application/pdf,application/epub+zip"
                  onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                  className="w-full text-sm text-zinc-300 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-zinc-800 file:text-zinc-100 hover:file:bg-zinc-700"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-sm text-zinc-300 cursor-pointer">
              <input
                type="checkbox"
                checked={allowDownload}
                onChange={(e) => setAllowDownload(e.target.checked)}
                className="rounded border-zinc-700 bg-zinc-950"
              />
              Allow users to download this PDF (keep unchecked for read-only)
            </label>

            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-500 disabled:opacity-50 text-sm font-medium transition"
            >
              {loading ? "Uploading..." : "Upload PDF"}
            </button>

            {status && <p className="text-sm text-zinc-300 mt-2">{status}</p>}
          </form>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-1 space-y-3">
            <h2 className="text-lg font-semibold">Your Documents</h2>
            {documents.length === 0 ? (
              <p className="text-sm text-zinc-500">No documents uploaded yet.</p>
            ) : (
              documents.map((doc) => (
                <div
                  key={doc.id}
                  className="p-4 rounded-xl bg-zinc-900/70 border border-zinc-800 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      {doc.coverImageUrl ? (
                        <img
                          src={doc.coverImageUrl}
                          alt={doc.title}
                          className="w-10 h-14 object-cover rounded border border-zinc-700 shrink-0"
                        />
                      ) : (
                        <FileText className="w-4 h-4 text-red-500 shrink-0" />
                      )}
                      <span className="text-sm font-medium">{doc.title}</span>
                    </div>
                    {!doc.allowDownload && (
                      <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded bg-zinc-800 text-zinc-300">
                        <Lock className="w-3 h-3" /> Read-only
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedDoc(doc)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs font-medium"
                    >
                      <Eye className="w-3.5 h-3.5" /> Read
                    </button>

                    {doc.allowDownload ? (
                      <a
                        href={mediaService.getDownloadUrl(doc.id)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-xs font-medium"
                      >
                        <Download className="w-3.5 h-3.5" /> Download
                      </a>
                    ) : (
                      <button
                        type="button"
                        disabled
                        title="Download is disabled for this document"
                        className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-500 text-xs cursor-not-allowed"
                      >
                        <Lock className="w-3.5 h-3.5" /> Locked
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="md:col-span-2 bg-zinc-900/70 border border-zinc-800 rounded-xl p-4 min-h-[500px] flex flex-col">
            {selectedDoc ? (
              <>
                <div className="flex items-center justify-between pb-3 mb-3 border-b border-zinc-800">
                  <span className="text-sm font-medium">{selectedDoc.title}</span>
                  <span className="text-xs text-zinc-400">
                    Protected Stream (URL hidden)
                  </span>
                </div>
                {selectedDoc.fileType === "epub" ? (
                  <EpubViewer
                    streamUrl={mediaService.getViewUrl(selectedDoc.id)}
                    title={selectedDoc.title}
                  />
                ) : (
                  <iframe
                    src={`${mediaService.getViewUrl(selectedDoc.id)}#toolbar=0&navpanes=0`}
                    className="w-full flex-1 rounded-lg bg-zinc-950"
                    title={selectedDoc.title}
                  />
                )}
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center text-sm text-zinc-500">
                Select a document to read it securely.
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
