# Empilhamento do Spd Tuning em Arena e RTA

Direção solicitada: nas telas menores, Arena e RTA devem empilhar os slots
como no modo Siege, sem comprimir quatro cards lado a lado.

A regra `.speed-tuning-flow[data-slot-count='4']` tem especificidade maior
que a regra responsiva de `.speed-tuning-flow`. Aplicar o empilhamento aos
dois seletores no breakpoint de até 1120 px. Preservar os demais breakpoints,
a disposição de desktop e os cálculos das ferramentas.

Reproduzir com testes de geometria em 390, 768 e 1120 px, alternando entre os
três modos. Validar quantidade, posição e largura dos slots e ausência de
rolagem horizontal. Executar pnpm test, pnpm build e pnpm test:e2e após o build.
Atualizar o preview local para revisão, sem criar commit nesta tarefa.
