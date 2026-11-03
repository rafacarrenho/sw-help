# Home e rodapé em tablets

Este desenho inicial foi substituído pelo
[menu expandido sobreposto](2026-11-03-navigation-overlay-design.md).

Direção aprovada: manter o comportamento de menu mobile na faixa de tablet.

A sidebar ocupa 264 px acima do breakpoint antigo de 760 px. Com isso, a home
fica comprimida e o rodapé mantém colunas que ultrapassam a largura disponível.

Ampliar o breakpoint compartilhado do layout mobile para 1000 px, reutilizando
o drawer, o cabeçalho mobile e o conteúdo em uma coluna já existentes. Manter
sincronizados CSS, matchMedia da navegação, preferência inicial da sidebar e
fallback sem JavaScript. Ajustar a margem de rolagem da busca do Spd Tick para
considerar o cabeçalho mobile na nova faixa. Preservar desktop acima de 1000 px.
Não alterar conteúdo nem rotas.

Validar largura do documento e legibilidade da home em 761, 768, 834 e 900 px,
além do rodapé nos cinco idiomas até 1024 px. Testar abertura, fechamento por
Escape, foco e transição entre drawer e sidebar ao redimensionar. Rodar testes
unitários, build e testes de navegação após gerar o build. Disponibilizar o
preview local atualizado para revisão. Não criar commit nesta tarefa.
