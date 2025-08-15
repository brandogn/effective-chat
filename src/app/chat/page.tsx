'use client'

import React, { useState, useRef, useCallback } from 'react'
import MainLayout from '@/components/layout/MainLayout'
import ChatInterface from '@/components/chat/ChatInterface'
import DocumentList from '@/components/documents/DocumentList'
import DocumentViewer from '@/components/documents/DocumentViewer'

export default function ChatPage() {
  const [selectedFile, setSelectedFile] = useState<string | null>(null)
  const [selectedFileContent, setSelectedFileContent] = useState<string>('')
  const [documentViewerWidth, setDocumentViewerWidth] = useState(384) // 384px = w-96
  const [isResizing, setIsResizing] = useState(false)
  const resizerRef = useRef<HTMLDivElement>(null)

  const startResizing = useCallback((e: React.MouseEvent) => {
    setIsResizing(true)
    e.preventDefault()
  }, [])

  const stopResizing = useCallback(() => {
    setIsResizing(false)
  }, [])

  const resize = useCallback((e: MouseEvent) => {
    if (isResizing && resizerRef.current) {
      const container = resizerRef.current.parentElement
      if (container) {
        const containerRect = container.getBoundingClientRect()
        const newWidth = containerRect.right - e.clientX
        const minWidth = 200 // Minimum width for document viewer
        const maxWidth = containerRect.width - 400 // Leave some space for chat interface
        
        if (newWidth >= minWidth && newWidth <= maxWidth) {
          setDocumentViewerWidth(newWidth)
        }
      }
    }
  }, [isResizing])

  // Add and remove event listeners
  React.useEffect(() => {
    if (isResizing) {
      document.addEventListener('mousemove', resize)
      document.addEventListener('mouseup', stopResizing)
      document.body.style.cursor = 'col-resize'
      document.body.style.userSelect = 'none'
    } else {
      document.removeEventListener('mousemove', resize)
      document.removeEventListener('mouseup', stopResizing)
      document.body.style.cursor = ''
      document.body.style.userSelect = ''
    }

    return () => {
      document.removeEventListener('mousemove', resize)
      document.removeEventListener('mouseup', stopResizing)
      document.body.style.cursor = ''
      document.body.style.userSelect = ''
    }
  }, [isResizing, resize, stopResizing])

  return (
    <MainLayout>
      <div className="flex h-full">
        {/* Left Panel - Document List */}
        <div className="w-64 border-r border-gray-200 bg-gray-50">
          <DocumentList 
            onFileSelect={(fileId: string, content: string) => {
              setSelectedFile(fileId)
              setSelectedFileContent(content)
            }}
          />
        </div>

        {/* Center Panel - Chat Interface */}
        <div className="flex-1 flex flex-col">
          <ChatInterface />
        </div>

        {/* Resizable Divider */}
        <div
          ref={resizerRef}
          className="w-1 bg-gray-200 hover:bg-gray-300 cursor-col-resize transition-colors"
          onMouseDown={startResizing}
        />

        {/* Right Panel - Document Viewer */}
        <div 
          className="border-l border-gray-200 bg-white"
          style={{ width: `${documentViewerWidth}px` }}
        >
          <DocumentViewer 
            fileId={selectedFile}
            content={selectedFileContent}
          />
        </div>
      </div>
    </MainLayout>
  )
}
