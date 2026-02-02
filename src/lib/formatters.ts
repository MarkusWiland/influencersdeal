import { format, differenceInCalendarDays, parseISO, isValid } from 'date-fns'
import { sv } from 'date-fns/locale'

import { CURRENCIES, Currency } from '@/lib/constants'
import { DealStatus } from '@/generated/prisma'
import { DEAL_STATUS_LABELS } from './status-label'

export function formatCurrency(
  amount: number | null | undefined,
  currency: Currency
): string {
  const value = typeof amount === 'number' && !isNaN(amount) ? amount : 0

  const currencyCode =
    CURRENCIES.includes(currency) ? currency : CURRENCIES[0]
console.log("currencyCode", currencyCode)
  return new Intl.NumberFormat('sv-SE', {
    style: 'currency',
    currency: currencyCode,
    maximumFractionDigits: 0
  }).format(value)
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
export function formatStatusLabel(status: DealStatus): string {
  return DEAL_STATUS_LABELS[status]
}   
