<p align="center"><img src="docs/capa.png" alt="Foco" width="100%"></p>

Timer de foco com tags, estatísticas, tarefas, hábitos e metas. Web app em React + TypeScript + Vite, sem backend: os dados ficam no `localStorage` do navegador.

<p align="center"><img src="docs/painel.png" alt="As cinco telas do app" width="100%"></p>

## Rodar

```bash
npm install
npm run dev      # desenvolvimento
npm run build    # gera dist/
npm run preview  # serve o build
```

## Funcionalidades

- **Visual do timer**: xícara de café que começa cheia e esvazia ao longo da sessão.
- **Timer**: presets (15/25/50/90 min) ou duração personalizada, pausar, retomar e encerrar antes do fim. Continua contando com a aba em segundo plano ou após recarregar a página. Sessões com menos de 1 minuto não são salvas.
- **Tags**: cada sessão pode ter uma tag com cor; criar, renomear e excluir em Estatísticas.
- **Estatísticas**: foco de hoje, dos últimos 7 dias, sequência de dias, gráfico diário e divisão por tag (7 dias, 30 dias ou tudo).
- **Tarefas**: lista simples; o botão "Focar" vincula a tarefa à próxima sessão e mostra o tempo acumulado nela.
- **Hábitos**: marcação diária dos últimos 7 dias e sequência.
- **Metas**: horas de foco por dia ou semana (avançam sozinhas com as sessões, opcionalmente por tag) ou métricas manuais.

## Estrutura

| Arquivo | Conteúdo |
|---|---|
| `src/store.ts` | Estado global, persistência e ações |
| `src/views/` | Uma tela por aba |
| `src/Cup.tsx` | A xícara do timer |
| `src/utils.ts` | Datas, formatação e som |

<p align="center"><sub><b>Deyrick Santos</b> · Private Banker</sub></p>
