import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../services/api";

export const fetchDocuments = createAsyncThunk(
  "document/fetchAll",
  async (searchQuery = "", { rejectWithValue }) => {
    try {
      const url = searchQuery ? `/documents/?search=${encodeURIComponent(searchQuery)}` : "/documents/";
      const response = await api.get(url);
      return response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || "Failed to fetch document history");
    }
  }
);

export const fetchDocumentDetail = createAsyncThunk(
  "document/fetchDetail",
  async (docId, { rejectWithValue }) => {
    try {
      const response = await api.get(`/documents/${docId}`);
      return response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || "Failed to fetch document details");
    }
  }
);

export const uploadDocument = createAsyncThunk(
  "document/upload",
  async ({ file, title }, { rejectWithValue }) => {
    try {
      const formData = new FormData();
      formData.append("file", file);
      if (title) {
        formData.append("title", title);
      }
      
      const response = await api.post("/documents/upload", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      return response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || "File upload and processing failed");
    }
  }
);

export const deleteDocument = createAsyncThunk(
  "document/delete",
  async (docId, { rejectWithValue }) => {
    try {
      await api.delete(`/documents/${docId}`);
      return docId;
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || "Failed to delete document");
    }
  }
);

export const askQuestion = createAsyncThunk(
  "document/ask",
  async ({ docId, query }, { rejectWithValue }) => {
    try {
      const response = await api.post(`/documents/${docId}/query`, { query });
      return { query, response: response.data };
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || "AI query failed");
    }
  }
);

const initialState = {
  documents: [],
  selectedDoc: null,
  chatHistory: [],
  loading: false,
  uploading: false,
  qaLoading: false,
  error: null,
  uploadSuccess: false,
};

const documentSlice = createSlice({
  name: "document",
  initialState,
  reducers: {
    clearDocumentErrors: (state) => {
      state.error = null;
    },
    resetUploadState: (state) => {
      state.uploadSuccess = false;
      state.error = null;
    },
    clearChatHistory: (state) => {
      state.chatHistory = [];
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch list
      .addCase(fetchDocuments.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchDocuments.fulfilled, (state, action) => {
        state.loading = false;
        state.documents = action.payload;
      })
      .addCase(fetchDocuments.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch detail
      .addCase(fetchDocumentDetail.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.selectedDoc = null;
      })
      .addCase(fetchDocumentDetail.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedDoc = action.payload;
      })
      .addCase(fetchDocumentDetail.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Upload
      .addCase(uploadDocument.pending, (state) => {
        state.uploading = true;
        state.error = null;
        state.uploadSuccess = false;
      })
      .addCase(uploadDocument.fulfilled, (state, action) => {
        state.uploading = false;
        state.uploadSuccess = true;
        state.documents.unshift(action.payload);
      })
      .addCase(uploadDocument.rejected, (state, action) => {
        state.uploading = false;
        state.uploadSuccess = false;
        state.error = action.payload;
      })
      // Delete
      .addCase(deleteDocument.fulfilled, (state, action) => {
        state.documents = state.documents.filter((doc) => doc.id !== action.payload);
        if (state.selectedDoc?.id === action.payload) {
          state.selectedDoc = null;
          state.chatHistory = [];
        }
      })
      .addCase(deleteDocument.rejected, (state, action) => {
        state.error = action.payload;
      })
      // Q&A RAG Query
      .addCase(askQuestion.pending, (state, action) => {
        state.qaLoading = true;
        // optimistically add user query to history
        state.chatHistory.push({
          sender: "user",
          text: action.meta.arg.query,
        });
      })
      .addCase(askQuestion.fulfilled, (state, action) => {
        state.qaLoading = false;
        state.chatHistory.push({
          sender: "ai",
          text: action.payload.response.answer,
          sources: action.payload.response.sources,
        });
      })
      .addCase(askQuestion.rejected, (state, action) => {
        state.qaLoading = false;
        state.chatHistory.push({
          sender: "ai",
          text: `Error: ${action.payload || "Could not retrieve response from AI platform."}`,
          isError: true,
        });
      });
  },
});

export const { clearDocumentErrors, resetUploadState, clearChatHistory } = documentSlice.actions;
export default documentSlice.reducer;
