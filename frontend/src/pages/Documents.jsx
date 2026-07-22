import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { fetchDocuments, deleteDocument } from "../features/documentSlice";
import { FileText, Search, Download, Trash2, Calendar, Eye, AlertTriangle, Loader2 } from "lucide-react";

const Documents = () => {
  const [search, setSearch] = useState("");
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [docToDelete, setDocToDelete] = useState(null);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { documents, loading, error } = useSelector((state) => state.document);

  useEffect(() => {
    dispatch(fetchDocuments(search));
  }, [dispatch, search]);

  const confirmDelete = (doc, e) => {
    e.stopPropagation(); // Avoid triggering row navigation click
    setDocToDelete(doc);
    setDeleteModalOpen(true);
  };

  const handleDownload = (id, e) => {
    e.stopPropagation();
    // Redirect to the API download endpoint which forwards to Cloudinary URL
    window.open(`/api/v1/documents/${id}/download`, "_blank");
  };

  return (
    <div className="space-y-8">
      {/* Title Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-3xl font-bold text-white tracking-tight">My Documents</h2>
          <p className="text-slate-400 text-sm mt-1">
            Browse, manage, download, and delete all uploaded documents.
          </p>
        </div>
      </div>

      {/* Control Panel: Search */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
            <Search className="h-4.5 w-4.5" />
          </span>
          <input
            type="text"
            placeholder="Search documents by title or filename..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field w-full pl-10"
          />
        </div>
      </div>

      {/* Error display */}
      {error && (
        <div className="flex items-center gap-3 rounded-lg bg-red-500/10 border border-red-500/20 p-4 text-xs text-red-400">
          <AlertTriangle className="h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Document Logs Grid/Table */}
      <div className="glass-panel rounded-2xl shadow-xl overflow-hidden border border-white/5">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <Loader2 className="h-10 w-10 animate-spin text-primary-500" />
            <p className="text-sm text-slate-400">Loading document registry...</p>
          </div>
        ) : documents.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center px-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-900 text-slate-600 mb-4 animate-bounce">
              <FileText className="h-6 w-6" />
            </div>
            <p className="text-sm font-semibold text-white">No documents found</p>
            <p className="text-xs text-slate-500 mt-1">
              {search ? "No matches found for your search query." : "Upload documents to get started."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/5 bg-white/[0.02] text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  <th className="px-6 py-4">Title & Details</th>
                  <th className="px-6 py-4 hidden md:table-cell">Filename</th>
                  <th className="px-6 py-4">Created At</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-sm">
                {documents.map((doc) => (
                  <tr
                    key={doc.id}
                    onClick={() => navigate(`/documents/${doc.id}`)}
                    className="group cursor-pointer hover:bg-white/[0.01] transition duration-150"
                  >
                    {/* Title */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-500/10 border border-primary-500/20 text-primary-500">
                          <FileText className="h-4.5 w-4.5" />
                        </div>
                        <div className="min-w-0">
                          <span className="block font-semibold text-white group-hover:text-primary-400 transition truncate max-w-xs sm:max-w-md">
                            {doc.title}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Filename */}
                    <td className="px-6 py-4 hidden md:table-cell text-slate-400">
                      <span className="truncate block max-w-xs">{doc.filename}</span>
                    </td>

                    {/* Created Date */}
                    <td className="px-6 py-4 text-slate-400">
                      <span className="flex items-center gap-1.5 whitespace-nowrap">
                        <Calendar className="h-4 w-4 text-slate-500" />
                        {new Date(doc.created_at).toLocaleDateString()}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {/* Analyzer trigger */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/documents/${doc.id}`);
                          }}
                          className="p-1.5 text-slate-400 hover:text-white rounded hover:bg-white/5 transition"
                          title="Open AI Analyzer"
                        >
                          <Eye className="h-4.5 w-4.5" />
                        </button>

                        {/* Download trigger */}
                        <button
                          onClick={(e) => handleDownload(doc.id, e)}
                          className="p-1.5 text-slate-400 hover:text-primary-400 rounded hover:bg-primary-500/10 transition"
                          title="Download Raw File"
                        >
                          <Download className="h-4.5 w-4.5" />
                        </button>

                        {/* Delete trigger */}
                        <button
                          onClick={(e) => confirmDelete(doc, e)}
                          className="p-1.5 text-slate-400 hover:text-red-400 rounded hover:bg-red-500/10 transition"
                          title="Delete Document"
                        >
                          <Trash2 className="h-4.5 w-4.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {deleteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
          <div className="glass-panel w-full max-w-md rounded-2xl p-6 shadow-2xl border border-white/10 animate-fade-in">
            <h3 className="text-lg font-bold text-white mb-2">Delete Document</h3>
            <p className="text-sm text-slate-400 mb-6 leading-relaxed">
              Are you sure you want to permanently delete <span className="text-white font-semibold">"{docToDelete?.title}"</span>? This will remove the file from storage and delete its associated FAISS vector index. This action cannot be undone.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => {
                  setDeleteModalOpen(false);
                  setDocToDelete(null);
                }}
                className="btn-secondary py-2 px-4 text-xs font-medium"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (docToDelete) {
                    dispatch(deleteDocument(docToDelete.id));
                  }
                  setDeleteModalOpen(false);
                  setDocToDelete(null);
                }}
                className="bg-red-600 hover:bg-red-500 text-white rounded-lg py-2 px-4 text-xs font-semibold shadow-md shadow-red-600/10 transition"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Documents;
