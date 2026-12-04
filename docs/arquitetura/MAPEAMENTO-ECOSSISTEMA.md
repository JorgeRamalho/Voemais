# Mapeamento do Ecossistema — Pastas Externas à Raiz

Este documento mapeia a estrutura de diretórios **fora** de `Projeto-VoeMais/`, contextualizando o projeto dentro do workspace de desenvolvimento front-end.

---

## Hierarquia Global

```
J:\area de trabalho\
└── Fron_End\
    ├── Arquivos\                          # Arquivos gerais / em espera
    │   ├── Aguardando\                    # Projetos pendentes de organização
    │   │   └── Projeto-Lollipop\
    │   ├── Imagens\                       # Banco de imagens compartilhado
    │   └── TXT\                           # Documentos de texto
    │
    └── Projetos\                          # Repositório principal de projetos
        ├── Projeto-VoeMais\               # ★ ESTE PROJETO
        ├── Projeto-ArtMusic\
        ├── Projeto-Astronautech\
        ├── Projeto-AutoServiceMecanica\
        ├── MyHype\
        └── ... (50+ projetos)
```

---

## Contexto: `Fron_End/Projetos/`

O diretório `Projetos/` contém **mais de 50 projetos front-end** com nomenclatura padronizada `Projeto-{NomeCliente}`. O Voe Mais segue este padrão.

### Projetos Relacionados por Padrão Arquitetural

| Projeto | Similaridade | Observação |
|---------|-------------|------------|
| `Projeto-Carona` | Alta | Portal de transporte com cadastro |
| `Projeto-Locar` | Média | Sistema de reservas |
| `Projeto-Cinefly` | Média | Portal com busca e catálogo |
| `MyHype` | Estrutural | Usa `assets/`, `css/`, `html/` separados |

### Projetos com Documentação (`docs/`)

| Projeto | Tem `docs/` |
|---------|-------------|
| Projeto-ArtMusic | ✅ |
| Projeto-AstronaveSistemaSolar | ✅ |
| **Projeto-VoeMais** | ✅ (criado nesta auditoria) |
| Demais projetos | ❌ (maioria sem docs) |

---

## Contexto: `Fron_End/Arquivos/`

| Pasta | Propósito | Relação com VoeMais |
|-------|-----------|---------------------|
| `Aguardando/` | Projetos não iniciados ou pausados | Sem relação direta |
| `Imagens/` | Assets visuais compartilhados | Possível fonte de imagens futuras |
| `TXT/` | Documentação/notas em texto | Referências de briefing |

---

## Convenções do Ecossistema

### Nomenclatura
- Projetos: `Projeto-{NomeDoCliente}` (PascalCase após hífen)
- Pastas internas comuns: `assets/`, `css/`, `js/`, `html/`, `public/`
- Projetos modernos (como VoeMais): `src/`, `vite.config.ts`, `package.json`

### Stack Predominante no Ecossistema
| Tecnologia | Projetos que usam |
|------------|-------------------|
| HTML/CSS/JS puro | ~70% dos projetos |
| React + Vite | VoeMais, alguns recentes |
| TypeScript | VoeMais, MyHype |
| Backend integrado | AutoServiceMecanica (tem `backend/`) |

### Posicionamento do VoeMais
O VoeMais é um dos projetos **mais modernos** do ecossistema:
- ✅ React 19 + TypeScript 6
- ✅ Vite 8 com HMR
- ✅ React Router 7
- ✅ Design system com CSS custom properties
- ✅ Componentização adequada
- ⚠️ Ainda sem backend, testes ou CI/CD

---

## Mapa de Portas e Servidores

| Serviço | Porta | Projeto | Uso |
|---------|-------|---------|-----|
| Vite dev | 5173 | VoeMais | Desenvolvimento com HMR |
| live-server | 5500 | VoeMais | Servir build estática |
| Vite preview | 4173 | VoeMais | Preview pós-build |

---

## Recomendações de Organização do Ecossistema

1. **Padronizar estrutura `docs/`** em todos os projetos ativos
2. **Centralizar assets** compartilhados em `Arquivos/Imagens/` com nomenclatura consistente
3. **Mover projetos pausados** de `Projetos/` para `Arquivos/Aguardando/`
4. **Criar template base** a partir do VoeMais para novos projetos React
5. **Manter README** atualizado em cada projeto (não usar template Vite padrão)
