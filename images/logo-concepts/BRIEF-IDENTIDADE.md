# VoeMais — Brief de identidade visual (logo)

## O que a marca precisa comunicar

| Atributo | Como traduzir no símbolo |
|----------|---------------------------|
| Viagem / decolagem | Movimento ascendente, asa, trilha de voo |
| Confiança (pagamento, suporte) | Formas estáveis, simetria, azul profundo |
| Leveza e Brasil | Curvas suaves, laranja como sol/energia (não infantil) |
| Ecossistema completo | Símbolo que funciona sozinho (app, favicon) + wordmark |

## Paleta oficial (tokens)

- **Primário:** `#00214D`
- **Secundário:** `#0077FF`
- **Destaque:** `#FF6B00` → `#FFA94D`
- **Tipografia:** Poppins (título) + Inter (slogan)

## Diagnóstico do ícone atual

**Pontos fortes:** círculo azul reconhecível; avião branco legível em tamanho pequeno.

**Oportunidades:**

1. O avião em vista **de cima** parece “ícone genérico de voo” — vista lateral em **decolagem** comunica melhor “Voe **Mais**” (subir, expandir).
2. O **ponto dourado** no topo não tem narrativa clara (sol? farol?) — melhor contrail, faixa laranja na fuselagem ou arco de rota.
3. Há **duas paletas** no repo (antiga `#0A2E5C` / `#4A90D9` vs tokens atuais) — unificar na nova marca.

---

## Direções criativas (arquivos SVG nesta pasta)

| Arquivo | Nome | Ideia |
|---------|------|--------|
| `concept-a-decolagem.svg` | **Decolagem** | Sua ideia refinada: círculo + avião branco subindo + contrail laranja |
| `concept-b-monograma-vm.svg` | **Monograma VM** | Fusão V+M: asa no topo do V, pernas do M como pista/base |
| `concept-c-vm-arco.svg` | **VM + arco** | Letras integradas a um arco de trajetória (mais “logotipo” que ícone) |
| `concept-d-v-asa.svg` | **V-asas** | O “V” vira dupla asa; ponto laranja = horizonte/sol |
| `preview.html` | Preview | Abra no navegador para comparar lado a lado |

### Recomendação estratégica

- **Favicon / app / header compacto:** **A** ou **D** (leitura em 16–32px).
- **Marca registrável / material institucional:** **B** ou **C** (distintivo, menos “clip art de avião”).
- **Híbrido (muito usado em travel tech):** ícone **A** + wordmark com **Voe** bold `#00214D` e **Mais** light `#0077FF` (como hoje).

### Wordmark (independente do ícone)

```
VoeMais     → evitar (colado); prefira Voe + Mais com pesos diferentes
Voe Mais    → atual, amigável, boa para slogan “Sua jornada começa aqui”
VOEMAIS     → só para selos técnicos / watermark
```

**Slogan:** manter caixa alta com letter-spacing (~3–4px) em Inter; linha laranja curta sob “Voe” reforça hierarquia.

---

## Próximos passos sugeridos

1. Escolher 1 ícone + ajustes (espessura, ângulo, com/sem círculo).
2. Exportar: SVG, PNG @1x/@2x, favicon ICO, versão monocromática branca.
3. Atualizar `Logo.tsx`, `logo-icon.svg` e guia de uso mínimo (área de respiro = ½ do raio do círculo).