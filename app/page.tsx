'use client'

import { useState } from 'react'
import FileUpload from './components/FileUpload'
import ConversionResult from './components/ConversionResult'

export default function Home() {
  const [convertedData, setConvertedData] = useState<any>(null)
  const [outputFormat, setOutputFormat] = useState<'json' | 'csv' | null>(null)
  const [fileName, setFileName] = useState<string>('')
  const [isConverting, setIsConverting] = useState(false)

  const handleConversion = async (file: File, format: 'json' | 'csv') => {
    setIsConverting(true)
    setFileName(file.name)
    setOutputFormat(format)

    const formData = new FormData()
    formData.append('file', file)
    formData.append('format', format)

    try {
      const response = await fetch('/api/convert', {
        method: 'POST',
        body: formData,
      })

      if (!response.ok) {
        throw new Error('Conversion failed')
      }

      const result = await response.json()
      setConvertedData(result.data)
    } catch (error) {
      console.error('Error converting file:', error)
      alert('Failed to convert file. Please try again.')
      setConvertedData(null)
    } finally {
      setIsConverting(false)
    }
  }

  const handleReset = () => {
    setConvertedData(null)
    setOutputFormat(null)
    setFileName('')
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      <div className="container mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-gray-900 mb-4">
            Doc<span className="text-primary">Converter</span>
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Convert your documents to JSON or CSV instantly. Support for PDF, Word, Excel, and text files.
          </p>
        </div>

        {!convertedData ? (
          <FileUpload onConvert={handleConversion} isConverting={isConverting} />
        ) : (
          <ConversionResult
            data={convertedData}
            format={outputFormat!}
            fileName={fileName}
            onReset={handleReset}
          />
        )}

        <div className="mt-16 text-center">
          <div className="inline-flex items-center gap-8 text-sm text-gray-600">
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span>PDF Support</span>
            </div>
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span>Word Documents</span>
            </div>
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span>Excel Files</span>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
