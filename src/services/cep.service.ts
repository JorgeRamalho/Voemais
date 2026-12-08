export type CepAddress = {
  logradouro: string
  bairro: string
  cidade: string
  estado: string
  complemento: string
}

type ViaCepResponse = {
  erro?: boolean
  logradouro?: string
  bairro?: string
  localidade?: string
  uf?: string
  complemento?: string
}

/** Endereço brasileiro via API pública ViaCEP (sem chave). */
export async function fetchAddressByCep(
  cep: string,
  signal?: AbortSignal,
): Promise<CepAddress | null> {
  const digits = cep.replace(/\D/g, '')
  if (digits.length !== 8) return null

  const res = await fetch(`https://viacep.com.br/ws/${digits}/json/`, { signal })
  if (!res.ok) throw new Error('Falha ao consultar CEP')

  const data = (await res.json()) as ViaCepResponse
  if (data.erro) return null

  return {
    logradouro: data.logradouro ?? '',
    bairro: data.bairro ?? '',
    cidade: data.localidade ?? '',
    estado: data.uf ?? '',
    complemento: data.complemento ?? '',
  }
}