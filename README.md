# Insurance GPT

A chat interface for insurance document analysis powered by OpenAI's file search APIs.

## Features

- **Chat Interface**: Interactive conversation with AI assistant
- **Document Upload**: Support for PDF, TXT, DOC, and DOCX files
- **Document Management**: Upload, view, and delete documents
- **Smart Citations**: AI responses include citations from relevant documents
- **Document Mentions**: Reference documents in chat using @document_name syntax

## Tech Stack

- **Frontend**: Next.js 15, React 19, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes, Supabase Client
- **Database**: PostgreSQL (via Supabase)
- **AI**: OpenAI GPT-4 with File Search APIs
- **File Upload**: React Dropzone

## Prerequisites

- Node.js 18+ 
- PostgreSQL database
- OpenAI API key

## Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd insurance-gpt
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   Create a `.env.local` file in the root directory:
   ```env
   # OpenAI
   OPENAI_API_KEY="your-openai-api-key-here"
   
   # Supabase (for client-side operations)
   NEXT_PUBLIC_SUPABASE_URL="https://[YOUR-PROJECT-REF].supabase.co"
   NEXT_PUBLIC_SUPABASE_ANON_KEY="your-supabase-anon-key"
   ```

4. **Set up the database**
   
   Run the SQL script in your Supabase SQL editor:
   
   - Go to your Supabase dashboard
   - Navigate to SQL Editor
   - Copy and paste the contents of `database-setup.sql`
   - Click "Run" to create the tables
   
   **Note**: Make sure your Supabase project is created and you have the correct API keys from your Supabase dashboard.

5. **Start the development server**
   ```bash
   npm run dev
   ```

6. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## Project Structure

```
src/
├── app/
│   ├── api/                    # API routes
│   │   ├── upload/            # File upload endpoint
│   │   ├── delete/            # File deletion endpoint
│   │   ├── ask/               # Chat/query endpoint
│   │   └── documents/         # Document listing endpoint
│   ├── chat/                  # Main chat interface
│   └── page.tsx               # Landing page (redirects to chat)
├── components/
│   ├── chat/                  # Chat-related components
│   ├── documents/             # Document management components
│   ├── layout/                # Layout components
│   └── ui/                    # Reusable UI components
├── lib/
│   ├── types.ts               # TypeScript interfaces
│   ├── utils.ts               # Utility functions
│   ├── openai.ts              # OpenAI client
│   └── supabaseClient.ts      # Database client
└── hooks/                     # Custom React hooks
```

## API Endpoints

### `POST /api/upload`
Upload a document file.
- **Input**: `multipart/form-data` with file
- **Output**: `{ fileId, filename, uploadDate }`

### `DELETE /api/delete`
Delete a document.
- **Input**: `{ fileId }`
- **Output**: `{ success: true }`

### `POST /api/ask`
Send a chat message with optional document references.
- **Input**: `{ prompt, fileIds[] }`
- **Output**: `{ answer, citations[] }`

### `GET /api/documents`
Get list of uploaded documents.
- **Output**: Array of document objects

## Usage

1. **Upload Documents**: Click the upload button in the left panel to add insurance documents
2. **Start Chat**: Type messages in the chat interface
3. **Reference Documents**: Use @document_name to reference specific documents in your questions
4. **View Documents**: Click on documents in the left panel to view them in the right panel
5. **Get AI Responses**: The AI will search through your documents and provide answers with citations

## Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

### Database Schema

The application uses the following database tables:
- `files` - Document metadata and OpenAI file IDs
- `chat_sessions` - Chat conversation sessions
- `messages` - Individual chat messages
- `chat_files` - Association between messages and referenced files

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.
