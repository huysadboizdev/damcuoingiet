/* eslint-disable no-console */
(function () {
  'use strict';

  window.__weddingRevealReady = true;

  var cfg = window.WEDDING_CONFIG || {};
  var root = document.getElementById('root-page-container');
  var docEl = document.documentElement;
  var WeddingInvite = (window.WeddingInvite = window.WeddingInvite || {});
  WeddingInvite.config = cfg;

  var LS_WISHES = 'wedding-wishes-v1';
  var LS_RSVP_HISTORY = 'wedding-rsvp-history-v1';

  function $(selector, context) {
    return (context || document).querySelector(selector);
  }

  function $$(selector, context) {
    return Array.prototype.slice.call((context || document).querySelectorAll(selector));
  }

  function getPath(object, path) {
    if (!path) return undefined;
    return String(path).split('.').reduce(function (current, key) {
      return current === undefined || current === null ? undefined : current[key];
    }, object);
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function interpolate(value, vars) {
    return String(value === undefined || value === null ? '' : value).replace(/\{(\w+)\}/g, function (match, key) {
      return Object.prototype.hasOwnProperty.call(vars, key) ? String(vars[key]) : match;
    });
  }

  function pad2(number) {
    return String(number).padStart(2, '0');
  }

  function normalizeTime(value) {
    return String(value || '').trim().replace(/\s*:\s*/g, ' : ');
  }

  function parseDateParts(iso) {
    var match = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || ''));
    if (match) {
      return { y: Number(match[1]), m: Number(match[2]), d: Number(match[3]) };
    }
    var now = new Date();
    return { y: now.getFullYear(), m: now.getMonth() + 1, d: now.getDate() };
  }

  function readLS(key, fallback) {
    try {
      var parsed = JSON.parse(window.localStorage.getItem(key));
      return parsed === null || parsed === undefined ? fallback : parsed;
    } catch (error) {
      return fallback;
    }
  }

  function writeLS(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      /* localStorage có thể bị chặn — bỏ qua */
    }
  }

  function makeId(prefix) {
    return (prefix || 'id') + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
  }

  function apiUrl(path) {
    var base = String(getPath(cfg, 'api.baseUrl') || '').replace(/\/+$/, '');
    return base + path;
  }

  function hasApiBackend() {
    if (String(getPath(cfg, 'api.baseUrl') || '').trim()) return true;
    var host = (window.location && window.location.hostname) || '';
    return host !== '' && !/\.github\.io$/i.test(host);
  }

  function fetchJSON(url, options) {
    return window.fetch(url, options).then(function (response) {
      if (!response.ok) throw new Error('HTTP ' + response.status);
      var contentType = response.headers.get('content-type') || '';
      if (contentType.indexOf('application/json') === -1) throw new Error('Not JSON');
      return response.json();
    });
  }

  function setMeta(selector, value) {
    var element = $(selector);
    if (element) element.setAttribute('content', value);
  }

  /* ------------------------------------------------------------------ */
  /* Derived config (ngày tháng, tên khách mời)                          */
  /* ------------------------------------------------------------------ */

  cfg.date = cfg.date || {};
  cfg.reception = cfg.reception || {};
  cfg.ceremony = cfg.ceremony || {};
  cfg.guest = cfg.guest || {};
  cfg.couple = cfg.couple || {};
  cfg.rsvp = cfg.rsvp || {};
  cfg.gift = cfg.gift || {};
  cfg.thanks = cfg.thanks || {};
  cfg.wishes = cfg.wishes || {};
  cfg.photos = cfg.photos || {};
  cfg.music = cfg.music || {};
  cfg.meta = cfg.meta || {};
  cfg.hero = cfg.hero || {};
  cfg.families = cfg.families || {};
  cfg.engagement = cfg.engagement || {};
  cfg.api = cfg.api || {};

  var date = parseDateParts(cfg.date.iso);
  var weekdayNames = ['CHỦ NHẬT', 'THỨ HAI', 'THỨ BA', 'THỨ TƯ', 'THỨ NĂM', 'THỨ SÁU', 'THỨ BẢY'];
  var weekdayUpper = String(cfg.date.weekdayOverride || weekdayNames[new Date(Date.UTC(date.y, date.m - 1, date.d)).getUTCDay()]).trim().toUpperCase();

  cfg.date.display = pad2(date.d) + '.' + pad2(date.m) + '.' + date.y;
  cfg.date.dotted = pad2(date.d) + ' . ' + pad2(date.m) + ' . ' + date.y;
  cfg.date.monthText = 'Tháng ' + pad2(date.m) + '.' + date.y;
  cfg.date.weekdayUpper = weekdayUpper;
  cfg.reception.timeLine = normalizeTime(cfg.reception.time) + ' , ' + weekdayUpper;
  cfg.ceremony.timeLine = normalizeTime(cfg.ceremony.time) + ' , ' + weekdayUpper;

  var guestFromLink = false;
  var guestName = '';
  try {
    var params = new URLSearchParams(window.location.search);
    (cfg.guest.queryParams || ['to', 'guest', 'name']).forEach(function (key) {
      if (!guestName) {
        var value = params.get(key);
        if (value && value.trim()) {
          guestName = value.trim();
          guestFromLink = true;
        }
      }
    });
  } catch (error) {
    /* URLSearchParams không khả dụng — dùng tên mặc định */
  }
  if (!guestName) guestName = cfg.guest.defaultName || 'Quý Khách';
  guestName = guestName.replace(/\s+/g, ' ').slice(0, 60);
  cfg.guest.name = guestName;

  var vars = {
    guest: guestName,
    bride: cfg.couple.bride || '',
    groom: cfg.couple.groom || '',
    combined: cfg.couple.combined || ''
  };

  var metaTitle = interpolate(cfg.meta.title || ((cfg.couple.combined || 'Thiệp cưới') + ' | Thiệp cưới'), vars);
  var metaDescription = interpolate(cfg.meta.description || '', vars);
  document.title = metaTitle;
  setMeta('meta[name="description"]', metaDescription);
  setMeta('meta[property="og:title"]', metaTitle);
  setMeta('meta[property="og:description"]', metaDescription);
  setMeta('meta[name="theme-color"]', cfg.meta.themeColor || '#465c3d');
  if (cfg.meta.ogImage) {
    try {
      setMeta('meta[property="og:image"]', new URL(cfg.meta.ogImage, window.location.href).href);
    } catch (error) {
      setMeta('meta[property="og:image"]', cfg.meta.ogImage);
    }
  }

  /* ------------------------------------------------------------------ */
  /* Nội dung trong canvas thiệp                                         */
  /* ------------------------------------------------------------------ */

  function setNodeText(node, text) {
    var target =
      node.querySelector('[contenteditable="false"]') ||
      node.querySelector('div[style*="white-space: pre-line"]') ||
      Array.prototype.slice.call(node.querySelectorAll('div')).reverse().find(function (div) {
        return div.children.length === 0 && div.textContent.trim() !== '';
      });
    if (!target) return;
    target.innerHTML = escapeHtml(text).replace(/\r?\n/g, '<br>');
  }

  if (root) {
    $$('[data-field]', root).forEach(function (node) {
      var raw = getPath(cfg, node.getAttribute('data-field'));
      if (raw === undefined || raw === null) return;
      setNodeText(node, interpolate(String(raw), vars));
    });

    // Nội dung nhỏ nằm trong form RSVP gốc của canvas.
    var inlineRsvp = $('[data-rsvp-content]', root);
    if (inlineRsvp) {
      var description = inlineRsvp.querySelector('p');
      if (description) description.textContent = interpolate(cfg.rsvp.description || '', vars);
      var inlineButton = inlineRsvp.querySelector('button');
      if (inlineButton) inlineButton.textContent = cfg.rsvp.buttonLabel || 'Gửi xác nhận';
    }

    // Nút xem chỉ đường.
    if (cfg.reception.mapUrl) {
      $$('a.mapAction_action__CZAHB', root).forEach(function (link) {
        link.setAttribute('href', cfg.reception.mapUrl);
        link.setAttribute('target', '_blank');
        link.setAttribute('rel', 'noopener noreferrer');
      });
    }

    // Ảnh có thể thay bằng config.
    $$('[data-photo]', root).forEach(function (node) {
      var key = node.getAttribute('data-photo');
      var source = cfg.photos && cfg.photos[key];
      if (!source) return;
      var wrap = node.querySelector('.photo-bg-wrap');
      if (wrap) wrap.style.backgroundImage = 'url("' + String(source).replace(/"/g, '\\"') + '")';
    });
  }

  function buildCalendar() {
    if (!root) return;
    var calendar = $('.calendar', root);
    if (!calendar) return;
    var grid = calendar.querySelector('.template-no-style');
    if (!grid) return;

    var firstWeekday = new Date(Date.UTC(date.y, date.m - 1, 1)).getUTCDay();
    var offset = (firstWeekday + 6) % 7; // Thứ Hai đứng đầu
    var daysInMonth = new Date(Date.UTC(date.y, date.m, 0)).getUTCDate();
    var fragment = document.createDocumentFragment();

    for (var i = 0; i < offset; i += 1) {
      var emptyCell = document.createElement('div');
      emptyCell.className = 'empty';
      emptyCell.appendChild(document.createElement('div'));
      fragment.appendChild(emptyCell);
    }

    for (var day = 1; day <= daysInMonth; day += 1) {
      var cell = document.createElement('div');
      if (day === date.d) {
        var heart = document.createElement('img');
        heart.className = 'heart-date';
        heart.alt = 'Ngày sự kiện';
        heart.src = 'assets/img/calen-heart.png';
        var highlighted = document.createElement('div');
        highlighted.className = 'colorF';
        highlighted.textContent = String(day);
        cell.appendChild(heart);
        cell.appendChild(highlighted);
      } else {
        var number = document.createElement('div');
        number.textContent = String(day);
        cell.appendChild(number);
      }
      fragment.appendChild(cell);
    }

    grid.replaceChildren(fragment);
  }

  buildCalendar();

  /* ------------------------------------------------------------------ */
  /* Responsive 500px canvas                                             */
  /* ------------------------------------------------------------------ */

  var stage = document.getElementById('invite-stage');
  var viewport = document.getElementById('invite-viewport');

  function fitInvite() {
    if (!stage || !viewport || !root) return;
    var viewportWidth = docEl.clientWidth || window.innerWidth;
    var scale = Math.min(1, viewportWidth / 500);
    stage.style.transform = 'scale(' + scale + ')';
    var height = parseFloat(window.getComputedStyle(root).height) || root.offsetHeight || 0;
    viewport.style.height = Math.ceil(height * scale) + 'px';
  }

  window.addEventListener('resize', fitInvite, { passive: true });
  window.addEventListener('orientationchange', fitInvite, { passive: true });
  fitInvite();
  WeddingInvite.fit = fitInvite;

  /* ------------------------------------------------------------------ */
  /* Scroll reveal                                                       */
  /* ------------------------------------------------------------------ */

  var revealItems = root ? $$('[data-reveal]', root) : [];
  var prefersReducedMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function showAllRevealItems() {
    revealItems.forEach(function (item) {
      item.classList.add('is-visible');
    });
  }

  if (window.__weddingRevealReady && window.IntersectionObserver && !prefersReducedMotion && revealItems.length) {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.01, rootMargin: '0px 0px -6% 0px' }
    );
    revealItems.forEach(function (item) {
      revealObserver.observe(item);
    });
    WeddingInvite.revealAll = function () {
      revealItems.forEach(function (item) {
        item.classList.add('is-visible');
        revealObserver.unobserve(item);
      });
    };
  } else {
    showAllRevealItems();
    WeddingInvite.revealAll = showAllRevealItems;
  }

  /* ------------------------------------------------------------------ */
  /* Nhạc nền                                                            */
  /* ------------------------------------------------------------------ */

  (function initMusic() {
    var audio = document.getElementById('cl-bgm');
    var button = document.getElementById('music-toggle');
    if (!audio || !button) return;

    var userPaused = false;

    function syncButton(isPlaying) {
      button.classList.toggle('is-playing', isPlaying);
      button.setAttribute('aria-pressed', isPlaying ? 'true' : 'false');
      button.setAttribute('aria-label', isPlaying ? 'Tắt nhạc nền' : 'Bật nhạc nền');
    }

    function tryPlay() {
      var promise;
      try {
        promise = audio.play();
      } catch (error) {
        syncButton(false);
        return Promise.resolve(false);
      }
      if (promise && typeof promise.catch === 'function') {
        return promise.catch(function () {
          syncButton(false);
          return false;
        });
      }
      return Promise.resolve(true);
    }

    function gestureHandler(event) {
      // Nếu chính nút nhạc là thao tác đầu tiên, để click của nút xử lý
      // (tránh vừa play ở pointerdown rồi bị click pause ngay lập tức).
      if (event && event.target && event.target.closest && event.target.closest('#music-toggle')) return;
      if (userPaused || audio.paused === false) return;
      if (cfg.music.autoplay) tryPlay();
    }

    function attachGestureRetry() {
      ['pointerdown', 'touchstart', 'keydown', 'scroll'].forEach(function (eventName) {
        window.addEventListener(eventName, gestureHandler, { passive: true, capture: true });
      });
    }

    audio.volume = Math.min(1, Math.max(0, Number(cfg.music.volume === undefined ? 0.55 : cfg.music.volume) || 0));

    button.addEventListener('click', function () {
      if (audio.paused) {
        userPaused = false;
        tryPlay();
      } else {
        userPaused = true;
        audio.pause();
      }
    });

    audio.addEventListener('play', function () {
      syncButton(true);
    });
    audio.addEventListener('pause', function () {
      syncButton(false);
    });
    audio.addEventListener('error', function () {
      button.hidden = true;
    });

    if (audio.error) {
      button.hidden = true;
      return;
    }

    if (cfg.music.autoplay) {
      var autoplayPromise = tryPlay();
      if (autoplayPromise && typeof autoplayPromise.then === 'function') {
        autoplayPromise.then(function (result) {
          if (result === false) attachGestureRetry();
        });
      }
    }
  })();

  /* ------------------------------------------------------------------ */
  /* Dialog helpers                                                      */
  /* ------------------------------------------------------------------ */

  var dialogs = $$('dialog.cl-dialog');

  function openDialog(dialog) {
    if (!dialog || dialog.open) return;
    if (typeof dialog.showModal === 'function') {
      dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }
    docEl.classList.add('cl-modal-open');
  }

  function syncModalState() {
    docEl.classList.toggle('cl-modal-open', $$('dialog.cl-dialog[open]').length > 0);
  }

  dialogs.forEach(function (dialog) {
    dialog.addEventListener('close', syncModalState);
    dialog.addEventListener('click', function (event) {
      if (event.target === dialog) dialog.close();
    });
    $$('[data-close]', dialog).forEach(function (button) {
      button.addEventListener('click', function () {
        dialog.close();
      });
    });
  });

  /* ------------------------------------------------------------------ */
  /* RSVP                                                                */
  /* ------------------------------------------------------------------ */

  (function initRsvp() {
    var dialog = document.getElementById('rsvp-dialog');
    if (!dialog) return;
    var form = document.getElementById('rsvp-form');
    var success = document.getElementById('rsvp-success');
    var errorBox = document.getElementById('rsvp-error');
    var submitButton = document.getElementById('rsvp-submit');
    var nameInput = document.getElementById('rsvp-name');
    var guestsField = document.getElementById('rsvp-guests-field');
    var guestsSelect = document.getElementById('rsvp-guests');
    var noteInput = document.getElementById('rsvp-note');

    var description = document.getElementById('rsvp-desc');
    if (description) description.textContent = interpolate(cfg.rsvp.description || '', vars);

    var maxGuests = Math.max(1, Math.min(30, Number(cfg.rsvp.maxGuests) || 10));
    for (var i = 1; i <= maxGuests; i += 1) {
      var option = document.createElement('option');
      option.value = String(i);
      option.textContent = i === 1 ? '1 người' : i + ' người';
      guestsSelect.appendChild(option);
    }

    function isAttending() {
      var checked = form.querySelector('input[name="attending"]:checked');
      return !checked || checked.value === 'yes';
    }

    function syncGuestsField() {
      var attending = isAttending();
      guestsField.hidden = !attending;
      guestsSelect.disabled = !attending;
    }

    $$('input[name="attending"]', form).forEach(function (radio) {
      radio.addEventListener('change', syncGuestsField);
    });

    function showError(message, field) {
      errorBox.textContent = message;
      errorBox.hidden = false;
      if (field) field.focus();
    }

    function lastSubmission() {
      var history = readLS(LS_RSVP_HISTORY, []);
      return Array.isArray(history) && history.length ? history[history.length - 1] : null;
    }

    function openRsvp() {
      if (dialog.open) return;
      form.hidden = false;
      success.hidden = true;
      errorBox.hidden = true;
      errorBox.textContent = '';
      submitButton.disabled = false;
      submitButton.textContent = cfg.rsvp.buttonLabel || 'Gửi xác nhận';
      form.reset();
      guestsSelect.value = '1';
      var previous = lastSubmission();
      nameInput.value = guestFromLink ? guestName : previous && previous.name ? previous.name : '';
      syncGuestsField();
      openDialog(dialog);
    }

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      errorBox.hidden = true;

      var name = nameInput.value.trim();
      if (!name) return showError('Vui lòng nhập tên của bạn.', nameInput);
      if (name.length > 80) return showError('Tên quá dài (tối đa 80 ký tự).', nameInput);

      var attending = isAttending();
      var guests = attending ? parseInt(guestsSelect.value, 10) : 1;
      if (attending && (!Number.isFinite(guests) || guests < 1 || guests > maxGuests)) {
        return showError('Số người tham dự không hợp lệ.', guestsSelect);
      }

      var note = noteInput.value.trim();
      if (note.length > 500) return showError('Lời nhắn quá dài (tối đa 500 ký tự).', noteInput);

      var payload = { name: name, attending: attending, guests: guests, note: note, event: cfg.date.display };
      var originalLabel = submitButton.textContent;
      submitButton.disabled = true;
      submitButton.textContent = 'Đang gửi...';

      var request;
      var endpoint = cfg.rsvp.endpoint || (hasApiBackend() ? apiUrl('/api/rsvp') : '');
      if (typeof window.fetch !== 'function' || !endpoint) {
        request = Promise.reject(new Error('backend unavailable'));
      } else {
        request = window.fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      }

      request
        .then(function (response) {
          return response.ok;
        })
        .catch(function () {
          return false;
        })
        .then(function (delivered) {
          var entry = Object.assign(
            { id: makeId('rsvp'), createdAt: new Date().toISOString(), delivered: delivered },
            payload
          );
          var history = readLS(LS_RSVP_HISTORY, []);
          if (!Array.isArray(history)) history = [];
          history.push(entry);
          writeLS(LS_RSVP_HISTORY, history.slice(-20));

          submitButton.disabled = false;
          submitButton.textContent = originalLabel;
          form.hidden = true;
          success.hidden = false;

          var title = document.getElementById('rsvp-success-title');
          var text = document.getElementById('rsvp-success-text');
          var delivery = document.getElementById('rsvp-success-delivery');

          if (title) title.textContent = attending ? 'Cảm ơn ' + name + '!' : 'Cảm ơn ' + name + ' đã phản hồi';
          if (text) {
            if (attending) {
              text.textContent =
                guests > 1
                  ? guests + ' người tham dự đã được xác nhận.'
                  : 'Sự tham dự của bạn đã được xác nhận.';
            } else {
              text.textContent = 'Rất tiếc khi bạn không thể tham dự. Cảm ơn bạn đã cho chúng mình biết.';
            }
          }
          if (delivery) {
            delivery.textContent = delivered
              ? 'Xác nhận đã được gửi đến cô dâu chú rể.'
              : 'Xác nhận đã được lưu trên thiết bị này (chưa kết nối được máy chủ).';
          }
        });
    });

    document.addEventListener('click', function (event) {
      if (event.target.closest('[data-rsvp-content] button')) {
        event.preventDefault();
        openRsvp();
      }
    });

    WeddingInvite.openRsvp = openRsvp;
  })();

  /* ------------------------------------------------------------------ */
  /* Lời chúc                                                            */
  /* ------------------------------------------------------------------ */

  (function initWishes() {
    var wishState = { list: [] };
    var dialog = document.getElementById('wish-dialog');
    var listElement = document.getElementById('wish-list');
    var form = document.getElementById('wish-form');
    var nameInput = document.getElementById('wish-name');
    var messageInput = document.getElementById('wish-message');
    var errorBox = document.getElementById('wish-error');
    var statusBox = document.getElementById('wish-status');
    var submitButton = document.getElementById('wish-submit');
    var coupleLabel = document.getElementById('wish-couple');
    var wishFab = document.getElementById('wish-fab');
    var stream = document.getElementById('wish-stream');
    var track = document.getElementById('wish-track');

    function normalizeWishes(raw) {
      if (!Array.isArray(raw)) return [];
      return raw
        .map(function (item) {
          if (!item || typeof item !== 'object') return null;
          var message = String(item.message === undefined ? item.content || '' : item.message).trim().slice(0, 300);
          if (!message) return null;
          return {
            id: item.id ? String(item.id) : makeId('wish'),
            name: String(item.name || 'Khách mời').trim().slice(0, 40) || 'Khách mời',
            message: message,
            createdAt: item.createdAt || null
          };
        })
        .filter(Boolean);
    }

    function makeBubble(wish) {
      var bubble = document.createElement('div');
      bubble.className = 'cl-wish-bubble';
      var name = document.createElement('strong');
      name.textContent = (wish.name || 'Khách mời') + ': ';
      bubble.appendChild(name);
      bubble.appendChild(document.createTextNode(wish.message));
      return bubble;
    }

    function renderList() {
      if (!listElement) return;
      listElement.replaceChildren();
      if (!wishState.list.length) {
        var empty = document.createElement('p');
        empty.className = 'cl-wish-empty';
        empty.textContent = 'Hãy là người đầu tiên gửi lời chúc.';
        listElement.appendChild(empty);
        return;
      }
      var ordered = wishState.list.slice().reverse();
      ordered.forEach(function (wish) {
        var item = document.createElement('div');
        item.className = 'cl-wish-item';

        var avatar = document.createElement('div');
        avatar.className = 'cl-wish-avatar';
        avatar.setAttribute('aria-hidden', 'true');
        avatar.textContent = (wish.name || 'K').trim().charAt(0).toUpperCase();

        var body = document.createElement('div');
        body.className = 'cl-wish-item-body';

        var name = document.createElement('div');
        name.className = 'cl-wish-name';
        name.textContent = wish.name;

        var text = document.createElement('p');
        text.className = 'cl-wish-text';
        text.textContent = wish.message;

        body.appendChild(name);
        body.appendChild(text);
        item.appendChild(avatar);
        item.appendChild(body);
        listElement.appendChild(item);
      });
    }

    function renderMarquee() {
      if (!stream || !track) return;
      track.replaceChildren();
      track.classList.remove('is-running');
      var enabled = cfg.wishes.showFloating !== false && wishState.list.length > 0;
      stream.hidden = !enabled;
      if (!enabled) return;

      var limit = Math.max(1, Math.min(40, Number(cfg.wishes.maxFloating) || 12));
      var newest = wishState.list.slice(-limit);
      for (var copy = 0; copy < 2; copy += 1) {
        var copyElement = document.createElement('div');
        copyElement.className = 'cl-wish-copy';
        copyElement.setAttribute('aria-hidden', 'true');
        newest.forEach(function (wish) {
          copyElement.appendChild(makeBubble(wish));
        });
        track.appendChild(copyElement);
      }

      var copyHeight = track.firstElementChild ? track.firstElementChild.offsetHeight : 0;
      var duration = Math.max(18, Math.min(90, 12 + copyHeight / 20));
      track.style.setProperty('--cl-wish-duration', duration.toFixed(1) + 's');
      // Đảm bảo animation chạy lại từ đầu mỗi khi danh sách thay đổi.
      // eslint-disable-next-line no-unused-expressions
      void track.offsetWidth;
      track.classList.add('is-running');
    }

    function renderAll() {
      renderList();
      renderMarquee();
    }

    function loadWishes() {
      var local = readLS(LS_WISHES, []);
      var list = Array.isArray(local) && local.length ? normalizeWishes(local) : normalizeWishes(cfg.wishes.seed || []);
      var loadedFromServer = false;
      var fetchPromise = hasApiBackend() ? fetchJSON(apiUrl('/api/wishes')) : Promise.reject(new Error('static host'));
      return fetchPromise
        .then(function (data) {
          if (data && Array.isArray(data.wishes)) {
            list = data.wishes;
            loadedFromServer = true;
          }
          return list;
        })
        .catch(function () {
          return list;
        })
        .then(function (finalList) {
          wishState.list = normalizeWishes(finalList).slice(-200);
          if (!loadedFromServer && Array.isArray(local) && local.length) {
            writeLS(LS_WISHES, wishState.list);
          }
          renderAll();
          return wishState.list;
        });
    }

    function openWish() {
      if (!dialog) return;
      if (coupleLabel) coupleLabel.textContent = cfg.couple.combined || '';
      if (errorBox) errorBox.hidden = true;
      if (statusBox) statusBox.hidden = true;
      if (nameInput) nameInput.value = guestFromLink ? guestName : nameInput.value || '';
      if (form) form.hidden = false;
      openDialog(dialog);
      loadWishes();
    }

    if (wishFab) wishFab.addEventListener('click', openWish);
    WeddingInvite.openWish = openWish;
    WeddingInvite.refreshWishes = loadWishes;

    if (form) {
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        if (errorBox) errorBox.hidden = true;
        if (statusBox) statusBox.hidden = true;

        var name = nameInput.value.trim();
        var message = messageInput.value.trim();
        if (!name) {
          if (errorBox) {
            errorBox.textContent = 'Vui lòng nhập tên của bạn.';
            errorBox.hidden = false;
          }
          nameInput.focus();
          return;
        }
        if (name.length > 40) {
          if (errorBox) {
            errorBox.textContent = 'Tên tối đa 40 ký tự.';
            errorBox.hidden = false;
          }
          nameInput.focus();
          return;
        }
        if (!message) {
          if (errorBox) {
            errorBox.textContent = 'Vui lòng nhập lời chúc.';
            errorBox.hidden = false;
          }
          messageInput.focus();
          return;
        }
        if (message.length > 300) {
          if (errorBox) {
            errorBox.textContent = 'Lời chúc tối đa 300 ký tự.';
            errorBox.hidden = false;
          }
          messageInput.focus();
          return;
        }

        var originalLabel = submitButton.textContent;
        submitButton.disabled = true;
        submitButton.textContent = 'Đang gửi...';

        var request;
        if (typeof window.fetch !== 'function' || !hasApiBackend()) {
          request = Promise.reject(new Error('backend unavailable'));
        } else {
          request = window.fetch(apiUrl('/api/wishes'), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: name, message: message })
          });
        }

        request
          .then(function (response) {
            if (!response.ok) throw new Error('HTTP ' + response.status);
            return response.json();
          })
          .then(function (data) {
            var wish = data && data.wish ? data.wish : { id: makeId('wish'), name: name, message: message, createdAt: new Date().toISOString() };
            if (data && Array.isArray(data.wishes)) {
              wishState.list = normalizeWishes(data.wishes);
            } else {
              wishState.list = wishState.list.concat(normalizeWishes([wish]));
            }
            renderAll();
            if (statusBox) {
              statusBox.textContent = 'Đã gửi lời chúc của bạn.';
              statusBox.hidden = false;
            }
            return true;
          })
          .catch(function () {
            var wish = { id: makeId('wish'), name: name, message: message, createdAt: new Date().toISOString() };
            wishState.list = wishState.list.concat([wish]);
            writeLS(LS_WISHES, wishState.list);
            renderAll();
            if (statusBox) {
              statusBox.textContent = 'Đã lưu lời chúc trên thiết bị này.';
              statusBox.hidden = false;
            }
            return false;
          })
          .then(function () {
            submitButton.disabled = false;
            submitButton.textContent = originalLabel;
            messageInput.value = '';
            if (listElement) listElement.scrollTop = 0;
          });
      });
    }

    // Cuộn stream vẫn chạy khi xoay máy / đổi kích thước.
    var resizeTimer = null;
    window.addEventListener('resize', function () {
      if (!track || !track.isConnected) return;
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(function () {
        if (!track.firstElementChild) return;
        var h = track.firstElementChild.offsetHeight;
        track.style.setProperty('--cl-wish-duration', Math.max(18, Math.min(90, 12 + h / 20)).toFixed(1) + 's');
      }, 180);
    });

    loadWishes();
  })();

  /* ------------------------------------------------------------------ */
  /* Quà mừng + QR                                                       */
  /* ------------------------------------------------------------------ */

  (function initGift() {
    var dialog = document.getElementById('gift-dialog');
    var qrCard = document.getElementById('gift-qr-card');
    var qrBox = document.getElementById('gift-qr');
    var qrImage = document.getElementById('gift-qr-img');
    var title = document.getElementById('gift-title');
    var note = document.getElementById('gift-note');
    var bank = document.getElementById('gift-bank');
    var hint = document.getElementById('gift-qr-hint');

    function buildQrSvg(text) {
      if (typeof window.qrcode !== 'function') return '';
      try {
        var qrcode = window.qrcode;
        if (qrcode.stringToBytesFuncs && qrcode.stringToBytesFuncs['UTF-8']) {
          qrcode.stringToBytes = qrcode.stringToBytesFuncs['UTF-8'];
        }
        var qr = qrcode(0, 'M');
        qr.addData(text, 'Byte');
        qr.make();
        var count = qr.getModuleCount();
        var quiet = 4;
        var size = count + quiet * 2;
        var path = '';
        for (var row = 0; row < count; row += 1) {
          for (var col = 0; col < count; col += 1) {
            if (qr.isDark(row, col)) {
              path += 'M' + (col + quiet) + ' ' + (row + quiet) + 'h1v1h-1z';
            }
          }
        }
        return (
          '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + size + ' ' + size +
          '" shape-rendering="crispEdges" role="img" aria-label="Mã QR">' +
          '<rect width="' + size + '" height="' + size + '" fill="#ffffff"/>' +
          '<path d="' + path + '" fill="#1f3320"/></svg>'
        );
      } catch (error) {
        return '';
      }
    }

    function renderGiftContent() {
      if (title) title.textContent = cfg.gift.label || 'Gửi Quà Mừng';
      if (note) note.textContent = cfg.gift.note || '';
      if (bank) {
        if (cfg.gift.bankInfo) {
          bank.textContent = cfg.gift.bankInfo;
          bank.hidden = false;
        } else {
          bank.hidden = true;
        }
      }
      if (!qrCard) return;

      if (cfg.gift.qrImage && qrImage) {
        qrImage.src = cfg.gift.qrImage;
        qrImage.hidden = false;
        if (qrBox) qrBox.hidden = true;
        qrCard.hidden = false;
        if (hint) hint.hidden = false;
        return;
      }

      var svg = cfg.gift.qrData ? buildQrSvg(cfg.gift.qrData) : '';
      if (svg && qrBox) {
        qrBox.innerHTML = svg;
        qrBox.hidden = false;
        if (qrImage) qrImage.hidden = true;
        qrCard.hidden = false;
        if (hint) hint.hidden = false;
      } else {
        qrCard.hidden = true;
        if (hint) hint.hidden = true;
      }
    }

    function openGift() {
      if (!dialog) return;
      renderGiftContent();
      openDialog(dialog);
    }

    if (root) {
      var triggers = $$('.cl-gift-trigger', root);
      var card = root.querySelector('.cl-gift-trigger[data-node-id="M4h783E64X"]');
      if (card) {
        card.setAttribute('role', 'button');
        card.setAttribute('tabindex', '0');
        card.setAttribute('aria-label', cfg.gift.label || 'Gửi quà mừng');
        card.addEventListener('keydown', function (event) {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            openGift();
          }
        });
      }
      triggers.forEach(function (trigger) {
        trigger.addEventListener('click', function (event) {
          event.preventDefault();
          openGift();
        });
      });
    }

    renderGiftContent();
    WeddingInvite.openGift = openGift;
  })();

})();
