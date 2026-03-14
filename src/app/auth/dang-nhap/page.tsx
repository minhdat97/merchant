import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { SHA256 } from 'crypto-js'

import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { authSagaAction } from '@/state/auth/auth.saga'
import { selectAuthError, selectAuthLoading } from '@/state/auth/auth.slice'

export default function DangNhapPage() {
  const dispatch = useAppDispatch()
  const loading = useAppSelector(selectAuthLoading)
  const error = useAppSelector(selectAuthError)

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!username || !password) {
      return
    }

    dispatch(
      authSagaAction.login({
        username,
        password: SHA256(password).toString(),
      }),
    )
  }

  return (
    <div className="w-full max-w-md rounded-xl border bg-card p-6 space-y-4 shadow-sm">
      <div className="space-y-1">
        <h1 className="text-xl font-semibold">Đăng nhập merchant</h1>
        <p className="text-sm text-muted-foreground">Sử dụng tài khoản merchant để truy cập hệ thống.</p>
      </div>

      <form className="space-y-4" onSubmit={handleSubmit}>
        <div className="space-y-2">
          <Label htmlFor="username">Email / Tên đăng nhập</Label>
          <Input id="username" value={username} onChange={event => setUsername(event.target.value)} />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Mật khẩu</Label>
            <Link className="text-xs text-primary hover:underline" to="/dat-lai-mat-khau/gui-otp">
              Quên mật khẩu?
            </Link>
          </div>
          <Input
            id="password"
            type="password"
            value={password}
            onChange={event => setPassword(event.target.value)}
          />
        </div>

        {error ? <p className="text-sm text-destructive">{error}</p> : null}

        <Button className="w-full" type="submit" disabled={loading}>
          {loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
        </Button>
      </form>

      <p className="text-sm text-center text-muted-foreground">
        Chưa có tài khoản?{' '}
        <Link className="text-primary hover:underline" to="/dang-ky">
          Đăng ký
        </Link>
      </p>
    </div>
  )
}
