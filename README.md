# Voe Mais

Portal de agência aérea e viagens para buscar voos e hotéis, cadastrar passageiros e acompanhar a conta.

🌐 **Site:** [https://voemais.vercel.app/](https://voemais.vercel.app/)  
📂 **Repositório:** [github.com/JorgeRamalho/Voemais](https://github.com/JorgeRamalho/Voemais)

## Sobre

O Voe Mais é um portal de front-end para quem quer consultar passagens e hospedagem e ver os dados do passageiro em um só lugar. A interface percorre busca, cadastro e painel no navegador. Os voos, hotéis, milhas e o histórico exibidos são dados de exemplo: o projeto não tem servidor próprio de reservas nem de autenticação.

## Funcionalidades

- Página inicial com carrossel de fotos, busca de voos ou hotéis e formulário rápido de cadastro
- Busca de voos por origem, destino, datas, número de passageiros e classe (econômica, executiva ou primeira)
- Busca de hotéis por destino, check-in, check-out e número de hóspedes
- Lista de voos e hotéis de exemplo, com preço em reais e botão de reserva
- Cadastro em duas etapas, com validação, máscara de CPF, telefone e CEP, indicador de força da senha e planos Básico, Plus e Premium
- Entrada na conta com validação de e-mail e senha, que abre o painel sem um servidor de autenticação
- Painel do passageiro com dados pessoais, endereço, contato de emergência, milhas e histórico de movimentações de exemplo
- Menu adaptável para celular, com atalhos para início, reservas, entrada e cadastro

## Tecnologias

- React e TypeScript
- React Router, para as rotas da interface
- Vite, para o servidor local e a versão de produção
- HTML e CSS
- ESLint

## Como executar

É preciso ter Node.js e npm instalados.

```bash
git clone https://github.com/JorgeRamalho/Voemais.git
cd Voemais
npm install
npm run dev
```

O aplicativo abre em `http://localhost:5173`.

Para gerar a versão de produção, use `npm run build`. O comando `npm run preview` publica essa versão na máquina local, e `npm run lint` verifica o código com o ESLint.

## Estrutura do projeto

| Pasta ou arquivo | Função |
| --- | --- |
| `index.html` | Página de entrada da aplicação Vite |
| `src/` | Páginas, componentes e tipos em React |
| `css/style.css` | Estilos da interface |
| `public/` | Ícones e imagens estáticas |
| `html/index.html` | Página estática de aviso, com o endereço do servidor local |

## Autor

**Jorge R. Barbosa**  
💼 LinkedIn: [jorge-ramalho-barbosa-aabb0417b](https://www.linkedin.com/in/jorge-ramalho-barbosa-aabb0417b/)  
👾 GitHub: [JorgeRamalho](https://github.com/JorgeRamalho)  
☎️ Contato: (41) 99143-4153

## Licença

Este projeto está sob a licença MIT.
