import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabaseClient'
import { generateResponseWithFileSearch, generateResponseWithVectorStore, generateResponse } from '@/lib/openai'
import { getAllVectorStoreIds } from '@/lib/vectorStoreManager'

export async function POST(request: NextRequest) {
  try {
    const { prompt, fileIds } = await request.json()

    if (!prompt) {
      return NextResponse.json({ error: 'Prompt is required' }, { status: 400 })
    }

    // Get or create chat session
    let { data: session } = await supabase
      .from('chat_sessions')
      .select('*')
      .eq('user_id', 1)
      .is('title', null)
      .order('created_at', { ascending: false })
      .limit(1)
      .single()

    if (!session) {
      const { data: newSession } = await supabase
        .from('chat_sessions')
        .insert({ user_id: 1, title: null })
        .select()
        .single()
      session = newSession
    }

    // Save user message
    const { data: userMessage } = await supabase
      .from('messages')
      .insert({ session_id: session.id, sender: 'user', content: prompt })
      .select()
      .single()

    // Save file associations
    if (fileIds?.length > 0) {
      await supabase
        .from('chat_files')
        .insert(fileIds.map((fileId: string) => ({ message_id: userMessage.id, file_id: fileId })))
    }

    // Get vector store IDs
    let vectorStoreIds: string[] = []
    if (fileIds?.length > 0) {
      const { data: files } = await supabase
        .from('files')
        .select('vector_store_id')
        .in('file_id', fileIds)
        .not('vector_store_id', 'is', null)
      
      vectorStoreIds = [...new Set(files?.map(f => f.vector_store_id).filter(Boolean) || [])]
    } else {
      vectorStoreIds = await getAllVectorStoreIds()
    }

    // Generate AI response
    let aiResponse = ''
    let citations: any[] = []

    try {
      let response
      console.log("DEBUG: vectorStoreIds", vectorStoreIds)
      if (vectorStoreIds.length > 0) {
        response = await generateResponseWithVectorStore(prompt, vectorStoreIds)
      } else if (fileIds?.length > 0) {
        response = await generateResponseWithFileSearch(prompt, fileIds)
      } else {
        aiResponse = await generateResponse(prompt, '')
        return NextResponse.json({ answer: aiResponse, citations: [] })
      }

      // Extract response and citations
      if (response.choices?.[0]?.message?.content) {
        aiResponse = response.choices[0].message.content
        citations = response.choices[0].message.tool_calls
          ?.filter((toolCall: any) => toolCall.type === 'file_search')
          .map((toolCall: any) => ({
            fileId: toolCall.file_search?.file_id,
            filename: toolCall.file_search?.filename || 'Unknown file',
            content: toolCall.file_search?.content,
            page: toolCall.file_search?.page
          })) || []
      } else if (response.content?.[0]?.text) {
        aiResponse = response.content[0].text
        citations = response.citations?.map((citation: any) => ({
          fileId: citation.file_id,
          filename: citation.filename || 'Unknown file',
          content: citation.text,
          page: citation.page
        })) || []
      }
    } catch (error) {
      console.error('OpenAI API error:', error)
      aiResponse = await generateResponse(prompt, '')
    }
    console.log("DEBUG: aiResponse", aiResponse)

    // Save assistant message
    await supabase
      .from('messages')
      .insert({ session_id: session.id, sender: 'assistant', content: aiResponse })

    return NextResponse.json({ answer: aiResponse, citations })

  } catch (error) {
    console.error('Ask error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
