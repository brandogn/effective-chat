# Vector Store Integration

This document explains how the vector store functionality is integrated into the Insurance GPT application.

## Overview

The application now supports OpenAI's Vector Store API for enhanced document search and retrieval. Vector stores provide better semantic search capabilities compared to traditional file-based search.

## Features

- **Automatic Vector Store Creation**: Vector stores are created automatically when needed
- **File Indexing**: Uploaded files are automatically added to the vector store
- **Semantic Search**: Enhanced search capabilities using vector embeddings
- **Fallback Support**: Graceful fallback to file-based search if vector store is unavailable

## How It Works

### 1. File Upload Process

When a file is uploaded:

1. File is uploaded to OpenAI's file storage
2. A vector store is created (if none exists) or retrieved from cache
3. File is added to the vector store for indexing
4. File metadata is saved to the database with vector store ID

### 2. Chat/Query Process

When a user asks a question:

1. If specific files are selected, the system uses those files
2. If no files are selected but vector store exists, searches all indexed documents
3. Uses vector store for semantic search when available
4. Falls back to file-based search if vector store fails

## API Endpoints

### Vector Store Management

- `POST /api/vector-store` - Create vector store or search
- `GET /api/vector-store?vectorStoreId=X&query=Y` - Search vector store

### Enhanced Upload

- `POST /api/upload` - Upload file and add to vector store

### Enhanced Chat

- `POST /api/ask` - Ask questions with vector store support

## Database Changes

The `files` table now includes a `vector_store_id` column:

```sql
ALTER TABLE files ADD COLUMN vector_store_id TEXT;
CREATE INDEX idx_files_vector_store_id ON files(vector_store_id);
```

## Environment Variables

- `VECTOR_STORE_ID` (optional): Pre-configured vector store ID
- `VECTOR_STORE_IDS` (optional): Comma-separated list of vector store IDs

## Usage Examples

### Creating a Vector Store

```javascript
const response = await fetch('/api/vector-store', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ action: 'create' })
})
```

### Searching Vector Store

```javascript
const response = await fetch('/api/vector-store', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ 
    action: 'search',
    query: 'What are the coverage limits?',
    vectorStoreId: 'vs_abc123'
  })
})
```

### Uploading with Vector Store

Files are automatically added to the vector store during upload:

```javascript
const formData = new FormData()
formData.append('file', file)

const response = await fetch('/api/upload', {
  method: 'POST',
  body: formData
})
```

### Chat with Vector Store

The chat API automatically uses vector stores when available:

```javascript
const response = await fetch('/api/ask', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ 
    prompt: 'What does my policy cover?',
    fileIds: ['file_abc123'] // Optional
  })
})
```

The system will search across all available vector stores to find the most relevant information.

## Benefits

1. **Better Search Quality**: Semantic search finds relevant content even with different wording
2. **Scalability**: Vector stores can handle large document collections efficiently
3. **Context Awareness**: Better understanding of document relationships
4. **Performance**: Faster search results for large document sets

## Error Handling

The system includes comprehensive error handling:

- Vector store creation failures don't block file uploads
- Fallback to file-based search if vector store is unavailable
- Graceful degradation when vector store operations fail

## Monitoring

Key metrics to monitor:

- Vector store creation success rate
- File indexing success rate
- Search performance improvements
- Error rates for vector store operations
