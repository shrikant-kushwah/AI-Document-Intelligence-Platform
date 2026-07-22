import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { uploadDocument, resetUploadState } from "../features/documentSlice";
import { UploadCloud, FileText, AlertTriangle, Loader2, CheckCircle2 } from "lucide-react";

const Upload = () => {
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState("");
  const [validationError, setValidationError] = useState("");

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { uploading, error, uploadSuccess, documents } = useSelector(
    (state) => state.document
  );

  useEffect(() => {
    dispatch(resetUploadState());
  }, [dispatch]);

  // If upload completes successfully, find the newly created document and redirect
  useEffect(() => {
    if (uploadSuccess && documents.length > 0) {
      const newDoc = documents[0];
      const timer = setTimeout(() => {
        dispatch(resetUploadState());
        navigate(`/documents/${newDoc.id}`);
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [uploadSuccess, documents, navigate, dispatch]);

  const handleFileChange = (e) => {
    setValidationError("");
    const selectedFile = e.target.files[0];
    if (!selectedFile) return;

    // Validate size (15MB limit)
    const MAX_SIZE = 15 * 1024 * 1024;
    if (selectedFile.size > MAX_SIZE) {
      setValidationError("File is too large. Maximum size allowed is 15MB.");
      return;
    }

    // Validate format
    const allowedExtensions = ["pdf", "docx", "xlsx", "xls"];
    const ext = selectedFile.name.split(".").pop().toLowerCase();
    if (!allowedExtensions.includes(ext)) {
      setValidationError("Unsupported file format. Please upload PDF, DOCX, or Excel sheets.");
      return;
    }

    setFile(selectedFile);
    if (!title) {
      // Set default title as the clean file name
      setTitle(selectedFile.name.substring(0, selectedFile.name.lastIndexOf(".")) || selectedFile.name);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setValidationError("");
    if (uploading || uploadSuccess) return;

    const droppedFile = e.dataTransfer.files[0];
    if (!droppedFile) return;

    const MAX_SIZE = 15 * 1024 * 1024;
    if (droppedFile.size > MAX_SIZE) {
      setValidationError("File is too large. Maximum size allowed is 15MB.");
      return;
    }

    const allowedExtensions = ["pdf", "docx", "xlsx", "xls"];
    const ext = droppedFile.name.split(".").pop().toLowerCase();
    if (!allowedExtensions.includes(ext)) {
      setValidationError("Unsupported file format. Please upload PDF, DOCX, or Excel sheets.");
      return;
    }

    setFile(droppedFile);
    if (!title) {
      setTitle(droppedFile.name.substring(0, droppedFile.name.lastIndexOf(".")) || droppedFile.name);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!file) {
      setValidationError("Please select a file to upload.");
      return;
    }
    dispatch(uploadDocument({ file, title }));
  };

  return (
    <div className="space-y-8">
      {/* Title Header */}
      <div>
        <h2 className="text-3xl font-bold text-white tracking-tight">Upload Document</h2>
        <p className="text-slate-400 text-sm mt-1">
          Upload PDF, Word, or Excel documents. Our pipeline automatically extracts text (using OCR if needed), builds a FAISS index, and generates intelligence summaries.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Upload Form */}
        <div className="glass-panel rounded-2xl p-8 shadow-lg border border-white/5 lg:col-span-2">
          {error && (
            <div className="flex items-center gap-3 rounded-lg bg-red-500/10 border border-red-500/20 p-4 text-xs text-red-400 mb-6">
              <AlertTriangle className="h-5 w-5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {validationError && (
            <div className="flex items-center gap-3 rounded-lg bg-red-500/10 border border-red-500/20 p-4 text-xs text-red-400 mb-6">
              <AlertTriangle className="h-5 w-5 shrink-0" />
              <span>{validationError}</span>
            </div>
          )}

          {uploadSuccess && (
            <div className="flex flex-col items-center justify-center gap-3 rounded-xl bg-green-500/5 border border-green-500/15 p-6 text-center text-green-400 mb-6">
              <CheckCircle2 className="h-10 w-10 animate-bounce" />
              <h4 className="font-bold text-white text-sm">Processing Completed!</h4>
              <p className="text-xs text-slate-400">FAISS index built and summaries generated. Redirecting to analyzer...</p>
            </div>
          )}

          {!uploadSuccess && (
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Custom Title Input */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Document Title</label>
                <input
                  type="text"
                  placeholder="E.g. Q4 Financial Audit Report"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  disabled={uploading}
                  className="input-field w-full"
                />
              </div>

              {/* File Dropzone */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Select Document</label>
                <div
                  onDragOver={handleDragOver}
                  onDrop={handleDrop}
                  className={`flex flex-col items-center justify-center border-2 border-dashed rounded-2xl p-10 cursor-pointer transition duration-200 ${
                    file 
                      ? "border-primary-500/40 bg-primary-500/5" 
                      : "border-white/10 hover:border-primary-500/30 hover:bg-white/[0.01]"
                  }`}
                  onClick={() => !uploading && document.getElementById("file-input").click()}
                >
                  <input
                    type="file"
                    id="file-input"
                    className="hidden"
                    accept=".pdf,.docx,.xlsx,.xls"
                    onChange={handleFileChange}
                    disabled={uploading}
                  />
                  <UploadCloud className={`h-12 w-12 mb-4 ${file ? "text-primary-500 animate-pulse" : "text-slate-500"}`} />
                  
                  {file ? (
                    <div className="text-center">
                      <p className="text-sm font-semibold text-white">{file.name}</p>
                      <p className="text-xs text-slate-500 mt-1">{(file.size / (1024 * 1024)).toFixed(2)} MB</p>
                    </div>
                  ) : (
                    <div className="text-center">
                      <p className="text-sm font-medium text-slate-300">Drag and drop file here, or click to browse</p>
                      <p className="text-xs text-slate-500 mt-1.5">Supports PDF, DOCX, XLSX (Max 15MB)</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Submit Action */}
              <button
                type="submit"
                disabled={uploading || !file}
                className="btn-primary w-full flex items-center justify-center gap-2.5 py-3"
              >
                {uploading ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    <span>Extracting Text & Indexing RAG Embeddings...</span>
                  </>
                ) : (
                  <span>Process Document</span>
                )}
              </button>
            </form>
          )}
        </div>

        {/* Sidebar Info Panel */}
        <div className="glass-panel rounded-2xl p-6 shadow-lg border border-white/5 flex flex-col gap-4">
          <h3 className="text-lg font-bold text-white">Pipeline Summary</h3>
          <div className="divide-y divide-white/5 text-xs">
            <div className="py-3">
              <h5 className="font-semibold text-slate-300">1. Raw Storage</h5>
              <p className="text-slate-500 mt-1">Documents are stored securely in Cloudinary for rapid download access.</p>
            </div>
            <div className="py-3">
              <h5 className="font-semibold text-slate-300">2. Text Processing</h5>
              <p className="text-slate-500 mt-1">Parsers extract text from sheets, docs or pdfs. Scanned files are routed to OCR.</p>
            </div>
            <div className="py-3">
              <h5 className="font-semibold text-slate-300">3. FAISS Vectorization</h5>
              <p className="text-slate-500 mt-1">Text content is divided into overlap chunks, vectorized via Gemini Embeddings, and indexed in FAISS.</p>
            </div>
            <div className="py-3">
              <h5 className="font-semibold text-slate-300">4. Gemini Generative Summaries</h5>
              <p className="text-slate-500 mt-1">Gemini AI reads content to isolate core topics and summaries before you begin questioning.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Upload;
