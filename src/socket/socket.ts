import { io, Socket } from 'socket.io-client'
import { EVENTS } from './socketEvents'

let socket: Socket | null = null

export function createSocket(url: string, token?: string) {
  console.log('[Socket] createSocket', { url, hasToken: !!token })
  
  if (socket && socket.connected) return socket

  const opts: any = {
    transports: ['websocket', 'polling'],
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 1000,
    forceNew: true,
    auth: {
      token,
    },
    query: {
      token,
    },
  }

  socket = io(url, opts)

  socket.on('connect', () => {
    console.debug('[Socket] connected', socket.id)
  })

  socket.on('disconnect', (reason) => {
    console.log('[Socket] disconnected', reason)
  })

  socket.on('connect_error', (err: any) => {
    try {
      console.error('[Socket] connect_error full:', err)
      console.error('[Socket] connect_error message:', err && err.message)
      if (err && err.data) console.error('[Socket] connect_error data:', err.data)
    } catch (e) {
      console.warn('[Socket] connect_error', err?.message || err)
    }
  })

  return socket
}

export function getSocket() {
  return socket
}

export function disconnectSocket() {
  try {
    if (socket) {
      socket.disconnect()
      socket = null
    }
  } catch (e) {
    console.error('Error disconnecting socket', e)
  }
}

export function joinFamilyRoom(familyId: string) {
  if (!socket || !familyId) return
  socket.emit(EVENTS.JOIN_FAMILY, { familyId })
}

export function on(event: string, handler: (...args: any[]) => void) {
  if (!socket) return
  socket.on(event, handler)
}

export function off(event: string, handler?: (...args: any[]) => void) {
  if (!socket) return
  if (handler) socket.off(event, handler)
  else socket.removeAllListeners(event)
}

export function once(event: string, handler: (...args: any[]) => void) {
  if (!socket) return
  socket.once(event, handler)
}

export default {
  createSocket,
  getSocket,
  disconnectSocket,
  joinFamilyRoom,
  on,
  off,
  once,
}
