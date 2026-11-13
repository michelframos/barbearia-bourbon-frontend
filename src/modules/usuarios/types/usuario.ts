export type Usuario = {
  id: number
  id_empresa: number
  name: string
  email: string
  perfil: string
  created_at?: string
  updated_at?: string
}

export type UsuarioPayload = {
  name: string
  email: string
  password?: string
  password_confirmation?: string
}
