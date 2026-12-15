/* New Year event 2027: store for the article texts, event dates and the short texts for the news card on index.html */
window.NEWYEAR = { content: {}, add: function (lang, data) { this.content[lang] = data; },
  // Event: 25 December 2026 00:00 until 3 January 2027 23:59, German time (CET = UTC+1)
  START: new Date('2026-12-24T23:00:00Z'), END: new Date('2027-01-03T23:00:00Z'),
  loc: function (lang) { return (window.S31 && S31.locale) ? S31.locale(lang) : 'en-US'; },
  // event start in the visitor's own time zone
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
  "tag": "NEW YEAR EVENT • SEASONAL",
  "title": "New Year Content!",
  "text": "Exclusive New Year weapons, fashion gear and custom fireworks for a whole day!",
  "more": "Read more"
 },
 "de": {
  "tag": "NEUJAHR EVENT • SAISON",
  "title": "New Year Content!",
  "text": "Exklusive Neujahrswaffen, Fashion Gear und ein Custom Feuerwerk, einen ganzen Tag lang!",
  "more": "Weiterlesen"
 },
 "jp": {
  "tag": "ニューイヤーイベント • シーズン",
  "title": "ニューイヤーコンテンツ！",
  "text": "限定のニューイヤー武器、ファッション装備、そして丸一日のカスタム花火！",
  "more": "続きを読む"
 },
 "zh": {
  "tag": "新年活动 • 季节",
  "title": "新年内容！",
  "text": "专属新年武器、时装以及持续一整天的自制烟花！",
  "more": "阅读全文"
 },
 "pt": {
  "tag": "EVENTO DE ANO NOVO • SAZONAL",
  "title": "Conteúdo de Ano Novo!",
  "text": "Armas exclusivas de Ano Novo, fashion gear e fogos de artifício custom durante um dia inteiro!",
  "more": "Ler mais"
 },
 "es": {
  "tag": "EVENTO DE AÑO NUEVO • TEMPORADA",
  "title": "¡Contenido de Año Nuevo!",
  "text": "¡Armas exclusivas de Año Nuevo, fashion gear y fuegos artificiales custom durante un día entero!",
  "more": "Leer más"
 },
 "ru": {
  "tag": "НОВОГОДНИЙ ИВЕНТ • СЕЗОН",
  "title": "Новогодний контент!",
  "text": "Эксклюзивное новогоднее оружие, fashion gear и кастомный фейерверк на целый день!",
  "more": "Читать далее"
 },
 "tr": {
  "tag": "YENİ YIL ETKİNLİĞİ • SEZONLUK",
  "title": "Yeni Yıl İçeriği!",
  "text": "Özel Yeni Yıl silahları, fashion gear ve tam bir gün süren özel havai fişekler!",
  "more": "Devamını oku"
 },
 "pl": {
  "tag": "EVENT NOWOROCZNY • SEZONOWY",
  "title": "Noworoczna zawartość!",
  "text": "Ekskluzywne noworoczne bronie, fashion gear i własne fajerwerki przez cały dzień!",
  "more": "Czytaj dalej"
 },
 "kr": {
  "tag": "신년 이벤트 • 시즌",
  "title": "신년 콘텐츠!",
  "text": "신년 한정 무기, 패션 장비, 그리고 하루 종일 펼쳐지는 커스텀 불꽃놀이!",
  "more": "자세히 보기"
 },
 "it": {
  "tag": "EVENTO DI CAPODANNO • STAGIONALE",
  "title": "Contenuti di Capodanno!",
  "text": "Armi esclusive di Capodanno, fashion gear e fuochi d'artificio custom per un giorno intero!",
  "more": "Leggi di più"
 },
 "fr": {
  "tag": "ÉVÉNEMENT DU NOUVEL AN • SAISONNIER",
  "title": "Contenu du Nouvel An !",
  "text": "Armes exclusives du Nouvel An, fashion gear et feu d'artifice custom pendant une journée entière !",
  "more": "Lire la suite"
 },
 "gr": {
  "tag": "ΠΡΩΤΟΧΡΟΝΙΑΤΙΚΟ EVENT • ΕΠΟΧΙΚΟ",
  "title": "Περιεχόμενο Πρωτοχρονιάς!",
  "text": "Αποκλειστικά πρωτοχρονιάτικα όπλα, fashion gear και custom πυροτεχνήματα για μια ολόκληρη μέρα!",
  "more": "Διαβάστε περισσότερα"
 }
} };
