# SW Help

## Fluxo Superpowers

- Antes de iniciar qualquer tarefa, carregar `superpowers:using-superpowers`.
- Aplicar todas as skills do Superpowers pertinentes à tarefa.
- Carregar também as skills do projeto quando aplicáveis, conforme as regras abaixo.
- As instruções do usuário e as regras deste projeto têm precedência sobre as
  orientações das skills.
- Se o Superpowers estiver indisponível, informar explicitamente; nunca ignorá-lo
  silenciosamente. O plugin deve estar instalado no ambiente Codex de cada máquina.
- Quando a direção já estiver definida ou aprovada pelo usuário, seguir para a
  implementação sem solicitar uma nova confirmação, conforme a regra de
  desenvolvimento abaixo.

## Skills do projeto

Antes de tarefas de SEO, tráfego orgânico, indexação, sitemap ou análise de
demanda, ler `.codex/skills/playerdojo-search-console/SKILL.md` e seguir a
rotina documentada ali. A propriedade canônica é
`sc-domain:playerdojo.com`.

Consultar também `docs/operations/search-console-mcp.md` para instalação,
autenticação, segurança e verificação do MCP local `search-console`. Usar o
mapeamento de ferramentas desse guia ao aplicar a skill, que contém nomes da
integração anterior. Se o acesso funcionar, não reinstalar nem refazer o login.
Não copiar credenciais para o projeto ou frontend. Alterações desta configuração
e documentação só devem ser commitadas após aprovação explícita do usuário.

## Identidade Git

Este é um projeto pessoal de Rafael Carrenho.

- Usar `Rafael Carrenho` como nome e `rafael.carrenho@hotmail.com` como e-mail
  em todos os commits deste repositório.
- Configurar a identidade com `git config --local`, sem alterar a configuração
  global nem usar a identidade corporativa.
- Antes de criar commits, conferir a identidade efetiva com `git var GIT_AUTHOR_IDENT`
  e `git var GIT_COMMITTER_IDENT`.
- Repositório remoto: `https://github.com/rafacarrenho/sw-help.git`.

## Desenvolvimento

- Usar pnpm para instalar dependências e executar os comandos do projeto.
- Site Astro estático, inteiramente frontend.
- Todas as ferramentas publicadas estão ativas e habilitadas, incluindo Siege
  Counter, Spd Tuning, Spd Comparison e Spd Tick.
- Manter defesas, counters e monstros nos arquivos de `src/data/`.
- Em todos os idiomas, manter em inglês os nomes e as descrições de habilidades
  importados do SWARFARM. Traduzir apenas o conteúdo próprio do PlayerDojo e
  marcar os trechos importados com `lang="en"` quando necessário.
- Em defesas e counters de Siege, `team[0]` é sempre o líder e aparece à esquerda.
  Não usar um campo separado para escolher outro líder.
- Nos cards do catálogo, focar nos monstros e seus nomes, sem títulos ou descrições
  da defesa. Exibir o elemento no badge, sem repetir o texto abaixo do nome.
- Os badges de elemento ficam no canto superior direito do retrato, com um
  círculo preto maior parcialmente recortado e símbolos coloridos de 16 px:
  chama, gota, vento, sol e lua.
- Identificar conteúdo demonstrativo; não inventar taxas de vitória ou validação.
- Preservar a legibilidade: textos principais de 16 px, secundários de 14 px
  e etiquetas curtas de pelo menos 12 px, inclusive no celular.
- Nos counters, escrever sempre "Tick" com inicial maiúscula; quando houver
  velocidade em runas, exibir o valor como `Tick 5` e não `tick 5`.
- Na tabela de runas, exibir uma runa por linha, sem usar `/` entre as runas;
  exemplo: "Vampire" em uma linha e "Will" em outra.
- Na coluna de ordem de ataque, usar um título compacto como "Seq." em vez de
  "Ordem de atk" para reduzir o espaço visual.
- Counters de Siege são conteúdo editorial do PlayerDojo. Não adicionar campos
  de fonte, seções de fontes nem links de atribuição externa aos counters. Fontes
  de pesquisa podem permanecer apenas em documentação técnica ou histórica.
- Quando o usuário já tiver definido ou aprovado a direção de uma mudança,
  documentar o desenho e seguir diretamente para a implementação, sem pedir
  uma nova confirmação. Pausar somente se faltar uma decisão que altere
  materialmente o resultado.
- É proibido usar o caractere Unicode U+2014 (EM DASH) em código, conteúdo,
  testes, assets ou documentação. Usar o hífen ASCII `-` ou outra pontuação
  adequada ao contexto.
- Validar as alterações com os comandos pertinentes: `pnpm test`, `pnpm build`
  e, para fluxos de navegação, `pnpm test:e2e` após gerar o build.
