# Atualização do catálogo para Summoners War v9.4.1

A Com2uS publicou a [v9.4.1](https://sw.com2us.com/de/skyarena/news/list/7172)
em 27 de novembro de 2026, com ajustes de habilidades e mudanças de pontuação
na Temporada 23 de Siege. O PlayerDojo usa os dados de monstros, lideranças e
habilidades no catálogo e nas ferramentas de velocidade.

1. Sincronizar o catálogo com `pnpm import:monsters`, preservando IDs, aliases,
   retratos existentes e o inglês da fonte.
2. Comparar o resultado com o catálogo anterior e conferir se as mudanças
   afetam os cálculos de velocidade ou as estratégias de Siege documentadas.
   As novas regras de pontuação não entram no Siege Counter, que recomenda
   composições e não calcula pontos de temporada.
3. Atualizar a contagem no README e validar com `pnpm test`, `pnpm build` e
   `pnpm test:e2e`.

## Resultado da importação

O catálogo passou para 3.142 formas de monstros, 4.991 habilidades e 2.204
retratos. A comparação identificou 43 formas novas, 63 habilidades novas e
108 habilidades atualizadas. Entre as mudanças do patch estão os quatro
golpes de Wheel of Fire (Clara), a liderança geral de 22% de HP de Hwadam e
a velocidade base 119 de Hwoarang de Água e Taebaek.

As ferramentas de velocidade leem a velocidade base e as lideranças do
catálogo. O Spd Tuning também lê o aumento de 20% da barra de ataque dos aliados
em Destruct Evil (Gildong). Os textos editoriais de Siege foram conferidos quanto
às habilidades alteradas.

Os mesmos dois retratos que já estavam indisponíveis na fonte continuam usando
as iniciais dos monstros.
