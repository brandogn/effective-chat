import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabaseClient'
import { uploadFileToOpenAI, addFileToVectorStore } from '@/lib/openai'
import { getOrCreateVectorStoreId } from '@/lib/vectorStoreManager'
import { createHash } from 'crypto'

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File
    
    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      )
    }

    // Check file size (10MB limit)
    const maxSize = 10 * 1024 * 1024
    if (file.size > maxSize) {
      return NextResponse.json(
        { error: 'File too large. Maximum size is 10MB.' },
        { status: 400 }
      )
    }

    // Check file type
    const allowedTypes = ['application/pdf', 'text/plain', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: 'Unsupported file type. Please upload PDF, TXT, DOC, or DOCX files.' },
        { status: 400 }
      )
    }

    // Convert file to buffer
    const buffer = Buffer.from(await file.arrayBuffer())
    
    // Generate file hash for duplicate detection
    const fileHash = createHash('md5').update(buffer).digest('hex')
    
    // Check for duplicate files
    const { data: existingFile, error: checkError } = await supabase
      .from('files')
      .select('*')
      .eq('user_id', 1)
      .eq('file_hash', fileHash)
      .single()

    if (checkError && checkError.code !== 'PGRST116') {
      console.error('Error checking for duplicates:', checkError)
    }

    if (existingFile) {
      return NextResponse.json(
        { error: 'File already exists' },
        { status: 409 }
      )
    }

    // Upload to OpenAI
    const openaiFile = await uploadFileToOpenAI(buffer, file.name)
    
    // Get or create vector store
    const vectorStoreId = await getOrCreateVectorStoreId()
    
    // Add file to vector store
    try {
      await addFileToVectorStore(openaiFile.id, vectorStoreId)
    } catch (error) {
      console.error('Error adding file to vector store:', error)
      // Continue with upload even if vector store fails
    }
    
    // Save to Supabase
    const { data: dbFile, error: insertError } = await supabase
      .from('files')
      .insert({
        user_id: 1, // Default user ID as per design
        filename: file.name,
        file_id: openaiFile.id,
        file_hash: fileHash,
        file_size: file.size,
        file_type: file.type,
        vector_store_id: vectorStoreId,
      })
      .select()
      .single()

    if (insertError) {
      console.error('Error inserting file:', insertError)
      return NextResponse.json(
        { error: 'Failed to save file to database' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      fileId: openaiFile.id,
      filename: file.name,
      uploadDate: dbFile.upload_date
    })

  } catch (error) {
    console.error('Upload error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
