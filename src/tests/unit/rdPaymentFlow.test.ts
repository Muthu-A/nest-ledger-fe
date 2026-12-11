/// <reference types="jest" />
// @ts-nocheck

const {
  buildRDAutoPayPayload,
  buildRDPaymentRequestHeaders,
  generateRDPaymentIdempotencyKey,
} = require('../../hooks/useRDPayments')

describe('RD payment idempotency handling', () => {
  test('first payment request contains Idempotency-Key', () => {
    const key = generateRDPaymentIdempotencyKey()

    expect(typeof key).toBe('string')
    expect(key.length).toBeGreaterThan(0)
    expect(buildRDPaymentRequestHeaders(key)).toEqual({ 'Idempotency-Key': key })
  })

  test('retry contains the same Idempotency-Key', () => {
    const key = generateRDPaymentIdempotencyKey()
    const firstAttempt = buildRDPaymentRequestHeaders(key)
    const secondAttempt = buildRDPaymentRequestHeaders(key)

    expect(firstAttempt['Idempotency-Key']).toBe(key)
    expect(secondAttempt['Idempotency-Key']).toBe(key)
    expect(firstAttempt['Idempotency-Key']).toBe(secondAttempt['Idempotency-Key'])
  })

  test('two separate payment operations use different keys', () => {
    const firstKey = generateRDPaymentIdempotencyKey()
    const secondKey = generateRDPaymentIdempotencyKey()

    expect(firstKey).not.toBe(secondKey)
    expect(firstKey).not.toEqual(secondKey)
  })

  test('network timeout retry keeps the original key stable', () => {
    const retryKey = generateRDPaymentIdempotencyKey()
    const createHeaders = () => buildRDPaymentRequestHeaders(retryKey)

    const attemptOne = createHeaders()
    const attemptTwo = createHeaders()

    expect(attemptOne['Idempotency-Key']).toBe(attemptTwo['Idempotency-Key'])
    expect(attemptOne['Idempotency-Key']).toBe(retryKey)
  })

  test('duplicate UI submission for one logical operation reuses the same key', () => {
    const logicalKey = generateRDPaymentIdempotencyKey()
    const duplicateSubmission1 = buildRDPaymentRequestHeaders(logicalKey)
    const duplicateSubmission2 = buildRDPaymentRequestHeaders(logicalKey)

    expect(duplicateSubmission1['Idempotency-Key']).toBe(logicalKey)
    expect(duplicateSubmission2['Idempotency-Key']).toBe(logicalKey)
    expect(duplicateSubmission1['Idempotency-Key']).toBe(duplicateSubmission2['Idempotency-Key'])
  })

  test('AutoPay configuration payload contains only the enabled flag', () => {
    const enablePayload = buildRDAutoPayPayload(true)
    const disablePayload = buildRDAutoPayPayload(false)

    expect(enablePayload).toEqual({ enabled: true })
    expect(disablePayload).toEqual({ enabled: false })
    expect(Object.keys(enablePayload)).toEqual(['enabled'])
    expect(Object.keys(disablePayload)).toEqual(['enabled'])
    expect(enablePayload).not.toHaveProperty('familyId')
    expect(enablePayload).not.toHaveProperty('paidDate')
    expect(enablePayload).not.toHaveProperty('amountPaid')
  })
})
