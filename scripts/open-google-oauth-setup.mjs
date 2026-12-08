import { spawn } from 'node:child_process'

const urls = [
  'https://console.cloud.google.com/apis/credentials',
  'https://console.cloud.google.com/apis/library/googleplus.googleapis.com',
]

for (const url of urls) {
  spawn('cmd', ['/c', 'start', '', url], { detached: true, stdio: 'ignore' }).unref()
}

console.log('Abri o Google Cloud Console no navegador.')
console.log('')
console.log('1. Crie (ou escolha) um projeto.')
console.log('2. Em Credenciais -> Criar credenciais -> ID do cliente OAuth -> Aplicativo da Web.')
console.log('3. Origens JavaScript autorizadas:')
console.log('   http://127.0.0.1:5173')
console.log('   http://localhost:5173')
console.log('4. URIs de redirecionamento autorizados:')
console.log('   http://127.0.0.1:5173/cadastro')
console.log('   http://localhost:5173/cadastro')
console.log('5. Copie o ID do cliente e defina GOOGLE_CLIENT_ID (.env local e variáveis na Vercel):')
console.log('   GOOGLE_CLIENT_ID=seu-id.apps.googleusercontent.com')