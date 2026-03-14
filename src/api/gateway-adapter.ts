import { gatewayClient } from '@/api/gateway-client'
import type { GatewayResponse } from '@/types/gateway-api'

export interface GatewayDynamicQrCreatePayload {
  merchantTxId: string
  amount: number
  description?: string
  expiresIn?: number
  callbackUrl?: string
  storeId?: string
}

export interface GatewayDynamicQrRefundPayload {
  originalGatewayTxId: string
  merchantRefundTxId: string
  amount?: number
  description?: string
}

export interface GatewayStoreCreatePayload {
  storeName: string
  address?: string
}

export interface GatewayVaCreatePayload {
  accountName: string
  callbackUrl?: string
}

export interface GatewayVaInquiryPayload {
  gatewayVaId: string
}

export interface GatewayVaClosePayload {
  gatewayVaId: string
}

export interface GatewayTransferSinglePayload {
  merchantTxId: string
  bankCode: string
  accountNumber: string
  accountName: string
  amount: number
  description?: string
  callbackUrl?: string
}

export interface GatewayTransferInquiryPayload {
  merchantTxId?: string
  gatewayTxId?: string
}

export interface GatewayTransactionInquiryPayload {
  merchantTxId?: string
  gatewayTxId?: string
}

const postGateway = async <TData, TPayload = Record<string, unknown>>(
  path: string,
  payload: TPayload,
): Promise<GatewayResponse<TData>> => {
  const response = await gatewayClient.post<GatewayResponse<TData>>(path, payload)
  return response.data
}

export const GatewayApiAdapter = {
  createDynamicQr: (payload: GatewayDynamicQrCreatePayload) =>
    postGateway('/api/v1/qr/dynamic/create', payload),
  refundDynamicQr: (payload: GatewayDynamicQrRefundPayload) =>
    postGateway('/api/v1/qr/dynamic/refund', payload),
  createStore: (payload: GatewayStoreCreatePayload) =>
    postGateway('/api/v1/qr/store/create', payload),

  createVirtualAccount: (payload: GatewayVaCreatePayload) =>
    postGateway('/api/v1/va/create', payload),
  inquiryVirtualAccount: (payload: GatewayVaInquiryPayload) =>
    postGateway('/api/v1/va/inquiry', payload),
  closeVirtualAccount: (payload: GatewayVaClosePayload) =>
    postGateway('/api/v1/va/close', payload),

  getTransferBalance: () => postGateway('/api/v1/transfer/balance', {}),
  createSingleTransfer: (payload: GatewayTransferSinglePayload) =>
    postGateway('/api/v1/transfer/single', payload),
  inquirySingleTransfer: (payload: GatewayTransferInquiryPayload) =>
    postGateway('/api/v1/transfer/single/inquiry', payload),

  inquiryTransaction: (payload: GatewayTransactionInquiryPayload) =>
    postGateway('/api/v1/transaction/inquiry', payload),
}
