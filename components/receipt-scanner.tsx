"use client"

import { useState, useRef, useCallback } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Progress } from "@/components/ui/progress"
import { 
  Camera, Upload, FileImage, Loader2, Check, X, 
  Receipt, Sparkles, Edit2, AlertCircle
} from "lucide-react"
import { scanReceipt } from "@/lib/utils/local-ocr"

interface ScannedReceipt {
  merchant: string
  amount: number
  date: string
  category: string
  items?: string[]
  confidence: number
}

interface ReceiptScannerProps {
  userId: string
  onExpenseAdded: () => void
}

const CATEGORIES = [
  { value: 'food', label: '🍕 Food' },
  { value: 'food_delivery', label: '🛵 Food Delivery' },
  { value: 'groceries', label: '🥬 Groceries' },
  { value: 'transport', label: '🚕 Transport' },
  { value: 'shopping', label: '🛍️ Shopping' },
  { value: 'entertainment', label: '🎬 Entertainment' },
  { value: 'utilities', label: '💡 Utilities' },
  { value: 'medical', label: '🏥 Medical' },
  { value: 'personal', label: '✨ Personal Care' },
  { value: 'other', label: '📦 Other' },
]

export default function ReceiptScanner({ userId, onExpenseAdded }: ReceiptScannerProps) {
  const [isScanning, setIsScanning] = useState(false)
  const [scanProgress, setScanProgress] = useState(0)
  const [isSaving, setIsSaving] = useState(false)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [scannedData, setScannedData] = useState<ScannedReceipt | null>(null)
  const [editMode, setEditMode] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const cameraInputRef = useRef<HTMLInputElement>(null)

  // Handle file selection - uses LOCAL OCR (no API needed!)
  const handleFileSelect = useCallback(async (file: File) => {
    if (!file.type.startsWith('image/')) {
      setError('Please select an image file')
      return
    }

    setError(null)
    const imageUrl = URL.createObjectURL(file)
    setPreviewUrl(imageUrl)
    setIsScanning(true)
    setScanProgress(0)

    try {
      // Use LOCAL OCR with Tesseract.js (works offline, no API limits!)
      const result = await scanReceipt(imageUrl, (progress) => {
        setScanProgress(progress)
      })
      
      setScannedData({
        merchant: result.merchant || '',
        amount: result.amount || 0,
        date: result.date || new Date().toISOString().split('T')[0],
        category: result.category || 'other',
        items: result.items || [],
        confidence: result.confidence || 0.5
      })
      
      setEditMode(true)
    } catch (err) {
      console.error('OCR error:', err)
      setError('OCR processing failed. Please enter details manually.')
      setScannedData({
        merchant: '',
        amount: 0,
        date: new Date().toISOString().split('T')[0],
        category: 'other',
        confidence: 0
      })
      setEditMode(true)
    } finally {
      setIsScanning(false)
      setScanProgress(100)
    }
  }, [])

  // Extract data from filename as mock (replace with real OCR)
  const extractDataFromFilename = (filename: string): ScannedReceipt => {
    // Look for common patterns in filename
    const amountMatch = filename.match(/(\d+)/)?.[1]
    const amount = amountMatch ? parseInt(amountMatch) : Math.floor(Math.random() * 500) + 100

    const merchantPatterns: Record<string, string> = {
      'zomato': 'Zomato',
      'swiggy': 'Swiggy',
      'amazon': 'Amazon',
      'flipkart': 'Flipkart',
      'uber': 'Uber',
      'ola': 'Ola',
      'bigbasket': 'BigBasket',
    }

    let merchant = 'Unknown Merchant'
    let category = 'other'

    for (const [key, value] of Object.entries(merchantPatterns)) {
      if (filename.toLowerCase().includes(key)) {
        merchant = value
        if (['zomato', 'swiggy'].includes(key)) category = 'food_delivery'
        else if (['uber', 'ola'].includes(key)) category = 'transport'
        else if (['bigbasket'].includes(key)) category = 'groceries'
        else if (['amazon', 'flipkart'].includes(key)) category = 'shopping'
        break
      }
    }

    return {
      merchant,
      amount,
      date: new Date().toISOString().split('T')[0],
      category,
      confidence: 0.85
    }
  }

  // Handle file input change
  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) handleFileSelect(file)
  }

  // Handle drag and drop
  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    const file = e.dataTransfer.files?.[0]
    if (file) handleFileSelect(file)
  }, [handleFileSelect])

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
  }

  // Save expense
  const handleSave = async () => {
    if (!scannedData) return

    setIsSaving(true)
    try {
      const res = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          amount: scannedData.amount,
          category: scannedData.category,
          description: `Receipt from ${scannedData.merchant}`,
          merchant: scannedData.merchant,
          date: new Date(scannedData.date),
          type: 'expense'
        })
      })

      if (res.ok) {
        onExpenseAdded()
        resetState()
      } else {
        setError('Failed to save expense')
      }
    } catch (err) {
      setError('Failed to save expense')
    } finally {
      setIsSaving(false)
    }
  }

  const resetState = () => {
    setPreviewUrl(null)
    setScannedData(null)
    setEditMode(false)
    setError(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
    if (cameraInputRef.current) cameraInputRef.current.value = ''
  }

  const updateScannedData = (field: keyof ScannedReceipt, value: any) => {
    if (scannedData) {
      setScannedData({ ...scannedData, [field]: value })
    }
  }

  return (
    <Card className="bg-slate-800 border-slate-700">
      <CardHeader>
        <CardTitle className="text-white flex items-center gap-2">
          <Receipt className="w-5 h-5 text-violet-400" />
          Receipt Scanner
          <Badge className="ml-auto bg-violet-500/20 text-violet-300 text-xs">
            <Sparkles className="w-3 h-3 mr-1" />
            AI Powered
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Upload Area */}
        {!previewUrl && !scannedData && (
          <div
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            className="border-2 border-dashed border-slate-600 rounded-lg p-8 text-center hover:border-violet-500 transition cursor-pointer"
            onClick={() => fileInputRef.current?.click()}
          >
            <FileImage className="w-12 h-12 text-slate-500 mx-auto mb-4" />
            <p className="text-slate-300 mb-2">Drag & drop a receipt or click to upload</p>
            <p className="text-xs text-slate-500">Supports JPG, PNG, PDF</p>
            
            <div className="flex justify-center gap-3 mt-4">
              <Button 
                size="sm" 
                variant="outline" 
                className="border-slate-600"
                onClick={(e) => {
                  e.stopPropagation()
                  fileInputRef.current?.click()
                }}
              >
                <Upload className="w-4 h-4 mr-2" />
                Upload
              </Button>
              <Button 
                size="sm" 
                className="bg-violet-600 hover:bg-violet-700"
                onClick={(e) => {
                  e.stopPropagation()
                  cameraInputRef.current?.click()
                }}
              >
                <Camera className="w-4 h-4 mr-2" />
                Camera
              </Button>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileInputChange}
            />
            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={handleFileInputChange}
            />
          </div>
        )}

        {/* Scanning State */}
        {isScanning && (
          <div className="text-center py-8">
            <Loader2 className="w-12 h-12 text-violet-400 animate-spin mx-auto mb-4" />
            <p className="text-slate-300">Scanning receipt...</p>
            <p className="text-xs text-slate-500">Extracting merchant, amount, and date</p>
          </div>
        )}

        {/* Preview and Edit */}
        {previewUrl && scannedData && !isScanning && (
          <div className="space-y-4">
            {/* Image Preview */}
            <div className="relative">
              <img 
                src={previewUrl} 
                alt="Receipt" 
                className="w-full max-h-48 object-contain rounded-lg bg-slate-700"
              />
              <Button
                size="icon"
                variant="ghost"
                className="absolute top-2 right-2 bg-slate-800/80"
                onClick={resetState}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>

            {/* Confidence Badge */}
            <div className="flex items-center gap-2">
              <Badge className={`${scannedData.confidence > 0.8 ? 'bg-green-500/20 text-green-300' : 'bg-amber-500/20 text-amber-300'}`}>
                {Math.round(scannedData.confidence * 100)}% confident
              </Badge>
              {scannedData.confidence < 0.8 && (
                <span className="text-xs text-amber-400">Please verify details</span>
              )}
            </div>

            {/* Extracted Data Form */}
            <div className="space-y-3">
              <div>
                <Label className="text-slate-400 text-sm">Merchant</Label>
                <Input
                  value={scannedData.merchant}
                  onChange={(e) => updateScannedData('merchant', e.target.value)}
                  className="bg-slate-700 border-slate-600 text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-slate-400 text-sm">Amount (₹)</Label>
                  <Input
                    type="number"
                    value={scannedData.amount}
                    onChange={(e) => updateScannedData('amount', parseFloat(e.target.value))}
                    className="bg-slate-700 border-slate-600 text-white"
                  />
                </div>
                <div>
                  <Label className="text-slate-400 text-sm">Date</Label>
                  <Input
                    type="date"
                    value={scannedData.date}
                    onChange={(e) => updateScannedData('date', e.target.value)}
                    className="bg-slate-700 border-slate-600 text-white"
                  />
                </div>
              </div>

              <div>
                <Label className="text-slate-400 text-sm">Category</Label>
                <Select 
                  value={scannedData.category}
                  onValueChange={(value) => updateScannedData('category', value)}
                >
                  <SelectTrigger className="bg-slate-700 border-slate-600 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-700 border-slate-600">
                    {CATEGORIES.map((cat) => (
                      <SelectItem key={cat.value} value={cat.value}>
                        {cat.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Error Display */}
            {error && (
              <div className="p-3 bg-red-500/20 border border-red-500/50 rounded-lg flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-400" />
                <span className="text-sm text-red-300">{error}</span>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-3">
              <Button 
                className="flex-1 bg-green-600 hover:bg-green-700"
                onClick={handleSave}
                disabled={isSaving}
              >
                {isSaving ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <Check className="w-4 h-4 mr-2" />
                )}
                Save Expense
              </Button>
              <Button 
                variant="outline" 
                className="border-slate-600"
                onClick={resetState}
              >
                Cancel
              </Button>
            </div>
          </div>
        )}

        {/* Tips */}
        {!previewUrl && (
          <div className="text-xs text-slate-500 space-y-1">
            <p>💡 <strong>Tips for better scanning:</strong></p>
            <p>• Make sure the receipt is flat and well-lit</p>
            <p>• Include the total amount and merchant name</p>
            <p>• Works best with printed receipts</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
