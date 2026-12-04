# Design System — Voe Mais

Documentação dos tokens visuais, tipografia e componentes do projeto.

---

## 1. Identidade Visual

### Conceito
Portal de aviação com estética **profissional e acolhedora**. Combina azuis profundos (céu/noturno) com laranja sunset (energia/viagem). Emojis reforçam tom informal sem perder credibilidade.

### Logo
- **Formato:** Ícone circular com avião estilizado + texto "VoeMais"
- **Slogan:** "Sua Jornada Começa Aqui"
- **Variações:** `sm` (32px), `md` (44px), `lg` (56px)
- **⚠️ Inconsistência:** SVG do Logo usa `#0A2E5C` mas CSS usa `#00214D`

---

## 2. Paleta de Cores

### Cores Primárias
| Token | Hex | RGB | Uso |
|-------|-----|-----|-----|
| `--color-primary` | `#00214D` | 0, 33, 77 | Header, botões primários, gradientes |
| `--color-primary-light` | `#0055B3` | 0, 85, 179 | Hover, links ativos |
| `--color-primary-dark` | `#001233` | 0, 18, 51 | Fundos escuros |

### Cores Secundárias
| Token | Hex | Uso |
|-------|-----|-----|
| `--color-secondary` | `#0077FF` | Links, destaques interativos |
| `--color-secondary-light` | `#4DB8FF` | Hover secundário |

### Cores de Destaque
| Token | Hex | Uso |
|-------|-----|-----|
| `--color-accent` | `#FF6B00` | CTAs principais, highlights |
| `--color-accent-light` | `#FFA94D` | Hover de accent |
| `--color-accent-dark` | `#CC5500` | Pressed state |
| `--color-teal` | `#00D4AA` | Cards de feature (bg teal) |
| `--color-teal-light` | `#5EEAD4` | Variação clara |

### Tons de Céu
| Token | Hex | Uso |
|-------|-----|-----|
| `--color-sky-light` | `#E0F2FE` | Fundos claros |
| `--color-sky-mid` | `#7DD3FC` | Decorações |
| `--color-sky-dark` | `#38BDF8` | Acentos leves |

### Neutros
| Token | Hex | Uso |
|-------|-----|-----|
| `--color-bg` | `#EFF6FF` | Fundo da página |
| `--color-surface` | `#FFFFFF` | Cards, modais |
| `--color-text` | `#0F172A` | Texto principal |
| `--color-text-light` | `#475569` | Texto secundário |
| `--color-text-muted` | `#94A3B8` | Placeholders, hints |
| `--color-border` | `#CBD5E1` | Bordas padrão |
| `--color-border-light` | `#E2E8F0` | Bordas sutis |

### Semânticas
| Token | Hex | Uso |
|-------|-----|-----|
| `--color-success` | `#10B981` | Alertas de sucesso |
| `--color-error` | `#EF4444` | Erros de validação |
| `--color-warning` | `#F59E0B` | Avisos |
| `--color-info` | `#3B82F6` | Informações |

---

## 3. Tipografia

### Famílias
```css
--font-primary: 'Poppins', 'Segoe UI', sans-serif;    /* Títulos, botões, logo */
--font-secondary: 'Inter', 'Segoe UI', sans-serif;     /* Corpo, formulários */
```

### Escala Modular (ratio 1.25)
| Token | Tamanho | Uso típico |
|-------|---------|------------|
| `--text-xs` | 12px | Badges, notas de rodapé |
| `--text-sm` | 14px | Labels, nav links |
| `--text-base` | 16px | Corpo de texto |
| `--text-lg` | 18px | Subtítulos |
| `--text-xl` | 20px | Card titles |
| `--text-2xl` | 24px | Section headers |
| `--text-3xl` | 30px | Hero subtitle |
| `--text-4xl` | 36px | H1 |
| `--text-5xl` | 48px | Hero display |
| `--text-6xl` | 60px | Decorativo |

### Hierarquia de Texto
| Elemento | Fonte | Peso | Tamanho |
|----------|-------|------|---------|
| H1 | Poppins | 700 | `--text-4xl` |
| H2 | Poppins | 600 | `--text-2xl` a `--text-3xl` |
| H3 | Poppins | 600 | `--text-xl` |
| Body | Inter | 400 | `--text-base` |
| Button | Poppins | 600 | `--text-sm` (uppercase) |
| Label | Inter | 500 | `--text-sm` |

