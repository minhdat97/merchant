import forge from 'node-forge'

const isPlainObject = (value: unknown): value is Record<string, unknown> => {
  if (typeof value !== 'object' || value === null) {
    return false
  }

  const proto = Object.getPrototypeOf(value)
  return proto === Object.prototype || proto === null
}

const normalizeCanonicalValue = (value: unknown): unknown => {
  if (value === undefined) {
    return undefined
  }

  if (value === null || typeof value !== 'object') {
    return value
  }

  if (value instanceof Date) {
    return value.toISOString()
  }

  if (Array.isArray(value)) {
    return value.map(normalizeCanonicalValue)
  }

  if (!isPlainObject(value)) {
    return value
  }

  return Object.keys(value)
    .sort((a, b) => a.localeCompare(b))
    .reduce<Record<string, unknown>>((result, key) => {
      const normalized = normalizeCanonicalValue(value[key])
      if (normalized !== undefined) {
        result[key] = normalized
      }
      return result
    }, {})
}

export const canonicalizePayload = (payload: unknown): string => {
  const normalized = normalizeCanonicalValue(payload ?? {})
  return JSON.stringify(normalized)
}

export const signPayload = (canonicalPayload: string, merchantPrivateKeyPem: string): string => {
  const privateKey = forge.pki.privateKeyFromPem(merchantPrivateKeyPem)
  const digest = forge.md.sha256.create()
  digest.update(canonicalPayload, 'utf8')
  const signed = privateKey.sign(digest)
  return forge.util.encode64(signed)
}

export const verifyPayloadSignature = (
  payload: string,
  signatureBase64: string,
  systemPublicKeyPem: string,
): boolean => {
  try {
    const publicKey = forge.pki.publicKeyFromPem(systemPublicKeyPem)
    const digest = forge.md.sha256.create()
    digest.update(payload, 'utf8')
    const signatureBytes = forge.util.decode64(signatureBase64)

    return publicKey.verify(digest.digest().bytes(), signatureBytes)
  } catch {
    return false
  }
}
