import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, Link } from "react-router-dom";
import { fetchDocuments } from "../features/documentSlice";
import { FileText, UploadCloud, Cpu, Calendar, ChevronRight, BarChart2 } from "lucide-react";

const Dashboard = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { documents, loading } = useSelector((state) => state.document);
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(fetchDocuments());
  }, [dispatch]);

  // Calculations for stats
  const totalCount = documents.length;
  const pdfCount = documents.filter((doc) => doc.filename?.toLowerCase().endsWith(".pdf")).length;
  const docxCount = documents.filter((doc) => doc.filename?.toLowerCase().match(/\.docx?$/)).length;
  const sheetCount = documents.filter((doc) => doc.filename?.toLowerCase().match(/\.xlsx?$/)).length;

  const stats = [
    { name: "Total Documents", value: totalCount, icon: FileText, color: "text-blue-500", bg: "bg-blue-500/10" },
    { name: "PDF Documents", value: pdfCount, icon: Cpu, color: "text-red-400", bg: "bg-red-400/10" },
    { name: "Word Documents", value: docxCount, icon: FileText, color: "text-indigo-400", bg: "bg-indigo-400/10" },
    { name: "Excel Spreadsheets", value: sheetCount, icon: BarChart2, color: "text-green-400", bg: "bg-green-400/10" },
  ];

  return (
    <div className="space-y-8">
      {/* Title Header */}
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-3xl font-bold text-white tracking-tight">Dashboard</h2>
          <p className="text-slate-400 text-sm mt-1">
            Overview of your document processing activities and intelligence insights.
          </p>
        </div>
        <button
          onClick={() => navigate("/upload")}
          className="btn-primary flex items-center justify-center gap-2 self-start"
        >
          <UploadCloud className="h-5 w-5" />
          <span>Upload Document</span>
        </button>
      </div>

      {/* Grid Stats */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.name}
              className="glass-panel rounded-2xl p-6 shadow-lg border border-white/5"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{stat.name}</p>
                  <p className="text-3xl font-bold text-white mt-2">
                    {loading ? (
                      <span className="inline-block h-8 w-12 animate-pulse rounded bg-slate-800"></span>
                    ) : (
                      stat.value
                    )}
                  </p>
                </div>
                <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${stat.bg} ${stat.color}`}>
                  <Icon className="h-6 w-6" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Grid Content */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Recent Uploads Table */}
        <div className="glass-panel rounded-2xl p-6 shadow-lg border border-white/5 lg:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-white">Recent Documents</h3>
            <Link to="/documents" className="text-xs font-semibold text-primary-400 hover:text-primary-300">
              View All
            </Link>
          </div>

          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-14 w-full animate-pulse rounded-xl bg-slate-900" />
              ))}
            </div>
          ) : documents.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-900 text-slate-600 mb-4">
                <FileText className="h-6 w-6" />
              </div>
              <p className="text-sm text-slate-500">No documents found. Start by uploading a file.</p>
            </div>
          ) : (
            <div className="divide-y divide-white/5">
              {documents.slice(0, 5).map((doc) => (
                <div
                  key={doc.id}
                  onClick={() => navigate(`/documents/${doc.id}`)}
                  className="group flex items-center justify-between py-4 cursor-pointer hover:bg-white/[0.01] px-2 rounded-xl transition duration-150"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-500/10 border border-primary-500/20 text-primary-500">
                      <FileText className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-sm font-semibold text-white group-hover:text-primary-400 transition truncate">
                        {doc.title}
                      </h4>
                      <p className="text-xs text-slate-500 truncate">{doc.filename}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="hidden sm:flex flex-col items-end text-xs text-slate-500">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {new Date(doc.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    <ChevronRight className="h-5 w-5 text-slate-500 group-hover:text-primary-400 transition" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick Help Panel */}
        <div className="glass-panel rounded-2xl p-6 shadow-lg border border-white/5 flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-bold text-white mb-4">AI Platform Tips</h3>
            <div className="space-y-4">
              <div className="flex gap-3">
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-primary-500/15 text-primary-400 text-xs font-bold">
                  1
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  <strong>PDF OCR support</strong> works automatically. Scanned PDFs are analyzed via Tesseract OCR in the backend.
                </p>
              </div>
              <div className="flex gap-3">
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-primary-500/15 text-primary-400 text-xs font-bold">
                  2
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  <strong>Ask questions (RAG)</strong> directly inside the document viewer to search specific policies, numbers, or details.
                </p>
              </div>
              <div className="flex gap-3">
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-primary-500/15 text-primary-400 text-xs font-bold">
                  3
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  <strong>Role permissions (RBAC)</strong> restrict normal users to their own documents, while Admins have platform-wide access.
                </p>
              </div>
            </div>
          </div>
          <div className="mt-8 border-t border-white/5 pt-4">
            <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
              <span>Gemini Model</span>
              <span className="text-primary-400 font-semibold uppercase tracking-wider">gemini-1.5-flash</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
