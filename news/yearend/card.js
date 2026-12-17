/* Year end blog post 2026: store for the article texts, post date and the short texts for the news card on index.html */
window.YEAREND = { content: {}, add: function (lang, data) { this.content[lang] = data; },
  // Update/maintenance: Friday 18 December 2026 22:30 German time (CET = UTC+1)
  START: new Date('2026-12-18T21:30:00Z'),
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
  "tag": "BLOG • YEAR END",
  "title": "The last blog post of 2026",
  "text": "/stuck, /ppitems, all courses, Treasure Lots with the Rivalry School collab, GG Shop and event codes!",
  "more": "Read more"
 },
 "de": {
  "tag": "BLOG • JAHRESABSCHLUSS",
  "title": "Der letzte Blogpost 2026",
  "text": "/stuck, /ppitems, alle Kurse, Treasure Lots mit der Rivalry School Collab, GG Shop und Event Codes!",
  "more": "Weiterlesen"
 },
 "jp": {
  "tag": "ブログ • 年末",
  "title": "2026年最後のブログ記事",
  "text": "/stuck, /ppitems、全コース、私立ジャスティス学園コラボ付きトレジャーロット、GGショップ、イベントコード！",
  "more": "続きを読む"
 },
 "zh": {
  "tag": "博客 • 年终",
  "title": "2026年最后一篇博客",
  "text": "/stuck, /ppitems、全部课程、含私立正义学园联动的宝藏抽奖、GG商店和活动代码！",
  "more": "阅读全文"
 },
 "pt": {
  "tag": "BLOG • FIM DE ANO",
  "title": "O último post do blog de 2026",
  "text": "/stuck, /ppitems, todos os cursos, Treasure Lots com a collab Rivalry School, GG Shop e códigos de evento!",
  "more": "Ler mais"
 },
 "es": {
  "tag": "BLOG • FIN DE AÑO",
  "title": "La última entrada del blog de 2026",
  "text": "¡/stuck, /ppitems, todos los cursos, Treasure Lots con la colaboración Rivalry School, GG Shop y códigos de evento!",
  "more": "Leer más"
 },
 "ru": {
  "tag": "БЛОГ • ИТОГИ ГОДА",
  "title": "Последний пост в блоге в 2026 году",
  "text": "/stuck, /ppitems, все курсы, Treasure Lots с коллаборацией Rivalry School, GG Shop и коды событий!",
  "more": "Читать далее"
 },
 "tr": {
  "tag": "BLOG • YIL SONU",
  "title": "2026'nın son blog yazısı",
  "text": "/stuck, /ppitems, tüm kurslar, Rivalry School collab'lı Treasure Lotlar, GG Shop ve etkinlik kodları!",
  "more": "Devamını oku"
 },
 "pl": {
  "tag": "BLOG • KONIEC ROKU",
  "title": "Ostatni wpis na blogu w 2026",
  "text": "/stuck, /ppitems, wszystkie kursy, Treasure Loty z kolaboracją Rivalry School, GG Shop i kody eventowe!",
  "more": "Czytaj dalej"
 },
 "kr": {
  "tag": "블로그 • 연말",
  "title": "2026년 마지막 블로그 글",
  "text": "/stuck, /ppitems, 모든 코스, 사립 저스티스 학원 콜라보 트레저 로트, GG 상점과 이벤트 코드!",
  "more": "자세히 보기"
 },
 "it": {
  "tag": "BLOG • FINE ANNO",
  "title": "L'ultimo post del blog del 2026",
  "text": "/stuck, /ppitems, tutti i corsi, Treasure Lot con la collab Rivalry School, GG Shop e codici evento!",
  "more": "Leggi di più"
 },
 "fr": {
  "tag": "BLOG • FIN D'ANNÉE",
  "title": "Le dernier article de blog de 2026",
  "text": "/stuck, /ppitems, tous les cours, Treasure Lots avec la collab Rivalry School, GG Shop et codes d'événement !",
  "more": "Lire la suite"
 },
 "gr": {
  "tag": "BLOG • ΤΕΛΟΣ ΧΡΟΝΙΑΣ",
  "title": "Η τελευταία ανάρτηση του 2026",
  "text": "/stuck, /ppitems, όλα τα courses, Treasure Lots με τη συνεργασία Rivalry School, GG Shop και event codes!",
  "more": "Διαβάστε περισσότερα"
 }
} };
