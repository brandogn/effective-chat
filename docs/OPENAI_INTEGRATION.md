# OpenAI Integration Guide

This document outlines the updated OpenAI integration in the insurance-gpt application, following the latest OpenAI documentation for tools and file search.

## Overview

The application has been updated to use OpenAI's latest tools-based approach for file search and document processing, replacing the deprecated `beta.assistants.files.search` API.

## Key Changes

### 1. File Search API Update

**Before (Deprecated):**
```typescript
const response = await openai.beta.assistants.files.search({
  query: prompt,
  fileIds: fileIds,
})
```

**After (New Tools-based Approach):**
```typescript
const response = await openai.chat.completions.create({
  model: 'gpt-4',
  messages: [
    {
      role: 'user',
      content: prompt
    }
  ],
  tools: [
    {
      type: 'file_search',
      file_search: {
        query: prompt,
        file_ids: fileIds
      }
    }
  ],
  tool_choice: 'auto',
  temperature: 0.7,
  max_tokens: 1000,
})
```

### 2. New Functions

#### `searchFilesWithTools(prompt: string, fileIds: string[])`
- Uses the new tools-based file search
- Returns a complete chat completion response
- Includes tool calls for better integration

#### `generateResponseWithFileSearch(prompt: string, fileIds: string[])`
- Combines file search and response generation in a single call
- More efficient than separate search and generation calls
- Better context integration

### 3. Backward Compatibility

The old `searchFiles` function is still available but marked as deprecated:
- Logs a warning when used
- Will be removed in future versions
- Use `searchFilesWithTools` or `generateResponseWithFileSearch` instead

## Usage Examples

### Basic File Search
```typescript
import { searchFilesWithTools } from '@/lib/openai'

const response = await searchFilesWithTools(
  "What are the coverage limits for auto insurance?",
  ["file_123", "file_456"]
)

// Extract tool calls for citations
const toolCalls = response.choices[0]?.message?.tool_calls || []
```

### Combined Search and Response
```typescript
import { generateResponseWithFileSearch } from '@/lib/openai'

const response = await generateResponseWithFileSearch(
  "What are the coverage limits for auto insurance?",
  ["file_123", "file_456"]
)

const answer = response.choices[0]?.message?.content
const citations = response.choices[0]?.message?.tool_calls || []
```

### Processing Citations
```typescript
const citations = response.choices[0]?.message?.tool_calls
  ?.filter(toolCall => toolCall.type === 'file_search')
  .map(toolCall => ({
    fileId: toolCall.file_search?.file_id,
    filename: toolCall.file_search?.filename || 'Unknown file',
    content: toolCall.file_search?.content,
    page: toolCall.file_search?.page
  })) || []
```

## API Route Updates

### `/api/ask` Route
- Now uses `generateResponseWithFileSearch` for better integration
- Improved citation extraction from tool calls
- Fallback to regular response generation if file search fails

### Error Handling
- Graceful fallback when file search fails
- Proper error logging for debugging
- Maintains functionality even with API changes

## Benefits of the New Approach

1. **Better Integration**: Tools-based approach provides better context integration
2. **More Accurate Responses**: Direct access to file content in the same completion
3. **Future-Proof**: Uses the latest OpenAI API patterns
4. **Improved Citations**: Better extraction of source information
5. **Efficiency**: Single API call for search and response generation

## Migration Guide

### For Existing Code
1. Replace `searchFiles` calls with `searchFilesWithTools`
2. Update citation processing to handle tool calls
3. Consider using `generateResponseWithFileSearch` for combined operations

### For New Features
1. Use `generateResponseWithFileSearch` for file-based queries
2. Use `searchFilesWithTools` for search-only operations
3. Implement proper tool call processing for citations

## TypeScript Types

The following types are available for better type safety:

```typescript
interface FileSearchTool {
  type: 'file_search'
  file_search: {
    query: string
    file_ids: string[]
  }
}

interface FileSearchResult {
  file_id?: string
  filename?: string
  content?: string
  page?: number
}

interface ToolCall {
  type: 'file_search'
  file_search?: FileSearchResult
}
```

## Testing

To test the new integration:

1. Upload a document using `/api/upload`
2. Ask a question using `/api/ask` with the file ID
3. Verify that citations are properly extracted
4. Check that responses are more accurate and contextual

## Troubleshooting

### Common Issues

1. **Tool calls not appearing**: Ensure `tool_choice: 'auto'` is set
2. **File IDs not found**: Verify files are properly uploaded and accessible
3. **Response format issues**: Check the response structure for tool calls

### Debug Mode
Enable debug logging by checking the console for:
- File upload responses
- Tool call structures
- Citation extraction results

## References

- [OpenAI Tools Documentation](https://platform.openai.com/docs/guides/tools-file-search)
- [OpenAI File Search API](https://platform.openai.com/docs/api-reference/files/search)
- [OpenAI Chat Completions API](https://platform.openai.com/docs/api-reference/chat)
