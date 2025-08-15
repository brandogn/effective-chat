## Basic requirements:

- Chat interface
    - Dialogue
    - Ability to prompt, upload, and add document names to your prompts
- Righthand panel with document view
- A place to view what documents you’ve uploaded, and a history of all your chats

### Notes

For now, there will be only one user and one workspace. This means we will use a default `user_id` of 1 for all db writes/reads, and not worry about managing users at all. We will also not be storing any cookies/session info/user info in the browser.

## Frontend

**Chat interface**

- Place to type in your answer
    - functionality to “@” your documents by name
    - Shows what documents are uploaded
- Place to upload
    - Upload Status
    - Errors: too large, unsupported formats, rate limits
- View of previous dialogue bubbles

**Doc view panel (right)**

**Uploaded doc list (left)**

- Ability to click on a document and add it to the prompt

**Chat list (left)**

- Ability to switch between chats

## Backend

- OpenAI
    - file Search APIs
- Supabase
    - `files` db: keeping track of all the files uploaded and their correspondence with OpenAI’s file system
    - `chat_sessions` db: keeping track of
    - `messages` db
    - `chat_files` db
    
    ```sql
    CREATE TABLE files (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        filename TEXT NOT NULL,
        file_id TEXT NOT NULL UNIQUE,
        file_hash TEXT, -- optional, for duplicate detection
        file_size INTEGER,
        file_type TEXT,
        upload_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    
    CREATE TABLE chat_sessions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        title TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    
    CREATE TABLE messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        session_id INTEGER, -- in relation to chat_sessions db
        sender TEXT, -- 'user' or 'assistant'
        content TEXT,
        timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(session_id) REFERENCES chat_sessions(id)
    );
    
    CREATE TABLE chat_files (
        message_id INTEGER, -- in relation to messages db
        file_id TEXT,
        FOREIGN KEY(message_id) REFERENCES messages(id)
    );
    ```
    

### APIs:

`POST /api/upload/`

- Input: multipart/form-data { file }
- Output: { file_id, filename, upload_date }

`DELETE /api/delete/`

- Input: { file_id }
- Output: { success: true }

`POST /api/ask/`

- Input: { prompt, file_ids[] }
- Output: { answer, citations[] }