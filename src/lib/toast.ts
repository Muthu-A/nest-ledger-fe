export type ToastType = 'success' | 'error' | 'info'

export type ToastOptions = {
  title: string
  description?: string
  duration?: number
}

export type ToastItem = ToastOptions & {
  id: number
  type: ToastType
}

let toastId = 0
let queue: ToastItem[] = []
const listeners = new Set<() => void>()

const notify = () => {
  listeners.forEach((listener) => listener())
}

export const dismissToast = (id: number) => {
  queue = queue.filter((toast) => toast.id !== id)
  notify()
}

const pushToast = (type: ToastType, options: ToastOptions) => {
  const id = ++toastId
  const duration = options.duration ?? 4000
  const item: ToastItem = {
    id,
    type,
    title: options.title,
    description: options.description,
    duration,
  }

  queue = [...queue, item]
  notify()

  if (duration > 0) {
    setTimeout(() => {
      dismissToast(id)
    }, duration)
  }

  return id
}

export const toast = {
  success: (title: string, description?: string, duration?: number) =>
    pushToast('success', { title, description, duration }),
  error: (title: string, description?: string, duration?: number) =>
    pushToast('error', { title, description, duration }),
  info: (title: string, description?: string, duration?: number) =>
    pushToast('info', { title, description, duration }),
}

export const getToastQueue = () => queue
export const subscribeToToasts = (listener: () => void) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
