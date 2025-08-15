export interface File {
  id: number;
  userId: number;
  filename: string;
  fileId: string;
  fileHash?: string;
  fileSize: number;
  fileType: string;
  uploadDate: Date;
}

export interface ChatSession {
  id: number;
  userId: number;
  title?: string;
  createdAt: Date;
}

export interface Message {
  id: number;
  sessionId: number;
  sender: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  chatFiles?: ChatFile[];
}

export interface ChatFile {
  messageId: number;
  fileId: string;
  file?: File;
}

export interface UploadResponse {
  fileId: string;
  filename: string;
  uploadDate: Date;
}

export interface DeleteRequest {
  fileId: string;
}

export interface DeleteResponse {
  success: boolean;
}

export interface AskRequest {
  prompt: string;
  fileIds: string[];
}

export interface Citation {
  fileId?: string;
  filename: string;
  content?: string;
  page?: number;
}

export interface AskResponse {
  answer: string;
  citations: Citation[];
}

export interface UploadStatus {
  status: 'idle' | 'uploading' | 'success' | 'error';
  progress?: number;
  error?: string;
}

// OpenAI Tools and File Search Types
export interface FileSearchTool {
  type: 'file_search'
  file_search: {
    query: string
    file_ids: string[]
  }
}

export interface FileSearchResult {
  file_id?: string
  filename?: string
  content?: string
  page?: number
}

export interface ToolCall {
  type: 'file_search'
  file_search?: FileSearchResult
}

export interface ChatResponse {
  answer: string
  citations: Citation[]
}
