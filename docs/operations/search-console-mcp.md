# Search Console MCP no PlayerDojo

Verificado em 2026-11-02. Este guia adapta o procedimento operacional do Luabify
para o PlayerDojo e registra um teste real pelas ferramentas MCP deste chat.

## Integração e escopo

- Servidor no Codex: `search-console`, local, transporte stdio.
- Pacote: `search-console-mcp-server@0.1.2`, projeto de terceiros da Percy,
  [código aberto](https://github.com/sudomichael/search-console-mcp).
- Propriedade obrigatória: `sc-domain:playerdojo.com`.
- Escopo OAuth: `https://www.googleapis.com/auth/webmasters.readonly`.
- O pacote instalado usa um cliente OAuth compartilhado e login pelo navegador.
  O fluxo padrão dispensa projeto Google Cloud, conta de serviço e JSON de cliente.

O resultado `siteOwner` descreve a permissão da conta na propriedade; não amplia
o escopo somente de leitura concedido ao MCP. Não usar outra propriedade apenas
porque apareceu na listagem. Esta integração não é um servidor oficial do Google.

A integração pertence ao ambiente de desenvolvimento Codex. Não adicionar o
pacote ao `package.json`, ao build Astro ou ao deploy. O PlayerDojo continua
estático e inteiramente frontend.

## O que acompanha o Git

Git preserva este guia, as regras do projeto e relatórios deliberadamente salvos.
Instalação, registro do MCP e autorização Google precisam ser preparados em cada
máquina. Nunca migrar copiando os tokens de outro desenvolvedor.

| Item                            | Local do ambiente Linux de referência                        |
| ------------------------------- | ------------------------------------------------------------ |
| Pacote e lockfile da instalação | `~/.local/share/codex-mcp/search-console/`                   |
| Registro do Codex               | `~/.codex/config.toml`, seção `[mcp_servers.search-console]` |
| Autorização Google              | `~/.search-console-mcp/credentials.json`                     |

## Instalação em outra máquina

Antes de instalar, verificar `codex mcp list` e `codex mcp get search-console`.
Se o servidor já existe, testar as ferramentas da seção de verificação. Se o
acesso funcionar, manter a instalação e o login atuais.

Pré-requisitos: Node.js compatível com o pacote (0.1.2 declara Node >=18), npm,
Codex com MCP local, navegador padrão e conta Google com acesso à propriedade.
O requisito do site Astro é separado: Node >=22.22, conforme `package.json`.

Os comandos abaixo são para uma máquina ainda sem essa integração, em Linux ou
macOS. Usar caminhos equivalentes no Windows. O npm instala o MCP fora do projeto;
continuar usando pnpm para dependências e comandos do PlayerDojo.

```sh
gsc_dir="$HOME/.local/share/codex-mcp/search-console"
gsc_node="$(command -v node)"

npm install --prefix "$gsc_dir" --save-exact --ignore-scripts \
  search-console-mcp-server@0.1.2

codex mcp add search-console -- "$gsc_node" \
  "$gsc_dir/node_modules/search-console-mcp-server/dist/index.js"

"$gsc_node" "$gsc_dir/node_modules/search-console-mcp-server/dist/index.js" login
```

Se `codex` não estiver no PATH, localizar o CLI fornecido pelo aplicativo.
O caminho Linux usado na referência é `/usr/lib/chatgpt/resources/codex`, mas
não é universal. Não sobrescrever outros registros MCP. Manter a versão fixada;
revisar código, permissões e mudanças antes de atualizar.

O registro resultante tem este formato, com caminhos absolutos reais:

```toml
[mcp_servers.search-console]
command = "/caminho/absoluto/para/node"
args = ["/caminho/absoluto/search-console/node_modules/search-console-mcp-server/dist/index.js"]
```

Caminhos absolutos evitam depender da inicialização do shell no aplicativo.
Atualizar o registro se o executável Node mudar de lugar.

## Autenticação Google

1. Executar `login` somente em uma instalação nova ou após falha de autorização
   confirmada por uma chamada real.
2. No navegador padrão, escolher a conta com acesso ao PlayerDojo e revisar a
   identidade do aplicativo e o escopo somente de leitura antes de autorizar.
3. Aguardar a confirmação de sucesso no terminal. A página de redirecionamento
   sozinha não comprova que a versão 0.1.2 concluiu a autenticação.
4. Conferir a existência do arquivo de autorização sem mostrar seu conteúdo.
   Manter o arquivo privado: `chmod 600 ~/.search-console-mcp/credentials.json`.
5. Abrir um novo chat ou reiniciar o Codex se as ferramentas não aparecerem.
   Confirmar registro com `codex mcp list` e `codex mcp get search-console`.

O login aguarda um callback localhost e expira após cerca de cinco minutos.
Se expirar, repetir o comando. Se o Google bloquear o cliente compartilhado ou
mostrar um aviso inesperado, investigar antes de continuar. Um cliente OAuth
próprio é uma alternativa a avaliar, não uma exigência do fluxo padrão.

## Segurança e revogação

Nunca copiar ou imprimir credenciais, access tokens, refresh tokens, códigos de
autorização ou URLs de callback. Não colocá-los em commits, relatórios, logs,
variáveis `PUBLIC_`, arquivos `.env` do projeto ou mensagens do chat. Inspecionar
somente existência e permissões do arquivo quando necessário.

Autorizar cada máquina com a conta apropriada. Consultas e relatórios podem
conter dados sensíveis: salvar resumos agregados suficientes para a decisão,
sem exportações brutas desnecessárias.

O comando `logout` no mesmo executável remove as credenciais locais. Para revogar
a concessão Google, usar as configurações de conexões de terceiros da conta.
Remover o registro no Codex não revoga a concessão. Não apagar credenciais que
funcionam para tentar resolver descoberta de ferramentas. Não fazer commit destas
alterações de documentação/configuração sem aprovação explícita do usuário.

## Verificação real do acesso

Registro, autenticação, autorização da propriedade e consulta de dados são etapas
distintas. Um arquivo de credenciais ou relatório antigo não comprova conexão.

1. Chamar `list_properties` e confirmar `sc-domain:playerdojo.com`.
2. Chamar `query_search_analytics` com datas explícitas, dimensão `date`, tipo
   `web` e limite pequeno. Usar datas encerradas há alguns dias.
3. Conferir a resposta real. Resultado vazio pode ser válido, mas exige revisar
   datas, propriedade e filtros antes de concluir que não existe tráfego.

Exemplo efetivamente executado em 2026-11-02:

```json
{
  "siteUrl": "sc-domain:playerdojo.com",
  "startDate": "2026-10-22",
  "endDate": "2026-10-28",
  "dimensions": ["date"],
  "searchType": "web",
  "rowLimit": 7,
  "startRow": 0
}
```

A propriedade foi listada com `permissionLevel: siteOwner`. A consulta retornou
sete linhas diárias, somando **28 cliques** e **2.057 impressões**, com CTR
agregado de **1,36%**. Intervalo inclusivo, sem filtros de página ou consulta e
sem paginação adicional necessária. Esse é um registro histórico de conectividade,
não uma nova baseline, análise de queda ou prova de acesso futuro. O último dia
incluído foi 2026-10-28; o teste não determina o dia completo mais recente disponível.
Nenhuma reinstalação ou novo login foi necessário.

## Ferramentas atuais e compatibilidade com a skill

Carregar a [skill do projeto](../../.codex/skills/playerdojo-search-console/SKILL.md)
e o Superpowers antes da análise. A skill contém nomes da integração anterior;
usar a correspondência abaixo com o servidor 0.1.2. Não tentar chamar ferramentas
ausentes nem reinstalar o servidor por causa da diferença de nomes.

| Referência anterior            | Procedimento no MCP atual                                                                 |
| ------------------------------ | ----------------------------------------------------------------------------------------- |
| `get_started`                  | Conferir o esquema das ferramentas disponíveis; não há equivalente direto                 |
| `accounts_manage`, ação `list` | `list_properties`                                                                         |
| `analytics_query`              | `query_search_analytics`                                                                  |
| `analytics_compare`            | Consultar totais por período; `compare_periods` serve para movimentos por página/consulta |
| `sitemaps_list`                | `list_sitemaps`                                                                           |
| `inspection_inspect`           | `inspect_url` ou `inspect_urls` (até dez URLs)                                            |

Este servidor não oferece escrita de sitemap, pedido de indexação ou gestão de
contas. Não interpretar a regra de autorização da skill como disponibilidade
dessas operações.

## Metodologia de análise

1. Ler a skill e o [ponteiro da baseline atual](../../.codex/state/SEO_BASELINE_CURRENT.md).
   Confirmar o acesso ao domínio antes de consultar desempenho.
2. Consultar dias recentes agrupados por `date`, com limite suficiente para toda
   a janela. Selecionar um corte conservador de dados completos, considerando o
   atraso habitual de alguns dias. As datas da API usam Pacific Time, não o
   fuso de São Paulo. Registrar o corte e qualquer incerteza sobre frescor.
3. Comparar 28 dias completos com os 28 dias imediatamente anteriores. Registrar
   as duas janelas inclusivas, mantendo tipo de pesquisa e filtros iguais.
   Ampliar para 90 dias quando o volume for insuficiente.
4. Obter totais de cada janela com `query_search_analytics`, `dimensions: []`;
   uma consulta diária também permite acompanhar a evolução. Calcular CTR como
   cliques totais divididos por impressões totais. Não tirar média simples de
   CTRs ou posições diárias.
5. Consultar `page`, `query`, `country` e `device` separadamente. Para diagnóstico
   conjunto, usar `query` e `page`. Distinguir os grupos de URLs e idiomas do
   PlayerDojo. Usar `pageContains` e `queryContains` somente quando apropriado,
   registrando que são filtros por trecho, não correspondência exata.
6. `compare_periods` compara páginas ou consultas com o período anterior de igual
   duração. Na versão 0.1.2 consulta até 1.000 linhas por janela e entrega até
   200 movimentos, sem paginação própria. Não retorna totais do domínio. Uma
   chave ausente é representada por zero no comparador; isso não prova ausência
   de tráfego e exige confirmação antes de interpretar ganhos ou perdas.
7. `query_search_analytics` aceita até 1.000 linhas por chamada. Paginar com
   `startRow` 0, 1000, 2000 etc. até uma página menor que o limite, respeitando
   quotas. Mesmo paginada, a API retorna linhas principais e não garante
   cobertura integral. Não somar páginas/consultas para reconstruir totais nem
   tratar consultas omitidas ou anonimizadas como demanda zero.
8. Avaliar oportunidades por evidência: impressões com CTR baixo, consultas
   próximas de posições melhores e páginas perdendo cliques. Posição é média,
   não ranking fixo; valores menores são melhores. Separar observação de hipótese
   e não atribuir causalidade apenas por coincidência temporal.
9. Usar `inspect_url`/`inspect_urls` para evidência de indexação, crawl e canonical
   do Google; `list_sitemaps` para processamento de sitemaps. Sitemap sem erros
   não comprova indexação integral. Contagens incompletas exigem inspeção de URLs
   representativas. Inspeção não testa a página ao vivo nem solicita indexação.
10. Relatar propriedade, captura, datas, corte de frescor, tipo de pesquisa,
    dimensões, filtros, limites, paginação, métricas e limitações. Search Console
    mede a Busca Google; não mede receita de anúncios, conversões ou todo o tráfego.

Para medir entregas, registrar a data real de publicação, comparar janelas
completas equivalentes após 28 dias e repetir em 90 dias se necessário. Segmentar
as URLs e consultas afetadas. Não alterar páginas como parte de uma análise sem
essa tarefa estar autorizada.

## Relatórios e baseline

Quando houver uma análise suficiente para estabelecer referência, criar
`.codex/archive/seo/SEO_BASELINE_YYYY-MM-DD.md`, registrar parâmetros reproduzíveis
e limitações e só então atualizar `.codex/state/SEO_BASELINE_CURRENT.md`.
Preservar snapshots anteriores. O teste de sete dias deste guia não substitui
a baseline de 2026-10-27.

Pedido sugerido para uma próxima análise:

> Use o MCP Search Console para sc-domain:playerdojo.com. Confirme o acesso,
> determine o corte de dados completos e compare duas janelas adjacentes de 28
> dias de pesquisa web. Apresente as cinco oportunidades mais sustentadas por
> páginas e consultas, com parâmetros, limites e evidências. Não edite páginas.

## Diagnóstico

| Sintoma                                       | Ação                                                         |
| --------------------------------------------- | ------------------------------------------------------------ |
| Ferramentas ausentes no chat                  | Conferir registro e recarregar o Codex ou abrir novo chat    |
| Executável não encontrado                     | Conferir caminhos absolutos do Node e do pacote              |
| Autorização expirada ou refresh rejeitado     | Confirmar erro real e então repetir `login`                  |
| PlayerDojo não aparece                        | Conferir conta e permissões da propriedade no Search Console |
| Consulta vazia                                | Rever propriedade, datas completas, tipo e filtros           |
| Navegador indica sucesso, mas chamadas falham | Conferir conclusão no terminal e testar chamada real         |
| Cliente Google bloqueado                      | Investigar o provedor e avaliar alternativa OAuth revisada   |

## Referências

- [Fonte e instalação do provedor](https://github.com/sudomichael/search-console-mcp)
- [Configuração MCP no Codex](https://learn.chatgpt.com/docs/extend/mcp)
- [Autorização da API Google](https://developers.google.com/webmaster-tools/v1/how-tos/authorizing)
- [Semântica e limites do Search Analytics](https://developers.google.com/webmaster-tools/v1/searchanalytics/query)

Além das referências públicas, os esquemas das ferramentas carregadas e o código
local do pacote 0.1.2 foram conferidos para os limites e comportamento descritos.
