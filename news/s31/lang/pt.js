S31.add('pt', {
title: 'Temporada 3.1 & Capítulo 1 [The Void]',
subtitle: 'TUDO SOBRE A ATUALIZAÇÃO',
releaseLabel: 'LANÇAMENTO',
back: 'Notícias',
blocks: [
{t:'p', x:'Aqui estão todas as informações sobre a Temporada 3.1 e o Capítulo 1 [The Void]!'},

{t:'h2', x:'Temporada 3.1'},
{t:'img', src:'Season3.1.png', alt:'Season 3.1'},
{t:'p', x:'A Temporada 3.1 adiciona 7 novas missões da história principal que vos levam à nova região de Feryana. Além disso, haverá novas World Quests, Personal Quests e Area Quests.'},

{t:'h2', x:'A nova região: Feryana Wilderness'},
{t:'img', src:'Feryna.jpg', alt:'Feryana Wilderness'},
{t:'p', x:'A nova região oferece combates emocionantes e desafios. Os jogadores que ainda não chegaram ao Lv 95 podem farmar ali as melhores armaduras e armas.'},

{t:'h2', x:'O novo andar do Epitaph'},
{t:'img', src:'Epitaph.jpg', alt:'Epitaph Road'},
{t:'p', x:'No novo Epitaph vão encontrar novos desafios para superar! E ao completar tudo, recebem as novas EX Skills.'},
{t:'h3', x:'Novas Custom Skills EX'},
{t:'p', x:'Na Temporada 3.1, cada vocação recebe uma versão "Técnica" e uma versão "Força" (EX) de uma custom skill. Desbloqueiam-se pela Epitaph Road: tal como na Temporada 3.0, a "Técnica" é desbloqueada na Secção 1 e a "Força" na Secção 4. Para as aprender são necessários Blood Orbs e High Orbs.'},
{t:'skills', a:'EX -Técnica-', b:'EX -Força-', items:[
 {job:'Fighter', skill:'Shield Bash (シールドバッシュ)', a:'Dano ligeiramente aumentado. Ataque de oportunidade e de exaustão aumentados, alcance ligeiramente maior.', b:'Dano, repulsão e poder de atordoamento aumentados.'},
 {job:'Hunter', skill:'Tiro Remoinho (渦巻き射ち)', a:'Poder de oportunidade, exaustão e atordoamento aumentados. Mais dano contra inimigos blindados.', b:'Dano e acumulação de estados alterados aumentados. Mais dano contra bestas, alados e inimigos de erosão.'},
 {job:'Priest', skill:'Seraphim Flap (セラフィムフラップ)', a:'As orbes mágicas duram mais. Dispara orbes que podem recuperar HP e revelar Secret Cores. Mais dano contra inimigos blindados.', b:'7 orbes em vez de 5. Dano, repulsão, ataque de oportunidade e de exaustão aumentados. Mais dano contra esqueletos, mortos-vivos, amaldiçoados e espíritos.'},
 {job:'Shield Sage', skill:'Force Shield (フォースシールド)', a:'Absorve mais poder de ataque enquanto ativo. Atrair inimigos e bloquear ataques recupera stamina.', b:'Conjuração mais rápida e mais dano. Também bloqueia ataques que quebrariam a defesa.'},
 {job:'Seeker', skill:'Lâmina Flamejante (爆炎刃)', a:'Pode ser usada 2 vezes no ar. Repulsão ligeiramente aumentada.', b:'Dano aumentado. Mais dano contra bestas, alados e inimigos de erosão.'},
 {job:'Sorcerer', skill:'Thunder Cage (サンダーケージ)', a:'Pode ser conjurada no ar. Pode ser ativada mesmo cambaleando ou projetado.', b:'Dano aumentado. Mais acertos por ataque.'},
 {job:'Element Archer', skill:'Arco Mágico Enfraquecedor (減耐魔弓)', a:'Dano adicional. Aplica Selo e aumenta o poder de atordoamento. Flechas mágicas mais rápidas.', b:'Dano adicional e mais repulsão. Flechas mágicas mais rápidas.'},
 {job:'Warrior', skill:'Golpe de Punho (柄打ち)', a:'Ataque de oportunidade e de exaustão ligeiramente aumentados. Mais dano contra inimigos blindados.', b:'Dano e poder de atordoamento aumentados. 2 golpes em vez de 1; mantenham o botão premido para carregar o 2.º golpe (quanto mais tempo, mais forte).'},
 {job:'Alchemist', skill:'Arma Pillar (アルマ・ピラー)', a:'Enquanto ativo, a defesa física e mágica aumentam e é mais difícil perder o equilíbrio. Mais valor alquímico e repulsão contra inimigos. Pode ser ativado mesmo cambaleando ou projetado.', b:'Dano aumentado. Acumula o estado Dourado. Mais dano contra humanos, dracónicos e inimigos alquímicos.'},
 {job:'Spirit Lancer', skill:'Aram Fang (アラム・ファング)', a:'O golpe derivado pode ser usado no ar sem o primeiro golpe. Mais acumulação da Spirit Gauge.', b:'Dano aumentado. Mais dano contra constructos, demónios e inimigos blindados.'}
]},

{t:'h2', x:'Novas EXMs e as Grand Missions removidas!'},
{t:'img', src:'EvilEye.jpg', alt:'Evil Eye'},
{t:'p', x:'As seguintes EXMs e Grand Missions foram adicionadas com as suas recompensas originais:'},
{t:'groups', items:[
 {h:'Temporada 2', list:['Agent of Corruption: Restricted Stage','Earth\'s Fury: Restricted Stage']},
 {h:'Grand Missions', list:['Battle for Gritten Fort: Fierce Battle','Battle for Gritten Fort: Mystery Battle','The Demon of Darkness Awakens','Bloodbane Isle\'s Feast of Madness','The Deathly Battle of the Ancient Temple']},
 {h:'Temporada 3.0 / 3.1', list:['Evil Eye: Restricted Stage','Enfilade of Despair and Tragedy: Restricted Stage','Breakneck Destruction: Dacreim Fortress','Breakneck Speed: Jifule Fortress']}
]},
{t:'note', x:'Com isto, todas as EXMs da Temporada 1 até à Temporada 3.1 estão no jogo – a funcionalidade está 100% completa até à S3.1!'},

{t:'h2', x:'Job Training renovado'},
{t:'p', x:'Também revimos e melhorámos todas as missões de Job Training para todas as vocações! Abaixo podem ver, por vocação, o que era pedido antes e o que é pedido agora, para que todos possam verificar exatamente o que mudou.'},
{t:'training', cols:{skill:'Skill', lv:'Nível', old:'Antes', neu:'Agora'}, types:{S:'Custom Skill', A:'Augment'}, none:'Já não é preciso treino', newly:'Novo'},

{t:'h2', x:'Correções de bugs'},
{t:'p', x:'Há ainda inúmeras correções, entre elas:'},
{t:'list', items:['Todas as World Quests reportadas devem agora funcionar a 100%.','Muitos pequenos bugs que causavam lag ou kicks foram corrigidos.','Personal Quests com bugs ou diálogos errados foram ajustadas e corrigidas.']},

{t:'h2', x:'Capítulo 1: The Void'},
{t:'p', x:'Vamos agora às novidades do Capítulo 1 (The Void)! The Void é uma série de história intermédia que vos mostra outra linha temporal, onde o Black Knight conquistou toda a Lestania. Conseguem salvar Lestania?'},
{t:'h3', x:'Void Lestania'},
{t:'p', x:'Void Lestania é uma nova região que vos leva a uma linha temporal sombria onde os inimigos conquistaram o mundo. Deixem-se surpreender pelos inimigos que vos esperam!'},
{t:'h3', x:'Novos itens'},
{t:'p', x:'Haverá 2 novos materiais para melhorar a vossa arma Relíquia.'},
{t:'h3', x:'Armas Relíquia'},
{t:'p', x:'As armas Relíquia são novas armas lendárias forjadas a partir do eco do Black Knight. São as armas mais fortes da S3.1 e trazem uma nova era de armas!'},
{t:'h3', x:'O menu de Relíquias'},
{t:'img', src:'Relikt Menü.png', alt:'Relic Menu'},
{t:'p', x:'É aqui que melhoram as vossas armas. Funciona como o Vocation Emblem: sobem o nível da arma e tornam-na mais forte com atributos. O melhor: podem ter quantas armas Relíquia quiserem e criar builds diferentes para cada estilo de jogo!'},

{t:'h2', x:'O sistema Master Rank'},
{t:'img', src:'Master Rank.png', alt:'Master Rank'},
{t:'p', x:'O sistema Master Rank é basicamente um sistema Paragon: a partir do Lv 95 podem mudar para o novo modo, tal como o modo PP, e terão MR.1 na etiqueta. Recebem Master XP de TODOS os inimigos e de todo o tipo de EXMs. Cada subida de nível dá um Master Point, que podem gastar no menu Master Perk – já explicamos!'},
{t:'p', x:'O Master Rank máximo é 100; depois disso não sobe mais. O Master Rank é comum a toda a personagem: podem jogar com qualquer vocação e continuar a aumentar o progresso da personagem.'},
{t:'note', x:'Pequeno spoiler: depois do Master Rank 100 não haverá nada de novo por agora, mas no futuro vamos introduzir um sistema de Prestígio. Voltarão a começar em MR.1, mas mantêm todos os perks já ganhos e recebem um ícone de Prestígio ao lado da etiqueta MR. A etiqueta MR também deixará de ser verde e terá outra cor, para que todos vejam o vosso Prestígio!'},

{t:'h2', x:'O sistema Master Perk'},
{t:'img', src:'Master Perk.png', alt:'Master Perk'},
{t:'p', x:'A partir de MR.2, o sistema Master Perk permite aumentar os atributos da personagem, como HP, ganho de XP, ganho de BO e mais. Assim a personagem cresce sempre e sentem realmente o quão fortes ficaram! Também podem repor todos os perks para mudar de build.'},

{t:'h2', x:'BBM 3.0!'},
{t:'img', src:'BBM3.0.png', alt:'Bitterblack Maze 3.0'},
{t:'p', x:'O BBM 3.0 é a versão expandida do Bitterblack Maze e volta a enviar-vos para as profundezas do labirinto – mas agora em pleno caos! Joguem com até 8 jogadores e explorem mais de 200 layouts de masmorras com inimigos sempre aleatórios. Como recompensa de uma run recebem o novo item "Bitterblack Ring", que dá 2 atributos bónus em vez de um, permitindo expandir ainda mais as vossas builds!'},
{t:'p', x:'O BBM 3.0 escala de solo, a solo com pawns, até 8 jogadores. Conforme o número de jogadores ou pawns no grupo, as recompensas melhoram e a dificuldade sobe ou desce.'},
{t:'p', x:'Podem pausar uma run – e assim guardá-la – quando estão no mapa seguro: falem com o fantasma para pausar, e com o NPC do BBM podem reiniciá-la ou continuá-la. Em cada andar têm de encontrar e matar um boss para chegar ao andar seguinte. Não é possível entrar noutras masmorras, por isso ou limpam a masmorra toda ou matam só o boss para serem teletransportados.'},
{t:'p', x:'O nível máximo no BBM 3.0 é 80 e recebem equipamento IR até 80. No fim da run recebem os baús de anéis, braceletes e brincos!'},
{t:'p', x:'Há também novos comandos para o BBM 3.0, por exemplo:'},
{t:'cmds', items:[
 {c:'/pause', x:'Para a vossa run do BBM 3.0 e leva-vos de volta à enseada. A run é mantida; falem com o guia para continuar.'},
 {c:'/bbm3 info', x:'Mostra informações sobre a run, como a ordem das chains. Muito útil para reportar bugs.'}
]},
// BBM_CUSTOMIZE
{t:'p', x:"Além disso, no NPC do BBM podem agora personalizar-vos a vós e aos vossos pawns como no modo normal, para que a vossa personagem do BBM tenha um aspeto diferente do modo normal, se quiserem. (A mudança de nome para o BBM e o modo normal está planeada!)"},
// BBM_PAWNS
{t:'p', x:"Além disso, agora há suporte para pawns no BBM Normal e Abyss, bem como no BBM 3.0!"},

{t:'h2', x:'Bonus Dungeons renovadas!'},
{t:'p', x:'As nossas Bonus Dungeons serviam só para obter equipamento de endgame. Agora são masmorras onde têm de matar um boss para obter novos itens que dão boosts a todo o servidor: XP, loot duplo, BO, HO, PP e mais. Os bilhetes podem ser comprados na PP Shop!'},
{t:'h3', x:'Bilhetes bónus para eventos'},
{t:'p', x:'Os bilhetes bónus das Bonus Dungeons usam-se a partir do inventário e dão boost a todo o servidor conforme o bilhete. Por exemplo, um bilhete de XP dá 10 minutos de XP a dobrar a todo o servidor. Os minutos acumulam sem limite, consoante quantos jogadores usam bilhetes. É enviada uma mensagem a todo o servidor com o vosso nome, e com o comando /boost veem que boosts estão ativos!'},

{t:'h2', x:'Sistema IR'},
{t:'p', x:'O novo sistema IR permite jogar com jogadores de nível mais baixo e ambos recebem XP. Como no Master Rank também recebem XP de inimigos de Lv 1, é uma ótima forma de ajudar amigos, desconhecidos ou simplesmente divertir-se! Com o comando /IR veem os requisitos para jogar com o jogador de nível mais baixo.'},

{t:'h2', x:'A nova Fashion Shop!'},
{t:'p', x:'A Ophelia tem agora uma Fashion Shop que muda todas as semanas. Os itens vêm de Treasure Lots, de conjuntos normais do BBM que não existem no modo normal, ou são exclusivos desta loja. Cada peça custa 10 GG!'},

{t:'h2', x:'O sistema Transmog!'},
{t:'img', src:'Transmog.png', alt:'Transmog'},
{t:'p', x:'O sistema Transmog permite usar armaduras que já não têm no jogo, mas que tiveram antes. Compram o item e ele é equipado diretamente no slot de visual; se o tirarem, é apagado logo. Assim não precisam de acumular armaduras no armazém: o sistema regista todos os vossos itens na primeira visita e acrescenta o novo equipamento em cada visita seguinte.'},

{t:'h2', x:'Sistema de armazenamento expandido!'},
{t:'img', src:'Storage.png', alt:'Storage'},
{t:'p', x:'Expandimos e melhorámos o sistema de armazenamento! Podem usar todos os vossos Arisen Storage Chests até no baú vermelho do spawn em WDT, e há também baús de armazenamento novos!'},

{t:'h2', x:'Sistema de idiomas!'},
{t:'p', x:'Com /lang podem agora escolher o idioma dentro do jogo: us, de, jp, cn, pt, es, ru, tr, pl, kr, it, fr, gr, uk, vi. A loja de trocas do Gregory, os textos do BBM 3.0, das Relíquias, de Master XP e mais são traduzidos para o vosso idioma!'},

// HC_MODE_2
{t:'h2', x:"HC Mode 2.0!"},
{t:'p', x:"O Hardcore Mode foi melhorado! XP, BO, HO e PP têm agora automaticamente rates a dobrar no HC Mode. Além disso, a vossa personagem já não morre quando morrem no BBM – morre apenas a personagem do BBM!"},

{t:'h2', x:"Novas conquistas, títulos e recompensas HC!"},
{t:'p', x:"Foram adicionadas novas conquistas:"},
{t:'list', items:["Fighter Lv 95 no HC Mode → título \"Hardcore Fighter\" + HC Ticket", "Seeker Lv 95 no HC Mode → título \"Hardcore Seeker\" + HC Ticket", "Hunter Lv 95 no HC Mode → título \"Hardcore Hunter\" + HC Ticket", "Priest Lv 95 no HC Mode → título \"Hardcore Priest\" + HC Ticket", "Shield Sage Lv 95 no HC Mode → título \"Hardcore Shield Sage\" + HC Ticket", "Sorcerer Lv 95 no HC Mode → título \"Hardcore Sorcerer\" + HC Ticket", "Warrior Lv 95 no HC Mode → título \"Hardcore Warrior\" + HC Ticket", "Element Archer Lv 95 no HC Mode → título \"Hardcore Element Archer\" + HC Ticket", "Alchemist Lv 95 no HC Mode → título \"Hardcore Alchemist\" + HC Ticket", "Spirit Lancer Lv 95 no HC Mode → título \"Hardcore Spirit Lancer\" + HC Ticket", "High Scepter Lv 95 no HC Mode → título \"Hardcore High Scepter\" + HC Ticket", "Todas as vocações Lv 95 no HC Mode → título \"Master of Lestania\""]},
{t:'h3', x:"Recompensas HC"},
{t:'p', x:"As recompensas HC são os HC Tickets: com eles podem criar no Crafting Room armas exclusivas que só se obtêm com um HC Ticket!"},
{t:'h3', x:"As conquistas são agora de toda a conta!"},
{t:'p', x:"Sim, leram bem: se jogam com várias personagens, todas as conquistas contam para todas elas. Por exemplo, se a vossa personagem HC tiver as conquistas HC, a vossa personagem normal recebe-as também – com títulos e recompensas!"},

{t:'h2', x:'Antevisão: atualização 1.1'},
{t:'p', x:'Isto é o essencial do que chega com o lançamento da S3.1 e do Capítulo 1! Mas temos ainda uma antevisão da próxima atualização 1.1: vamos focar-nos em Clan Dungeons e Void Clan Dungeons, Expedições de Pawns e conteúdo próprio à volta do sistema de clãs, para fortalecer a convivência dentro dos clãs!'},

{t:'outro', items:['Esperamos que se divirtam muito com esta atualização!','Toda a equipa DDON Revival']}
]
});
