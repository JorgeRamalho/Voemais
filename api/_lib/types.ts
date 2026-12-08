export type UserStatus = 'active' | 'pending' | 'inactive'

export type Endereco = {
  cep: string
  logradouro: string
  numero: string
  complemento: string
  bairro: string
  cidade: string
  estado: string
}

export type UserRecord = {
  id: string
  matricula: string
  nome: string
  sobrenome: string
  email: string
  telefone: string
  cpf: string
  dataNascimento: string
  genero: string
  endereco: Endereco
  tipoSanguineo: string
  emergenciaContato: string
  emergenciaTelefone: string
  dataCadastro: string
  ultimaAtualizacao?: string
  plano: string
  status: UserStatus
  termosAceitos: boolean
}

export type RegisterBody = {
  nome: string
  sobrenome: string
  email: string
  telefone: string
  cpf: string
  dataNascimento: string
  genero: string
  senha: string
  cep: string
  logradouro: string
  numero: string
  complemento: string
  bairro: string
  cidade: string
  estado: string
  tipoSanguineo: string
  emergenciaContato: string
  emergenciaTelefone: string
  plano: string
  termos: boolean
}

export type LoginBody = {
  email: string
  senha: string
}

export type GoogleSignupBody = {
  sub: string
  nome: string
  sobrenome: string
  email: string
}

export type ProfileEditBody = {
  telefone: string
  endereco: Endereco
  plano: string
}

export type StoredUserRow = {
  id: string
  matricula: string
  email: string
  senha_hash: string
  nome: string
  sobrenome: string
  telefone: string
  cpf: string
  data_nascimento: string
  genero: string
  endereco: Endereco
  tipo_sanguineo: string
  emergencia_contato: string
  emergencia_telefone: string
  data_cadastro: Date | string
  ultima_atualizacao: Date | string | null
  plano: string
  status: UserStatus
  termos_aceitos: boolean
  google_sub: string | null
}