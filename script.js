/* ============================================================
   Mrs. Magda Ahmed Fouad Alsaify — page behaviour
   Three pieces, no dependencies, no build step:
     1. the English / Arabic switch (remembered between visits)
     2. the audio player, reused by every recording on the page
     3. the recitation list, rendered from the array below
   ============================================================ */

/* ---------- 3. Recitation clips --------------------------------
   Add a recording by adding ONE line to this array, for example:

     { title: 'Surah Al-Fatihah', titleAr: 'سورة الفاتحة',
       subtitle: 'Tajweed: the madd rules', subtitleAr: 'التجويد: أحكام المد',
       src: 'assets/recitations/al-fatihah.mp3' },

   - title      : shown in English (required)
   - titleAr    : shown in Arabic (optional; the English title is used if missing)
   - subtitle   : surah, or the rule the clip demonstrates (optional)
   - subtitleAr : its Arabic version (optional)
   - src        : path to the audio file, relative to index.html

   While this array is empty the whole section stays hidden, so the page
   never shows an unfinished block.
   ------------------------------------------------------------- */
var RECITATIONS = [
  // { title: '', titleAr: '', subtitle: '', subtitleAr: '', src: '' },
];

(function () {
  'use strict';

  var LANG_KEY = 'magda-lang';
  var root = document.documentElement;
  var langButtons = document.querySelectorAll('[data-set-lang]');
  var currentLang = root.getAttribute('lang') === 'ar' ? 'ar' : 'en';

  /* ---------- 1. Language ---------- */

  function storedLang() {
    try {
      return window.localStorage.getItem(LANG_KEY);
    } catch (error) {
      return null; // storage can be blocked; the page still works
    }
  }

  function rememberLang(lang) {
    try {
      window.localStorage.setItem(LANG_KEY, lang);
    } catch (error) {
      /* ignore */
    }
  }

  function applyLang(lang) {
    var isArabic = lang === 'ar';
    currentLang = isArabic ? 'ar' : 'en';

    root.setAttribute('lang', currentLang);
    root.setAttribute('dir', isArabic ? 'rtl' : 'ltr');

    // <title> and the meta description live on <html> as data-title-* / data-desc-*
    document.title = root.getAttribute('data-title-' + currentLang) || document.title;
    var description = document.querySelector('meta[name="description"]');
    if (description) {
      description.setAttribute('content', root.getAttribute('data-desc-' + currentLang) || '');
    }

    // Every translatable piece of text carries data-en and data-ar.
    document.querySelectorAll('[data-en]').forEach(function (element) {
      var text = element.getAttribute('data-' + currentLang);
      if (text !== null) element.textContent = text;
    });

    // Attributes that need translating: aria-label, alt.
    document.querySelectorAll('[data-en-aria]').forEach(function (element) {
      element.setAttribute('aria-label', element.getAttribute('data-' + currentLang + '-aria'));
    });
    document.querySelectorAll('[data-en-alt]').forEach(function (element) {
      element.setAttribute('alt', element.getAttribute('data-' + currentLang + '-alt'));
    });

    langButtons.forEach(function (button) {
      button.setAttribute('aria-pressed', String(button.dataset.setLang === currentLang));
    });

    document.dispatchEvent(new CustomEvent('langchange', { detail: { lang: currentLang } }));
  }

  langButtons.forEach(function (button) {
    button.addEventListener('click', function () {
      var lang = button.dataset.setLang;
      rememberLang(lang);
      applyLang(lang);
    });
  });

  // A shared link can force a language: index.html?lang=ar
  var fromUrl = new URLSearchParams(window.location.search).get('lang');
  var initial = fromUrl === 'ar' || fromUrl === 'en' ? fromUrl : storedLang();
  if (initial === 'ar' || initial === 'en') {
    if (fromUrl) rememberLang(fromUrl);
    applyLang(initial);
  }

  /* ---------- 2. Audio player ---------- */

  var PLAYER_TEXT = {
    en: { play: 'Play the recording', pause: 'Pause the recording', seek: 'Seek through the recording' },
    ar: { play: 'تشغيل التسجيل', pause: 'إيقاف مؤقت', seek: 'الانتقال داخل التسجيل' }
  };

  function formatTime(seconds, round) {
    var value = round ? Math.round(seconds) : Math.floor(seconds);
    if (!isFinite(value) || value < 0) value = 0;
    var minutes = Math.floor(value / 60);
    var rest = value % 60;
    return minutes + ':' + (rest < 10 ? '0' : '') + rest;
  }

  function initPlayer(player) {
    var audio = player.querySelector('audio');
    var toggle = player.querySelector('.player__toggle');
    var seek = player.querySelector('.player__seek');
    var progress = player.querySelector('.player__progress');
    var currentLabel = player.querySelector('.player__time-current');
    var totalLabel = player.querySelector('.player__time-total');

    // Hand the element over to the custom controls. If this script never
    // runs, the browser's own controls stay visible and still work.
    audio.removeAttribute('controls');
    audio.setAttribute('aria-hidden', 'true');
    audio.tabIndex = -1;
    player.setAttribute('data-player', 'ready');

    function syncToggle() {
      var playing = !audio.paused && !audio.ended;
      var words = PLAYER_TEXT[root.getAttribute('lang')] || PLAYER_TEXT.en;

      player.setAttribute('data-state', playing ? 'playing' : 'paused');
      toggle.setAttribute('aria-label', playing ? words.pause : words.play);
      seek.setAttribute('aria-label', words.seek);
    }

    function paint() {
      var duration = audio.duration;
      if (!isFinite(duration) || duration <= 0) return;

      var percent = (audio.currentTime / duration) * 100;
      progress.style.width = percent + '%';
      seek.value = percent;
      currentLabel.textContent = formatTime(audio.currentTime, false);
    }

    toggle.addEventListener('click', function () {
      if (audio.paused) {
        var attempt = audio.play();
        if (attempt && typeof attempt.catch === 'function') {
          attempt.catch(syncToggle); // the browser refused; keep the button honest
        }
      } else {
        audio.pause();
      }
    });

    seek.addEventListener('input', function () {
      var duration = audio.duration;
      if (!isFinite(duration) || duration <= 0) return;

      var time = (Number(seek.value) / 100) * duration;
      progress.style.width = seek.value + '%';
      currentLabel.textContent = formatTime(time, false);
      audio.currentTime = time;
    });

    audio.addEventListener('play', syncToggle);
    audio.addEventListener('pause', syncToggle);
    audio.addEventListener('ended', syncToggle);
    audio.addEventListener('timeupdate', paint);
    audio.addEventListener('loadedmetadata', function () {
      if (isFinite(audio.duration) && audio.duration > 0) {
        totalLabel.textContent = formatTime(audio.duration, true);
      }
      paint();
    });

    document.addEventListener('langchange', syncToggle);
    syncToggle();
  }

  document.querySelectorAll('[data-player]').forEach(initPlayer);

  /* ---------- 3. Recitation list ---------- */

  var recitationTexts = [];

  function recitationText(clip, field) {
    var arabicField = field + 'Ar';
    if (currentLang === 'ar') return clip[arabicField] || clip[field] || '';
    return clip[field] || '';
  }

  function updateRecitationText() {
    recitationTexts.forEach(function (item) {
      item.title.textContent = recitationText(item.clip, 'title');
      if (item.subtitle) item.subtitle.textContent = recitationText(item.clip, 'subtitle');
    });
  }

  function renderRecitations() {
    var section = document.getElementById('recitation');
    if (!section) return;

    var clips = RECITATIONS.filter(function (clip) {
      return clip && clip.title && clip.src;
    });

    // No clips yet: the section stays out of the page entirely.
    if (clips.length === 0) {
      section.hidden = true;
      return;
    }

    var list = section.querySelector('.clips');
    var template = document.getElementById('recitation-player-template');
    section.hidden = false;

    clips.forEach(function (clip) {
      var item = document.createElement('li');
      item.className = 'clip';

      var title = document.createElement('h3');
      title.className = 'clip__title';
      item.appendChild(title);

      var subtitle = null;
      if (clip.subtitle || clip.subtitleAr) {
        subtitle = document.createElement('p');
        subtitle.className = 'clip__subtitle';
        item.appendChild(subtitle);
      }

      var player = template.content.firstElementChild.cloneNode(true);
      player.querySelector('audio').src = clip.src;
      item.appendChild(player);

      list.appendChild(item);
      initPlayer(player);
      recitationTexts.push({ clip: clip, title: title, subtitle: subtitle });
    });

    updateRecitationText();
  }

  document.addEventListener('langchange', updateRecitationText);
  renderRecitations();
})();
