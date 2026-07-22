import React, { useState, useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useParams, useNavigate } from "react-router-dom";
import { fetchDocumentDetail, askQuestion, clearChatHistory } from "../features/documentSlice";
import { 
  FileText, Download, Trash2, ArrowLeft, Send, Sparkles, 
  MessageSquare, Loader2, RefreshCw, ChevronDown, ChevronUp 
} from "lucide-react";

const DocumentDetail = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  
  const [question, setQuestion] = useState("");
  const [expandedSources, setExpandedSources] = useState({});
  
  const chatEndRef = useRef(null);

  const { selectedDoc, chatHistory, loading, qaLoading, error } = useSelector(
    (state) => state.document
  );

  useEffect(() => {
    dispatch(fetchDocumentDetail(id));
    dispatch(clearChatHistory());
  }, [dispatch, id]);

  // Scroll chat window to bottom on new messages
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory, qaLoading]);

  const handleAsk = (e) => {
    e.preventDefault();
    if (!question.trim() || qaLoading) return;
    dispatch(askQuestion({ docId: id, query: question }));
    setQuestion("");
  };

  const handleDownload = () => {
    window.open(`/api/v1/documents/${id}/download`, "_blank");
  };

  const toggleSource = (index) => {
    setExpandedSources((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  };

  if (loading) {
    return (
      <div className="flex h-[70vh] flex-col items-center justify-center gap-4">
        <Loader2 className="h-10 w-10 animate-spin text-primary-500" />
        <p className="text-sm text-slate-400">Running AI document parser...</p>
      </div>
    );
  }

  if (error && !selectedDoc) {
    return (
      <div className="glass-panel rounded-2xl p-8 text-center max-w-md mx-auto mt-12 border border-red-500/10">
        <h4 className="text-lg font-bold text-white mb-2">Error Loading Document</h4>
        <p className="text-sm text-slate-400 mb-6">{error}</p>
        <button onClick={() => navigate("/documents")} className="btn-secondary flex items-center gap-2 mx-auto">
          <ArrowLeft className="h-4.5 w-4.5" />
          <span>Back to Documents</span>
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-white/5 pb-5">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate("/documents")}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white transition"
          >
            <ArrowLeft className="h-4.5 w-4.5" />
          </button>
          <div className="min-w-0">
            <h2 className="text-2xl font-bold text-white truncate max-w-md sm:max-w-xl">{selectedDoc?.title}</h2>
            <p className="text-xs text-slate-400 mt-0.5 truncate">{selectedDoc?.filename}</p>
          </div>
        </div>

        <div className="flex gap-2">
          <button onClick={handleDownload} className="btn-secondary flex items-center gap-2 py-2 px-4 text-xs">
            <Download className="h-4 w-4" />
            <span>Download</span>
          </button>
        </div>
      </div>

      {/* Main Layout Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* Left Side: Summary & Keypoints */}
        <div className="space-y-6 lg:col-span-7">
          {/* Summary Panel */}
          <div className="glass-panel rounded-2xl p-6 border border-white/5">
            <div className="flex items-center gap-2.5 mb-4">
              <Sparkles className="h-5 w-5 text-primary-400" />
              <h3 className="text-lg font-bold text-white">AI Executive Summary</h3>
            </div>
            <div className="text-slate-300 text-sm leading-relaxed whitespace-pre-line bg-white/[0.01] border border-white/5 rounded-xl p-5">
              {selectedDoc?.summary || "No summary was generated for this document."}
            </div>
          </div>

          {/* Keypoints Panel */}
          <div className="glass-panel rounded-2xl p-6 border border-white/5">
            <div className="flex items-center gap-2.5 mb-4">
              <FileText className="h-5 w-5 text-indigo-400" />
              <h3 className="text-lg font-bold text-white">Key Points & Takeaways</h3>
            </div>
            <ul className="space-y-3.5 bg-white/[0.01] border border-white/5 rounded-xl p-5">
              {selectedDoc?.key_points && selectedDoc.key_points.length > 0 ? (
                selectedDoc.key_points.map((point, idx) => (
                  <li key={idx} className="flex gap-3 text-sm text-slate-300 items-start">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded bg-primary-500/10 border border-primary-500/20 text-[11px] font-bold text-primary-400 mt-0.5">
                      {idx + 1}
                    </span>
                    <span>{point}</span>
                  </li>
                ))
              ) : (
                <li className="text-sm text-slate-500 italic">No key points extracted.</li>
              )}
            </ul>
          </div>
        </div>

        {/* Right Side: RAG Chat Platform */}
        <div className="glass-panel rounded-2xl border border-white/5 lg:col-span-5 flex flex-col h-[650px]">
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-white/5">
            <div className="flex items-center gap-2.5">
              <MessageSquare className="h-5 w-5 text-primary-400" />
              <div>
                <h4 className="font-bold text-white text-sm">Ask Document Assistant</h4>
                <p className="text-[10px] text-slate-500">FAISS Index / Gemini 1.5 RAG</p>
              </div>
            </div>
            <button
              onClick={() => dispatch(clearChatHistory())}
              className="text-xs text-slate-500 hover:text-slate-300 font-medium"
            >
              Clear Chat
            </button>
          </div>

          {/* Messages List */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {chatHistory.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center px-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-900 text-slate-600 mb-4">
                  <MessageSquare className="h-6 w-6" />
                </div>
                <p className="text-sm font-semibold text-white">Interactive Document QA</p>
                <p className="text-xs text-slate-500 mt-1 max-w-[250px]">
                  Ask questions about the contents, data points, or policies. Answers are retrieved via semantic search.
                </p>
              </div>
            ) : (
              chatHistory.map((msg, index) => (
                <div
                  key={index}
                  className={`flex flex-col ${msg.sender === "user" ? "items-end" : "items-start"}`}
                >
                  <div
                    className={`rounded-2xl px-4 py-3 text-sm max-w-[85%] leading-relaxed ${
                      msg.sender === "user"
                        ? "bg-primary-600 text-white rounded-br-none"
                        : "bg-white/5 text-slate-200 border border-white/5 rounded-bl-none"
                    }`}
                  >
                    {msg.text}
                  </div>

                  {/* Sources Expansion if available */}
                  {msg.sender === "ai" && msg.sources && msg.sources.length > 0 && (
                    <div className="mt-1.5 w-full max-w-[85%]">
                      <button
                        onClick={() => toggleSource(index)}
                        className="flex items-center gap-1 text-[10px] font-semibold text-slate-500 hover:text-slate-300"
                      >
                        {expandedSources[index] ? (
                          <>
                            <ChevronUp className="h-3 w-3" />
                            <span>Hide Retrieved Sources</span>
                          </>
                        ) : (
                          <>
                            <ChevronDown className="h-3 w-3" />
                            <span>Show Retrieved Sources ({msg.sources.length})</span>
                          </>
                        )}
                      </button>
                      
                      {expandedSources[index] && (
                        <div className="mt-1.5 p-3 rounded-lg bg-white/[0.02] border border-white/5 space-y-2.5 max-h-40 overflow-y-auto">
                          {msg.sources.map((src, sIdx) => (
                            <div key={sIdx} className="text-[10px] text-slate-400 leading-normal border-l border-primary-500/30 pl-2">
                              {src}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))
            )}

            {/* QA Pending loader bubble */}
            {qaLoading && (
              <div className="flex items-center gap-2 bg-white/5 border border-white/5 text-slate-400 rounded-2xl rounded-bl-none px-4 py-3 text-xs w-[140px]">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-primary-400 shrink-0" />
                <span>AI is searching...</span>
              </div>
            )}

            <div ref={chatEndRef} />
          </div>

          {/* Form Input */}
          <form onSubmit={handleAsk} className="p-4 border-t border-white/5 bg-white/[0.01] rounded-b-2xl">
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Ask about details, figures, formulas..."
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                disabled={qaLoading}
                className="input-field flex-1 text-sm bg-slate-950/40"
              />
              <button
                type="submit"
                disabled={!question.trim() || qaLoading}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-600 text-white hover:bg-primary-500 disabled:opacity-50 disabled:cursor-not-allowed transition"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default DocumentDetail;
