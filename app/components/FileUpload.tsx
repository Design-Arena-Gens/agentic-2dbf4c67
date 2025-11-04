'use client'

import { useState, useRef } from 'react'

interface FileUploadProps {
  onConvert: (file: File, format: 'json' | 'csv') => void
  isConverting: boolean
}

export default function FileUpload({ onConvert, isConverting }: FileUploadProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [selectedFormat, setSelectedFormat] = useState<'json' | 'csv'>('json')
  const [dragActive, setDragActive] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setSelectedFile(e.dataTransfer.files[0])
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0])
    }
  }

  const handleSubmit = () => {
    if (selectedFile) {
      onConvert(selectedFile, selectedFormat)
    }
  }

  const getFileIcon = () => {
    if (!selectedFile) return null
    const ext = selectedFile.name.split('.').pop()?.toLowerCase()

    switch(ext) {
      case 'pdf':
        return '📄'
      case 'doc':
      case 'docx':
        return '📝'
      case 'xls':
      case 'xlsx':
        return '📊'
      case 'txt':
        return '📃'
      default:
        return '📎'
    }
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="bg-white rounded-2xl shadow-xl p-8">
        <div
          className={`border-2 border-dashed rounded-xl p-12 text-center transition-colors ${
            dragActive
              ? 'border-primary bg-indigo-50'
              : 'border-gray-300 hover:border-primary'
          }`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            onChange={handleFileChange}
            accept=".pdf,.doc,.docx,.xls,.xlsx,.txt,.csv"
          />

          {!selectedFile ? (
            <>
              <div className="mb-4">
                <svg
                  className="mx-auto h-16 w-16 text-gray-400"
                  stroke="currentColor"
                  fill="none"
                  viewBox="0 0 48 48"
                  aria-hidden="true"
                >
                  <path
                    d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <p className="text-lg font-semibold text-gray-700 mb-2">
                Drop your file here or click to browse
              </p>
              <p className="text-sm text-gray-500 mb-4">
                Supports PDF, Word, Excel, TXT, and CSV files
              </p>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="bg-primary hover:bg-indigo-600 text-white font-semibold py-2 px-6 rounded-lg transition-colors"
              >
                Select File
              </button>
            </>
          ) : (
            <div className="space-y-4">
              <div className="text-6xl">{getFileIcon()}</div>
              <p className="text-lg font-semibold text-gray-700">
                {selectedFile.name}
              </p>
              <p className="text-sm text-gray-500">
                {(selectedFile.size / 1024).toFixed(2)} KB
              </p>
              <button
                onClick={() => {
                  setSelectedFile(null)
                  if (fileInputRef.current) fileInputRef.current.value = ''
                }}
                className="text-sm text-red-500 hover:text-red-700 font-medium"
              >
                Remove file
              </button>
            </div>
          )}
        </div>

        {selectedFile && (
          <div className="mt-8 space-y-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                Choose output format:
              </label>
              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={() => setSelectedFormat('json')}
                  className={`p-4 rounded-lg border-2 transition-all ${
                    selectedFormat === 'json'
                      ? 'border-primary bg-indigo-50 text-primary'
                      : 'border-gray-300 hover:border-gray-400 text-gray-700'
                  }`}
                >
                  <div className="text-3xl mb-2">{ }</div>
                  <div className="font-semibold">JSON</div>
                  <div className="text-xs opacity-70 mt-1">
                    JavaScript Object Notation
                  </div>
                </button>
                <button
                  onClick={() => setSelectedFormat('csv')}
                  className={`p-4 rounded-lg border-2 transition-all ${
                    selectedFormat === 'csv'
                      ? 'border-primary bg-indigo-50 text-primary'
                      : 'border-gray-300 hover:border-gray-400 text-gray-700'
                  }`}
                >
                  <div className="text-3xl mb-2">📊</div>
                  <div className="font-semibold">CSV</div>
                  <div className="text-xs opacity-70 mt-1">
                    Comma-Separated Values
                  </div>
                </button>
              </div>
            </div>

            <button
              onClick={handleSubmit}
              disabled={isConverting}
              className="w-full bg-gradient-to-r from-primary to-secondary hover:from-indigo-600 hover:to-purple-600 text-white font-semibold py-4 px-6 rounded-lg transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isConverting ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                      fill="none"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  Converting...
                </span>
              ) : (
                `Convert to ${selectedFormat.toUpperCase()}`
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
