/* Season 3.1 & Chapter 1 [The Void] – shared helpers (index card + article page) */
(function () {
    // Release: Friday, 4 December 2026, 23:30 CET  =  22:30 UTC
    var RELEASE = new Date('2026-12-04T22:30:00Z');

    // site language code -> Intl locale
    var LOCALES = {
        en: 'en-US', de: 'de-DE', jp: 'ja-JP', zh: 'zh-CN', pt: 'pt-PT', es: 'es-ES',
        ru: 'ru-RU', tr: 'tr-TR', pl: 'pl-PL', kr: 'ko-KR', it: 'it-IT', fr: 'fr-FR', gr: 'el-GR'
    };

    // Languages offered on the article page (site languages + German)
    var LANGS = [
        { code: 'en', name: 'English', flag: '🇺🇸' },
        { code: 'de', name: 'Deutsch', flag: '🇩🇪' },
        { code: 'jp', name: '日本語', flag: '🇯🇵' },
        { code: 'zh', name: '中文', flag: '🇨🇳' },
        { code: 'pt', name: 'Português', flag: '🇵🇹' },
        { code: 'es', name: 'Español', flag: '🇪🇸' },
        { code: 'ru', name: 'Русский', flag: '🇷🇺' },
        { code: 'tr', name: 'Türkçe', flag: '🇹🇷' },
        { code: 'pl', name: 'Polski', flag: '🇵🇱' },
        { code: 'kr', name: '한국어', flag: '🇰🇷' },
        { code: 'it', name: 'Italiano', flag: '🇮🇹' },
        { code: 'fr', name: 'Français', flag: '🇫🇷' },
        { code: 'gr', name: 'Ελληνικά', flag: '🇬🇷' }
    ];

    // Short texts for the news card on index.html
    var CARD = {
        en: { title: 'Season 3.1 & Chapter 1 [The Void]', text: 'All information about the next big update.', more: 'Read more' },
        de: { title: 'Season 3.1 & Chapter 1 [The Void]', text: 'Alle Infos zum nächsten großen Update.', more: 'Weiterlesen' },
        jp: { title: 'シーズン3.1 & チャプター1［The Void］', text: '次の大型アップデートの情報をまとめました。', more: '続きを読む' },
        zh: { title: '第3.1赛季 & 第1章［The Void］', text: '下一次大型更新的全部信息。', more: '阅读全文' },
        pt: { title: 'Temporada 3.1 & Capítulo 1 [The Void]', text: 'Todas as informações sobre a próxima grande atualização.', more: 'Ler mais' },
        es: { title: 'Temporada 3.1 y Capítulo 1 [The Void]', text: 'Toda la información sobre la próxima gran actualización.', more: 'Leer más' },
        ru: { title: 'Сезон 3.1 и Глава 1 [The Void]', text: 'Вся информация о следующем большом обновлении.', more: 'Читать далее' },
        tr: { title: 'Sezon 3.1 & Bölüm 1 [The Void]', text: 'Bir sonraki büyük güncelleme hakkında tüm bilgiler.', more: 'Devamını oku' },
        pl: { title: 'Sezon 3.1 i Rozdział 1 [The Void]', text: 'Wszystkie informacje o następnej dużej aktualizacji.', more: 'Czytaj dalej' },
        kr: { title: '시즌 3.1 & 챕터 1 [The Void]', text: '다음 대규모 업데이트의 모든 정보.', more: '자세히 보기' },
        it: { title: 'Stagione 3.1 e Capitolo 1 [The Void]', text: 'Tutte le informazioni sul prossimo grande aggiornamento.', more: 'Leggi di più' },
        fr: { title: 'Saison 3.1 & Chapitre 1 [The Void]', text: 'Toutes les infos sur la prochaine grande mise à jour.', more: 'Lire la suite' },
        gr: { title: 'Σεζόν 3.1 & Κεφάλαιο 1 [The Void]', text: 'Όλες οι πληροφορίες για την επόμενη μεγάλη ενημέρωση.', more: 'Διαβάστε περισσότερα' }
    };

    function locale(lang) { return LOCALES[lang] || 'en-US'; }

    // "Friday, December 4, 2026 at 11:30 PM CET" in the viewer's own time zone
    function releaseDate(lang) {
        try {
            return new Intl.DateTimeFormat(locale(lang), {
                weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
                hour: '2-digit', minute: '2-digit', timeZoneName: 'short'
            }).format(RELEASE);
        } catch (e) { return RELEASE.toUTCString(); }
    }

    // "in 7 days" / "in 5 hours" / "2 days ago"
    function releaseRelative(lang) {
        var diff = RELEASE.getTime() - Date.now();
        var abs = Math.abs(diff);
        var unit = 'minute', val = Math.round(diff / 60000);
        if (abs >= 86400000) { unit = 'day'; val = Math.round(diff / 86400000); }
        else if (abs >= 3600000) { unit = 'hour'; val = Math.round(diff / 3600000); }
        try {
            return new Intl.RelativeTimeFormat(locale(lang), { numeric: 'auto' }).format(val, unit);
        } catch (e) { return ''; }
    }

    window.S31 = {
        RELEASE: RELEASE, LANGS: LANGS, CARD: CARD,
        locale: locale, releaseDate: releaseDate, releaseRelative: releaseRelative,
        content: {},
        add: function (lang, data) { this.content[lang] = data; }
    };
})();
