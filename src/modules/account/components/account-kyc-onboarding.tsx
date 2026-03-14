import { useEffect, useMemo, useState } from 'react'
import { BadgeCheck, ShieldAlert, ShieldQuestion, ShieldX } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { KYCPayload, KYCStatus } from '@/state/auth/auth.types'

interface AccountKycOnboardingProps {
  status: KYCStatus
  loading: boolean
  error?: string | null
  defaultMerchantName?: string
  defaultContactName?: string
  defaultPhone?: string
  defaultSettlementMails?: string
  onSubmit: (payload: KYCPayload) => void
}

const FILE_SIZE_LIMIT_BYTES = 10 * 1024 * 1024
const BUSINESS_LICENSE_TYPES = ['image/jpeg', 'image/png', 'application/pdf']
const REPRESENTATIVE_ID_TYPES = ['image/jpeg', 'image/png']

const validateFileByRule = (
  file: File | null,
  acceptedMime: string[],
  requiredError: string,
  invalidTypeError: string,
  maxSizeError: string,
) => {
  if (!file) {
    return requiredError
  }

  if (!acceptedMime.includes(file.type)) {
    return invalidTypeError
  }

  if (file.size > FILE_SIZE_LIMIT_BYTES) {
    return maxSizeError
  }

  return null
}

const resolveStatusUi = (status: KYCStatus) => {
  switch (status) {
    case 'verified':
      return { icon: BadgeCheck, badgeVariant: 'default' as const, badgeKey: 'accountKyc.status.verified' }
    case 'pending':
      return { icon: ShieldQuestion, badgeVariant: 'secondary' as const, badgeKey: 'accountKyc.status.pending' }
    case 'required':
      return { icon: ShieldX, badgeVariant: 'destructive' as const, badgeKey: 'accountKyc.status.required' }
    default:
      return { icon: ShieldAlert, badgeVariant: 'secondary' as const, badgeKey: 'accountKyc.status.unknown' }
  }
}

