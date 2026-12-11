# Agendo
 
Aplicação web para organizar tarefas do dia a dia, com prazos, áreas, calendário e estatísticas. Começou como projeto de aprendizagem em React. Hoje tem autenticação real, uma base de dados relacional com regras de segurança, modo escuro, acessibilidade e testes automáticos.
 
Vercel: https://agendo-react.vercel.app/login
 
## Tecnologias
 
| Tecnologia | Utilização |
| --- | --- |
| React 18 + Vite | Base da aplicação e ambiente de desenvolvimento |
| React Router 6 | Navegação, rotas protegidas e estado dos filtros no endereço |
| TanStack React Query 5 | Pedidos ao servidor, cache, sincronização e paginação do arquivo |
| Context API | Sessão, perfil (`AuthContext`) e tema (`DarkModeContext`) |
| Supabase | Autenticação, PostgreSQL com Row Level Security e Storage (fotos de perfil) |
| Tailwind CSS | Estilos com cores em variáveis CSS (modo claro e escuro) |
| FullCalendar 7 | Calendário mensal e semanal |
| Recharts 3 | Gráficos da página Início |
| Vitest + Testing Library + MSW | Testes automáticos |
| React Hot Toast, Lucide React, ESLint | Avisos, ícones e qualidade do código |
 
## Funcionalidades
 
### Tarefas
- Criar, editar, concluir e apagar tarefas, com datas de início e fim, uma ou mais áreas e prioridade (★)
- Filtros (estado, prazo, prioritárias), pesquisa e ordenação, guardados no endereço para se poderem partilhar
- Lista de 25 em 25 com "Ver mais" e uma barra com o progresso de hoje
- Endereços legíveis (`/tarefas/comprar-pao-a1b2c3d4`) que continuam a funcionar depois de mudar o título
 
### Arquivo
- As tarefas concluídas há mais de 30 dias saem da lista e passam para o Arquivo
- Filtros por ano, mês, dia, área e pesquisa, com carregamento de 50 em 50 e opção de reabrir
 
### Áreas
- Pessoal e Trabalho já vêm com a app, e cada utilizador pode criar as suas com uma de 7 cores
- Ao arquivar ou apagar uma área, escolhe-se outra para as tarefas que ficariam sem nenhuma
 
### Início e calendário
- Cartões com as tarefas por fazer, atrasadas, de hoje e prioritárias, e listas de hoje e dos próximos 7 dias
- Gráficos "Criadas vs concluídas" (14 dias) e "Tarefas por área"
- Calendário com uma bolinha por tarefa (vermelha por fazer, verde concluída) e a lista do dia escolhido
 
### Conta e definições
- Registo com confirmação de email, login, recuperação de palavra-passe e rotas protegidas
- Perfil com foto (reduzida no browser antes de enviar), nome e "Sobre mim"
- Preferências (vista do calendário e ordenação por omissão), alterar a palavra-passe e terminar todas as sessões
- Exportar os dados em JSON e apagar a conta, como pede o RGPD
 
### Interface
- Modo claro e escuro, que segue o sistema na primeira visita; responsivo a partir dos 320px
- Contrastes verificados, navegação completa por teclado, e menus e janelas anunciados ao leitor de ecrã
 
## Decisões técnicas
 
| Problema | Decisão | Porquê |
| --- | --- | --- |
| Manter as tarefas sincronizadas entre páginas | React Query em vez de guardar tudo num Context | Trata da cache, atualiza os dados depois de cada alteração e dá os estados de carregamento sem código repetido |
| Regras que podiam ser contornadas pela API | Regras na base de dados (RLS, funções, triggers), além do formulário | Quem chama a API diretamente esbarra nas mesmas regras: só vê os seus dados, não passa dos limites e nenhuma tarefa fica sem área |
| Abuso e crescimento da base de dados | Limites por conta: 1000 tarefas ativas, 10 000 no total e 50 áreas; título até 255 e descrição até 5000 caracteres | Protege os 500 MB do plano gratuito sem afetar o uso normal |
| Lista enorme ao fim de meses de uso | Arquivo como filtro pela data de conclusão | Nada é movido nem há processos agendados no servidor; a regra dos 30 dias aplica-se sozinha |
| Uma tarefa pode pertencer a várias áreas | Tabela de ligação N:N (`task_tags`) | Permite filtrar e contar por área sem duplicar tarefas |
| Filtros que se perdem ao voltar atrás | Estado no endereço (`?filtro=pendentes&ordem=prazo`) | O botão "voltar" funciona e os filtros podem ser partilhados |
| Modo escuro sem repetir classes | Cores em variáveis CSS usadas pelo Tailwind | O tema muda num só sítio, incluindo o calendário e os gráficos |
| Fotos grandes a ocupar espaço | Recorte e redução no browser (256×256, WebP) | Cada foto fica com poucos KB e não há custos de transformação no servidor |

## Design e acessibilidade
 
O estilo é minimalista e inspirado no Notion: fundos neutros, uma cor de destaque (azul) e as cores das áreas na paleta do Notion, ajustadas para o modo escuro.
 
Os contrastes foram verificados com o axe-core em todas as páginas, nos dois temas, a 320px e a 1280px. O texto tem pelo menos 4,5:1 e os contornos e gráficos pelo menos 3:1. Os menus, as janelas de confirmação e o calendário funcionam só com teclado, e os contadores e dicas estão ligados aos campos para o leitor de ecrã.
 
