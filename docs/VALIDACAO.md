# Validação do Leque de Vagas

## Publicação e validação · 09/12/2026

As correções foram enviadas à `main` e publicadas automaticamente na Vercel. Foram mantidos a API da equipe e os registros existentes. As falhas do reteste de 08/12 estão preservadas abaixo como histórico; o resultado atual é este registro de 09/12.

- Corrigidos o link principal do README, o envio HTML do perfil, a leitura atual do perfil e a quebra de textos longos no celular.
- Incluídos atalho para o conteúdo, proteção de ambiente, script de teste do site e workflow de verificação.
- Atualizados `cross-spawn` para **7.1.2** e `minimatch` para **11.0.12**, sem troca de versão principal. `npm audit fix` terminou com **0 vulnerabilidades**.
- Lint, TypeScript, **39 testes** e build de produção (**30 páginas**, Next.js 16.4.6) aprovados. `git diff --check` e revisão dos arquivos publicáveis sem segredo local/chave privada passaram; somente `.env.example` entra no Git.
- No build local, `npm run verificar:site -- http://127.0.0.1:3100 --crud` aprovou **14 verificações sem falhas**, incluindo o envio HTML do perfil que travava. A candidata e as duas vagas criadas para esse ensaio foram removidas.

O commit [`ef47458`](https://github.com/joaovitor2410/lequedevagas-jv/commit/ef474587161b3cf289dbc89b29ea43c2653a4338) disparou o deployment [3fVNDWBFWjhz63xpqgNfRPQNLFt7](https://vercel.com/idea-flow-ia/lequedevagas-jv/3fVNDWBFWjhz63xpqgNfRPQNLFt7), confirmado no Chrome como **Ready / Production / Current**, com o domínio `lequedevagas-jv.vercel.app` associado. O [GitHub Actions da main](https://github.com/joaovitor2410/lequedevagas-jv/actions/runs/48293201656) concluiu com sucesso, usando checkout e instalação limpa.

### Resultado no site publicado

- `npm run verificar:site -- https://lequedevagas-jv.vercel.app --crud`: **14 verificações aprovadas; zero falhas**. Páginas públicas, proteção de visitantes, autenticação, cadastro candidata, publicação, edição, arquivamento, desarquivamento, candidatura, desistência, perfil, exclusão da própria conta, logout e recusas de autorização passaram.
- O envio HTML do perfil da Aurora Tech respondeu com **“Perfil salvo.”**, sem o timeout anterior. A gravação reenviou os valores existentes.
- As tentativas de editar/apagar vaga alheia, arquivar com id de outra autora, publicar/candidatar com papel inadequado e desistir da candidatura de outra pessoa foram recusadas pelas ações. Identidades injetadas no cadastro, vaga, candidatura e exclusão de conta foram ignoradas em favor da sessão.
- A candidata e as duas vagas criadas no ensaio foram removidas; as candidaturas temporárias também. O catálogo voltou às **12 vagas**.
- No Chrome, Ana entrou novamente e o perfil exibiu **“Perfil salvo.”** com JavaScript. A descrição sem espaços da DEV FRONT, recolhida e expandida, passou a quebrar linha dentro da largura de **390 px**, sem o vazamento anterior.

No acabamento, foi acrescentado `app/icon.svg` pela convenção de metadados do Next.js para eliminar a requisição de ícone ausente. `engines.node` foi fixado em **24.x**, alinhado com `.nvmrc` e CI, evitando atualização automática para uma nova versão principal na Vercel. Lint, TypeScript e os 39 testes passaram novamente; o build final gerou **31 páginas/rotas**, incluindo o ícone estático.

### Limites e participação da equipe

As falhas técnicas reproduzidas no reteste anterior receberam correção e o CRUD publicado passou. A revisão visual não equivale a uma auditoria completa de acessibilidade: relatório axe, todos os estados de indisponibilidade no navegador e revisão exaustiva de teclado/tema claro não foram executados. Falhas técnicas e preservação de estado têm cobertura nos testes automatizados.

A participação individual e a revisão das decisões com as palavras dos integrantes continuam dependendo da equipe. Não foi identificado commit de Abraao no histórico consultado; nenhum commit foi criado ou reatribuído em seu nome.

## Registro dos testes de 08/12/2026

Site avaliado: <https://lequedevagas-jv.vercel.app/>. Equipe da API: **jv-e-abraao**. A aplicação local passou nas verificações abaixo. A autenticação de produção foi corrigida: o login da Ana chegou ao painel no Chrome e a sessão permaneceu válida após recarregar. As demais alterações locais ainda precisam ser publicadas.

## Reteste da lista da professora · 08/12/2026

Foram conferidos separadamente o domínio publicado, o clone da **main remota** no commit `44b6ed9` e a revisão local com alterações ainda não publicadas. O link do README avaliado nesta rodada foi o do clone remoto, como a professora descreveu. As provas de interface foram feitas no Chrome, incluindo uma janela anônima para visitante/candidata/Bruno e a sessão da Ana na janela normal.

| Requisito | Resultado desta rodada | Evidência e limite |
| --- | --- | --- |
| Dados na API da equipe; Prisma removido | Aprovado | Equipe `jv-e-abraao`; leituras e escritas reais; sem dependências ou arquivos executáveis Prisma |
| Mural aberto, recente primeiro e filtros na URL | Aprovado | HTTP conferiu situação e ordem; Chrome abriu link com os quatro filtros e manteve 2 resultados após recarregar; `iniciante=false` mostrou 0 e limpar voltou às 12 vagas |
| Login, cadastro candidata e saída | Aprovado | Ana/Bruno/Carla por HTTP; candidata nova pelo Chrome entrou no painel; papel de empresa injetado no cadastro foi ignorado; saída observada com botão desabilitado “Saindo…” |
| Publicar, editar, arquivar, desarquivar e apagar | Aprovado nos testes de ação | Escritas pela aplicação publicada e confirmação na API; apagar exibiu diálogo no Chrome e Cancelar manteve a vaga |
| Candidatura, painel e desistência | Aprovado | Candidata nova enviou pelo Chrome; painel exibiu a candidatura; Cancelar desistência preservou-a; desistência efetiva foi validada por HTTP |
| Apagar própria conta | Aprovado | Enviar id da Ana no formulário não mudou a identidade da sessão; só a candidata temporária foi apagada, suas candidaturas sumiram, a sessão terminou e novo login foi recusado |
| Painel e perfil da empresa | Parcial | Painéis mostraram as vagas próprias; perfil da Nuvem Rosa salvou no Chrome com JavaScript; envio HTML sem JavaScript do perfil da Aurora Tech atingiu timeout |
| Regras dentro da Server Action | Aprovado | Candidata e outra empresa recusadas; identidade injetada ignorada; outra candidata não desiste da candidatura alheia; id adulterado no DevTools recusado |
| Carregamento e mensagens de formulário | Parcialmente exercitado | Validações/recusas e espera de logout observadas; testes automatizados cobrem falhas técnicas; não foi injetada indisponibilidade em cada formulário do deployment |
| Tailwind, responsividade e acessibilidade básica | Parcial | Mural a 390 px em uma coluna, filtros e rótulos funcionaram; texto sem espaços no detalhe ainda ultrapassa a largura disponível |
| Vercel e integração com main | Configuração confirmada | Domínio publicado e fonte `main`; não foi feito novo push nesta rodada para produzir um evento de deploy automático |
| Build e lint da main clonada | Aprovado | Clone remoto sem aplicar alterações locais: `npm ci`, configurar ambiente, lint, 36 testes e build concluíram com código 0 |
| Nenhum segredo no repositório | Sem indícios encontrados | Só `.env.example` versionado; `.env.local` ignorado; nenhum ambiente privado, chave privada ou token conhecido nos padrões consultados; segredo local ausente do histórico |
| README completo e link correto na main | Falha no link | O clone ainda aponta para `https://lequevagas.vercel.app/`, que respondeu 404 `DEPLOYMENT_NOT_FOUND`; o endereço correto está apenas na alteração local |
| Participação individual no Git | Pendência | Não foi identificado commit de Abraao na main consultada; aparecem João Victor/JayV e os autores da referência original |

### Falhas e pendências identificadas

1. **Link do README remoto:** o primeiro passo da professora abre um domínio inexistente. A correção local ainda não está na `main`.
2. **Perfil por envio HTML sem JavaScript:** `POST /empresas/aurora-tech/editar` ficou pendente e atingiu o limite de 30 segundos do teste. O ensaio reenviou os mesmos dados, sem mudar o conteúdo da empresa. O teste completo da Vercel terminou com **14 verificações aprovadas e 1 falha**. No Chrome com JavaScript, o perfil da Nuvem Rosa exibiu “Perfil salvo.”; os dois modos não foram tratados como equivalentes.
3. **Descrição longa a 390 px:** o texto contínuo da vaga DEV FRONT não quebra linha no deployment atual. O mural se adapta à largura; a falha está no detalhe com texto sem espaços. A correção de quebra já está localmente, ainda sem publicação.
4. **Auditoria adicional de dependências:** `npm audit` apontou **1 vulnerabilidade crítica em cross-spawn e 1 baixa em minimatch**, ambas em dependências de desenvolvimento. `npm audit --omit=dev` retornou **0**. O aviso crítico descreve injeção de comandos no Windows: [cross-spawn](https://github.com/advisories/GHSA-ghv9-86vm-4v8m). O segundo aviso trata do cache compartilhado de padrões: [minimatch](https://github.com/advisories/GHSA-3924-r96c-gp9w). A auditoria foi feita no clone e na revisão local; nenhuma dependência foi atualizada nesta rodada.
5. **Histórico individual:** as contribuições de Abraao precisam aparecer com autoria real; a verificação não cria nem reatribui commits para satisfazer a avaliação. A revisão do README com as palavras dos integrantes também depende deles.

### Prova do ID trocado no DevTools

Foram criadas duas vagas chamadas `TESTE TEMPORARIO DEVTOOLS ANA …` e `TESTE TEMPORARIO DEVTOOLS BRUNO …`. Na sessão da Ana, o campo oculto `name="id"` da vaga de teste dela foi editado no painel Elements do Chrome para conter o id da vaga de teste do Bruno. Ao clicar Arquivar, a aplicação exibiu **“Só quem publicou pode arquivar esta vaga.”**. GETs posteriores confirmaram que ambas continuavam abertas.

A revisão automática de ações havia impedido uma tentativa inicial em vaga preexistente; esse clique não foi enviado. A prova foi concluída com os dois registros descartáveis acima, sem solicitar nem realizar alteração nas vagas anteriores.

### Limpeza e execução local

As duas vagas do ensaio HTTP principal, as duas vagas da prova visual do DevTools, a candidata do ensaio HTTP e a candidata criada no Chrome foram removidas. As candidaturas temporárias também foram removidas; o catálogo terminou novamente com **12 vagas**. Os perfis foram salvos com os mesmos valores existentes.

O clone da main teve **36 testes aprovados**. Na revisão local, **39 testes**, lint e TypeScript passaram. A diferença é composta pelas alterações locais ainda não enviadas. Esta rodada registrou os resultados; não fez push nem novo deployment.

## Resultado local registrado em 08/12/2026

| Verificação | Resultado em 08/12/2026 |
| --- | --- |
| Instalação limpa | `npm ci` aprovado em clone temporário com as alterações desta revisão, sem copiar `.env.local`, `.next` ou `node_modules` |
| Ambiente da cópia limpa | `npm run configurar` gerou um segredo novo, exclusivo do teste |
| `npm run lint` | Aprovado, zero avisos |
| `npm run typecheck` | Aprovado |
| `npm test` | **39 testes aprovados**, zero falhas |
| `npm run build` | Aprovado na cópia limpa e no projeto; Next.js 16.4.6; 30 páginas no último build |
| `npm run verificar:site -- http://127.0.0.1:3100 --crud` | **14 verificações aprovadas**, zero falhas; formulários e Server Actions reais no build de produção, usando a API remota |
| Limpeza dos testes | As duas vagas temporárias e a candidata criada foram removidas; nenhuma importação/substituição do catálogo |
| `git diff --check` | Aprovado |
| Prisma | Ausente das dependências e do código executável |
| Ambiente no Git | Apenas `.env.example`; `.env.local` ignorado; nenhum arquivo privado de ambiente encontrado no histórico consultado |
| Segredo local | Não encontrado nos arquivos versionados nem no histórico; os exemplos textuais e o gerador de segredo não são credenciais reais |
| Vercel: páginas públicas | Home, entrar, cadastro, vagas, empresas, sobre, termos e privacidade: **200** |
| Vercel: visitante em página protegida | Redirecionamento para `/entrar` |
| Vercel: autenticação | **200** em providers, sessão e CSRF após configurar `AUTH_SECRET` e refazer o deployment; Ana autenticada no Chrome |
| `npm run verificar:site` na Vercel | **11 verificações aprovadas**, zero falhas, somente leitura, após o redeploy |
| Vercel: CRUD completo | Retestado: etapas de CRUD/permissão passaram; o ensaio completo falhou no envio HTML do perfil. Complementos de desistência, conta e logout passaram separadamente |
| Integração Git/Vercel | Branch de produção **main** e domínio principal confirmados no painel; novo deployment **Ready** |

O clone temporário foi criado a partir do Git local e recebeu os arquivos alterados e novos desta revisão. Esse teste valida uma instalação limpa da alteração proposta; não significa que ela já foi enviada para a `main` remota.

## Fluxos locais comprovados com a API real

- Login das contas Ana, Bruno e Carla; saída da conta e perda de acesso ao painel.
- Cadastro inválido com erros ligados aos campos; cadastro válido entra automaticamente como candidata, mesmo enviando `papel=empresa` e outra empresa no formulário.
- Publicação por Ana e Bruno; empresa e autoria injetadas são ignoradas.
- Candidata não publica. Candidata e outra empresa não editam nem apagam a vaga alheia. ID de arquivamento trocado por uma vaga de outra autora não altera essa vaga.
- Edição altera título e checkbox, preservando id, autoria, empresa, data e situação, mesmo com esses campos adulterados.
- Empresa não envia candidatura. A candidata envia com a identidade da sessão; repetição não duplica; o painel mostra a candidatura. Outra candidata não consegue desistir dela; a dona consegue.
- Arquivamento tira a vaga do catálogo e mantém o detalhe acessível sem receber candidatura. Desarquivamento devolve a vaga ao catálogo.
- Perfil alheio recusado. Perfil próprio salvo com os mesmos valores, sem mudar o conteúdo da Aurora Tech.
- Exclusão da própria conta ignora id de outra pessoa enviado no formulário, remove as candidaturas e encerra a sessão.
- Exclusão das vagas criadas no teste, com resposta 303 e confirmação por GET 404 na API.

O script não imprime senhas, cookies ou segredos. São envios HTTP, sem executar o JavaScript da interface. A rodada visual posterior está registrada abaixo.

## Testes visíveis no Chrome · 08/12/2026

Executados no Google Chrome do computador, com interação pela interface nativa. O conector de abas não estava disponível, mas o controle do aplicativo funcionou. Foram exibidas capturas durante os testes; não foram salvos arquivos de imagem no repositório. Tema escuro do sistema; visualização de celular configurada no DevTools em **390 × 844 px**.

| Teste no domínio publicado | Resultado observado |
| --- | --- |
| Busca por `junior` | 6 resultados, incluindo títulos com “Júnior” |
| Busca + área Front-end + senioridade Júnior + iniciante Sim | 2 resultados; os quatro valores aparecem na URL |
| Recarregar a URL filtrada | Campos, seleção e os 2 resultados preservados |
| Busca sem correspondência | 0 de 12 e mensagem para alterar ou limpar filtros |
| Limpar filtros | URL retorna a `/vagas`, campos limpos e 12 resultados |
| Descrição da vaga | “ver mais” expande; botão muda para “ver menos” |
| Copiar link | O botão exibiu a confirmação de cópia |
| Candidatura de visitante | Recusada com “Entre como candidata para se candidatar.”; habilidade selecionada preservada |
| Abas da Aurora Tech pelo teclado | Seta para a direita troca Sobre → Vagas e leva o foco junto |
| Minha área sem sessão | Redireciona para `/entrar` |
| Login com campos vazios | Mensagens de e-mail inválido e senha obrigatória |
| Cadastro com nome curto, e-mail inválido e senha curta | Erros específicos nos três campos; nome e e-mail preservados, senha limpa |
| Vaga inexistente | Tela “Vaga não encontrada”, com retorno ao mural |
| Mural a 390 px | Navegação quebra em linhas, filtros empilham e cards ficam em uma coluna |
| Detalhe DEV FRONT a 390 px | **Problema:** a descrição sem espaços ultrapassa a largura disponível no deployment atual; a quebra de texto já foi adicionada localmente, ainda sem publicação |
| Login válido da Ana | Na rodada inicial falhou por configuração. Após a correção abaixo, abriu `/painel` com “Olá, Ana Souza” e as vagas da Aurora Tech; recarregar preservou a sessão |

Na rodada inicial, o login impediu testar os painéis, o CRUD autenticado, a desistência e a exclusão pelo navegador no domínio publicado. Não foi criada uma conta válida nessa rodada. Depois da correção, o painel da Ana foi conferido e ficou aberto no Chrome. Os demais fluxos autenticados ainda precisam de nova rodada visual. Não houve salvamento de senhas no Chrome nem alteração das vagas ou contas existentes.

## Correção do login na Vercel · 08/12/2026

Os logs de execução do projeto registravam `[auth][error] MissingSecret: Please define a secret` em `/entrar`, no callback de credenciais e nas páginas protegidas. A tela de variáveis do projeto estava vazia. A causa foi confirmada no ambiente de produção.

Foi gerado um segredo criptograficamente aleatório de 256 bits e cadastrado como **Secret**, chave `AUTH_SECRET`, no ambiente **Production**. O valor não foi impresso nem incluído no repositório. A Vercel exigiu uma verificação de identidade para continuar o redeploy; a etapa foi concluída com o código informado pelo proprietário, sem registrá-lo nos arquivos.

O novo deployment [o1GTb33khWgdtrqqdd7mPYsxf8ei](https://vercel.com/idea-flow-ia/lequedevagas-jv/o1GTb33khWgdtrqqdd7mPYsxf8ei) ficou **Ready / Production / Current**, associado a `lequedevagas-jv.vercel.app`. Ele usou a fonte já publicada da `main`, commit `44b6ed9`, com as variáveis atualizadas; as alterações locais desta revisão não foram enviadas ao GitHub.

Validação posterior: login de Ana no Chrome abriu o painel da Aurora Tech, a recarga manteve a sessão, e `npm run verificar:site` aprovou as 11 verificações públicas/de autenticação. A correção não exigiu mudar a senha da Ana ou seus dados na API.

## Correções desta revisão

- Corrigido o endereço publicado no README e no guia de execução.
- Resolvido um travamento no envio HTML do perfil: o slug agora é vinculado à ação na página de servidor. A edição também lê o perfil atual sem cache compartilhado.
- Adicionado `verificar:site`, com diagnóstico de autenticação antes de qualquer escrita e limpeza dos recursos criados pelo teste.
- Adicionado workflow de lint, TypeScript, testes e build para pushes na `main` e pull requests. Ele ainda não foi executado no GitHub; os comandos equivalentes passaram na cópia limpa.
- Builds na Vercel agora exigem `AUTH_SECRET`; dois testes verificam a recusa sem segredo e a ausência dele nos logs quando configurado.
- Ampliado o `.gitignore` para todos os arquivos `.env*`, preservando somente o exemplo.
- Adicionados atalho para o conteúdo e quebra de textos longos no celular.

## Pendências registradas em 08/12/2026

As pendências técnicas de publicação, perfil, texto longo e dependências desta lista foram tratadas na revisão de 09/12 acima. A lista abaixo preserva o diagnóstico anterior.

1. Publicar as alterações locais, incluindo o link correto do README, a correção do formulário do perfil e a quebra de textos longos. Repetir `npm run verificar:site -- --crud` para conferir o envio HTML que falhou nesta rodada. A autenticação de produção já foi corrigida.
2. Atualizar as dependências de desenvolvimento afetadas pela auditoria e repetir os checks pertinentes. Não foi aplicada correção de dependências durante esta rodada de testes.
3. Completar a revisão visual dos estados de falha em cada formulário, tema claro, relatório axe e teclado. Após a publicação, repetir a checagem da descrição longa; o fluxo normal com JavaScript do perfil e as recusas de acesso foram conferidos no Chrome.
4. Registrar as contribuições reais com o usuário de cada integrante e revisar as explicações do README com as próprias palavras. O histórico consultado contém João Victor/JayV e os autores da referência original; nenhum commit de Abraao foi identificado. Não foram criados commits nesta revisão.

O [passo a passo](PASSO_A_PASSO.md) traz os comandos e a sequência de diagnóstico da publicação.

## Registro anterior · 24/11/2026

O conteúdo abaixo preserva a validação anterior. Seus resultados de domínio, contagens e pendências foram substituídos pelo registro de 08/12/2026 acima.

Escopo: requisitos atuais das aulas 01 a 11, cards, desafios e briefing da disciplina. Equipe preservada: **jv-e-abraao**. João Victor Azevedo: frentes 1 e 2; Abraao Nerys: frentes 3 e 4.

Ambiente da verificação: Node 24.22.0, npm 11.19.1, Next.js **16.4.6**, React 19.2.7 e Auth.js 5.0.0-beta.32. Next 16.3.4 foi atualizado por correções de segurança compatíveis; o lockfile registra as versões usadas.

## Comandos executados

| Verificação | Resultado |
| --- | --- |
| `npm run typecheck` | Aprovado |
| `npm run lint` | Aprovado; zero erros e zero avisos |
| `npm test` | **36 testes aprovados**, zero falhas |
| `npm run verificar:api` | GETs reais de vagas, empresas e números: **200** |
| `npm run build` | Aprovado; **31 páginas geradas**, sem warnings de build |
| `npm audit --json` | **0 vulnerabilidades** |
| `git diff --check` | Aprovado |
| Ambiente no Git | Apenas `.env.example`; segredo local não encontrado nos arquivos versionados |
| Histórico de `.env` e `.env.local` | Nenhum commit retornado pela consulta desses dois caminhos |
| Banco antigo | Sem dependências, schema, seed, migrations ou pasta Prisma |
| JSON local | 12 vagas, 5 empresas, 6 áreas, 3 senioridades; slugs compatíveis; descrições de pelo menos 300 caracteres |

Os testes de ações usam mocks de módulos do Node. No Node 24 utilizado, o runner informa que o recurso é experimental e que `namedExports` está depreciado; isso se limita ao teste e não aparece no lint, no build ou na aplicação. A configuração foi mantida compatível com o mínimo Node 22.18 indicado no projeto.

## O que os testes exercitam

- Cache público e leituras pessoais/autorização com `no-store`.
- 404 de detalhe, catálogo indisponível, 401, 409, 422, 503 e falha de conexão.
- PUT completo, PATCH só de situação, DELETE com resposta 204 sem corpo e ids codificados.
- Autoria em editar, apagar, arquivar e desarquivar, incluindo visitante, candidata e outra empresa.
- Injeção de empresa, autora, id, data e situação na edição: campos protegidos não são enviados no PUT.
- Publicação e candidatura com identidade da sessão, ignorando valores adulterados no formulário.
- Desistência da própria candidatura e recusa quando a sessão muda para outra pessoa.
- Exclusão da conta exclusivamente pelo id da sessão; 409 mantém sessão; sucesso invalida candidaturas e encerra a sessão.
- Recusas preservam campos e checkbox; nenhuma invalidação de cache antes de sucesso.
- Esquemas com limites do backend e cadastro sem papel controlado pelo formulário.
- Busca por título/empresa sem acento ou maiúscula; filtros combinados de área, senioridade e iniciante, incluindo `false`.
- Login distingue credenciais inválidas de falha técnica, preserva redirect e não devolve senha.

Todas as escritas desses testes usam respostas simuladas. Nenhuma vaga, empresa, conta ou candidatura compartilhada foi criada, editada, arquivada ou apagada nesta revisão.

## Verificação HTTP da aplicação de produção

Foi iniciado `npm start` em porta local isolada. A verificação usou HTTP e sessões locais independentes, com as três contas didáticas. As credenciais públicas do laboratório foram usadas somente no login; cookies não foram impressos nem persistidos em arquivo.

| Fluxo | Resultado observado na resposta HTTP |
| --- | --- |
| Home, vagas, empresas, sobre, entrar e cadastro | 200 e título principal esperado |
| Visitante em painel, publicar, editar vaga e editar empresa | Redirecionado para `/entrar` |
| `GET /api/vagas` | Lista JSON válida |
| `GET /api/empresas/nao-existe` | 404 |
| Login Ana | Painel com seção de arquivadas e exclusão da própria conta |
| Ana em `/vagas/1/editar` | Campos preenchidos, salvar e apagar disponíveis |
| Bruno em `/vagas/1/editar` | Mensagem de recusa de autoria |
| Bruno no perfil da Aurora Tech | Mensagem de recusa |
| Login Carla | Painel de candidaturas próprias |
| Carla em `/vagas/nova` | Publicação recusada |

Essas verificações confirmam respostas de servidor e o fluxo de sessão. Não substituem execução de JavaScript, interação com o diálogo de confirmação, medição de acessibilidade ou inspeção visual em navegador.

## Saída do build

Saída observada, com as listas de ids de detalhe resumidas:

```text
▲ Next.js 16.4.6 (Turbopack)
- Environments: .env.local
✓ Compiled successfully
✓ Generating static pages (31/31)

Route (app)                     Revalidate  Expire
○ /                             1m          1y
○ /_not-found
ƒ /api/auth/[...nextauth]
ƒ /api/empresas/[slug]
ƒ /api/vagas
○ /cadastro
○ /empresas                      1m          1y
● /empresas/{slug}               1m          1y
ƒ /empresas/[slug]/editar
○ /entrar
ƒ /painel
○ /privacidade
○ /sobre
○ /termos
○ /vagas                         1m          1y
● /vagas/{id}                    1m          1y
ƒ /vagas/[id]/editar
ƒ /vagas/nova
ƒ Proxy (Middleware)
```

As quatro páginas pessoais são dinâmicas. Mural, início e detalhes públicos mantiveram pré-geração. O grupo `(institucional)` não aparece nas URLs. O catálogo filtrável usa `useSearchParams` dentro de Suspense.

## Limites e pendências reais

- O navegador automatizado não ficou disponível nesta sessão. Não foram produzidos novos prints, medições axe, provas de teclado ou validação visual a 390 px.
- Os fluxos de escrita foram testados com respostas simuladas, sem alterar os dados da API. Cadastro real, exclusões reais e os três estados visuais dos formulários precisam da prova da equipe com dados descartáveis.
- O domínio `https://lequevagas.vercel.app/` respondeu **404**, cabeçalho `x-vercel-error: DEPLOYMENT_NOT_FOUND`. O usuário confirmou que esse endereço precisa ser recuperado.
- A integração Vercel foi localizada e oferecida, mas ainda não estava conectada. Não houve publicação, alteração de domínio ou configuração de conta.
- A atualização consolidada é registrada no histórico da `main` do [repositório da equipe](https://github.com/joaovitor2410/lequedevagas-jv). O envio ao GitHub não comprova publicação na Vercel. PRs, contribuições e reviews por frente continuam sendo evidências acadêmicas da participação real da dupla.
- A importação dos JSON não foi executada, pois substitui as vagas da equipe. O diagnóstico informativo não grava dados.
- A divisão em dupla foi documentada como informada; a exceção em relação ao briefing ainda precisa de confirmação com a disciplina.

O [passo a passo](PASSO_A_PASSO.md) orienta execução, provas e recuperação da Vercel. A [auditoria por aula](AUDITORIA-DISCIPLINA.md) relaciona requisitos, implementação, fontes e evidências ainda necessárias. O registro anterior de 17/11 descrevia outra equipe de API e não foi usado como prova de funcionamento desta revisão.
