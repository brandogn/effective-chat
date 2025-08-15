'use client'

import { Message } from '@/lib/types'
import { formatDate } from '@/lib/utils'
import { cn } from '@/lib/utils'

interface MessageBubbleProps {
  message: Message
}

export default function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.sender === 'user'

  return (
    <div className={cn(
      'flex',
      isUser ? 'justify-end' : 'justify-start'
    )}>
      <div className={cn(
        'max-w-[70%] rounded-lg px-4 py-2',
        isUser 
          ? 'bg-blue-600 text-white' 
          : 'bg-gray-100 text-gray-900'
      )}>
        <div className="whitespace-pre-wrap">{message.content}</div>
        <div className={cn(
          'text-xs mt-1',
          isUser ? 'text-blue-100' : 'text-gray-500'
        )}>
          {formatDate(message.timestamp)}
        </div>
      </div>
    </div>
  )
}