---

## 4. Espaçamento

| Token | Valor | Uso |
|-------|-------|-----|
| `--space-1` | 4px | Gaps mínimos |
| `--space-2` | 8px | Padding interno compacto |
| `--space-4` | 16px | Padding padrão |
| `--space-6` | 24px | Gaps entre elementos |
| `--space-8` | 32px | Seções internas |
| `--space-12` | 48px | Padding de seções |
| `--space-16` | 64px | Separação de blocos |
| `--space-20` | 80px | Padding vertical de seções |

---

## 5. Sombras

| Token | Valor | Uso |
|-------|-------|-----|
| `--shadow-sm` | `0 1px 3px rgba(0,33,77,0.08)` | Cards sutis |
| `--shadow-md` | `0 4px 12px rgba(0,33,77,0.12)` | Cards elevados |
| `--shadow-lg` | `0 8px 30px rgba(0,33,77,0.16)` | Search box, modais |
| `--shadow-xl` | `0 16px 48px rgba(0,33,77,0.2)` | Elementos flutuantes |

---

## 6. Border Radius

| Token | Valor | Uso |
|-------|-------|-----|
| `--radius-sm` | 6px | Inputs pequenos |
| `--radius-md` | 10px | Botões, inputs |
| `--radius-lg` | 16px | Cards |
| `--radius-xl` | 24px | Search box, modais |
| `--radius-full` | 9999px | Avatares, badges |

---

## 7. Gradientes

```css
--gradient-primary: linear-gradient(135deg, #00214D, #0055B3, #0077FF);
--gradient-accent:  linear-gradient(135deg, #FF6B00, #FFA94D);
--gradient-hero:    linear-gradient(135deg, #001233 0%, #00214D 40%, #0055B3 70%, #0077FF 100%);
--gradient-sky:     linear-gradient(135deg, #E0F2FE, #FFFFFF);
--gradient-teal:    linear-gradient(135deg, #00D4AA, #5EEAD4);
```

---

## 8. Componentes

### Botões
| Classe | Estilo | Uso |
|--------|--------|-----|
| `.btn-primary` | Fundo azul, texto branco | Ações principais |
| `.btn-accent` | Gradiente laranja | CTAs de conversão |
| `.btn-outline` | Borda, fundo transparente | Ações secundárias |
| `.btn-sm` / `.btn-lg` | Tamanhos | Variações |
| `.btn-full` | width: 100% | Formulários |

### Cards
| Classe | Descrição |
|--------|-----------|
| `.card` | Card padrão com sombra |
| `.card-highlight` | Card com borda accent no hover |
| `.card-icon` | Ícone circular com bg colorido (`.blue`, `.teal`, `.green`, `.gold`, `.purple`) |

### Formulários
| Classe | Descrição |
|--------|-----------|
| `.form-group` | Container label + input |
| `.form-label` | Label do campo |
| `.form-input` | Input de texto/data |
| `.form-select` | Select dropdown |
| `.form-row` | Grid 2 colunas para campos lado a lado |

### Layout
| Classe | Descrição |
|--------|-----------|
| `.container` | Max-width centralizado com padding |
| `.page-wrapper` | Wrapper da página inteira |
| `.main-content` | Área principal de conteúdo |
| `.hero` | Seção hero com gradiente |
| `.features-grid` | Grid responsivo de features |
| `.search-box` | Card de busca flutuante |
| `.footer-grid` | Grid do rodapé (4 colunas) |

---

## 9. Animações

| Classe | Efeito |
|--------|--------|
| `.animate-fade-in-up` | Fade in + slide up |
| `.stagger-2` a `.stagger-4` | Delay progressivo |
| `.spinner` | Loading spinner |
| `.text-gradient` | Texto com gradiente primary |

### Transições
```css
--transition-fast: 0.15s ease;
--transition-base: 0.25s ease;
--transition-slow: 0.4s ease;
```

---

## 10. Ações de Unificação Necessárias

1. Atualizar `Logo.tsx` SVG para usar `#00214D` / `#FF6B00`
2. Atualizar `Footer.tsx` SVG inline para reutilizar `Logo.tsx`
3. Corrigir `theme-color` em `index.html` para `#00214D`
4. Arquivar `html/index.html` (paleta `#0A2E5C` / `#F5A623` obsoleta)
5. Extrair estilos inline de `Home.tsx` para classes CSS reutilizáveis
