'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { Send } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ChatInputProps {
  onSendMessage: (content: string, fileIds: string[]) => void
}

interface Mention {
  id: string
  filename: string
  start: number
  end: number
}

export default function ChatInput({ onSendMessage }: ChatInputProps) {
  const [input, setInput] = useState('')
  const [showMentions, setShowMentions] = useState(false)
  const [mentionQuery, setMentionQuery] = useState('')
  const [documents, setDocuments] = useState<Array<{ id: string; filename: string }>>([])
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [mentions, setMentions] = useState<Mention[]>([])
  const inputRef = useRef<HTMLDivElement>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Load documents for mentions
    fetchDocuments()
  }, [])

  // Refresh documents when the dropdown is shown (in case new documents were added)
  useEffect(() => {
    if (showMentions) {
      fetchDocuments()
    }
  }, [showMentions])

  useEffect(() => {
    // Update mentions when input changes
    updateMentions()
  }, [input, documents])

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowMentions(false)
        setMentionQuery('')
      }
    }

    if (showMentions) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [showMentions])

  const fetchDocuments = async () => {
    try {
      const response = await fetch('/api/documents', {
        method: 'GET',
        headers: {
          'Cache-Control': 'no-cache',
          'Pragma': 'no-cache'
        }
      })
      if (response.ok) {
        const data = await response.json()
        setDocuments(data)
      } else {
        console.error('Failed to fetch documents:', response.status, response.statusText)
      }
    } catch (error) {
      console.error('Error fetching documents:', error)
    }
  }

  const updateMentions = useCallback(() => {
    const mentionRegex = /@([a-zA-Z0-9._-]+)/g
    const newMentions: Mention[] = []
    let match

    while ((match = mentionRegex.exec(input)) !== null) {
      const filename = match[1]
      const doc = documents.find(d => 
        d.filename.toLowerCase().includes(filename.toLowerCase())
      )
      
      if (doc) {
        newMentions.push({
          id: doc.id,
          filename: doc.filename,
          start: match.index,
          end: match.index + match[0].length
        })
      }
    }

    setMentions(newMentions)
  }, [input, documents])

  const getTextContent = (element: HTMLElement): string => {
    let text = ''
    for (const node of element.childNodes) {
      if (node.nodeType === Node.TEXT_NODE) {
        text += node.textContent || ''
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        const el = node as HTMLElement
        if (el.classList.contains('mention-highlight')) {
          text += el.textContent || ''
        } else {
          text += getTextContent(el)
        }
      }
    }
    return text
  }

  const handleInputChange = (e: React.FormEvent<HTMLDivElement>) => {
    const div = e.currentTarget
    const textContent = getTextContent(div)
    setInput(textContent)

    // Check for @ mentions based on cursor position
    const selection = window.getSelection()
    if (!selection || selection.rangeCount === 0) return

    const range = selection.getRangeAt(0)
    const cursorPosition = getCursorPosition(div, range)
    const textBeforeCursor = textContent.slice(0, cursorPosition)
    const lastAtSymbol = textBeforeCursor.lastIndexOf('@')
    
    if (lastAtSymbol !== -1) {
      // Check if there's a space after the @ symbol (meaning it's a completed mention)
      const textAfterAt = textBeforeCursor.slice(lastAtSymbol + 1)
      const nextSpaceAfterAt = textAfterAt.indexOf(' ')
      
      // If there's no space after @, we're actively typing a mention
      if (nextSpaceAfterAt === -1) {
        const query = textAfterAt
        setMentionQuery(query)
        // Show mentions if we have a query (even if no matches yet)
        setShowMentions(true)
        setSelectedIndex(0)
        // Refresh documents to ensure we have the latest list
        fetchDocuments()
        return
      }
    }
    
    setShowMentions(false)
    setMentionQuery('')
  }

  const getCursorPosition = (element: HTMLElement, range: Range): number => {
    let position = 0
    const walker = document.createTreeWalker(
      element,
      NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT,
      null
    )

    let node
    while (node = walker.nextNode()) {
      if (node === range.startContainer) {
        position += range.startOffset
        break
      }
      if (node.nodeType === Node.TEXT_NODE) {
        position += node.textContent?.length || 0
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        const el = node as HTMLElement
        if (el.classList.contains('mention-highlight')) {
          position += el.textContent?.length || 0
        }
      }
    }
    return position
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
      return
    }

    if (e.key === 'Backspace') {
      const selection = window.getSelection()
      if (selection && selection.rangeCount > 0) {
        const range = selection.getRangeAt(0)
        const startContainer = range.startContainer
        
        // Check if cursor is at the start of a mention
        if (startContainer.nodeType === Node.ELEMENT_NODE) {
          const element = startContainer as HTMLElement
          if (element.classList.contains('mention-highlight') && range.startOffset === 0) {
            e.preventDefault()
            // Delete the entire mention
            element.remove()
            updateInputFromDOM()
            return
          }
        }
        
        // Check if cursor is right after a mention
        if (startContainer.nodeType === Node.TEXT_NODE && range.startOffset === 0) {
          const previousNode = startContainer.previousSibling
          if (previousNode && previousNode.nodeType === Node.ELEMENT_NODE) {
            const element = previousNode as HTMLElement
            if (element.classList.contains('mention-highlight')) {
              e.preventDefault()
              // Delete the entire mention
              element.remove()
              updateInputFromDOM()
              return
            }
          }
        }
      }
    }

    if (showMentions && filteredDocuments.length > 0) {
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        setSelectedIndex(prev => (prev + 1) % filteredDocuments.length)
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        setSelectedIndex(prev => (prev - 1 + filteredDocuments.length) % filteredDocuments.length)
      } else if (e.key === 'Tab') {
        e.preventDefault()
        insertMention(filteredDocuments[selectedIndex])
      } else if (e.key === 'Escape') {
        setShowMentions(false)
        setMentionQuery('')
      }
    }
  }

  const updateInputFromDOM = () => {
    if (inputRef.current) {
      const textContent = getTextContent(inputRef.current)
      setInput(textContent)
    }
  }

  const handleSend = () => {
    if (!input.trim()) return

    // Extract file IDs from mentions
    const fileIds = mentions.map(m => m.id)
    onSendMessage(input, fileIds)
    setInput('')
    setShowMentions(false)
    setMentions([])
    
    // Clear the contenteditable div
    if (inputRef.current) {
      inputRef.current.innerHTML = ''
    }
  }

  const insertMention = (doc: { id: string; filename: string }) => {
    const div = inputRef.current
    if (!div) return

    const selection = window.getSelection()
    if (!selection || selection.rangeCount === 0) return

    const range = selection.getRangeAt(0)
    
    // Find the @ symbol that's currently being typed
    let currentNode = range.startContainer
    let currentOffset = range.startOffset
    
    // Walk backwards to find the @ symbol
    let foundAtSymbol = false
    let atSymbolNode: Node | null = null
    let atSymbolOffset = 0
    
    // First, try to find the @ symbol in the current text node
    if (currentNode.nodeType === Node.TEXT_NODE) {
      const text = currentNode.textContent || ''
      const lastAtIndex = text.lastIndexOf('@', currentOffset - 1)
      if (lastAtIndex !== -1) {
        // Check if there's a space after the @ symbol
        const textAfterAt = text.slice(lastAtIndex + 1, currentOffset)
        if (textAfterAt.indexOf(' ') === -1) {
          foundAtSymbol = true
          atSymbolNode = currentNode
          atSymbolOffset = lastAtIndex
        }
      }
    }
    
    // If not found in current node, walk backwards through siblings
    if (!foundAtSymbol) {
      let node: Node | null = currentNode
      while (node && !foundAtSymbol) {
        if (node.nodeType === Node.TEXT_NODE) {
          const text = node.textContent || ''
          const lastAtIndex = text.lastIndexOf('@')
          if (lastAtIndex !== -1) {
            // Check if there's a space after the @ symbol
            const textAfterAt = text.slice(lastAtIndex + 1)
            if (textAfterAt.indexOf(' ') === -1) {
              foundAtSymbol = true
              atSymbolNode = node
              atSymbolOffset = lastAtIndex
            }
          }
        }
        node = node.previousSibling
      }
    }
    
    if (!foundAtSymbol || !atSymbolNode) return

    // Create a new range that starts at the @ symbol
    const newRange = document.createRange()
    newRange.setStart(atSymbolNode, atSymbolOffset)
    newRange.setEnd(range.startContainer, range.startOffset)
    
    // Create the mention element
    const mentionSpan = document.createElement('span')
    mentionSpan.className = 'mention-highlight'
    mentionSpan.textContent = `@${doc.filename}`
    mentionSpan.setAttribute('data-document-id', doc.id)
    mentionSpan.setAttribute('data-filename', doc.filename)
    mentionSpan.contentEditable = 'false'
    mentionSpan.style.cssText = `
      background-color: #e3f2fd;
      color: #1976d2;
      padding: 2px 6px;
      border-radius: 4px;
      margin: 0 2px;
      font-weight: 500;
      white-space: nowrap;
      display: inline-block;
    `

    // Replace the @query text with the mention
    newRange.deleteContents()
    newRange.insertNode(mentionSpan)
    
    // Add a space after the mention
    const textNode = document.createTextNode(' ')
    newRange.setStartAfter(mentionSpan)
    newRange.insertNode(textNode)
    
    // Set cursor position after the space
    newRange.setStartAfter(textNode)
    newRange.setEndAfter(textNode)
    selection.removeAllRanges()
    selection.addRange(newRange)

    setShowMentions(false)
    setMentionQuery('')
    updateInputFromDOM()
    div.focus()
  }

  const filteredDocuments = documents.filter(doc => {
    if (!mentionQuery.trim()) {
      return true // Show all documents when query is empty
    }
    return doc.filename.toLowerCase().includes(mentionQuery.toLowerCase())
  })

  return (
    <div className="relative">
      <div className="flex-1 relative">
        <div
          ref={inputRef}
          contentEditable
          onInput={handleInputChange}
          onKeyDown={handleKeyDown}
          className="text-gray-900 w-full resize-none rounded-lg border border-gray-300 px-3 py-2 pr-12 focus:border-blue-500 focus:outline-none placeholder-gray-400 min-h-[40px] max-h-[120px] overflow-y-auto"
          style={{ 
            minHeight: '40px', 
            maxHeight: '120px',
            whiteSpace: 'pre-wrap',
            wordWrap: 'break-word'
          }}
          data-placeholder="Type your message... Use @ to mention documents"
        />
        
        {/* Send Button */}
        <button
          onClick={handleSend}
          disabled={!input.trim()}
          className={cn(
            'absolute right-2 top-1/2 transform -translate-y-1/2 p-1.5 rounded-md transition-colors',
            input.trim()
              ? 'bg-blue-600 text-white hover:bg-blue-700'
              : 'bg-gray-200 text-gray-400 cursor-not-allowed'
          )}
        >
          <Send size={16} />
        </button>
        
        {/* Mentions Dropdown */}
        {showMentions && (
          <div 
            ref={dropdownRef}
            className="absolute bottom-full left-0 right-0 mb-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-48 overflow-y-auto z-10 mentions-dropdown"
          >
            {filteredDocuments.length > 0 ? (
              filteredDocuments.map((doc, index) => (
                <button
                  key={doc.id}
                  onClick={() => insertMention(doc)}
                  className={cn(
                    'w-full text-left px-3 py-2 hover:bg-gray-100 focus:outline-none transition-colors',
                    index === selectedIndex ? 'bg-blue-50 border-l-2 border-blue-500' : ''
                  )}
                >
                  <div className="font-medium text-gray-900">{doc.filename}</div>
                  <div className="text-sm text-gray-500">Document</div>
                </button>
              ))
            ) : (
              <div className="px-3 py-2 text-gray-500 text-sm">
                No documents found matching "{mentionQuery}"
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
