# Diagnóstico do aplicativo

## Avisos selecionados — 13/12/2026
- [x] Aplicar restrições de suspensão na leitura de posts, comentários, curtidas e fotos e na criação de curtidas, sem ampliar permissões existentes.
- [x] Testar as políticas em PostgreSQL isolado: oito testes de suspensão, acesso ativo, moderação, visitantes e preservação de restrições; 127 testes aprovados. Cinco políticas restritivas confirmadas no Lovable Cloud; nove avisos selecionados marcados como corrigidos. Nenhuma suspensão real foi alterada e nenhum teste no aparelho foi realizado.
- [ ] Dois avisos de ranking: aguardam escolha do proprietário sobre comprovação dos lançamentos; não alterar o histórico financeiro nem excluir participantes automaticamente.
- [ ] Dois avisos de mensagens administrativas: aguardam confirmação sobre limitar envios; manter o recurso existente e não ignorar os avisos.

## Card de Status estilo FIFA
- [x] Calcular pacotes e taxa da semana e patente pelas entregas concluídas, sem valores financeiros.
- [x] Criar imagem vertical com foto opcional, QR Code de indicação, compartilhamento nativo e download.
- [x] Adicionar testes das regras e validar o fluxo autenticado no celular; download 1080×1920 conferido com 118 entregas e taxa 98,3%, 95 testes aprovados.
- [x] Oferecer Semana, Mês, Ano e Trajetória; liberar Trajetória somente após mais de um ano de lançamentos e avisar quando um período não tem pacotes.
- [x] Validar os quatro períodos com conta temporária e lançamentos pela tela: imagens 1080×1920, totais e taxas corretos, download da Trajetória confirmado; 101 testes aprovados.

## Revisão completa de segurança — 01/12/2026
- [x] Executar verificação básica de acesso ao banco — nenhum problema encontrado.
- [x] Verificar dependências — foram encontrados avisos de vulnerabilidades que precisam de correção.
- [x] Concluir análise aprofundada — 18 apontamentos.
- [x] Admins desativados perdem permissões; leitura de recibos por IA exige Premium/teste (97 testes, compilação ok).
- [ ] Remover tarefas antigas de limpeza de contas e lembretes (ids 1 e 2) após a primeira execução das novas (ids 5 e 6), que só funcionam após publicar.
- [ ] Corrigir os problemas confirmados, atualizar dependências vulneráveis e validar com testes e nova verificação.
- [ ] Registrar a resolução dos alertas corrigidos e informar eventuais bloqueios antes de ampliar a divulgação.

## Vídeo vertical para TikTok (cadastros)
- [x] Roteiro e storyboard apresentados; continuação autorizada em 19/11/2026.
- [x] Substituir o apresentador fictício pelo rosto da foto enviada em 19/11/2026; quatro cenas geradas e conferidas em 20/11, galeria v2 pronta.
- [x] Preparar e conferir referências do entregador e imagens das cenas; geração com voz aprovada em 20/11/2026.
- [x] Gerar três cenas com voz (01, 02 e 05); 720x1280, quadros e presença de áudio conferidos em 22/11/2026.
- [x] Gerar a última cena com voz (06) — concluída em 23/11/2026, 2,447 créditos.
- [x] Capturar telas reais sem dados pessoais e montar legendas e encerramento; exemplos não salvos, sem alterar dados da conta.
- [x] Conferir e entregar o vídeo final: 24,164 s, 720x1280, Omni; imagens e presença/níveis de áudio conferidos. Escuta humana necessária para voz e sincronização labial antes de anúncio pago; sem promessa de tempo de preenchimento ou depoimento fictício.

