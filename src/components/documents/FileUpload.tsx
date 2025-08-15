'use client'

import { useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { Upload, FileText, AlertCircle, CheckCircle } from 'lucide-react'
import { cn } from '@/lib/utils'
import { File, UploadStatus } from '@/lib/types'

interface FileUploadProps {
  onSuccess: (document: File) => void
  onError: (error: string) => void
  uploadStatus: UploadStatus
  setUploadStatus: (status: UploadStatus) => void
}

export default function FileUpload({ 
  onSuccess, 
  onError, 
  uploadStatus, 
  setUploadStatus 
}: FileUploadProps) {
  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    if (acceptedFiles.length === 0) return

    const file = acceptedFiles[0]
    setUploadStatus({ status: 'uploading', progress: 0 })

    try {
      const formData = new FormData()
      formData.append('file', file)

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Upload failed')
      }

      const data = await response.json()
      
      const newDocument: File = {
        id: Date.now(),
        userId: 1,
        filename: data.filename,
        fileId: data.fileId,
        fileSize: file.size,
        fileType: file.type,
        uploadDate: new Date(data.uploadDate),
      }

      onSuccess(newDocument)
      setUploadStatus({ status: 'success' })
    } catch (error) {
      console.error('Upload error:', error)
      onError(error instanceof Error ? error.message : 'Upload failed')
      setUploadStatus({ status: 'error', error: error instanceof Error ? error.message : 'Upload failed' })
    }
  }, [onSuccess, onError, setUploadStatus])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'text/plain': ['.txt'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
    },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024, // 10MB
  })

  const renderStatus = () => {
    switch (uploadStatus.status) {
      case 'uploading':
        return (
          <div className="flex items-center space-x-2 text-blue-600">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
            <span className="text-sm">Uploading...</span>
          </div>
        )
      case 'success':
        return (
          <div className="flex items-center space-x-2 text-green-600">
            <CheckCircle size={16} />
            <span className="text-sm">Upload successful!</span>
          </div>
        )
      case 'error':
        return (
          <div className="flex items-center space-x-2 text-red-600">
            <AlertCircle size={16} />
            <span className="text-sm">{uploadStatus.error}</span>
          </div>
        )
      default:
        return null
    }
  }

  return (
    <div className="space-y-2">
      <div
        {...getRootProps()}
        className={cn(
          'border-2 border-dashed rounded-lg p-4 text-center cursor-pointer transition-colors',
          isDragActive
            ? 'border-blue-400 bg-blue-50'
            : 'border-gray-300 hover:border-gray-400'
        )}
      >
        <input {...getInputProps()} />
        <Upload size={24} className="mx-auto mb-2 text-gray-600" />
        <p className="text-sm text-gray-600">
          {isDragActive
            ? 'Drop the file here...'
            : 'Drag & drop a file here, or click to select'}
        </p>
        <p className="text-xs text-gray-500 mt-1">
          Supports PDF, TXT, DOC, DOCX (max 10MB)
        </p>
      </div>

      {renderStatus()}
    </div>
  )
}
