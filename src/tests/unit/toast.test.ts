/// <reference types="jest" />
import { toast } from '../../lib/toast'

describe('toast API', () => {
  it('exposes success, error, and info helpers', () => {
    expect(typeof toast.success).toBe('function')
    expect(typeof toast.error).toBe('function')
    expect(typeof toast.info).toBe('function')
  })
})