## Melhorias para atrair motoristas (plano aprovado)
- [x] Resumo mensal em imagem com entregas, taxa e lucro opcional (oculto inicialmente), compartilhamento e link de indicação; download e abertura do WhatsApp conferidos com dados reais, celular/desktop sem erros, 75 testes aprovados. Compartilhamento nativo no WhatsApp depende de aparelho compatível e não foi exercitado; não publicado.
- [x] Sequência de dias lançados no Início (3 testes). Lembrete diário já existe às 8h para quem não lançou ontem.
- [ ] Lembrete com horário escolhido — aguarda decisão do usuário.
- [ ] Fortalecer página pública e destacar calculadora gratuita; depoimentos dependem de frases reais do usuário.
- [x] Selos pessoais de 100, 500 e 1.000 entregas no Feed, derivados dos dias trabalhados e entregas bem-sucedidas; limites conferidos em cinco testes, mais oito testes de cálculo. Conta autenticada mostrou 14.313 entregas e três selos após recarregar; celular/computador sem erros ou transbordamento. Publicado em 17/11/2026 com 80 testes aprovados.
- [ ] Destacar lucro do mês/comparação e confirmação de salvamento no Início.

## Feed com duração de 24 horas
- [x] Substituir limpeza que falha por exclusão autenticada de fotos e posts; tarefa SQL antiga pausada.
- [x] Informar a duração no Feed e testar: limpeza autenticada excluiu 2 posts vencidos e fotos, chamada sem credencial retornou 401; telas desktop/celular verificadas.
- [x] Configurar limpeza autenticada por hora com agendamento gerenciado; entrará em funcionamento no site após publicação.
- [x] Publicação solicitada com autorização do usuário em 15/11/2026 para meuentregapro.app; conclusão da implantação e primeira execução agendada ainda não verificadas.

## Correções da verificação completa de segurança
- [x] Corrigir execução de HTML no relatório e registro de dispositivos com o cliente do proprietário; testes incluídos nos 68 aprovados.
- [x] Invalidar a credencial antiga dos agendamentos sem executar envios ou exclusões; ambas as tarefas rejeitaram pedidos inválidos com 401.
- [x] Aplicar no banco as restrições Premium já existentes nas telas financeiras e na restauração; sete políticas restritivas conferidas.
- [x] Substituir links temporários de fotos por downloads autenticados; Feed conferido com fotos locais, telas autenticadas sem erros e sem transbordamento no celular.
- [x] Remover somente a conta fixa fictícia da revisão anterior e executar os 68 testes de regressão; prévia compilada com sucesso.
- [ ] Testar bloqueio com conta real sem Premium — aguarda escolha/autorização da conta pelo usuário; não alterar assinaturas existentes.
- [x] Concluir nova revisão aprofundada — resultado de 16/11 conferido em 17/11/2026: resta o alerta da credencial antiga, invalidada no banco de produção (comparação retornou false); quatro testes de autenticação aprovados. Catálogo de notificações mantém aviso leve por ser compartilhado.
- [x] Publicar correções — publicação confirmada na conversa anterior; nenhuma nova alteração no aplicativo nesta revisão.

# Pente-fino — 12/12/2026

- [x] Atualizar dependências com correções compatíveis e restringir funções internas do banco que não devem ser chamadas pelo aplicativo.
- [x] Corrigir os avisos de hooks no compartilhamento mensal, PIX e diagnóstico; checagem de código sem avisos funcionais.
- [x] Corrigir a legibilidade das opções não selecionadas em PIX e Fluxo de Caixa e conferir as telas no celular.
- [x] Repetir 119 testes, checagem de tipos e compilação; testar criação/exclusão de PIX, diagnóstico e geração da imagem mensal com conta temporária, removendo os registros do teste.
- [x] Repetir a verificação básica de segurança — nenhum achado; avisos restantes do banco são funções autenticadas necessárias, tabelas acessadas só por funções e recomendações de desempenho.
- [x] Migrar a ferramenta Android da versão 8 para a 9 — pacotes compatíveis atualizados; sem vulnerabilidades conhecidas na verificação de dependências. Projeto temporário com página mínima compilou debug e release com R8 em 13/12/2026; isso valida as ferramentas, não o funcionamento do aplicativo completo no aparelho. Release gerado sem assinatura de distribuição.

# Varredura de erros

- [x] Revisar notificações e tarefas automáticas sem envios ou exclusões reais
- [x] Corrigir falhas confirmadas: campos de metas, propagação de erros, avisos parciais, proteção contra exclusão parcial; testes com respostas simuladas
- [x] Conferir preferências autenticadas e corrigir atalhos do perfil; salvamento validado, sem avisos reais nem publicação.

