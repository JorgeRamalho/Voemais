# Estrutura do Projeto — Raiz

```
Projeto-VoeMais/
│
├── index.html                        # Entry Vite
├── package.json                      # Atalhos npm → config/
├── netlify.toml / vercel.json        # Deploy (raiz do repositório)
│
├── 📁 config/                        # Tooling npm (Vite, TS, ESLint, deploy)
│   ├── package.json
│   ├── vite.config.ts                # root aponta para pasta pai
│   ├── netlify.toml / vercel.json
│   └── ...
│
├── 📁 docs/                          # Documentação profissional
│   ├── PROJETO.md                    # Guia operacional (ex-README raiz)
│   ├── legacy/                       # HTML estático de referência
│   └── ...
│
├── 📁 src/                           # Código-fonte React (PRINCIPAL)
├── 📁 public/                        # Assets estáticos
├── 📁 css/                           # Estilos globais
├── 📁 scripts/                       # Utilitários de build
├── 📁 e2e/                           # Testes Playwright
├── 📁 dist/                          # Output do Vite (gitignored)
└── 📁 assets/                        # Cópia pós-build (gitignored)
```

---

## Classificação dos Diretórios

| Diretório | Tipo | Manter no Git? | Observação |
|-----------|------|----------------|------------|
| `src/` | Fonte | ✅ Sim | Código principal |
| `public/` | Assets | ✅ Sim | Imagens e ícones |
| `css/` | Estilos | ✅ Sim | CSS global com design tokens |
| `docs/` | Documentação | ✅ Sim | Inclui `PROJETO.md` |
| `config/` | Tooling | ✅ Sim | `npm install` e scripts aqui |
| `scripts/` | Build | ✅ Sim | Automação pós-build |
| `assets/` | Build output | ❌ Não | No `.gitignore` |
| `html/` | Legado | ❌ Removido | Conteúdo em `docs/legacy/` |
| `dist/` | Build output | ❌ Não | Já no `.gitignore` |
| `node_modules/` | Dependências | ❌ Não | Em `config/node_modules` |

---

## Fluxo de Build

```
index.html + src/main.tsx + css/style.css
        │
        ▼
   cd config && npm run build
        │
        ▼
   dist/
   ├── index.html
   └── assets/
        │
        ▼
   postbuild: copy-assets.mjs → assets/ (opcional, live-server)
```

---

## Entry Points

| Arquivo | Ambiente | Script carregado |
|---------|----------|------------------|
| `index.html` | Vite dev | `/src/main.tsx` |
| `index.html` | Produção/build | `assets/main.js` |
| `docs/legacy/landing-estatica.html` | Referência | Nenhum (estático) |