'use client'

import { useState, useEffect } from 'react'
import { FileText, Upload, Trash2, X } from 'lucide-react'
import { cn, formatFileSize, formatDate } from '@/lib/utils'
import { File, UploadStatus } from '@/lib/types'
import FileUpload from './FileUpload'

interface DocumentListProps {
  onFileSelect: (fileId: string, content: string) => void
}

export default function DocumentList({ onFileSelect }: DocumentListProps) {
  const [documents, setDocuments] = useState<File[]>([])
  const [showUpload, setShowUpload] = useState(false)
  const [uploadStatus, setUploadStatus] = useState<UploadStatus>({ status: 'idle' })

  useEffect(() => {
    fetchDocuments()
  }, [])

  const fetchDocuments = async () => {
    try {
      const response = await fetch('/api/documents')
      if (response.ok) {
        const data = await response.json()
        setDocuments(data)
      }
    } catch (error) {
      console.error('Error fetching documents:', error)
    }
  }

  const handleDelete = async (fileId: string) => {
    try {
      const response = await fetch('/api/delete', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ fileId }),
      })

      if (response.ok) {
        setDocuments(prev => prev.filter(doc => doc.fileId !== fileId))
      }
    } catch (error) {
      console.error('Error deleting document:', error)
    }
  }

  const handleUploadSuccess = (newDocument: File) => {
    setDocuments(prev => [newDocument, ...prev])
    setShowUpload(false)
    setUploadStatus({ status: 'success' })
  }

  const handleUploadError = (error: string) => {
    setUploadStatus({ status: 'error', error })
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-gray-900">Documents</h2>
          <button
            onClick={() => setShowUpload(true)}
            className="p-1 rounded hover:bg-gray-200 text-gray-900"
          >
            <Upload size={16} />
          </button>
        </div>
      </div>

      {/* Upload Area */}
      {showUpload && (
        <div className="p-4 border-b border-gray-200 bg-blue-50">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-blue-900">Upload Document</span>
            <button
              onClick={() => setShowUpload(false)}
              className="p-1 rounded hover:bg-blue-200"
            >
              <X size={16} />
            </button>
          </div>
          <FileUpload
            onSuccess={handleUploadSuccess}
            onError={handleUploadError}
            uploadStatus={uploadStatus}
            setUploadStatus={setUploadStatus}
          />
        </div>
      )}

      {/* Documents List */}
      <div className="flex-1 overflow-y-auto">
        {documents.length === 0 ? (
          <div className="p-4 text-center text-gray-500">
            <FileText size={48} className="mx-auto mb-2 text-gray-300" />
            <p>No documents uploaded</p>
            <p className="text-sm">Upload a document to get started</p>
          </div>
        ) : (
          <div className="p-2 space-y-1">
            {documents.map((doc) => (
              <div
                key={doc.fileId}
                className="group flex items-center justify-between p-2 rounded hover:bg-gray-100 cursor-pointer"
                onClick={() => onFileSelect(doc.fileId, '')} // TODO: Load actual content
              >
                <div className="flex items-center space-x-2 min-w-0 flex-1">
                  <FileText size={16} className="text-gray-400 flex-shrink-0" />
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium text-gray-900 truncate">
                      {doc.filename}
                    </div>
                    <div className="text-xs text-gray-500">
                      {formatFileSize(doc.fileSize)} • {formatDate(doc.uploadDate)}
                    </div>
                  </div>
                </div>
                
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    handleDelete(doc.fileId)
                  }}
                  className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-red-100 text-red-600 transition-opacity"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
