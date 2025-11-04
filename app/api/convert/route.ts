import { NextRequest, NextResponse } from 'next/server'
import * as XLSX from 'xlsx'
import Papa from 'papaparse'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

async function convertPdfToText(buffer: Buffer): Promise<string> {
  try {
    const pdfParse = require('pdf-parse')
    const data = await pdfParse(buffer)
    return data.text
  } catch (error) {
    throw new Error('Failed to parse PDF')
  }
}

async function convertWordToText(buffer: Buffer): Promise<string> {
  try {
    const mammoth = require('mammoth')
    const result = await mammoth.extractRawText({ buffer })
    return result.value
  } catch (error) {
    throw new Error('Failed to parse Word document')
  }
}

function convertExcelToJson(buffer: Buffer): any[] {
  const workbook = XLSX.read(buffer, { type: 'buffer' })
  const sheetName = workbook.SheetNames[0]
  const sheet = workbook.Sheets[sheetName]
  return XLSX.utils.sheet_to_json(sheet)
}

function textToStructuredData(text: string): any[] {
  const lines = text.split('\n').filter(line => line.trim())

  if (lines.length === 0) {
    return [{ content: '' }]
  }

  return lines.map((line, index) => ({
    line: index + 1,
    content: line.trim()
  }))
}

function jsonToCsv(data: any[]): string {
  if (data.length === 0) {
    return ''
  }

  return Papa.unparse(data)
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File
    const format = formData.get('format') as 'json' | 'csv'

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }

    const buffer = Buffer.from(await file.arrayBuffer())
    const fileName = file.name.toLowerCase()
    let data: any

    if (fileName.endsWith('.pdf')) {
      const text = await convertPdfToText(buffer)
      data = textToStructuredData(text)
    } else if (fileName.endsWith('.docx') || fileName.endsWith('.doc')) {
      const text = await convertWordToText(buffer)
      data = textToStructuredData(text)
    } else if (fileName.endsWith('.xlsx') || fileName.endsWith('.xls')) {
      data = convertExcelToJson(buffer)
    } else if (fileName.endsWith('.txt')) {
      const text = buffer.toString('utf-8')
      data = textToStructuredData(text)
    } else if (fileName.endsWith('.csv')) {
      const text = buffer.toString('utf-8')
      const parsed = Papa.parse(text, { header: true })
      data = parsed.data
    } else {
      return NextResponse.json({ error: 'Unsupported file format' }, { status: 400 })
    }

    let result: any
    if (format === 'json') {
      result = data
    } else if (format === 'csv') {
      result = jsonToCsv(data)
    }

    return NextResponse.json({ data: result })
  } catch (error) {
    console.error('Conversion error:', error)
    return NextResponse.json(
      { error: 'Failed to convert file', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
