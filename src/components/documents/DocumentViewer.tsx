'use client'

import { FileText, X } from 'lucide-react'

interface DocumentViewerProps {
  fileId: string | null
  content: string
}

export default function DocumentViewer({ fileId, content }: DocumentViewerProps) {
  if (!fileId) {
    return (
      <div className="h-full flex flex-col">
        <div className="p-4 border-b border-gray-200">
          <h2 className="font-semibold text-gray-900">Document Viewer</h2>
        </div>
        <div className="flex-1 flex items-center justify-center text-gray-500">
          <div className="text-center">
            <FileText size={48} className="mx-auto mb-2 text-gray-300" />
            <p>Select a document to view</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="h-full flex flex-col">
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-gray-900">Document Viewer</h2>
          <button className="p-1 rounded hover:bg-gray-200">
            <X size={16} />
          </button>
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4">
        {content ? (
          <div className="prose prose-sm max-w-none">
            <pre className="whitespace-pre-wrap text-sm text-gray-700 bg-gray-50 p-4 rounded">
              {content}
            </pre>
          </div>
        ) : (
          <div className="text-center text-gray-500">
            <p>Document content not available</p>
            <p className="text-sm mt-1">
              This document may still be processing or the content is not accessible.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
