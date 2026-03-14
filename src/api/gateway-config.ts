export interface GatewayRuntimeConfig {
  baseUrl: string
  partnerId: string
  merchantPrivateKey: string
  systemPublicKey: string
}

let cachedConfig: GatewayRuntimeConfig | null = null

const normalizePem = (rawPem: string) => {
  const trimmed = rawPem.trim()

  if (!trimmed) {
    return trimmed
  }

  const withNewlines = trimmed.replace(/\\n/g, '\n')

  if (withNewlines.includes('\n')) {
    return withNewlines
  }

  const matched = withNewlines.match(/^(-{5}BEGIN [^-]+-{5})(.+)(-{5}END [^-]+-{5})$/)

  if (!matched) {
    return withNewlines
  }

  const [, header, body, footer] = matched
  const chunks = body.match(/.{1,64}/g) ?? [body]

  return `${header}\n${chunks.join('\n')}\n${footer}`
}

const getEnvValue = (key: keyof GatewayRuntimeConfig): string => {
  switch (key) {
    case 'baseUrl':
      return String(process.env.REACT_APP_API_BASE_URL ?? '').trim()
    case 'partnerId':
      return String(process.env.REACT_APP_PARTNER_ID ?? '').trim()
    case 'merchantPrivateKey':
      return normalizePem(String(process.env.REACT_APP_MERCHANT_PRIVATE_KEY ?? ''))
    case 'systemPublicKey':
      return normalizePem(String(process.env.REACT_APP_SYSTEM_PUBLIC_KEY ?? ''))
    default:
      return ''
  }
}

const assertNonEmpty = (key: keyof GatewayRuntimeConfig, value: string) => {
  if (!value) {
    throw new Error(`[GatewayConfig] Missing required environment variable for ${key}`)
  }
}

export const getGatewayRuntimeConfig = (): GatewayRuntimeConfig => {
  if (cachedConfig) {
    return cachedConfig
  }

  const config: GatewayRuntimeConfig = {
    baseUrl: getEnvValue('baseUrl'),
    partnerId: getEnvValue('partnerId'),
    merchantPrivateKey: getEnvValue('merchantPrivateKey'),
    systemPublicKey: getEnvValue('systemPublicKey'),
  }

  assertNonEmpty('baseUrl', config.baseUrl)
  assertNonEmpty('partnerId', config.partnerId)
  assertNonEmpty('merchantPrivateKey', config.merchantPrivateKey)
  assertNonEmpty('systemPublicKey', config.systemPublicKey)

  cachedConfig = config

  return config
}

export const assertGatewayRuntimeConfig = () => {
  getGatewayRuntimeConfig()
}
