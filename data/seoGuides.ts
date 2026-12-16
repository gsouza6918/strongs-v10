export type GuideCategory =
  | 'Treinos & Simulador'
  | 'Atributos & Mutantes'
  | 'Confederações & Táticas'
  | 'Recursos & Glossário';

export interface GuideSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  table?: {
    headers: string[];
    rows: string[][];
  };
}

export interface GuideFaq {
  question: string;
  answer: string;
}

export interface SeoGuide {
  slug: string;
  title: string;
  shortTitle: string;
  category: GuideCategory;
  readTime: string;
  updatedAt: string;
  metaTitle: string;
  metaDescription: string;
  keywords: string[];
  excerpt: string;
  featured?: boolean;
  primaryCta: {
    label: string;
    page: 'simulador' | 'recrutamento' | 'rankings' | 'confederations';
  };
  secondaryCta: {
    label: string;
    page: 'simulador' | 'recrutamento' | 'rankings' | 'confederations';
  };
  sections: GuideSection[];
  faqs: GuideFaq[];
}

export const GUIDE_CATEGORIES: GuideCategory[] = [
  'Treinos & Simulador',
  'Atributos & Mutantes',
  'Confederações & Táticas',
  'Recursos & Glossário',
];

export const TOP_ELEVEN_GUIDES: SeoGuide[] = [
  {
    slug: 'como-usar-simulador-de-treinos-top-eleven',
    title: 'Como Usar o Simulador de Treinos Top Eleven (Planilha Completa)',
    shortTitle: 'Como Usar o Simulador de Treinos',
    category: 'Treinos & Simulador',
    readTime: '5 min de leitura',
    updatedAt: '2026-12-15',
    metaTitle: 'Como Usar o Simulador de Treinos Top Eleven | Strongs Brazil',
    metaDescription:
      'Aprenda passo a passo como usar o Simulador de Treinos Top Eleven da Strongs Brazil: configure posições, Tier, atributos iniciais, eficiência e salve seus jogadores.',
    keywords: [
      'simulador de treinos top eleven',
      'planilha de treino top eleven',
      'como treinar no top eleven',
      'simulador top eleven gratis',
      'calculadora de treino top eleven',
      'evoluir jogador top eleven',
      'strongs brazil simulador',
    ],
    excerpt:
      'Domine nossa planilha interativa de treinos para planejar cada sessão antes de gastar maletas verdes, comparar habilidade real vs simulada e salvar todo o seu elenco.',
    featured: true,
    primaryCta: { label: 'Abrir Simulador de Treinos', page: 'simulador' },
    secondaryCta: { label: 'Candidatar-se ao Recrutamento', page: 'recrutamento' },
    sections: [
      {
        heading: '1. Configure o Jogador: Nome, Posições e Tier',
        paragraphs: [
          'Antes de aplicar qualquer exercício no Simulador de Treinos do Top Eleven, preencha o quadro inicial no canto superior esquerdo da tabela. Nele você informa o Nome do Jogador, até 3 posições (Pos 1, Pos 2 e Pos 3) e o Tier do atleta.',
          'A escolha correta das posições é fundamental porque define automaticamente quais habilidades serão tratadas como Atributos Brancos (essenciais para aquela função) e quais serão Atributos Cinzas (secundários). Quando o jogador possui posição GK, a planilha troca automaticamente as linhas de Defesa e Ataque pelos 10 atributos específicos de Goleiro.',
        ],
        bullets: [
          'Nome do jogador: permite identificar o atleta facilmente no seletor rápido de jogadores salvos.',
          'Pos 1, Pos 2 e Pos 3: combine múltiplas posições (ex: ST + AML/AMR + AMC) para visualizar exatamente todos os atributos brancos liberados.',
          'Tier (Comum até Lendário): aplica a dedução real de tier nos atributos brancos para calcular a Habilidade Real do jogador.',
        ],
      },
      {
        heading: '2. Preencha as Habilidades Iniciais e entenda Habilidade Real vs Simulação',
        paragraphs: [
          'Na coluna "Habilidade Iniciais", digite os valores exatos que aparecem no perfil do seu jogador dentro do Top Eleven. A planilha calcula imediatamente três médias gerais na faixa dourada inferior:',
        ],
        bullets: [
          'Habilidade Iniciais: a média bruta dos atributos digitados.',
          'Habilidade Real: desconta automaticamente o bônus fixo do Tier (Raro -10%, Elite -30%, Craque -50%, Mestre -80%, Épico -120% e Lendário -160%) nos atributos brancos, revelando a média verdadeira para fins da Regra dos 180%.',
          'Simulação: mostra para quanto cada atributo e a média geral irão após a aplicação dos treinos escolhidos na Barra de Rolamento.',
        ],
      },
      {
        heading: '3. Leia a Eficiência do Treino e monte sua sequência',
        paragraphs: [
          'Abaixo das médias gerais, a linha "Eficiência do Treino" mostra a proporção Brancos/Cinzas de cada exercício para as posições selecionadas. Quanto mais verde a célula, melhor o custo-benefício daquele treino:',
        ],
        table: {
          headers: ['Cor da Eficiência', 'Significado', 'Recomendação Prática'],
          rows: [
            ['Verde Escuro (ex: 4/0 ou 3/0)', '100% atributos brancos', 'Prioridade máxima — zero ganho desperdiçado em cinzas.'],
            ['Verde Claro (ex: 4/1 ou 3/1)', 'Apenas 1 atributo cinza', 'Excelente opção para complementar atributos específicos.'],
            ['Amarelo (ex: 2/2)', 'Equilíbrio entre brancos e cinzas', 'Use com moderação apenas se precisar muito de um atributo.'],
            ['Vermelho (ex: 1/3 ou 0/4)', 'Maioria de atributos cinzas', 'Evite — sobe a média geral sem fortalecer a função principal.'],
          ],
        },
      },
      {
        heading: '4. Salve seus jogadores e use o Modo Tela Cheia',
        paragraphs: [
          'Ao alterar qualquer atributo inicial ou valor de treino na Barra de Rolamento, o botão "Salvar jogador" (ou "Salvar alterações") é liberado automaticamente logo abaixo do Tier. Todo jogador salvo aparece na caixa de seleção ao lado do título "Simulador de Treinos", exibindo nome, posições e tier.',
          'Para visualizar mais colunas de exercícios ao mesmo tempo sem rolagem apertada, clique no botão "Tela Cheia" no topo do Simulador Tático — ideal para montar planos completos de mutantes no PC ou celular.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Preciso pagar para usar o Simulador de Treinos da Strongs Brazil?',
        answer:
          'Não. O Simulador de Treinos e o Simulador de Equipe são 100% gratuitos para toda a comunidade Top Eleven. Criando uma conta gratuita com Google ou e-mail verificado, você ainda pode salvar seus jogadores na nuvem.',
      },
      {
        question: 'Posso salvar um jogador apenas com os atributos iniciais sem colocar treinos?',
        answer:
          'Sim! Basta preencher o Nome do jogador, escolher posições/tier e alterar qualquer atributo inicial que o botão de salvar já é liberado para você guardar a ficha do atleta.',
      },
    ],
  },
  {
    slug: 'guia-atributos-brancos-e-cinzas-top-eleven',
    title: 'Guia de Atributos Brancos e Cinzas no Top Eleven: Regra dos 180% e Mutantes',
    shortTitle: 'Guia de Atributos Brancos e Cinzas',
    category: 'Atributos & Mutantes',
    readTime: '6 min de leitura',
    updatedAt: '2026-12-15',
    metaTitle: 'Atributos Brancos e Cinzas Top Eleven: Tabela e Regra 180% | Strongs Brazil',
    metaDescription:
      'Entenda a diferença entre atributos brancos e cinzas no Top Eleven, consulte a tabela completa por posição, aprenda a Regra dos 180% e como montar jogadores mutantes.',
    keywords: [
      'atributos brancos e cinzas top eleven',
      'atributos brancos top eleven por posicao',
      'regra dos 180 top eleven',
      'jogador mutante top eleven',
      'poder cinza top eleven',
      'atributos essenciais top eleven',
      'deducao de tier top eleven',
    ],
    excerpt:
      'Entenda por que dois jogadores com a mesma estrela têm desempenhos completamente diferentes em campo e consulte a tabela oficial de atributos brancos por posição.',
    featured: true,
    primaryCta: { label: 'Simular Atributos Agora', page: 'simulador' },
    secondaryCta: { label: 'Entrar na Strongs Brazil', page: 'recrutamento' },
    sections: [
      {
        heading: 'O que são Atributos Brancos e Atributos Cinzas no Top Eleven?',
        paragraphs: [
          'Todo jogador de linha no Top Eleven possui 15 atributos divididos entre Defesa, Ataque e Físico/Mental (goleiros possuem 10 habilidades específicas de GK + 5 de Físico/Mental). Dependendo da posição do atleta, parte desses atributos aparece destacada em branco (ou claro) — são os Atributos Brancos — enquanto o restante fica escurecido — os Atributos Cinzas.',
          'Em campo, os atributos brancos são os que realmente ditam o rendimento do jogador naquela função. Além disso, durante os treinos, atributos brancos evoluem mais rápido (+1 ponto por ciclo na simulação) do que atributos cinzas (+0,5 ponto), e manter os atributos cinzas baixos permite levar os atributos brancos a valores altíssimos (200%, 240%, 300%+) sem estourar o limite médio do exercício.',
        ],
      },
      {
        heading: 'Tabela Completa de Atributos Brancos por Posição',
        paragraphs: [
          'Consulte abaixo os atributos brancos de cada posição no Top Eleven (os mesmos utilizados no nosso Simulador de Treinos):',
        ],
        table: {
          headers: ['Posição', 'Atributos Brancos (Essenciais)'],
          rows: [
            ['GK (Goleiro)', 'Reflexos, Agilidade, Antecipação, Sair na Bola, Comunicação, Arremesso, Chutar, Espalmar, Jogo Aéreo, Concentração, Condicionamento'],
            ['DL / DR (Laterais)', 'Condicionamento, Velocidade, Agressividade, Corte, Marcação, Posicionamento, Cruzamento, Coragem'],
            ['DC (Zagueiro)', 'Força, Agressividade, Corte, Marcação, Posicionamento, Cabeçada, Coragem, Condicionamento'],
            ['DMC (Volante)', 'Condicionamento, Força, Agressividade, Corte, Marcação, Posicionamento, Cabeçada, Coragem, Passe, Criatividade'],
            ['MC (Meia Central)', 'Condicionamento, Criatividade, Passe, Drible, Posicionamento, Marcação, Corte, Coragem, Chute, Velocidade'],
            ['ML / MR (Meias Alas)', 'Condicionamento, Velocidade, Criatividade, Cruzamento, Passe, Drible, Posicionamento'],
            ['AMC (Meia Atacante)', 'Passe, Drible, Chute, Finalização, Velocidade, Criatividade, Cabeçada, Condicionamento'],
            ['AML / AMR (Pontas)', 'Passe, Drible, Cruzamento, Chute, Finalização, Velocidade, Criatividade, Condicionamento'],
            ['ST (Centroavante)', 'Chute, Finalização, Força, Velocidade, Cabeçada, Posicionamento, Passe, Drible, Criatividade'],
          ],
        },
      },
      {
        heading: 'A Regra dos 180% e como nascem os Jogadores Mutantes',
        paragraphs: [
          'No Top Eleven, cada exercício de treino para de gerar ganhos quando a média dos atributos treinados por aquele exercício ultrapassa 180% (considerando a habilidade real, sem o bônus do Tier).',
          'É exatamente por isso que jogadores com atributos cinzas muito baixos (ex: 1% a 20%) são chamados de "jogadores atribuídos" ou "mutantes": como os atributos cinzas puxam a média do exercício para baixo, você consegue continuar treinando até que os atributos brancos atinjam 220%, 260% ou mais — esmagando adversários mesmo com percentual geral parecido.',
        ],
      },
      {
        heading: 'Dedução de Tier na Habilidade Real',
        paragraphs: [
          'Jogadores de Tiers superiores recebem bônus visuais em seus atributos brancos que precisam ser descontados ao calcular a média real do exercício:',
        ],
        table: {
          headers: ['Tier do Jogador', 'Dedução nos Atributos Brancos'],
          rows: [
            ['Comum', '0%'],
            ['Raro', '-10%'],
            ['Elite', '-30%'],
            ['Craque', '-50%'],
            ['Mestre', '-80%'],
            ['Épico', '-120%'],
            ['Lendário', '-160%'],
          ],
        },
      },
    ],
    faqs: [
      {
        question: 'Adicionar uma 2ª ou 3ª posição ajuda ou atrapalha na hora de treinar?',
        answer:
          'Depende do objetivo. Uma nova posição transforma atributos cinzas em brancos: isso aumenta o ganho nesses novos atributos, mas reduz a quantidade de cinzas baixos que puxam a média para baixo na Regra dos 180%. Sempre teste no Simulador antes de adicionar nova posição.',
      },
      {
        question: 'Atributo cinza interfere no desempenho do jogador durante a partida?',
        answer:
          'O impacto prático é mínimo perto dos atributos brancos da posição. Por isso, a estratégia competitiva de confederações Diamante e Suprema é concentrar maletas verdes nos atributos brancos e manter os cinzas o mais baixo possível.',
      },
    ],
  },
  {
    slug: 'melhores-treinos-por-posicao-top-eleven',
    title: 'Melhores Treinos por Posição no Top Eleven (ST, AML/AMR, MC, DC e GK)',
    shortTitle: 'Melhores Treinos por Posição',
    category: 'Treinos & Simulador',
    readTime: '6 min de leitura',
    updatedAt: '2026-12-15',
    metaTitle: 'Melhores Treinos por Posição no Top Eleven (ST, MC, DC, GK) | Strongs Brazil',
    metaDescription:
      'Descubra os melhores exercícios do Top Eleven para atacante ST, pontas AML/AMR, meia MC, zagueiro DC e goleiro GK sem desperdiçar maletas verdes.',
    keywords: [
      'melhores treinos top eleven',
      'melhor treino atacante ST top eleven',
      'treino goleiro GK top eleven',
      'treino zagueiro DC top eleven',
      'treino meio campo MC top eleven',
      'treino pontas AML AMR top eleven',
      'exercicios top eleven eficiencia',
    ],
    excerpt:
      'Veja quais exercícios entregam o maior ganho de atributos brancos para cada setor do campo e como sequenciar seu treino antes de travar nos 180%.',
    featured: true,
    primaryCta: { label: 'Testar Sequência no Simulador', page: 'simulador' },
    secondaryCta: { label: 'Ver Rankings da Comunidade', page: 'rankings' },
    sections: [
      {
        heading: 'Princípio de Ouro: Ordem dos Exercícios',
        paragraphs: [
          'Um erro clássico no Top Eleven é começar pelos treinos mais fáceis ou aleatórios. Como cada treino trava quando a média dos seus atributos atinge 180%, comece pelos exercícios que treinam os atributos brancos puros e deixe exercícios que misturam cinzas apenas para o momento exato em que você precisa esticar um atributo específico (como Finalização, Chute ou Marcação).',
        ],
      },
      {
        heading: 'Exercícios Recomendados por Posição',
        paragraphs: [
          'Confira os treinos de maior eficiência para cada posição principal:',
        ],
        table: {
          headers: ['Posição', 'Principais Exercícios (Alta Eficiência)'],
          rows: [
            ['ST (Atacante)', 'Passe, vá e dispare · Drible de slalom · Técnica de chute · Passes para o chute · Jogo na ponta · Contra-ataque rápido'],
            ['AMC / AML / AMR', 'Drible de slalom · Passes para o chute · Contra-ataque rápido · Jogo na ponta · Virada de jogo · Controle de bola'],
            ['MC (Meia Central)', 'Jogo de bobinho · Passes para o chute · Drible de slalom · Pressione o play · Passe, vá e dispare · Análise de vídeo'],
            ['DMC (Volante)', 'Jogo de bobinho · Pressione o play · Uma linha de defesa · Parar o atacante · Entradas · Análise de vídeo'],
            ['DC (Zagueiro)', 'Pressione o play · Parar o atacante · Cruzamento defesa · Uma linha de defesa · Entradas · Aquecimento'],
            ['DL / DR (Laterais)', 'Pressione o play · Cruzamento defesa · Posicionamento · Jogo de bobinho · Corrida longa · Arrancada'],
            ['GK (Goleiro)', 'Treino de goleiro · Uma linha de defesa · Técnica de chute · Aquecimento · Alongamento · Carioca com escadas'],
          ],
        },
      },
      {
        heading: 'Dica para Economizar Maletas Verdes',
        paragraphs: [
          'Nunca comece a gastar maletas dentro do jogo sem simular primeiro. No Simulador de Treinos da Strongs Brazil, você pode testar 2 ou 3 ordens diferentes de exercícios e conferir no "Log de Treinos" o passo a passo exato de até qual porcentagem subir cada atributo.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Treinos "Muito Difícil" evoluem mais rápido que treinos "Fácil"?',
        answer:
          'Exercícios de intensidade maior geram mais ganho por sessão, porém consomem mais condição física (maletas verdes). O fator mais importante para um mutante não é só a dificuldade, mas sim a proporção de Atributos Brancos/Cinzas treinados.',
      },
    ],
  },
  {
    slug: 'como-conseguir-maletas-verdes-e-tokens-top-eleven',
    title: 'Como Conseguir Maletas Verdes (Greens), Descansos e Tokens no Top Eleven',
    shortTitle: 'Como Conseguir Maletas Verdes e Tokens',
    category: 'Recursos & Glossário',
    readTime: '5 min de leitura',
    updatedAt: '2026-12-15',
    metaTitle: 'Como Conseguir Maletas Verdes (Greens) e Tokens no Top Eleven | Strongs Brazil',
    metaDescription:
      'Guia prático para acumular maletas verdes (descansos) e tokens no Top Eleven todos os dias sem desperdiçar recursos e montar elencos competitivos.',
    keywords: [
      'maletas verdes top eleven',
      'como conseguir maletas verdes top eleven',
      'greens top eleven',
      'tokens top eleven',
      'farmar maletas top eleven',
      'descanso top eleven',
      'economizar tokens top eleven',
    ],
    excerpt:
      'Rotina diária para farmar o máximo de maletas verdes (greens) e tokens por temporada, além de estratégias para gastar apenas onde traz retorno real.',
    featured: true,
    primaryCta: { label: 'Planejar Treino no Simulador', page: 'simulador' },
    secondaryCta: { label: 'Entrar no Recrutamento Strongs', page: 'recrutamento' },
    sections: [
      {
        heading: 'Por que Maletas Verdes (Greens) são o recurso mais valioso do jogo',
        paragraphs: [
          'No Top Eleven, estrelas e títulos de longo prazo dependem muito mais de maletas verdes do que de gastar tokens aleatoriamente no mercado. Com maletas acumuladas, você transforma jovens de 18 anos com baixo custo em jogadores mutantes que carregam seu time por 4 a 6 temporadas.',
        ],
      },
      {
        heading: 'Checklist Diário para Acumular Maletas Verdes',
        paragraphs: [
          'Seguindo uma rotina consistente durante os 28 dias da temporada, um manager focado consegue acumular centenas de descansos sem perder tempo:',
        ],
        bullets: [
          'Vídeos diários gratuitos: colete todos os anúncios de maletas verdes disponíveis na aba de descansos e após os treinos.',
          'Recuperação gratuita de condição: use os vídeos de recuperação direta nos jogadores em vez de gastar maletas do estoque.',
          'Bônus de Treino próximo de 80% (20/20/20/20): o ideal é sempre se aproximar ao máximo do bônus de 80% (20% em Ataque, Defesa, Posse e Condição), usando reservas e treinos fáceis (como Análise de Vídeo e Alongamento) para subir o bônus sem queimar maletas dos titulares.',
          'Eventos e Patrocinador Especial: priorize recompensas de descansos e tokens em cada etapa mensal.',
        ],
      },
      {
        heading: 'Como gerenciar Tokens com inteligência',
        paragraphs: [
          'Evite entrar em guerras de lances no início da temporada por jogadores velhos ou com estrelas infladas. Guarde seus tokens para:',
        ],
        bullets: [
          'Recompensas semanais de Confederação: jogar em confederações Diamante ou Suprema rende um fluxo constante de tokens toda semana.',
          'Leilões de 18 anos Fast Trainers: investir poucos tokens no perfil certo (3 a 4 estrelas, valor máximo de mercado) rende muito mais do que contratar um 6 estrelas de 27 anos.',
          'Horários menos disputados: dê lances em janelas de menor movimento para evitar disputas caras.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Quantas maletas verdes preciso para fazer um jogador mutante?',
        answer:
          'Para um Fast Trainer de 18 anos bem selecionado, um projeto sólido costuma exigir entre 400 e 800 maletas verdes, dependendo de quão altos você deseja levar os atributos brancos e se vai incluir Habilidade Especial ou Estilo de Jogo.',
      },
    ],
  },
  {
    slug: 'fast-trainers-18-anos-top-eleven',
    title: 'Fast Trainers no Top Eleven: Como Identificar Jogadores de 18 Anos que Evoluem Rápido',
    shortTitle: 'Fast Trainers (18 Anos) no Top Eleven',
    category: 'Atributos & Mutantes',
    readTime: '5 min de leitura',
    updatedAt: '2026-12-15',
    metaTitle: 'Fast Trainers no Top Eleven: Como Achar Jogadores 18 Anos | Strongs Brazil',
    metaDescription:
      'Aprenda o que são Fast Trainers (FT) no Top Eleven, como encontrá-los no leilão de 18 anos, fazer o teste de evolução e economizar maletas verdes.',
    keywords: [
      'fast trainer top eleven',
      'como achar fast trainer top eleven',
      'jogadores 18 anos top eleven',
      'leilao top eleven dicas',
      'teste fast trainer top eleven',
      'academia de jovens top eleven',
    ],
    excerpt:
      'Economize centenas de maletas verdes aprendendo a identificar jogadores de 18 anos com taxa máxima de evolução no leilão do Top Eleven.',
    primaryCta: { label: 'Simular Evolução do Jogador', page: 'simulador' },
    secondaryCta: { label: 'Quero Entrar na Strongs', page: 'recrutamento' },
    sections: [
      {
        heading: 'O que é um Fast Trainer (FT)?',
        paragraphs: [
          'No Top Eleven, cada jogador possui uma taxa interna oculta de ganho de habilidade por treino. Os chamados Fast Trainers (treinadores rápidos) são jovens — principalmente de 18 anos — que ganham consistentemente +2 pontos de habilidade por sessão de treino individual, enquanto jogadores comuns ganham apenas +1 ou oscilam entre +1 e +2.',
          'Treinar um Fast Trainer verdadeiro reduz drasticamente a quantidade de maletas verdes necessárias para criar um jogador atribuído.',
        ],
      },
      {
        heading: 'Como encontrar candidatos no Leilão',
        paragraphs: [
          'Ao garimpar o mercado de transferências, filtre por jogadores de 18 anos e observe dois sinais essenciais:',
        ],
        bullets: [
          'Percentual inicial moderado (geralmente entre 40% e 79% / 3 a 4 estrelas): facilita testar e começar com atributos cinzas baixos.',
          'Valor de mercado próximo ao teto do seu nível: entre jogadores da mesma idade e percentual exato, os que possuem maior valor de mercado têm altíssima probabilidade de serem Fast Trainers.',
          'Apenas 1 posição natural inicial: menos atributos brancos no começo significam mais margem para a Regra dos 180%.',
        ],
      },
      {
        heading: 'Como fazer o Teste de Fast Trainer após contratar',
        paragraphs: [
          'Depois de contratar o jovem de 18 anos, faça um teste rápido colocando apenas ele em um exercício de dificuldade Muito Difícil (como Academia ou Contra-ataque rápido) ou uma sequência controlada de 6 sessões seguidas e observe os ganhos no log do treino.',
          'Se o padrão de ganhos for alto e constante (ex: 1-2-2-2 ou 2-2-1-2), você encontrou um Fast Trainer pronto para ir para o Simulador de Treinos da Strongs Brazil.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Jogadores da Academia de Jovens podem ser Fast Trainers?',
        answer:
          'Sim, alguns atletas da Academia de Jovens evoluem muito bem e permitem moldar atributos desde cedo, mas jogadores de 18 anos testados no leilão costumam oferecer controle ainda mais barato em tokens.',
      },
    ],
  },
  {
    slug: 'confederacoes-top-eleven-diamante-suprema-top-100',
    title: 'Confederações no Top Eleven: Como Chegar ao Diamante, Suprema e Top 100',
    shortTitle: 'Confederações: Diamante, Suprema e Top 100',
    category: 'Confederações & Táticas',
    readTime: '5 min de leitura',
    updatedAt: '2026-12-15',
    metaTitle: 'Confederações Top Eleven: Diamante, Suprema e Top 100 | Strongs Brazil',
    metaDescription:
      'Saiba como funcionam as confederações no Top Eleven, como subir para Diamante e Suprema, disputar o Top 100 global e entrar para a família Strongs Brazil.',
    keywords: [
      'confederacoes top eleven',
      'confederacao brasileira top eleven',
      'confederacao diamante top eleven',
      'confederacao suprema top eleven',
      'top 100 top eleven',
      'strongs brazil confederacoes',
      'recrutamento top eleven brasil',
    ],
    excerpt:
      'Entenda os pilares que separam uma confederação comum das potências de Diamante, Suprema e Top 100 Global — e descubra como participar do recrutamento da Strongs Brazil.',
    primaryCta: { label: 'Candidatar-se ao Recrutamento', page: 'recrutamento' },
    secondaryCta: { label: 'Conhecer Nossas Confederações', page: 'confederations' },
    sections: [
      {
        heading: 'Como funcionam as Confederações no Top Eleven',
        paragraphs: [
          'As Confederações (Associações) reúnem 6 managers para disputar torneios de fim de semana durante as 4 semanas de cada temporada. Subir pelas divisões — Bronze, Prata, Ouro, Platina, Diamante até a elite Suprema — multiplica a premiação semanal de tokens e abre caminho para o prestigiado Ranking Top 100 Mundial.',
        ],
      },
      {
        heading: 'Os 4 Pilares de uma Confederação Competitiva (Diamante / Suprema)',
        paragraphs: [
          'Na Strongs Brazil, o desempenho consistente nas divisões mais altas é construído em cima de organização coletiva:',
        ],
        bullets: [
          'Presença ao vivo nos jogos: acompanhar a partida garante o bônus de posse de bola da torcida (+8% a +15% quando aliados apoiam juntos) e permite ajustar táticas em tempo real.',
          'Bônus de Treino próximo de 80% (20/20/20/20): o ideal é sempre se aproximar ao máximo dos 80% (20% em cada setor) antes do apito inicial de cada rodada de fim de semana.',
          'Elencos equilibrados e jogadores atribuídos: qualidade real nos atributos brancos vence times inchados de estrelas artificiais.',
          'Comunicação e acompanhamento semanal: uso de relatórios de aproveitamento, presença e estudo de adversários.',
        ],
      },
      {
        heading: 'Faça parte da Família Strongs Brazil',
        paragraphs: [
          'A Strongs Brazil reúne confederações ativas em múltiplas divisões (Ouro, Platina, Diamante e Suprema), além da nossa competição interna oficial — a Copa Strongs. Se você é um manager comprometido, treina com inteligência e busca evoluir junto de jogadores experientes, envie sua candidatura na aba Recrutamento.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Quais requisitos são avaliados no Recrutamento da Strongs Brazil?',
        answer:
          'Avaliamos seu percentual de equipe, quantidade de maletas verdes (greens), tokens disponíveis, se possui jogadores atribuídos/mutantes e principalmente comprometimento com presença e bônus de treino o mais próximo possível de 80% (20/20/20/20) nos fins de semana.',
      },
    ],
  },
  {
    slug: 'taticas-e-formacoes-top-eleven',
    title: 'Táticas e Formações no Top Eleven: Guia Completo',
    shortTitle: 'Táticas e Formações no Top Eleven',
    category: 'Confederações & Táticas',
    readTime: '5 min de leitura',
    updatedAt: '2026-12-15',
    metaTitle: 'Melhores Táticas e Formações no Top Eleven | Strongs Brazil',
    metaDescription:
      'Conheça as formações mais fortes do Top Eleven com 3 DCs ou 1 DC + DL/DR, 1 DMC, 3 MC (ou 2 MC + 1 AMC), AML, AMR e ST, e saiba como ajustar o time ao vivo.',
    keywords: [
      'taticas top eleven',
      'melhores formacoes top eleven',
      'formacao 3 dc top eleven',
      'formacao dmc 3 mc aml amr st top eleven',
      'formacao com amc top eleven',
      'mentalidade e setas top eleven',
      'bonus de treino 80 top eleven',
    ],
    excerpt:
      'Conheça as formações iniciais mais eficientes no competitivo da Strongs Brazil — com variações de zaga sólida, defesa aberta e troca de MC por AMC — e aprenda a ajustar o time ao vivo.',
    primaryCta: { label: 'Simular Equipe e Treinos', page: 'simulador' },
    secondaryCta: { label: 'Entrar na Comunidade', page: 'recrutamento' },
    sections: [
      {
        heading: 'Formações Iniciais Mais Eficientes no Top Eleven',
        paragraphs: [
          'As formações abaixo são a base competitiva utilizada no alto nível do Top Eleven, divididas entre linha defensiva fechada com 3 DCs (zaga mais sólida) ou defesa aberta com 1 DC, 1 DL e 1 DR (defesa mais exposta, porém com meio-campo e ataque mais polivalentes). Em ambas as estruturas, você pode trocar um dos MCs por um AMC quando quiser abrir mão de um pouco de meio-campo para ganhar mais poder ofensivo:',
        ],
        table: {
          headers: ['Formação Inicial', 'Ponto Forte', 'Quando Usar'],
          rows: [
            [
              '3 DC · 1 DMC · 3 MC · AML · AMR · ST',
              'Zaga mais sólida pelo centro somada a controle forte do meio-campo e chegada rápida com pontas e centroavante.',
              'Ideal como formação base equilibrada em jogos duros, confederações e confrontos contra adversários fortes.',
            ],
            [
              '3 DC · 1 DMC · 2 MC · 1 AMC · AML · AMR · ST',
              'Mantém a zaga sólida com 3 DCs, mas troca 1 MC por 1 AMC (menos meio-campo, mais ataque e criação perto da área).',
              'Quando você quer manter a proteção defensiva com 3 zagueiros, mas precisa pressionar mais e aumentar o volume ofensivo.',
            ],
            [
              '1 DC · 1 DL · 1 DR · 1 DMC · 3 MC · AML · AMR · ST',
              'Defesa mais exposta pelo meio, porém libera laterais, meio-campo e ataque muito mais polivalentes com 3 MCs sustentando a posse.',
              'Quando busca maior mobilidade pelos lados e controle coletivo do meio-campo para construir jogadas variadas.',
            ],
            [
              '1 DC · 1 DL · 1 DR · 1 DMC · 2 MC · 1 AMC · AML · AMR · ST',
              'Versão mais agressiva: defesa exposta, menos meio-campo e máximo poder de ataque com AMC abastecendo AML, AMR e ST.',
              'Quando precisa buscar o resultado, enfrentar times mais fechados ou apostar em um ataque muito agressivo e polivalente.',
            ],
          ],
        },
      },
      {
        heading: 'Ajustes durante a partida ao vivo',
        paragraphs: [
          'Estar presente ao vivo é decisivo. Observe as estatísticas aos 20–30 minutos: se estiver sofrendo muitas finalizações, reduza a mentalidade (ex: de Atacando para Normal ou Defensivo) e ative Contra-ataque. Se dominar a posse mas não finalizar, suba a mentalidade, ajuste o foco de passes para o lado onde seu melhor atacante atua ou troque um MC por um AMC para aumentar a presença ofensiva.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Qual a importância do Bônus de Treino próximo de 80% (20/20/20/20) nas partidas?',
        answer:
          'O ideal é sempre se aproximar ao máximo do bônus de treino em 80% — 20% em Ataque, 20% em Defesa, 20% em Posse e 20% em Condição (20/20/20/20). Quanto mais perto dos 80%, maior a vantagem real da sua equipe em todas as ações do motor de jogo.',
      },
    ],
  },
  {
    slug: 'glossario-completo-top-eleven-brasil',
    title: 'Glossário Completo de Top Eleven: Todos os Termos, Siglas e Conceitos',
    shortTitle: 'Glossário Completo de Top Eleven',
    category: 'Recursos & Glossário',
    readTime: '7 min de leitura',
    updatedAt: '2026-12-15',
    metaTitle: 'Glossário Top Eleven: Siglas, Posições e Termos Completos | Strongs Brazil',
    metaDescription:
      'Dicionário definitivo do Top Eleven Brasil: significado de GK, DC, DMC, AML, AMR, ST, Mutante, Fast Trainer, Regra 180%, Greens, Bônus 80%, Tier e muito mais.',
    keywords: [
      'glossario top eleven',
      'siglas top eleven',
      'posicoes top eleven significado',
      'o que e mutante top eleven',
      'o que e fast trainer top eleven',
      'o que e greens top eleven',
      'top eleven dicas iniciantes brasil',
      'dicionario top eleven',
    ],
    excerpt:
      'Todos os termos usados pela comunidade brasileira de Top Eleven explicados de forma simples e direta — do significado de cada sigla de posição até conceitos avançados.',
    primaryCta: { label: 'Abrir Simulador de Treinos', page: 'simulador' },
    secondaryCta: { label: 'Participar da Strongs Brazil', page: 'recrutamento' },
    sections: [
      {
        heading: 'Siglas de Posições no Top Eleven',
        paragraphs: [
          'O jogo utiliza siglas em inglês para todas as posições de campo. Confira a tradução exata de cada uma:',
        ],
        table: {
          headers: ['Sigla', 'Inglês', 'Tradução / Função em Campo'],
          rows: [
            ['GK', 'Goalkeeper', 'Goleiro'],
            ['DC', 'Defender Center', 'Zagueiro Central'],
            ['DL / DR', 'Defender Left / Right', 'Lateral Esquerdo / Lateral Direito'],
            ['DMC', 'Defensive Midfielder Center', 'Volante'],
            ['MC', 'Midfielder Center', 'Meio-Campista Central'],
            ['ML / MR', 'Midfielder Left / Right', 'Meia Esquerda / Meia Direita'],
            ['AMC', 'Attacking Midfielder Center', 'Meia Atacante Central (Armador)'],
            ['AML / AMR', 'Attacking Midfielder Left / Right', 'Ponta Esquerda / Ponta Direita'],
            ['ST', 'Striker', 'Centroavante / Atacante'],
          ],
        },
      },
      {
        heading: 'Principais Termos da Comunidade Competitiva',
        paragraphs: [
          'Se você acompanha grupos e confederações brasileiras de Top Eleven, vai ouvir esses termos o tempo todo:',
        ],
        bullets: [
          'Mutante / Jogador Atribuído: jogador treinado com atributos brancos muito altos (200%+) e atributos cinzas bem baixos.',
          'Fast Trainer (FT): jogador jovem (em geral 18 anos) com velocidade máxima de evolução por sessão de treino.',
          'Greens / Maletas Verdes: pacotes de descanso usados para recuperar a condição física do jogador durante sessões intensas de treino.',
          'Bônus 80% (20/20/20/20): o ideal é sempre se aproximar ao máximo do bônus de 80% de preparação da equipe — 20% Ataque, 20% Defesa, 20% Posse e 20% Condição.',
          'Regra dos 180%: limite de média real dos atributos de um exercício acima do qual o treino deixa de evoluir o jogador.',
          'Tier (Raro, Elite, Craque, Mestre, Épico, Lendário): categoria especial que adiciona bônus visual aos atributos brancos.',
          'Habilidade Especial (HE): habilidade extra como Cobrador de Faltas, Contra-ataque, Um contra Um ou Defesa de Pênaltis.',
          'Copa Strongs: torneio interno oficial entre os managers da comunidade Strongs Brazil.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Qual é o melhor caminho para um iniciante evoluir rápido no Top Eleven?',
        answer:
          'Busque sempre se aproximar ao máximo do Bônus de Treino em 80% (20/20/20/20) todos os dias, acumule maletas verdes assistindo aos vídeos diários, aprenda a diferença entre atributos brancos e cinzas, simule seus treinos antes de gastar recursos e entre em uma confederação ativa como a Strongs Brazil.',
      },
    ],
  },
];

export const getGuideBySlug = (slug?: string | null): SeoGuide | undefined => {
  if (!slug) return undefined;
  return TOP_ELEVEN_GUIDES.find((g) => g.slug === slug);
};
