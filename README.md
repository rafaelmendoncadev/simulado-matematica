# Simulado Inteligente de Matemática

Aplicativo web para alunos do **2º ano do Ensino Médio** treinarem **Geometria Espacial** (prismas, cilindros,
pirâmides, cones, troncos) e **Estatística** (gráficos, tabelas e medidas de tendência central) com simulados de
**10 questões sempre novas**, correção automática, gabarito comentado passo a passo, histórico de desempenho e treino
adaptativo.

Toda a lógica roda no navegador: sem cadastro, sem login, sem banco de dados, sem servidor e sem chamadas de IA.

## Versão no ar

**https://simulado-nine.vercel.app** · código em https://github.com/rafaelmendoncadev/simulado-matematica

O projeto da Vercel (`simulado`) está ligado a este repositório: cada `push` na branch `main`
gera um novo deploy de produção automaticamente. Para publicar manualmente:

```bash
vercel deploy --prod --yes
```

`vercel.json` define `framework: vite`, `buildCommand: npm run build` e `outputDirectory: dist`.
O `vite.config.ts` usa `base: './'`, então o bundle funciona em raiz de domínio ou subpasta.

## Rodar o projeto

```bash
npm install
npm run dev        # desenvolvimento em http://localhost:5173
npm test           # 93 testes do motor de geração e da validação matemática
npm run typecheck  # TypeScript estrito
npm run build      # pasta dist/ pronta para publicar
npm run preview    # serve o build de produção
```

O `dist/` é estático e pode ser hospedado em GitHub Pages, Netlify, Vercel ou qualquer servidor de arquivos
(`vite.config.ts` usa `base: './'`, então funciona também em subpastas).

## Estrutura

```
src/
  engine/
    core.ts                 valores (número, múltiplo de π, fração, dinheiro, texto),
                            montagem das 5 alternativas, rascunho → questão
    generator.ts            distribuição dos 10 enunciados por assunto e dificuldade
    validate.ts             validação matemática e de coerência antes de exibir a questão
    progress.ts             pontuação, sequência e as 15 conquistas
    models/
      common.ts             tipos e utilidades (média, mediana, moda, tripla pitagórica)
      prisms.ts             16 modelos de prismas e cilindros
      pyramids.ts           15 modelos de pirâmides e cones
      frustums.ts           10 modelos de troncos
      charts.ts             10 modelos de gráficos e tabelas
      central.ts            11 modelos de medidas de tendência central
  components/
    SolidArt.tsx            sólidos desenhados em SVG com as medidas do enunciado
    DataArt.tsx             gráficos de barras, colunas, linhas, setores e tabelas em SVG
    Math.tsx                renderização KaTeX do texto com $...$
    ui.tsx                  primitivas de interface (Button, Panel, Segmented, Switch, Modal…)
  pages/                    Home, Quiz, Results, Theory, History, Achievements
  store/storage.ts          LocalStorage: configurações, sessão em andamento e histórico
  content/theory.ts         conteúdo da revisão teórica (fórmulas, figuras, exemplos)
```

## Como o motor garante questões corretas

1. **Modelos procedurais, não banco fixo.** São 62 modelos, cada um com várias dimensões sorteadas, contextos
   diferentes (lata de tinta, aquário, tendas, montes de areia, notas de turma, pesquisas de esporte…) e gráficos ou
   tabelas gerados junto com o enunciado.
2. **A resposta é calculada a partir dos parâmetros.** Nenhuma alternativa é digitada à mão: a alternativa correta vem
   da fórmula aplicada aos valores gerados, e os distratores vêm de erros reais (diâmetro no lugar do raio, área no
   lugar de volume, esquecer o terço da pirâmide, média no lugar de mediana, arredondar para baixo em problema de
   transporte…).
3. **Validação antes de exibir.** `validateQuestion` confere 5 alternativas com rótulos distintos, exatamente uma
   correta, medidas positivas, relação pitagórica em cone e pirâmide, soma das frequências na tabela, coerência entre
   figura e enunciado, texto sem `NaN`/`undefined`, fechamento do LaTeX e presença da instrução sobre π. Se algo falha,
   a questão é descartada e outra é gerada.
4. **Assinatura contra repetição.** Cada questão guarda `modelo + parâmetros`. O histórico de assinaturas fica no
   LocalStorage, então um simulado nunca repete uma questão já vista enquanto houver combinações disponíveis.
5. **Testes.** `npm test` gera milhares de questões e verifica matemática (conferida de forma independente a partir das
   figuras), unidades, coerência de gráficos e tabelas, distribuição 2+2+2+2+2, o saco 3+4+3 do modo misto, 40 simulados
   seguidos sem repetição e o funcionamento com 2 600 questões já vistas no histórico.

## Funcionalidades

| Área | O que faz |
| --- | --- |
| Início | Dificuldade (fácil, intermediário, difícil, misto), escolha de assuntos, ligar/desligar cronômetro, iniciar simulado, retomar prova em andamento |
| Simulado | Uma questão por vez, barra de progresso, contador de respondidas, cronômetro opcional, anterior/próxima/pular, marcar para revisão, navegação direta pelas 10 questões, rascunho salvo, confirmação ao entregar com lacunas |
| Resultado | Nota 0 a 10, aproveitamento, acertos, erros, em branco, tempo utilizado, desempenho por assunto e por dificuldade, gráfico de evolução, classificação pedagógica |
| Gabarito comentado | Enunciado, resposta do aluno, alternativa correta, fórmula, conceito, substituição, resolução passo a passo, resultado, explicação de cada distrator e dica |
| Revisão | Teoria dos cinco assuntos com fórmulas em KaTeX, figuras SVG com medidas e exemplos resolvidos; botão para treinar só aquele assunto |
| Histórico | Simulados, média geral, maior nota, questões respondidas, acerto acumulado, tempo médio, assuntos mais fracos, evolução, meta semanal e limpeza com confirmação |
| Conquistas | Pontos por nível, bônus de sequência, recorde pessoal, 15 medalhas reais e indicadores de progresso |

## Decisões de implementação

- **Stack**: React 19 + TypeScript + Vite + Tailwind CSS v4 + Lucide + Recharts + KaTeX + LocalStorage.
- As primitivas de interface seguem a convenção do shadcn/ui (`cn` com `clsx` + `tailwind-merge`, variantes por
  função), implementadas localmente para não depender de pacotes de acessibilidade externos: o app continua
  funcionando 100% offline, com navegação por teclado, `role`/`aria` corretos e `prefers-reduced-motion` respeitado.
- **Gráficos das questões em SVG próprio** (não Recharts), porque cada enunciado precisa de uma figura com as medidas
  exatas do problema; Recharts fica nos painéis de desempenho.
- Nenhum dado é enviado para fora do navegador.
