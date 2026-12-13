export class ApiError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

export async function api<T>(path: string, body?: unknown): Promise<T> {
  const res = await fetch(`/api/${path}`, {
    method: body === undefined ? 'GET' : 'POST',
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
    credentials: 'same-origin',
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new ApiError(data.error ?? 'Something went wrong. Please try again.', res.status)
  }
  return data as T
}

export const fetcher = <T>(path: string) => api<T>(path)

export type ServiceType = 'domestic' | 'international' | 'ecommerce' | 'cargo'
export type ShipmentStatus =
  | 'booked'
  | 'picked_up'
  | 'in_transit'
  | 'at_hub'
  | 'out_for_delivery'
  | 'delivered'
  | 'on_hold'
  | 'returned'

export const SERVICE_LABELS: Record<ServiceType, string> = {
  domestic: 'Domestic courier',
  international: 'International courier',
  ecommerce: 'E-commerce delivery',
  cargo: 'Cargo & freight',
}

export const STATUS_LABELS: Record<ShipmentStatus, string> = {
  booked: 'Booked',
  picked_up: 'Picked up',
  in_transit: 'In transit',
  at_hub: 'At hub',
  out_for_delivery: 'Out for delivery',
  delivered: 'Delivered',
  on_hold: 'On hold',
  returned: 'Returned',
}

export interface TrackingEvent {
  status: ShipmentStatus
  location: string
  note: string | null
  at: string
}

export interface TrackingResult {
  shipment: {
    trackingNumber: string
    serviceType: ServiceType
    receiver: string
    origin: string
    destination: string
    weightKg: number
    pieces: number
    status: ShipmentStatus
    expectedDelivery: string | null
    bookedAt: string
    updatedAt: string
  }
  events: TrackingEvent[]
}

export interface Admin {
  id: number
  name: string
  email: string
}

export interface AdminShipment {
  id: number
  trackingNumber: string
  serviceType: ServiceType
  senderName: string
  senderPhone: string
  receiverName: string
  receiverPhone: string
  origin: string
  destination: string
  weightKg: number
  pieces: number
  status: ShipmentStatus
  expectedDelivery: string | null
  createdAt: string
  updatedAt: string
}

export interface QuoteRequest {
  id: number
  name: string
  phone: string
  email: string | null
  serviceType: ServiceType
  origin: string
  destination: string
  weightKg: number
  details: string | null
  status: 'new' | 'contacted' | 'closed'
  createdAt: string
}

export interface ContactMessage {
  id: number
  name: string
  phone: string | null
  email: string | null
  message: string
  isRead: boolean
  createdAt: string
}

export function formatDateTime(value: string) {
  const date = new Date(value.replace(' ', 'T') + '+05:45')
  return date.toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Kathmandu',
  })
}

export function formatDate(value: string) {
  return new Date(value + 'T00:00:00').toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

/** Reads a form into a plain object, converting empty strings to undefined. */
export function formToObject(form: HTMLFormElement) {
  const out: Record<string, string> = {}
  new FormData(form).forEach((value, key) => {
    if (typeof value === 'string' && value.trim() !== '') out[key] = value.trim()
  })
  return out
}