export function AccountKycOnboarding({
  status,
  loading,
  error,
  defaultMerchantName = '',
  defaultContactName = '',
  defaultPhone = '',
  defaultSettlementMails = '',
  onSubmit,
}: AccountKycOnboardingProps) {
  const { t } = useTranslation()
  const [merchantName, setMerchantName] = useState(defaultMerchantName)
  const [contactName, setContactName] = useState(defaultContactName)
  const [phone, setPhone] = useState(defaultPhone)
  const [settlementMails, setSettlementMails] = useState(defaultSettlementMails)
  const [comDocId, setComDocId] = useState<File | null>(null)
  const [ccid1, setCcid1] = useState<File | null>(null)
  const [ccid2, setCcid2] = useState<File | null>(null)
  const [localError, setLocalError] = useState<string | null>(null)
  const [localSuccess, setLocalSuccess] = useState<string | null>(null)

  useEffect(() => setMerchantName(defaultMerchantName), [defaultMerchantName])
  useEffect(() => setContactName(defaultContactName), [defaultContactName])
  useEffect(() => setPhone(defaultPhone), [defaultPhone])
  useEffect(() => setSettlementMails(defaultSettlementMails), [defaultSettlementMails])

  const statusUi = useMemo(() => resolveStatusUi(status), [status])
  const StatusIcon = statusUi.icon
  const formVisible = status !== 'verified'

  const handleSubmit = () => {
    setLocalError(null)
    setLocalSuccess(null)

    if (!merchantName.trim() || !contactName.trim() || !phone.trim() || !settlementMails.trim()) {
      setLocalError(t('accountKyc.validation.requiredFields'))
      return
    }

    const comDocError = validateFileByRule(
      comDocId,
      BUSINESS_LICENSE_TYPES,
      t('accountKyc.validation.requiredBusinessDoc'),
      t('accountKyc.validation.invalidFileType'),
      t('accountKyc.validation.fileSizeLimit'),
    )
    if (comDocError) {
      setLocalError(comDocError)
      return
    }

    const ccid1Error = validateFileByRule(
      ccid1,
      REPRESENTATIVE_ID_TYPES,
      t('accountKyc.validation.requiredIdFront'),
      t('accountKyc.validation.invalidFileType'),
      t('accountKyc.validation.fileSizeLimit'),
    )
    if (ccid1Error) {
      setLocalError(ccid1Error)
      return
    }

    const ccid2Error = validateFileByRule(
      ccid2,
      REPRESENTATIVE_ID_TYPES,
      t('accountKyc.validation.requiredIdBack'),
      t('accountKyc.validation.invalidFileType'),
      t('accountKyc.validation.fileSizeLimit'),
    )
    if (ccid2Error) {
      setLocalError(ccid2Error)
      return
    }

    onSubmit({
      merchantName: merchantName.trim(),
      contactName: contactName.trim(),
      phone: phone.trim(),
      settlementMails: settlementMails.trim(),
      comDocId: comDocId as File,
      ccid1: ccid1 as File,
      ccid2: ccid2 as File,
      onSuccess: () => setLocalSuccess(t('accountKyc.submitSuccess')),
    })
  }

  return (
    <Card className="border-dashed border-2">
      <CardHeader className="space-y-3">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-lg bg-muted">
            <StatusIcon className="size-5" />
          </div>
          <div className="space-y-1">
            <CardTitle>{t('accountKyc.title')}</CardTitle>
            <p className="text-sm text-muted-foreground">{t('accountKyc.description')}</p>
          </div>
          <Badge className="ml-auto" variant={statusUi.badgeVariant}>
            {t(statusUi.badgeKey)}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {formVisible ? (
          <div className="grid gap-3 md:grid-cols-2">
            <Field label={t('accountKyc.fields.merchantName')} required value={merchantName} onChange={setMerchantName} />
            <Field label={t('accountKyc.fields.contactName')} required value={contactName} onChange={setContactName} />
            <Field label={t('accountKyc.fields.phone')} required value={phone} onChange={setPhone} />
            <Field
              label={t('accountKyc.fields.settlementMails')}
              required
              value={settlementMails}
              onChange={setSettlementMails}
            />

            <FileField
              label={t('accountKyc.fields.businessDoc')}
              required
              accept=".jpg,.jpeg,.png,.pdf"
              hint={t('accountKyc.fileHints.businessDoc')}
              fileName={comDocId?.name}
              onChange={setComDocId}
            />
            <FileField
              label={t('accountKyc.fields.idFront')}
              required
              accept=".jpg,.jpeg,.png"
              hint={t('accountKyc.fileHints.idCard')}
              fileName={ccid1?.name}
              onChange={setCcid1}
            />
            <FileField
              label={t('accountKyc.fields.idBack')}
              required
              accept=".jpg,.jpeg,.png"
              hint={t('accountKyc.fileHints.idCard')}
              fileName={ccid2?.name}
              onChange={setCcid2}
            />
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">{t('accountKyc.verifiedNote')}</p>
        )}

        {localError || error ? <p className="text-sm text-destructive">{localError || error}</p> : null}
        {localSuccess ? <p className="text-sm text-emerald-600">{localSuccess}</p> : null}

        {formVisible ? (
          <div className="flex justify-end">
            <Button onClick={handleSubmit} disabled={loading}>
              {loading ? t('accountKyc.submitting') : t('accountKyc.submit')}
            </Button>
          </div>
        ) : null}
      </CardContent>
    </Card>
  )
}

function Field({
  label,
  value,
  onChange,
  required = false,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  required?: boolean
}) {
  return (
    <div className="space-y-2">
      <Label>
        {label}
        {required ? <span className="ml-1 text-destructive">*</span> : null}
      </Label>
      <Input value={value} onChange={event => onChange(event.target.value)} />
    </div>
  )
}

function FileField({
  label,
  required = false,
  accept,
  hint,
  fileName,
  onChange,
}: {
  label: string
  required?: boolean
  accept: string
  hint: string
  fileName?: string
  onChange: (file: File | null) => void
}) {
  return (
    <div className="space-y-2">
      <Label>
        {label}
        {required ? <span className="ml-1 text-destructive">*</span> : null}
      </Label>
      <Input type="file" accept={accept} onChange={event => onChange(event.target.files?.[0] || null)} />
      <p className="text-xs text-muted-foreground">{hint}</p>
      {fileName ? <p className="text-xs truncate">{fileName}</p> : null}
    </div>
  )
}
