/* eslint-env jest */
import forge from 'node-forge'

import { canonicalizePayload, signPayload, verifyPayloadSignature } from '../gateway-signature'

describe('gateway-signature', () => {
  it('canonicalizes payload with stable key order', () => {
    const payload = {
      z: 1,
      a: {
        c: 2,
        b: 1,
      },
      list: [{ y: 2, x: 1 }],
    }

    expect(canonicalizePayload(payload)).toBe('{"a":{"b":1,"c":2},"list":[{"x":1,"y":2}],"z":1}')
  })

  it('signs and verifies payload', () => {
    const keys = forge.pki.rsa.generateKeyPair({ bits: 1024, e: 0x10001 })
    const privateKey = forge.pki.privateKeyToPem(keys.privateKey)
    const publicKey = forge.pki.publicKeyToPem(keys.publicKey)
    const payload = canonicalizePayload({ amount: 50000, merchantTxId: 'TXN-001' })

    const signature = signPayload(payload, privateKey)

    expect(verifyPayloadSignature(payload, signature, publicKey)).toBe(true)
    expect(verifyPayloadSignature(payload, signature, publicKey.replace('A', 'B'))).toBe(false)
  })
})