Componentes reutilizáveis como `Button`, `FormField`, `ConfirmDialog` e `TagBadge` mantêm o mesmo aspeto em toda a app.
 
> **Nota:** toda a direção visual (estilo, cores, organização das páginas e escolhas de usabilidade) foi definida por mim. A implementação do sistema de estilos (tema do Tailwind, modo escuro, componentes e regras de acessibilidade) foi feita com apoio de IA, como forma de acelerar o processo, e depois revista e ajustada por mim.

## Base de dados
 
```
auth.users ─1:1─ profiles
     │
     └─1:N─ tasks ─N:N─ tags        (via task_tags)
     └─1:1─ avatars/<id>/avatar      (Storage)
```

- `profiles` guarda o nome, o "Sobre mim", a foto e as preferências
- `tasks` guarda as tarefas com datas, prioridade e data de conclusão, que é a própria base de dados a preencher
- `tags` e `task_tags` guardam as áreas do sistema e do utilizador e a ligação às tarefas
- Todas as tabelas e o Storage têm Row Level Security: cada conta só lê e altera o que é seu
- Há permissões por coluna, para que o dono e as datas de criação e conclusão só possam ser escritos pela base de dados
 
Para uma base de dados nova, basta correr [`supabase/schema.sql`](supabase/schema.sql).

> **Nota:** o modelo de dados (tabelas, relações, regras e limites) foi pensado por mim. O SQL (tabelas, políticas de RLS, funções e triggers) foi escrito com apoio de IA, para acelerar o processo, e depois analisado e testado por mim.

## Testes
 
A app tem 164 testes automáticos, com Vitest, React Testing Library e MSW. Correm em poucos segundos, sem internet nem base de dados real.
Os testes unitários cobrem as funções com lógica: validações, datas, ordenação e arquivo. Os testes de componentes fazem o que a pessoa faz (escrever, clicar, confirmar o resultado no ecrã) e procuram os elementos como um leitor de ecrã, pelo papel e pelo texto.
 
A API do Supabase é simulada ao nível da rede com o MSW. A app corre com o código verdadeiro e só a resposta do servidor é simulada, com as mesmas regras da base de dados.
 
Cada teste fica ao lado do ficheiro que testa (`validateTask.js` → `validateTask.test.js`). A pasta `src/test/` tem só as ferramentas de apoio.
Alguns dos casos verificados:
 
| Área | Caso |
| --- | --- |
| Limites | 255 caracteres são aceites e 256 recusados; colar 6000 caracteres automaticamente corta 1000 e fica com 5000 |
| Limites | A 1001.ª tarefa ativa mostra a mensagem do limite sem perder o que a pessoa escreveu; as arquivadas não contam |
| Arquivo | Uma tarefa concluída há 29 dias e 23 horas fica na lista; com 30 dias e 1 minuto passa para o arquivo |
| Datas | Tarefas que atravessam a passagem de ano, o 29 de fevereiro e a mudança de hora |
| Conta | Apagar a conta só fica ativo com o email certo; se a remoção da foto falhar, a conta não é apagada |
| Segurança | Sem sessão, uma página privada leva ao login; uma tarefa de outra conta nunca aparece |
| Acessibilidade | Menu da conta com setas, Home, End e Escape; o foco vai para a primeira tarefa nova depois de "Ver mais" |

> **Nota:** os cenários a testar (limites, segurança, regras, casos-limite) foram definidos por mim. A escrita dos testes e da estrutura de apoio (MSW, base de dados em memória) foi feita com apoio de IA, para automatizar o processo, e depois corrida, testada e validada por mim.

## Resolução de problemas
 
| Problema | Causa | Solução |
| --- | --- | --- |
| Uma tarefa criada logo ao abrir a página não aparecia na lista | O React Query reaproveitava o pedido que ainda estava a decorrer, com os dados antigos | Cancelar os pedidos em curso (`cancelQueries`) antes de pedir os dados de novo |
| Os gráficos ficavam com as cores do tema anterior | A classe `dark` só era aplicada depois de o React desenhar os gráficos | Aplicar a classe no próprio clique, antes de atualizar o estado |
| Um teste começou a falhar num dia específico | Fixava o "hoje" num dia, mas a função das atrasadas ia buscar a data real do computador | Passar o mesmo dia a todas as funções (`isOverdue(task, today)`) e fixar o relógio nos testes com `vi.setSystemTime` |


## Pré-visualização
 
<div align="center">
  <table>
    <tr>
      <td align="center">
        <img width="400" alt="Lista de tarefas com barra de progresso e filtros" src="documentos/Tarefas.png" />
        <br/>
        <em>Tarefas</em>
      </td>
      <td align="center">
        <img width="400" alt="Calendário mensal com as tarefas de cada dia" src="documentos/Calendario.png" />
        <br/>
        <em>Calendário</em>
      </td>
    </tr>
    <tr>
      <td align="center">
        <img width="400" alt="Página de login" src="documentos/Login.png" />
        <br/>
        <em>Login</em>
      </td>
      <td align="center">
        <img width="400" alt="Página de registo" src="documentos/Registo.png" />
        <br/>
        <em>Registo</em>
      </td>
    </tr>
  </table>
</div>

Projeto desenvolvido para fins de aprendizagem.