- [x] Revisar carregamento, salvamentos e falhas de conexão
- [x] Corrigir edição vazia após carregamento, falhas silenciosas financeiras e confirmações; acrescentar 3 testes de regressão
- [x] Conferir navegação, criar/editar/excluir lançamento, preservar campos após falha de conexão, confirmar/excluir recebimento e pagar/excluir conta com a conta autenticada
- [x] Conferir segurança: sem achados críticos, apenas leitura autenticada do catálogo de tipos de notificação; sem publicação. Notificações externas e tarefas agendadas não exercitadas nesta revisão

# Teste grátis reduzido

- [x] Aplicar 3 dias em novos cadastros sem alterar validades existentes
- [x] Atualizar cadastro, Termos, Suporte e opção administrativa de teste
- [x] Conferir configuração de 3 dias, textos e preservação das 13 validades existentes; 24 testes passaram; não publicado

# Programa de indicações

- [x] Criar atribuição no cadastro e comissão única com liberação após 7 dias
- [x] Criar saldo, reserva e solicitações de Pix ou desconto a partir de R$ 10
- [x] Integrar aprovação administrativa, desconto e estorno por reembolso
- [x] Testar regras, segurança e telas sem publicar; remover registros temporários; 24 testes passaram

- [x] Criar diagnóstico seguro de cálculos, dados locais e backups
- [x] Adicionar acesso ao diagnóstico na tela Mais
- [x] Remover completamente a análise inteligente das observações
- [x] Validar compilação e visual no celular após a remoção

# Comunidade em tempo real

- [x] Exigir confirmação por link no e-mail antes do primeiro acesso
- [x] Criar comunidade gratuita para usuários cadastrados e confirmados
- [x] Bloquear links e limitar spam nas mensagens
- [x] Adicionar regras, respostas, denúncias e bloqueio de participantes
- [x] Adicionar moderação administrativa
- [x] Validar funcionamento no celular e no computador

# Comunidade Premium com ativação futura

- [x] Adicionar ativação manual sem reiniciar o prazo de transição
- [x] Aplicar acesso gratuito, Premium, administrador e transição de 30 dias no banco
- [x] Adicionar controle administrativo com confirmação
- [x] Mostrar transição, bloqueio e acesso aos planos na Comunidade
- [x] Exibir a etiqueta PRO na tela Mais somente após a ativação
- [x] Validar os estados de acesso no banco, celular e computador

# Moderação direta da Comunidade

- [x] Criar ocultação com motivo e histórico administrativo
- [x] Criar exclusão definitiva com confirmação reforçada
- [x] Adicionar ações diretas no chat e na área administrativa
- [x] Validar permissões, histórico, celular e computador

# Anonimato Premium na Comunidade

- [x] Proteger a identidade pública e preservar a identificação administrativa
- [x] Adicionar a preferência fixa de anonimato para assinantes Premium
- [x] Adaptar respostas, bloqueios e atualizações ao vivo para mensagens anônimas
- [x] Validar no celular e computador e publicar

# Preços do Premium

- [x] Corrigir o valor mensal para R$ 9,90 na tela inicial e nos Termos
- [x] Corrigir o valor anual para R$ 69,90 na tela inicial e nos Termos
- [x] Validar e publicar os valores corrigidos

# Reforço de confiabilidade

- [x] Corrigir notificações de recebimento com os campos reais
- [x] Aguardar confirmação antes de mostrar sucesso em lançamentos, perfil e exclusões financeiras
- [x] Avisar quando a conexão cair e quando voltar
- [x] Validar backups e restaurar todos os registros em uma única operação
- [x] Remover o token de notificações deste aparelho antes de sair
- [x] Criar e executar os testes essenciais
- [x] Validar os fluxos principais no celular e computador

# Multas e chat moderno

- [x] Criar multas com acesso individual e restauração atômica
- [x] Integrar multas aos registros, menus e backups
- [x] Renovar conversa e destacar Chat na navegação
- [x] Testar multas e backup de ponta a ponta; envio, links e moderação; telas no celular e computador

