import { format, differenceInCalendarDays, parseISO, isValid } from 'date-fns'
import { sv } from 'date-fns/locale'
import { CURRENCIES } from './constants'


/**
 * Format currency in Swedish style
 * Ex: 45 000 kr
 */
export function formatCurrency(
  amount: number | null | undefined,
  currency: string = 'SEK'
): string {
  const curr = CURRENCIES.find(c => c.value === currency) ?? CURRENCIES[0]

  if (!amount || isNaN(amount)) {
    return `0 ${curr.symbol}`
  }

  return `${amount.toLocaleString('sv-SE')} ${curr.symbol}`
}

type DateInput = Date | string | null | undefined

export function formatDate(dateInput: DateInput): string {
  if (!dateInput) return '-'

  const date =
    dateInput instanceof Date
      ? dateInput
      : parseISO(dateInput)

  if (!isValid(date)) return '-'

  return format(date, 'd MMM', { locale: sv })
}

/**
 * Ex: 3 februari 2025
 */
export function formatDateLong(dateInput: DateInput): string {
  if (!dateInput) return '-'

  const date =
    dateInput instanceof Date
      ? dateInput
      : parseISO(dateInput)

  if (!isValid(date)) return '-'

  return format(date, 'd MMMM yyyy', { locale: sv })
}




export function daysUntil(dateInput: DateInput): number | null {
  if (!dateInput) return null

  const target =
    dateInput instanceof Date
      ? dateInput
      : parseISO(dateInput)

  if (!isValid(target)) return null

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  return differenceInCalendarDays(target, today)
}



export function generateId(): string {
  return crypto.randomUUID()
}
export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()

    reader.onload = () => {
      const result = reader.result
      if (typeof result !== 'string') {
        reject(new Error('Invalid file result'))
        return
      }
      resolve(result.split(',')[1])
    }

    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}
export function formatStatusLabel(status: any): string {
  switch (status) {
    case 'arkiverad':
      return 'Arkiverad'
    case 'väntar_betalning':
      return 'Väntar betalning'
    case 'under_produktion':
      return 'Under produktion'
    case 'aktiv':
      return 'Aktiv'
    default:
      return status
  }
}
