import { supabase } from './supabaseClient'
import { createVectorStore } from './openai'

// Cache for vector store ID
let cachedVectorStoreId: string | null = null

export async function getOrCreateVectorStoreId(): Promise<string> {
  // Check cache first
  if (cachedVectorStoreId) {
    return cachedVectorStoreId
  }

  // Check environment variable
  if (process.env.VECTOR_STORE_ID) {
    cachedVectorStoreId = process.env.VECTOR_STORE_ID
    return cachedVectorStoreId
  }

  // Check database for existing vector store
  const { data: existingFile } = await supabase
    .from('files')
    .select('vector_store_id')
    .not('vector_store_id', 'is', null)
    .limit(1)
    .single()

  if (existingFile?.vector_store_id) {
    cachedVectorStoreId = existingFile.vector_store_id
    return cachedVectorStoreId
  }

  // Create new vector store
  const newVectorStoreId = await createVectorStore()
  cachedVectorStoreId = newVectorStoreId
  
  console.log('Created new vector store:', newVectorStoreId)
  return newVectorStoreId
}

export async function getAllVectorStoreIds(): Promise<string[]> {
  // Check environment variable for multiple IDs (comma-separated)
  if (process.env.VECTOR_STORE_IDS) {
    return process.env.VECTOR_STORE_IDS.split(',').map(id => id.trim())
  }

  // Check environment variable for single ID
  if (process.env.VECTOR_STORE_ID) {
    return [process.env.VECTOR_STORE_ID]
  }

  // Check database for all vector stores
  const { data: files } = await supabase
    .from('files')
    .select('vector_store_id')
    .not('vector_store_id', 'is', null)

  if (files && files.length > 0) {
    const uniqueIds = [...new Set(files.map(f => f.vector_store_id).filter(Boolean))]
    return uniqueIds
  }

  // Create new vector store if none exist
  const newVectorStoreId = await createVectorStore()
  return [newVectorStoreId]
}


