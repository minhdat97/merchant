import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { SHA256 } from 'crypto-js'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { AuthApi } from '@/state/auth/auth.api'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { clearResetPasswordParams, selectResetPasswordParams } from '@/state/auth/auth.slice'

export default function DatLaiMatKhauPage() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const resetParams = useAppSelector(selectResetPasswordParams)

  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (!resetParams) {
    return <Navigate to="/dat-lai-mat-khau/gui-otp" replace />
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!password || !confirmPassword) {
      return
    }

    if (password !== confirmPassword) {
      setError('Mật khẩu xác nhận không khớp')
      return
    }

    setLoading(true)
    setError(null)

    try {
      const response = await AuthApi.resetForgotPassword({
        username: resetParams.username,
        otp: resetParams.otp,
        password: SHA256(password).toString(),
      })

      if (response.code !== 183000) {
        throw new Error(response.message || 'Đặt lại mật khẩu thất bại')
      }

      dispatch(clearResetPasswordParams())
      navigate('/dang-nhap', { replace: true })
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Đặt lại mật khẩu thất bại')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="w-full max-w-md rounded-xl border bg-card p-6 space-y-4 shadow-sm">
      <div className="space-y-1">
        <h1 className="text-xl font-semibold">Tạo mật khẩu mới</h1>
        <p className="text-sm text-muted-foreground">Thiết lập mật khẩu mới cho tài khoản của bạn.</p>
      </div>

      <form className="space-y-4" onSubmit={handleSubmit}>
        <div className="space-y-2">
          <Label htmlFor="new-password">Mật khẩu mới</Label>
          <Input
            id="new-password"
            type="password"
            value={password}
            onChange={event => setPassword(event.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="confirm-password">Xác nhận mật khẩu</Label>
          <Input
            id="confirm-password"
            type="password"
            value={confirmPassword}
            onChange={event => setConfirmPassword(event.target.value)}
          />
        </div>

        {error ? <p className="text-sm text-destructive">{error}</p> : null}

        <Button className="w-full" type="submit" disabled={loading}>
          {loading ? 'Đang cập nhật...' : 'Cập nhật mật khẩu'}
        </Button>
      </form>

      <p className="text-sm text-center text-muted-foreground">
        <Link className="text-primary hover:underline" to="/dang-nhap">
          Quay lại đăng nhập
        </Link>
      </p>
    </div>
  )
}
