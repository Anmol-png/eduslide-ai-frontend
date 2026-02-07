'use client'

import { useState, FormEvent, ChangeEvent } from 'react'
import axios from 'axios'

interface GenerateResult {
  success: boolean
  message: string
  filename: string
  slides_count?: number
  total_slides?: number
  chapters_detected?: number
  template?: string
  color_scheme?: string
}

export default function Home() {
  const [activeTab, setActiveTab] = useState<'topic' | 'pdf'>('topic')
  const [topic, setTopic] = useState<string>('')
  const [numSlides, setNumSlides] = useState<number>(10)
  const [file, setFile] = useState<File | null>(null)
  const [slidesPerChapter, setSlidesPerChapter] = useState<number>(10)
  
  // New state for advanced features
  const [template, setTemplate] = useState<string>('modern')
  const [colorScheme, setColorScheme] = useState<string>('blue')
  const [customPrompt, setCustomPrompt] = useState<string>('')
  const [showAdvanced, setShowAdvanced] = useState<boolean>(false)
  
  const [loading, setLoading] = useState<boolean>(false)
  const [result, setResult] = useState<GenerateResult | null>(null)
  const [error, setError] = useState<string | null>(null)

  const API_URL = 'http://127.0.0.1:8000/api'

  const handleTopicSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setResult(null)

    try {
      const formData = new FormData()
      formData.append('topic', topic)
      formData.append('num_slides', numSlides.toString())
      formData.append('template', template)
      formData.append('color_scheme', colorScheme)
      if (customPrompt) {
        formData.append('custom_prompt', customPrompt)
      }

      const response = await axios.post<GenerateResult>(`${API_URL}/generate-from-topic`, formData)
      setResult(response.data)
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to generate presentation')
    } finally {
      setLoading(false)
    }
  }

  const handlePdfSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setResult(null)

    try {
      const formData = new FormData()
      if (file) {
        formData.append('file', file)
      }
      formData.append('slides_per_chapter', slidesPerChapter.toString())
      formData.append('template', template)
      formData.append('color_scheme', colorScheme)
      if (customPrompt) {
        formData.append('custom_prompt', customPrompt)
      }

      const response = await axios.post<GenerateResult>(`${API_URL}/generate-from-pdf`, formData)
      setResult(response.data)
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to generate presentation from PDF')
    } finally {
      setLoading(false)
    }
  }

  const handleDownload = () => {
    if (result?.filename) {
      window.open(`${API_URL}/download/${result.filename}`, '_blank')
    }
  }

  const templates = [
    { value: 'modern', label: 'Modern', emoji: '🚀' },
    { value: 'professional', label: 'Professional', emoji: '💼' },
    { value: 'creative', label: 'Creative', emoji: '🎨' },
    { value: 'minimal', label: 'Minimal', emoji: '✨' }
  ]

  const colors = [
    { value: 'blue', label: 'Blue', color: 'bg-blue-500' },
    { value: 'green', label: 'Green', color: 'bg-green-500' },
    { value: 'purple', label: 'Purple', color: 'bg-purple-500' },
    { value: 'orange', label: 'Orange', color: 'bg-orange-500' },
    { value: 'dark', label: 'Dark', color: 'bg-gray-800' }
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <h1 className="text-4xl font-bold text-indigo-600">
            🎓 EduSlide AI
          </h1>
          <p className="text-gray-600 mt-2">
            AI-Powered Educational Slide Generator with Advanced Customization
          </p>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 py-12">
        <div className="bg-white rounded-lg shadow-lg p-8">
          {/* Tabs */}
          <div className="flex space-x-4 mb-8 border-b">
            <button
              onClick={() => setActiveTab('topic')}
              className={`pb-4 px-4 font-semibold ${
                activeTab === 'topic'
                  ? 'border-b-2 border-indigo-600 text-indigo-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Generate from Topic
            </button>
            <button
              onClick={() => setActiveTab('pdf')}
              className={`pb-4 px-4 font-semibold ${
                activeTab === 'pdf'
                  ? 'border-b-2 border-indigo-600 text-indigo-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Generate from PDF
            </button>
          </div>

          {/* Template Selection */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Choose Template
            </label>
            <div className="grid grid-cols-4 gap-3">
              {templates.map((t) => (
                <button
                  key={t.value}
                  onClick={() => setTemplate(t.value)}
                  className={`p-4 rounded-lg border-2 transition ${
                    template === t.value
                      ? 'border-indigo-600 bg-indigo-50'
                      : 'border-gray-200 hover:border-indigo-300'
                  }`}
                >
                  <div className="text-3xl mb-2">{t.emoji}</div>
                  <div className="text-sm font-semibold">{t.label}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Color Scheme */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Choose Color Scheme
            </label>
            <div className="flex space-x-3">
              {colors.map((c) => (
                <button
                  key={c.value}
                  onClick={() => setColorScheme(c.value)}
                  className={`flex-1 p-3 rounded-lg border-2 transition ${
                    colorScheme === c.value
                      ? 'border-indigo-600 ring-2 ring-indigo-200'
                      : 'border-gray-200 hover:border-indigo-300'
                  }`}
                >
                  <div className={`h-8 ${c.color} rounded mb-2`}></div>
                  <div className="text-sm font-semibold">{c.label}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Topic Form */}
          {activeTab === 'topic' && (
            <form onSubmit={handleTopicSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Topic *
                </label>
                <input
                  type="text"
                  value={topic}
                  onChange={(e: ChangeEvent<HTMLInputElement>) => setTopic(e.target.value)}
                  placeholder="e.g., Introduction to Machine Learning"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Number of Slides: {numSlides}
                </label>
                <input
                  type="range"
                  min="5"
                  max="20"
                  value={numSlides}
                  onChange={(e: ChangeEvent<HTMLInputElement>) => setNumSlides(Number(e.target.value))}
                  className="w-full"
                />
              </div>

              {/* Advanced Options */}
              <div>
                <button
                  type="button"
                  onClick={() => setShowAdvanced(!showAdvanced)}
                  className="text-indigo-600 hover:text-indigo-700 font-semibold flex items-center"
                >
                  {showAdvanced ? '▼' : '▶'} Advanced: Custom AI Prompt
                </button>
                
                {showAdvanced && (
                  <div className="mt-3">
                    <textarea
                      value={customPrompt}
                      onChange={(e: ChangeEvent<HTMLTextAreaElement>) => setCustomPrompt(e.target.value)}
                      placeholder="Optional: Customize how AI generates slides. e.g., 'Focus on practical examples and include code snippets for each concept.'"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 h-24"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      💡 Pro tip: Use custom prompts to control tone, focus, or specific requirements
                    </p>
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-indigo-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-indigo-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition"
              >
                {loading ? 'Generating...' : '🚀 Generate Presentation'}
              </button>
            </form>
          )}

          {/* PDF Form */}
          {activeTab === 'pdf' && (
            <form onSubmit={handlePdfSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Upload PDF *
                </label>
                <input
                  type="file"
                  accept=".pdf"
                  onChange={(e: ChangeEvent<HTMLInputElement>) => setFile(e.target.files?.[0] || null)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Slides per Chapter: {slidesPerChapter}
                </label>
                <input
                  type="range"
                  min="5"
                  max="15"
                  value={slidesPerChapter}
                  onChange={(e: ChangeEvent<HTMLInputElement>) => setSlidesPerChapter(Number(e.target.value))}
                  className="w-full"
                />
              </div>

              {/* Advanced Options */}
              <div>
                <button
                  type="button"
                  onClick={() => setShowAdvanced(!showAdvanced)}
                  className="text-indigo-600 hover:text-indigo-700 font-semibold flex items-center"
                >
                  {showAdvanced ? '▼' : '▶'} Advanced: Custom AI Prompt
                </button>
                
                {showAdvanced && (
                  <div className="mt-3">
                    <textarea
                      value={customPrompt}
                      onChange={(e: ChangeEvent<HTMLTextAreaElement>) => setCustomPrompt(e.target.value)}
                      placeholder="Optional: Customize how AI processes the PDF content"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 h-24"
                    />
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-indigo-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-indigo-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition"
              >
                {loading ? 'Processing...' : '📄 Generate from PDF'}
              </button>
            </form>
          )}

          {/* Loading State */}
          {loading && (
            <div className="mt-8 text-center">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
              <p className="mt-4 text-gray-600">Creating your presentation with {template} template and {colorScheme} colors...</p>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="mt-8 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
              <p className="font-semibold">Error:</p>
              <p>{error}</p>
            </div>
          )}

          {/* Success Result */}
          {result && (
            <div className="mt-8 bg-green-50 border border-green-200 rounded-lg p-6">
              <div className="flex items-start">
                <div className="flex-shrink-0">
                  <svg className="h-6 w-6 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div className="ml-3 flex-1">
                  <h3 className="text-lg font-semibold text-green-800">
                    Presentation Generated Successfully! 🎉
                  </h3>
                  <div className="mt-2 text-sm text-green-700 space-y-1">
                    <p>📁 Filename: <span className="font-mono">{result.filename}</span></p>
                    <p>📊 Total Slides: {result.slides_count || result.total_slides}</p>
                    <p>🎨 Template: <span className="font-semibold capitalize">{result.template}</span></p>
                    <p>🌈 Color: <span className="font-semibold capitalize">{result.color_scheme}</span></p>
                    {result.chapters_detected && (
                      <p>📚 Chapters Detected: {result.chapters_detected}</p>
                    )}
                  </div>
                  <button
                    onClick={handleDownload}
                    className="mt-4 bg-green-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-green-700 transition"
                  >
                    📥 Download Presentation
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="text-center py-8 text-gray-600">
        <p>Powered by Claude AI & FastAPI | 🏆 Built for Hackathon</p>
      </footer>
    </div>
  )
}