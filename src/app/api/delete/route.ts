import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabaseClient'
import { deleteFileFromOpenAI } from '@/lib/openai'

export async function DELETE(request: NextRequest) {
  try {
    const body = await request.json()
    const { fileId } = body

    if (!fileId) {
      return NextResponse.json(
        { error: 'File ID is required' },
        { status: 400 }
      )
    }

    // Check if file exists in database
    const { data: file, error: checkError } = await supabase
      .from('files')
      .select('*')
      .eq('user_id', 1)
      .eq('file_id', fileId)
      .single()

    if (checkError || !file) {
      return NextResponse.json(
        { error: 'File not found' },
        { status: 404 }
      )
    }

    // Delete from OpenAI
    try {
      await deleteFileFromOpenAI(fileId)
    } catch (error) {
      console.error('Error deleting from OpenAI:', error)
      // Continue with database deletion even if OpenAI deletion fails
    }

    // Delete from Supabase
    const { error: deleteError } = await supabase
      .from('files')
      .delete()
      .eq('id', file.id)

    if (deleteError) {
      console.error('Error deleting from database:', deleteError)
      return NextResponse.json(
        { error: 'Failed to delete file from database' },
        { status: 500 }
      )
    }

    return NextResponse.json({ success: true })

  } catch (error) {
    console.error('Delete error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
