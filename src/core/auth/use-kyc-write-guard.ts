import { useMemo } from 'react'

import { useAppSelector } from '@/app/hooks'
import { selectCanWrite, selectKycStatus } from '@/state/auth/auth.slice'

const KYC_WRITE_BLOCK_MESSAGES = {
  unknown: null,
  required: 'Bạn cần hoàn tất KYC trước khi thực hiện thao tác tạo/cập nhật.',
  pending: 'KYC đang chờ duyệt hoặc đồng bộ. Tạm thời chỉ cho phép xem dữ liệu.',
  verified: null,
} as const

export function useKycWriteGuard() {
  const canWrite = useAppSelector(selectCanWrite)
  const kycStatus = useAppSelector(selectKycStatus)

  const writeBlockedReason = useMemo(() => {
    if (canWrite) {
      return null
    }

    return KYC_WRITE_BLOCK_MESSAGES[kycStatus]
  }, [canWrite, kycStatus])

  const guardWrite = (onAllowed: () => void) => {
    if (!canWrite) {
      return false
    }

    onAllowed()
    return true
  }

  return {
    canWrite,
    kycStatus,
    writeBlockedReason,
    guardWrite,
  }
}
