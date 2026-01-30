import type { ParsedDealData } from '@/components/deals/ai-upload/AIUploadWizard'

const SYSTEM_PROMPT = `Du är en expert på att extrahera deal-information från dokument.
Analysera texten och extrahera följande information om möjligt:

- brand: Företagets/varumärkets namn
- amount: Ersättningsbelopp (endast siffror)
- currency: Valuta (SEK, EUR, USD)
- type: Typ av deal (paid, gifted, commission, affiliate)
- platforms: Lista av plattformar (instagram, youtube, tiktok, twitch, twitter, other)
- deadline: Deadline i ISO-format (YYYY-MM-DD) eller null
- notes: Övrig relevant information
- deliverables: Lista av leverabler med description, platform, deadline

Svara ENDAST med valid JSON i detta format:
{
  "brand": "string",
  "amount": number,
  "currency": "SEK",
  "type": "paid",
  "platforms": ["instagram"],
  "deadline": "2025-02-01" | null,
  "notes": "string" | null,
  "deliverables": [
    { "description": "string", "platform": "instagram", "deadline": "2025-02-01" | null }
  ],
  "confidence": 0.0-1.0
}`

export async function parseFileWithAI(file: File): Promise<ParsedDealData> {
  const isImage = file.type.startsWith('image/')
  const isPdf = file.type === 'application/pdf'

  // Convert file to base64
  const base64 = await fileToBase64(file)

  // Build message content
  const content: any[] = []

  if (isImage) {
    content.push({
      type: 'image',
      source: {
        type: 'base64',
        media_type: file.type,
        data: base64
      }
    })
  } else if (isPdf) {
    content.push({
      type: 'document',
      source: {
        type: 'base64',
        media_type: 'application/pdf',
        data: base64
      }
    })
  }

  content.push({
    type: 'text',
    text: 'Extrahera deal-information från detta dokument.'
  })

  // Call Claude API
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': process.env.ANTHROPIC_API_KEY!,
      'anthropic-version': '2023-06-01'
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 2000,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: 'user',
          content
        }
      ]
    })
  })

  if (!response.ok) {
    throw new Error('AI request failed')
  }

  const data = await response.json()
  const text = data.content?.[0]?.text || ''

  // Parse JSON from response
  const jsonMatch = text.match(/\{[\s\S]*\}/)
  if (!jsonMatch) {
    throw new Error('Could not parse AI response')
  }

  const parsed = JSON.parse(jsonMatch[0]) as ParsedDealData

  // Validate and set defaults
  return {
    brand: parsed.brand || '',
    amount: parsed.amount || 0,
    currency: parsed.currency || 'SEK',
    type: parsed.type || 'paid',
    platforms: parsed.platforms || ['instagram'],
    deadline: parsed.deadline || null,
    notes: parsed.notes || null,
    deliverables: parsed.deliverables || [],
    confidence: parsed.confidence || 0.5,
    rawText: text
  }
}

/* Helper */
function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const result = reader.result as string
      resolve(result.split(',')[1])
    }
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}