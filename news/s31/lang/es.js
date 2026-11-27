S31.add('es', {
title: 'Temporada 3.1 y Capítulo 1 [The Void]',
subtitle: 'TODO SOBRE LA ACTUALIZACIÓN',
releaseLabel: 'LANZAMIENTO',
back: 'Noticias',
blocks: [
{t:'p', x:'¡Aquí tenéis toda la información sobre la Temporada 3.1 y el Capítulo 1 [The Void]!'},

{t:'h2', x:'Temporada 3.1'},
{t:'img', src:'Season3.1.png', alt:'Season 3.1'},
{t:'p', x:'La Temporada 3.1 añade 7 nuevas misiones de la historia principal que os llevan a la nueva región de Feryana. Además, habrá nuevas World Quests, Personal Quests y Area Quests.'},

{t:'h2', x:'La nueva región: Feryana Wilderness'},
{t:'img', src:'Feryna.jpg', alt:'Feryana Wilderness'},
{t:'p', x:'La nueva región ofrece combates emocionantes y desafíos. Los jugadores que aún no han llegado al Lv 95 podrán farmear allí las mejores armaduras y armas.'},

{t:'h2', x:'El nuevo piso del Epitaph'},
{t:'img', src:'Epitaph.jpg', alt:'Epitaph Road'},
{t:'p', x:'¡En el nuevo Epitaph encontraréis nuevos retos que superar! Y si lo completáis todo, obtendréis las nuevas EX Skills.'},
{t:'h3', x:'Nuevas Custom Skills EX'},
{t:'p', x:'En la Temporada 3.1, cada vocación recibe una versión "Técnica" y otra "Fuerza" (EX) de una custom skill. Se desbloquean en la Epitaph Road: igual que en la Temporada 3.0, "Técnica" se desbloquea en la Sección 1 y "Fuerza" en la Sección 4. Para aprenderlas necesitáis Blood Orbs y High Orbs.'},
{t:'skills', a:'EX -Técnica-', b:'EX -Fuerza-', items:[
 {job:'Fighter', skill:'Shield Bash (シールドバッシュ)', a:'Daño ligeramente aumentado. Ataque de oportunidad y de agotamiento aumentados, alcance ligeramente mayor.', b:'Daño, empuje y poder de aturdimiento aumentados.'},
 {job:'Hunter', skill:'Disparo Remolino (渦巻き射ち)', a:'Poder de oportunidad, agotamiento y aturdimiento aumentados. Más daño contra enemigos acorazados.', b:'Daño y acumulación de estados alterados aumentados. Más daño contra bestias, alados y enemigos de erosión.'},
 {job:'Priest', skill:'Seraphim Flap (セラフィムフラップ)', a:'Las esferas mágicas duran más. Dispara esferas que pueden recuperar PV y revelar Secret Cores. Más daño contra enemigos acorazados.', b:'7 esferas en lugar de 5. Daño, empuje, ataque de oportunidad y de agotamiento aumentados. Más daño contra esqueletos, no muertos, malditos y espíritus.'},
 {job:'Shield Sage', skill:'Force Shield (フォースシールド)', a:'Absorbe más poder de ataque mientras está activo. Atraer enemigos y bloquear ataques recupera aguante.', b:'Lanzamiento más rápido y más daño. También bloquea ataques que romperían la guardia.'},
 {job:'Seeker', skill:'Hoja Llameante (爆炎刃)', a:'Se puede usar 2 veces en el aire. Empuje ligeramente aumentado.', b:'Daño aumentado. Más daño contra bestias, alados y enemigos de erosión.'},
 {job:'Sorcerer', skill:'Thunder Cage (サンダーケージ)', a:'Se puede lanzar en el aire. Se puede activar incluso tambaleándose o siendo derribado.', b:'Daño aumentado. Más golpes por ataque.'},
 {job:'Element Archer', skill:'Arco Mágico Debilitante (減耐魔弓)', a:'Daño adicional. Aplica Sello y aumenta el poder de aturdimiento. Flechas mágicas más rápidas.', b:'Daño adicional y más empuje. Flechas mágicas más rápidas.'},
 {job:'Warrior', skill:'Golpe de Pomo (柄打ち)', a:'Ataque de oportunidad y de agotamiento ligeramente aumentados. Más daño contra enemigos acorazados.', b:'Daño y poder de aturdimiento aumentados. 2 golpes en vez de 1; mantened el botón para cargar el 2.º golpe (cuanto más tiempo, más fuerte).'},
 {job:'Alchemist', skill:'Arma Pillar (アルマ・ピラー)', a:'Mientras está activo, la defensa física y mágica aumentan y es más difícil perder el equilibrio. Más valor alquímico y empuje contra enemigos. Se puede activar incluso tambaleándose o siendo derribado.', b:'Daño aumentado. Acumula el estado Dorado. Más daño contra humanos, dracónidos y enemigos alquímicos.'},
 {job:'Spirit Lancer', skill:'Aram Fang (アラム・ファング)', a:'El tajo derivado se puede usar en el aire sin el primer golpe. Más acumulación de la Spirit Gauge.', b:'Daño aumentado. Más daño contra constructos, demonios y enemigos acorazados.'}
]},

{t:'h2', x:'¡Nuevas EXMs y las Grand Missions eliminadas!'},
{t:'img', src:'EvilEye.jpg', alt:'Evil Eye'},
{t:'p', x:'Se han añadido las siguientes EXMs y Grand Missions con sus recompensas originales:'},
{t:'groups', items:[
 {h:'Temporada 2', list:['Agent of Corruption: Restricted Stage','Earth\'s Fury: Restricted Stage']},
 {h:'Grand Missions', list:['Battle for Gritten Fort: Fierce Battle','Battle for Gritten Fort: Mystery Battle','The Demon of Darkness Awakens','Bloodbane Isle\'s Feast of Madness','The Deathly Battle of the Ancient Temple']},
 {h:'Temporada 3.0 / 3.1', list:['Evil Eye: Restricted Stage','Enfilade of Despair and Tragedy: Restricted Stage','Breakneck Destruction: Dacreim Fortress','Breakneck Speed: Jifule Fortress']}
]},
{t:'note', x:'Con esto, todas las EXMs de la Temporada 1 a la 3.1 están en el juego: ¡la función está completa al 100 % hasta la S3.1!'},

{t:'h2', x:'Job Training renovado'},
{t:'p', x:'¡También hemos revisado y mejorado todas las misiones de Job Training para todas las vocaciones! Abajo podéis ver, por vocación, qué se pedía antes y qué se pide ahora, para que todo el mundo compruebe exactamente qué ha cambiado.'},
{t:'training', cols:{skill:'Skill', lv:'Nivel', old:'Antes', neu:'Ahora'}, types:{S:'Custom Skill', A:'Augment'}, none:'Ya no hace falta entrenamiento', newly:'Nuevo'},

{t:'h2', x:'Corrección de errores'},
{t:'p', x:'También hay muchísimas correcciones, entre ellas:'},
{t:'list', items:['Todas las World Quests reportadas deberían funcionar ahora al 100 %.','Se han corregido muchos pequeños errores que causaban lag o expulsiones.','Se han ajustado y corregido Personal Quests con errores o diálogos incorrectos.']},

{t:'h2', x:'Capítulo 1: The Void'},
{t:'p', x:'¡Y ahora, las novedades del Capítulo 1 (The Void)! The Void es una serie de historia intermedia que os muestra otra línea temporal en la que el Black Knight ha conquistado toda Lestania. ¿Conseguiréis salvar Lestania?'},
{t:'h3', x:'Void Lestania'},
{t:'p', x:'Void Lestania es una nueva región que os lleva a una línea temporal oscura donde los enemigos han conquistado el mundo. ¡Dejaos sorprender por los enemigos que os esperan allí!'},
{t:'h3', x:'Nuevos objetos'},
{t:'p', x:'Habrá 2 nuevos materiales para mejorar vuestra arma Reliquia.'},
{t:'h3', x:'Armas Reliquia'},
{t:'p', x:'Las armas Reliquia son nuevas armas legendarias forjadas a partir del eco del Black Knight. ¡Son las armas más fuertes de la S3.1 y abren una nueva era de armas!'},
{t:'h3', x:'El menú de Reliquias'},
{t:'img', src:'Relikt Menü.png', alt:'Relic Menu'},
{t:'p', x:'Aquí mejoráis vuestras armas. Funciona como el Vocation Emblem: subís de nivel el arma y la hacéis más fuerte con atributos. Lo mejor: podéis tener tantas armas Reliquia como queráis y crear builds distintas según vuestro estilo de juego.'},

{t:'h2', x:'El sistema Master Rank'},
{t:'img', src:'Master Rank.png', alt:'Master Rank'},
{t:'p', x:'El sistema Master Rank es básicamente un sistema Paragon: a partir del Lv 95 podéis cambiar al nuevo modo, igual que el modo PP, y tendréis MR.1 en la etiqueta. Obtendréis Master XP de TODOS los enemigos y de todo tipo de EXMs. Cada subida de nivel os da un Master Point que podéis gastar en el menú Master Perk. ¡Os lo explicamos enseguida!'},
{t:'p', x:'El Master Rank máximo es 100; a partir de ahí ya no sube. El Master Rank es común a todo el personaje: podéis jugar con cualquier vocación y seguir aumentando vuestro progreso.'},
{t:'note', x:'Pequeño spoiler: después del Master Rank 100 no habrá nada nuevo por ahora, pero en el futuro introduciremos un sistema de Prestigio. Volveréis a empezar en MR.1, pero conservaréis todos los perks ganados y tendréis un icono de Prestigio junto a la etiqueta MR. Además, la etiqueta MR dejará de ser verde y tendrá otro color, ¡para que todos vean vuestro Prestigio!'},

{t:'h2', x:'El sistema Master Perk'},
{t:'img', src:'Master Perk.png', alt:'Master Perk'},
{t:'p', x:'A partir de MR.2, el sistema Master Perk os permite mejorar los atributos de vuestro personaje, como PV, ganancia de XP, ganancia de BO y más. ¡Así vuestro personaje no deja de crecer y notaréis lo fuertes que os habéis vuelto! También podéis restablecer todos los perks para cambiar de build.'},

{t:'h2', x:'¡BBM 3.0!'},
{t:'img', src:'BBM3.0.png', alt:'Bitterblack Maze 3.0'},
{t:'p', x:'BBM 3.0 es la versión ampliada del Bitterblack Maze y os envía de nuevo a las profundidades del laberinto… ¡pero ahora en puro caos! Jugad con hasta 8 jugadores y explorad más de 200 diseños de mazmorras con enemigos siempre aleatorios. Como recompensa de una partida obtendréis el nuevo objeto "Bitterblack Ring", que da 2 atributos extra en lugar de uno. ¡Así podréis ampliar y mejorar aún más vuestras builds!'},
{t:'p', x:'BBM 3.0 escala desde solo, solo con peones, hasta 8 jugadores. Según cuántos jugadores o peones haya en el grupo, obtendréis mejores recompensas y la dificultad subirá o bajará en consecuencia.'},
{t:'p', x:'Podéis pausar una partida, y así guardarla, mientras estéis en el mapa seguro: hablad con el fantasma para pausarla y con el NPC del BBM podéis reiniciarla o continuarla. En cada planta tenéis que encontrar y matar a un jefe para pasar a la siguiente. No se puede entrar en otras mazmorras, así que o limpiáis toda la mazmorra o matáis solo al jefe para que os teletransporte.'},
{t:'p', x:'El nivel máximo en BBM 3.0 es 80 y obtendréis equipo IR hasta 80. ¡Al terminar la partida recibiréis los cofres de anillos, brazaletes y pendientes!'},
{t:'p', x:'También hay nuevos comandos para BBM 3.0, por ejemplo:'},
{t:'cmds', items:[
 {c:'/pause', x:'Detiene vuestra partida de BBM 3.0 y os devuelve a la cala. La partida se conserva; hablad con el guía para continuar.'},
 {c:'/bbm3 info', x:'Muestra información de la partida, como el orden de las cadenas. Muy útil para reportar errores.'}
]},
// BBM_CUSTOMIZE
{t:'p', x:"Además, ahora en el NPC del BBM podéis personalizaros a vosotros y a vuestros peones como en el modo normal, para que vuestro personaje del BBM tenga un aspecto distinto al del modo normal si queréis. (¡El cambio de nombre para el BBM y el modo normal está planeado!)"},
// BBM_PAWNS
{t:'p', x:"¡Además, ahora los peones son compatibles con el BBM Normal y Abyss, así como con el BBM 3.0!"},

{t:'h2', x:'¡Renovación de las Bonus Dungeons!'},
{t:'p', x:'Hasta ahora las Bonus Dungeons solo servían para conseguir equipo de endgame. Ahora son mazmorras en las que tenéis que matar a un jefe para obtener nuevos objetos con los que potenciar todo el servidor: XP, botín doble, BO, HO, PP y más. ¡Los tickets se pueden comprar en la tienda de PP!'},
{t:'h3', x:'Tickets de bonificación para eventos'},
{t:'p', x:'Los tickets de bonificación de las Bonus Dungeons se usan desde el inventario y potencian a todo el servidor según el ticket. Por ejemplo, un ticket de XP da 10 minutos de XP doble a todo el servidor. Los minutos se acumulan sin límite según cuántos jugadores usen tickets. Se envía un mensaje a todo el servidor con vuestro nombre, ¡y con el comando /boost podéis ver qué bonificaciones están activas!'},

{t:'h2', x:'Sistema IR'},
{t:'p', x:'El nuevo sistema IR os permite jugar con jugadores de menor nivel y ambos obtenéis XP. Como en Master Rank también conseguís XP de enemigos de Lv 1, ¡es una buena forma de ayudar a amigos, desconocidos o simplemente divertirse! Con el comando /IR veréis los requisitos para jugar con el jugador de menor nivel.'},

{t:'h2', x:'¡La nueva Fashion Shop!'},
{t:'p', x:'Ophelia tiene ahora una Fashion Shop que cambia cada semana. Los objetos provienen de Treasure Lots, de conjuntos normales del BBM que no existen en el modo normal, o son exclusivos de esta tienda. ¡Cada pieza cuesta 10 GG!'},

{t:'h2', x:'¡El sistema Transmog!'},
{t:'img', src:'Transmog.png', alt:'Transmog'},
{t:'p', x:'El sistema Transmog os permite llevar armaduras que ya no tenéis en el juego pero que tuvisteis antes. Compráis el objeto y se equipa directamente en vuestra ranura de apariencia; si lo quitáis, se borra al momento. Así no tenéis que acumular armaduras en el almacén: el sistema registra todos vuestros objetos en la primera visita y añade el equipo nuevo en cada visita posterior.'},

{t:'h2', x:'¡Sistema de almacenamiento ampliado!'},
{t:'img', src:'Storage.png', alt:'Storage'},
{t:'p', x:'¡Hemos ampliado y mejorado el sistema de almacenamiento! Podéis usar todos vuestros Arisen Storage Chests incluso en el cofre rojo del spawn de WDT, ¡y además hay cofres de almacenamiento nuevos!'},

{t:'h2', x:'¡Sistema de idiomas!'},
{t:'p', x:'Con /lang ya podéis elegir vuestro idioma dentro del juego: us, de, jp, cn, pt, es, ru, tr, pl, kr, it, fr, gr, uk, vi. ¡La tienda de intercambio de Gregory, los textos de BBM 3.0, de Reliquias, de Master XP y más se traducen a vuestro idioma!'},

// HC_MODE_2
{t:'h2', x:"¡HC Mode 2.0!"},
{t:'p', x:"¡El Hardcore Mode ha mejorado! En el HC Mode, la XP, BO, HO y PP tienen ahora automáticamente rates dobles. Además, vuestro personaje ya no muere cuando morís en el BBM: ¡solo muere el personaje del BBM!"},

{t:'h2', x:"¡Nuevos logros, títulos y recompensas HC!"},
{t:'p', x:"Se han añadido nuevos logros:"},
{t:'list', items:["Fighter Lv 95 en HC Mode → título \"Hardcore Fighter\" + HC Ticket", "Seeker Lv 95 en HC Mode → título \"Hardcore Seeker\" + HC Ticket", "Hunter Lv 95 en HC Mode → título \"Hardcore Hunter\" + HC Ticket", "Priest Lv 95 en HC Mode → título \"Hardcore Priest\" + HC Ticket", "Shield Sage Lv 95 en HC Mode → título \"Hardcore Shield Sage\" + HC Ticket", "Sorcerer Lv 95 en HC Mode → título \"Hardcore Sorcerer\" + HC Ticket", "Warrior Lv 95 en HC Mode → título \"Hardcore Warrior\" + HC Ticket", "Element Archer Lv 95 en HC Mode → título \"Hardcore Element Archer\" + HC Ticket", "Alchemist Lv 95 en HC Mode → título \"Hardcore Alchemist\" + HC Ticket", "Spirit Lancer Lv 95 en HC Mode → título \"Hardcore Spirit Lancer\" + HC Ticket", "High Scepter Lv 95 en HC Mode → título \"Hardcore High Scepter\" + HC Ticket", "Todas las vocaciones Lv 95 en HC Mode → título \"Master of Lestania\""]},
{t:'h3', x:"Recompensas HC"},
{t:'p', x:"Las recompensas HC son los HC Tickets: con ellos podéis fabricar en el Crafting Room armas exclusivas que solo se consiguen con un HC Ticket."},
{t:'h3', x:"¡Los logros ahora son de toda la cuenta!"},
{t:'p', x:"Sí, como lo oís: si jugáis con varios personajes, todos los logros cuentan para todos ellos. Por ejemplo, si vuestro personaje HC tiene los logros HC, vuestro personaje normal también los obtiene, ¡con títulos y recompensas!"},

{t:'h2', x:'Adelanto: actualización 1.1'},
{t:'p', x:'¡Esto es, a grandes rasgos, todo lo que llega con el lanzamiento de la S3.1 y el Capítulo 1! Pero también os traemos un adelanto de la próxima actualización 1.1: nos centraremos en Clan Dungeons y Void Clan Dungeons, Expediciones de Peones y contenido propio alrededor del sistema de clanes para mejorar la convivencia dentro de los clanes.'},

{t:'outro', items:['¡Esperamos que disfrutéis mucho de esta actualización!','Todo el equipo de DDON Revival']}
]
});
