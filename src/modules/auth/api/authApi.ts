import { httpClient } from '@/shared/api/httpClient'
import type {
  ForgotPasswordPayload,
  ForgotPasswordResponse,
  LoginPayload,
  LoginResponse,
  MeResponse,
  ResetPasswordPayload,
  ResetPasswordResponse,
} from '@/modules/auth/types/auth'

export const authApi = {
  login(payload: LoginPayload) {
    return httpClient<LoginResponse>('/auth/login', {
      method: 'POST',
      body: { ...payload, device_name: payload.device_name ?? 'web' },
      auth: false,
    })
  },

  me() {
    return httpClient<MeResponse>('/auth/me')
  },

  logout() {
    return httpClient<{ message: string }>('/auth/logout', {
      method: 'POST',
    })
  },

  forgotPassword(payload: ForgotPasswordPayload) {
    return httpClient<ForgotPasswordResponse>('/auth/forgot-password', {
      method: 'POST',
      body: payload,
      auth: false,
    })
  },

  resetPassword(payload: ResetPasswordPayload) {
    return httpClient<ResetPasswordResponse>('/auth/reset-password', {
      method: 'POST',
      body: payload,
      auth: false,
    })
  },
}
