# Navegação expandida sobreposta

Direção aprovada: em todas as larguras, o menu expandido aparece sobre o site
com fundo escurecido. Abrir e fechar não altera posição nem largura da main.

Acima de 760 px, manter a barra recolhida de 80 px e usar o painel de navegação
completo como overlay ao expandir. Até 760 px, manter o botão no cabeçalho e o
drawer oculto quando fechado. Retomar os estilos de tablet anteriores à mudança
de breakpoint para 1000 px; manter o rodapé empilhado até 1000 px para que caiba.

O painel inicia fechado em cada página. Preferências antigas não devem abrir
um modal automaticamente. Não ler, gravar nem limpar as chaves antigas
de preferência do localStorage. Valores existentes permanecem sem uso. Compartilhar estado de abertura, backdrop, Escape,
fechamento ao redimensionar e contenção de foco. Tornar o conteúdo ao fundo
inert e bloquear a rolagem enquanto o painel estiver aberto. Restaurar foco ao
botão adequado ao fechar. Preservar seletores de jogos e idiomas e tooltips da
barra recolhida. Sem JavaScript, manter a navegação e conteúdo acessíveis.

Validar a geometria da main antes e depois da abertura em 390, 768 e 1280 px,
mais teclado, backdrop, recarga, transição de breakpoint, idiomas e responsividade
do rodapé. Executar pnpm test, pnpm build e pnpm test:e2e. Atualizar preview
local para revisão. Não criar commit sem aprovação.
