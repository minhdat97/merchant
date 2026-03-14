import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { AuthApi } from '@/state/auth/auth.api'
import { useAppDispatch } from '@/app/hooks'
import { setResetPasswordParams } from '@/state/auth/auth.slice'

export default function GuiOtpPage() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()

  const [username, setUsername] = useState('')
  const [otp, setOtp] = useState('')
  const [step, setStep] = useState<'send' | 'verify'>('send')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSendOtp = async () => {
    if (!username) {
      return
    }

    setLoading(true)
    setError(null)

    try {
      const response = await AuthApi.sendForgotPasswordOtp({ username })

      if (response.code !== 180000) {
        throw new Error(response.message || 'Gửi OTP thất bại')
      }

      setStep('verify')
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Gửi OTP thất bại')
    } finally {
      setLoading(false)
    }
  }

  const handleVerifyOtp = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!username || !otp) {
      return
    }

    setLoading(true)
    setError(null)

    try {
      const response = await AuthApi.verifyOTP({
        username,
        otp,
        type: 'FORGOT_PASSWORD',
      })

      if (response.code !== 184000) {
        throw new Error(response.message || 'Xác thực OTP thất bại')
      }

      dispatch(setResetPasswordParams({ username, otp }))
      navigate('/dat-lai-mat-khau/dat-lai')
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Xác thực OTP thất bại')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="w-full max-w-md rounded-xl border bg-card p-6 space-y-4 shadow-sm">
      <div className="space-y-1">
        <h1 className="text-xl font-semibold">Đặt lại mật khẩu</h1>
        <p className="text-sm text-muted-foreground">
          {step === 'send' ? 'Nhập email để nhận OTP.' : 'Nhập OTP đã nhận để tiếp tục.'}
        </p>
      </div>

      <form className="space-y-4" onSubmit={handleVerifyOtp}>
        <div className="space-y-2">
          <Label htmlFor="reset-username">Email</Label>
          <Input
            id="reset-username"
            type="email"
            value={username}
            onChange={event => setUsername(event.target.value)}
            disabled={step === 'verify'}
          />
        </div>

        {step === 'verify' ? (
          <div className="space-y-2">
            <Label htmlFor="reset-otp">OTP</Label>
            <Input id="reset-otp" value={otp} onChange={event => setOtp(event.target.value)} />
          </div>
        ) : null}

        {error ? <p className="text-sm text-destructive">{error}</p> : null}

        {step === 'send' ? (
          <Button className="w-full" type="button" disabled={!username || loading} onClick={handleSendOtp}>
            {loading ? 'Đang gửi...' : 'Gửi OTP'}
          </Button>
        ) : (
          <Button className="w-full" type="submit" disabled={!otp || loading}>
            {loading ? 'Đang xác thực...' : 'Xác thực OTP'}
          </Button>
        )}
      </form>

      <p className="text-sm text-center text-muted-foreground">
        <Link className="text-primary hover:underline" to="/dang-nhap">
          Quay lại đăng nhập
        </Link>
      </p>
    </div>
  )
}
