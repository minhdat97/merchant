import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { SHA256 } from 'crypto-js'

import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { authSagaAction } from '@/state/auth/auth.saga'
import { selectAuthError, selectAuthLoading, selectIsSendingOTP } from '@/state/auth/auth.slice'

export default function DangKyPage() {
  const dispatch = useAppDispatch()
  const loading = useAppSelector(selectAuthLoading)
  const sendingOtp = useAppSelector(selectIsSendingOTP)
  const error = useAppSelector(selectAuthError)

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [otp, setOtp] = useState('')

  const handleSendOtp = () => {
    if (!username) {
      return
    }

    dispatch(
      authSagaAction.sendRegisterOtp({
        username,
      }),
    )
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!username || !password || !otp) {
      return
    }

    dispatch(
      authSagaAction.register({
        username,
        password: SHA256(password).toString(),
        otp,
      }),
    )
  }

  return (
    <div className="w-full max-w-md rounded-xl border bg-card p-6 space-y-4 shadow-sm">
      <div className="space-y-1">
        <h1 className="text-xl font-semibold">Đăng ký merchant</h1>
        <p className="text-sm text-muted-foreground">Nhập email và OTP để tạo tài khoản merchant.</p>
      </div>

      <form className="space-y-4" onSubmit={handleSubmit}>
        <div className="space-y-2">
          <Label htmlFor="register-username">Email</Label>
          <Input
            id="register-username"
            type="email"
            value={username}
            onChange={event => setUsername(event.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="register-password">Mật khẩu</Label>
          <Input
            id="register-password"
            type="password"
            value={password}
            onChange={event => setPassword(event.target.value)}
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-3">
            <Label htmlFor="register-otp">OTP</Label>
            <Button type="button" variant="outline" size="sm" onClick={handleSendOtp} disabled={!username || sendingOtp}>
              {sendingOtp ? 'Đang gửi...' : 'Gửi OTP'}
            </Button>
          </div>
          <Input id="register-otp" value={otp} onChange={event => setOtp(event.target.value)} />
        </div>

        {error ? <p className="text-sm text-destructive">{error}</p> : null}

        <Button className="w-full" type="submit" disabled={loading}>
          {loading ? 'Đang đăng ký...' : 'Đăng ký'}
        </Button>
      </form>

      <p className="text-sm text-center text-muted-foreground">
        Đã có tài khoản?{' '}
        <Link className="text-primary hover:underline" to="/dang-nhap">
          Đăng nhập
        </Link>
      </p>
    </div>
  )
}
