import OpenAI from 'openai'

if (!process.env.OPENAI_API_KEY) {
  throw new Error('Missing OPENAI_API_KEY environment variable')
}

export const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

export async function uploadFileToOpenAI(file: Buffer, filename: string) {
  try {
    // Create a File-like object with the required name property
    const fileObject = new File([file], filename, { type: 'application/octet-stream' })

    const response = await openai.files.create({
      file: fileObject,
      purpose: 'assistants',
    })
    return response
  } catch (error) {
    console.error('Error uploading file to OpenAI:', error)
    throw error
  }
}

export async function createVectorStore() {
  const vectorStore = await openai.vectorStores.create({
    name: "knowledge_base",
  });
  return vectorStore.id
}

export async function addFileToVectorStore(fileId: string, vectorStoreId: string) {
  try {
    const response = await openai.vectorStores.files.create(vectorStoreId, fileId)
    
    // Wait for the file to be processed
    let fileStatus = await openai.vectorStores.files.retrieve(vectorStoreId, fileId)
    while (fileStatus.status === 'in_progress') {
      await new Promise(resolve => setTimeout(resolve, 1000)) // Wait 1 second
      fileStatus = await openai.vectorStores.files.retrieve(vectorStoreId, fileId)
    }
    
    return response
  } catch (error) {
    console.error('Error adding file to vector store:', error)
    throw error
  }
}

export async function searchVectorStore(prompt: string, vectorStoreId: string) {
  try {
    const response = await openai.vectorStores.search(vectorStoreId, {
      query: prompt,
      max_results: 10
    })
    return response
  } catch (error) {
    console.error('Error searching vector store:', error)
    throw error
  }
}

export async function deleteFileFromOpenAI(fileId: string) {
  try {
    const response = await openai.files.del(fileId)
    return response
  } catch (error) {
    console.error('Error deleting file from OpenAI:', error)
    throw error
  }
}



export async function generateResponse(prompt: string, context: string) {
  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content: `You are an insurance expert assistant. Use the following context to answer the user's question. Always cite your sources when referencing specific information from the documents.

Context:
${context}

Please provide a helpful and accurate response based on the context provided.`
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 1000,
    })

    return response.choices[0]?.message?.content || 'No response generated'
  } catch (error) {
    console.error('Error generating response:', error)
    throw error
  }
}

// New function that combines file search and response generation using tools
export async function generateResponseWithFileSearch(prompt: string, fileIds: string[]) {
  try {
    const response = await openai.responses.create({
      model: 'gpt-4',
      input: [
        {
          role: 'system',
          content: `You are an insurance expert assistant. Use the provided documents to answer the user's question. Always cite your sources when referencing specific information from the documents.`
        },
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
    })

    return response
  } catch (error) {
    console.error('Error generating response with file search:', error)
    throw error
  }
}

// New function that uses vector store for file search
export async function generateResponseWithVectorStore(prompt: string, vectorStoreIds: string[]) {
  try {
    const response = await openai.responses.create({
      model: 'gpt-4',
      input: [
        {
          role: 'system',
          content: `You are an insurance expert assistant. Use the provided documents to answer the user's question. Always cite your sources when referencing specific information from the documents.`
        },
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
            vector_store_ids: vectorStoreIds
          }
        }
      ],
      tool_choice: 'auto',
      temperature: 0.7,
    })

    return response
  } catch (error) {
    console.error('Error generating response with vector store:', error)
    throw error
  }
}
