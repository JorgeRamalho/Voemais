import type { StoredUserRow, UserRecord } from './types.js'

export function rowToUser(row: StoredUserRow): UserRecord {
  const dataCadastro =
    row.data_cadastro instanceof Date
      ? row.data_cadastro.toISOString()
      : new Date(row.data_cadastro).toISOString()
  const ultima =
    row.ultima_atualizacao == null
      ? undefined
      : row.ultima_atualizacao instanceof Date
        ? row.ultima_atualizacao.toISOString()
        : new Date(row.ultima_atualizacao).toISOString()

  return {
    id: row.id,
    matricula: row.matricula,
    nome: row.nome,
    sobrenome: row.sobrenome,
    email: row.email,
    telefone: row.telefone,
    cpf: row.cpf,
    dataNascimento: row.data_nascimento,
    genero: row.genero,
    endereco: row.endereco ?? {
      cep: '',
      logradouro: '',
      numero: '',
      complemento: '',
      bairro: '',
      cidade: '',
      estado: '',
    },
    tipoSanguineo: row.tipo_sanguineo,
    emergenciaContato: row.emergencia_contato,
    emergenciaTelefone: row.emergencia_telefone,
    dataCadastro,
    ultimaAtualizacao: ultima,
    plano: row.plano,
    status: row.status,
    termosAceitos: row.termos_aceitos,
  }
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase()
}