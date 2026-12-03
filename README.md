# Foco

Timer de foco com tags, estatísticas, tarefas, hábitos e metas. Web app em React + TypeScript + Vite, sem backend: os dados ficam no `localStorage` do navegador.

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

- `src/store.ts`: estado global, persistência e ações
- `src/views/`: uma tela por aba
- `src/utils.ts`: datas, formatação e som
