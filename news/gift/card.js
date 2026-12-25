/* Surprise blog post, Christmas 2026: store for the article texts, post date and the short texts for the news card on index.html */
window.GIFT = { content: {}, add: function (lang, data) { this.content[lang] = data; },
  // Update/maintenance: Friday 25 December 2026 22:30 German time (CET = UTC+1). Change START if the maintenance moves.
  START: new Date('2026-12-25T21:30:00Z'),
  loc: function (lang) { return (window.S31 && S31.locale) ? S31.locale(lang) : 'en-US'; },
  // post date in the visitor's own time zone
  date: function (lang) {
    try { return new Intl.DateTimeFormat(this.loc(lang), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZoneName: 'short' }).format(this.START); }
    catch (e) { return this.START.toUTCString(); }
  },
  // "in 9 days" / "in 5 hours" / "2 days ago"
  relative: function (lang) {
    var diff = this.START.getTime() - Date.now(), abs = Math.abs(diff), unit = 'minute', val = Math.round(diff / 60000);
    if (abs >= 86400000) { unit = 'day'; val = Math.round(diff / 86400000); } else if (abs >= 3600000) { unit = 'hour'; val = Math.round(diff / 3600000); }
    try { return new Intl.RelativeTimeFormat(this.loc(lang), { numeric: 'auto' }).format(val, unit); } catch (e) { return ''; }
  },
  CARD: {
 "en": {
  "tag": "BLOG • SURPRISE",
  "title": "The really, really LAST blog post!",
  "text": "New Custom settings menu with FOV, pawn damage numbers and effect visibility, the extended Color Dye System, more BBM 3.0 loot and bugfixes!",
  "more": "Read more"
 },
 "de": {
  "tag": "BLOG • ÜBERRASCHUNG",
  "title": "Wirklich wirklich LETZTER Blogpost!",
  "text": "Neues Custom Settings Menü mit FOV, Pawn Damage Nummern und Effekt Sichtbarkeit, das erweiterte Color Dye System, mehr BBM 3.0 Loot und Bugfixes!",
  "more": "Weiterlesen"
 },
 "jp": {
  "tag": "ブログ • サプライズ",
  "title": "本当に本当に最後のブログ記事！",
  "text": "FOV、ポーンのダメージ数値、エフェクト表示を設定できる新しい「Custom」メニュー、拡張されたカラー染色システム、BBM 3.0の報酬増加とバグ修正！",
  "more": "続きを読む"
 },
 "zh": {
  "tag": "博客 • 惊喜",
  "title": "真的真的最后一篇博客！",
  "text": "全新的 Custom 设置菜单（FOV、随从伤害数字、特效显示）、扩展的染色系统、更多 BBM 3.0 战利品以及错误修复！",
  "more": "阅读全文"
 },
 "pt": {
  "tag": "BLOG • SURPRESA",
  "title": "O realmente, realmente ÚLTIMO post do blog!",
  "text": "Novo menu Custom com FOV, números de dano dos pawns e visibilidade de efeitos, o Color Dye System alargado, mais loot no BBM 3.0 e correções!",
  "more": "Ler mais"
 },
 "es": {
  "tag": "BLOG • SORPRESA",
  "title": "¡La de verdad, de verdad ÚLTIMA entrada del blog!",
  "text": "¡Nuevo menú Custom con FOV, números de daño de los pawns y visibilidad de efectos, el Color Dye System ampliado, más botín en BBM 3.0 y correcciones!",
  "more": "Leer más"
 },
 "ru": {
  "tag": "БЛОГ • СЮРПРИЗ",
  "title": "Точно точно ПОСЛЕДНИЙ пост в блоге!",
  "text": "Новое меню Custom с FOV, числами урона пешек и видимостью эффектов, расширенная Color Dye System, больше добычи в BBM 3.0 и исправления!",
  "more": "Читать далее"
 },
 "tr": {
  "tag": "BLOG • SÜRPRİZ",
  "title": "Gerçekten ama gerçekten SON blog yazısı!",
  "text": "FOV, pawn hasar sayıları ve efekt görünürlüğü içeren yeni Custom ayar menüsü, genişletilmiş Color Dye System, daha fazla BBM 3.0 ganimeti ve hata düzeltmeleri!",
  "more": "Devamını oku"
 },
 "pl": {
  "tag": "BLOG • NIESPODZIANKA",
  "title": "Naprawdę, naprawdę OSTATNI wpis na blogu!",
  "text": "Nowe menu Custom z FOV, liczbami obrażeń pawnów i widocznością efektów, rozszerzony Color Dye System, więcej łupów w BBM 3.0 i poprawki!",
  "more": "Czytaj dalej"
 },
 "kr": {
  "tag": "블로그 • 서프라이즈",
  "title": "정말 정말 마지막 블로그 글!",
  "text": "FOV, 폰 대미지 숫자, 이펙트 표시를 설정하는 새로운 Custom 메뉴, 확장된 컬러 염색 시스템, 더 많은 BBM 3.0 보상과 버그 수정!",
  "more": "자세히 보기"
 },
 "it": {
  "tag": "BLOG • SORPRESA",
  "title": "Il davvero, davvero ULTIMO post del blog!",
  "text": "Nuovo menu Custom con FOV, numeri di danno dei pawn e visibilità degli effetti, il Color Dye System ampliato, più bottino in BBM 3.0 e correzioni!",
  "more": "Leggi di più"
 },
 "fr": {
  "tag": "BLOG • SURPRISE",
  "title": "Le vraiment, vraiment DERNIER article de blog !",
  "text": "Nouveau menu Custom avec FOV, chiffres de dégâts des pawns et visibilité des effets, le Color Dye System étendu, plus de butin dans BBM 3.0 et des corrections !",
  "more": "Lire la suite"
 },
 "gr": {
  "tag": "BLOG • ΕΚΠΛΗΞΗ",
  "title": "Η πραγματικά, πραγματικά ΤΕΛΕΥΤΑΙΑ ανάρτηση!",
  "text": "Νέο μενού Custom με FOV, αριθμούς ζημιάς των pawns και ορατότητα εφέ, το διευρυμένο Color Dye System, περισσότερο loot στο BBM 3.0 και διορθώσεις!",
  "more": "Διαβάστε περισσότερα"
 }
} };