# Separação CNPJ e CPF

- [x] Corrigir dupla contagem: diárias no fiscal, recebimentos no caixa; 12 testes passaram e total fiscal conferido com diárias reais da conta disponível

- [x] Substituir classificação manual por separação automática: trabalho no CNPJ/MEI, contas e Pix no CPF
- [x] Separar totais mensais/anuais e exportação por CNPJ e CPF no Relatório MEI
- [x] Remover seletores manuais e pendências de classificação
- [x] Validar separação automática com registros reais de rota, Pix e conta; limpar os testes
- [x] Validar tela e downloads de relatórios com conta autenticada autorizada: PDF e CSV baixados; sem alterar validade Premium

## Próximos
- [x] Tela de métricas de crescimento (admin)
- [x] Envio de notas/recibos com leitura por IA, revisão antes de salvar, edição/exclusão e tabela exportável CSV; recibo fictício lido e fluxo autenticado validado. Somente dados extraídos são guardados, sem documento original e sem integrar ao lucro ou relatório fiscal. Não publicado.

- [x] Salas do bate-papo por estado (Brasil + UFs, escolha livre) — implementadas, testadas e publicadas conforme solicitação posterior.

# Landing page de captação
- [x] Página /calculadora com calculadora rápida e recursos reais do app
- [x] Conectar convites e resumo compartilhado a /conheca, preservar indicação até o cadastro e oferecer prévia e retorno pela tela de login.
- [x] Conferir navegação de convite no celular e computador e testes de indicação: oito testes aprovados; conta temporária confirmou convite e prévia, cadastro simulado confirmou código enviado sem criar outra conta ou enviar e-mail. Sem alterar comissões nem publicar.

# Radar da Estrada

- [x] Criar avisos por estado com expiração em 3 horas, limite de envio e identificação só do primeiro nome
- [x] Corrigir voto recusado: a regra de voto lia a tabela de avisos, que o motorista não pode ler; passa a usar função própria (migration 0025)
- [x] Corrigir apagamento do próprio aviso: mesma causa; passa a usar função autenticada que só apaga a linha de quem enviou (migration 0026)
- [x] Conferir o fluxo no celular com conta temporária: enviar aviso, votar "Ainda tá assim", mudar para "Liberou" (aparece "normalizou") e apagar; a lista volta a ficar vazia
- [x] Acrescentar 7 testes das regras de voto e apagamento; 108 testes aprovados
- [x] Publicação solicitada em 06/12/2026 para meuentregapro.app; verificação básica de segurança sem achados no commit novo

## Assistente MEI Premium
- [x] Incluir CNPJ e razão social no Perfil com os dados MEI existentes; salvamento e leitura após recarregar testados em conta temporária, DAS de R$ 80 preservado, celular/computador sem erros; 7 testes aprovados e políticas de acesso exclusivo do titular conferidas.
- [ ] Criar conversa especializada com fontes oficiais e acesso Premium validado no servidor.
- [ ] Conectar resumo fiscal do próprio motorista sem alterar cálculos ou registros.
- [ ] Adicionar atalhos na Central Fiscal e em Mais; testar acesso e conversa.

## Publicação da página Conheça — 16/12/2026
- [x] Confirmar que o endereço público ainda entrega a apresentação anterior apesar do commit publicado registrado.
- [x] Separar a apresentação da página em um módulo próprio, preservando endereço, indicação, preços e conteúdo.
- [x] Conferir a prévia e republicar; checagem de código aprovada.
- [x] Confirmar no endereço público a seção de novidades antes das telas; navegador em 360 × 651 confirmou os seis recursos e SOS no início em https://meuentregapro.app/conheca.

## Fechamento MEI pelo recebido — 22/12/2026
- [x] Usar recebimentos confirmados pela data real no relatório e no Assistente MEI, sem duplicar diárias.
- [x] Permitir registrar e excluir vendas avulsas CNPJ e incluí-las no relatório e resumo do assistente.
- [x] Testar virada do ano, pendências, classificação, salvamento e exportação; 132 testes aprovados.
