import { NextRequest, NextResponse } from 'next/server'
import { createVectorStore, searchVectorStore } from '@/lib/openai'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { action, query, vectorStoreId } = body

    switch (action) {
      case 'create':
        const newVectorStoreId = await createVectorStore()
        return NextResponse.json({
          vectorStoreId: newVectorStoreId,
          message: 'Vector store created successfully'
        })

      case 'search':
        if (!query || !vectorStoreId) {
          return NextResponse.json(
            { error: 'Query and vectorStoreId are required for search' },
            { status: 400 }
          )
        }
        const searchResults = await searchVectorStore(query, vectorStoreId)
        return NextResponse.json({
          results: searchResults
        })

      default:
        return NextResponse.json(
          { error: 'Invalid action. Use "create" or "search"' },
          { status: 400 }
        )
    }
  } catch (error) {
    console.error('Vector store error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const vectorStoreId = searchParams.get('vectorStoreId')
    const query = searchParams.get('query')

    if (!vectorStoreId || !query) {
      return NextResponse.json(
        { error: 'vectorStoreId and query parameters are required' },
        { status: 400 }
      )
    }

    const searchResults = await searchVectorStore(query, vectorStoreId)
    return NextResponse.json({
      results: searchResults
    })
  } catch (error) {
    console.error('Vector store search error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
