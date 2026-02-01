import { type Prompt } from '@/lib/prompts'

interface PromptDisplayProps {
  prompt: Prompt
}

export function PromptDisplay({ prompt }: PromptDisplayProps) {
  const categoryColors = {
    connection: 'bg-blue-50 text-blue-700',
    appreciation: 'bg-pink-50 text-pink-700',
    dreams: 'bg-purple-50 text-purple-700',
    memories: 'bg-amber-50 text-amber-700',
    growth: 'bg-green-50 text-green-700',
  }

  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-warmgray-100">
      <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium capitalize ${categoryColors[prompt.category]}`}>
        {prompt.category}
      </span>
      <p className="mt-3 text-lg text-warmgray-900 leading-relaxed">
        {prompt.text}
      </p>
      {prompt.followUp && (
        <p className="mt-2 text-sm text-warmgray-500 italic">
          Follow-up: {prompt.followUp}
        </p>
      )}
    </div>
  )
}
