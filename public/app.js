(function () {
  var API = '';
  var ws = null;
  var channels = [];
  var favorites = JSON.parse(localStorage.getItem('tv-favorites') || '[]');
  var currentChNum = null;
  var lang = {};
  var currentLang = localStorage.getItem('tv-lang') || (navigator.language && navigator.language.startsWith('en') ? 'en' : 'tr');

  var $id = function (id) { return document.getElementById(id); };

  function t(key) {
    return lang[key] || key;
  }

  function applyLang() {
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var key = el.getAttribute('data-i18n');
      var prefix = el.getAttribute('data-i18n-prefix') || '';
      if (lang[key]) el.textContent = prefix + lang[key];
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(function (el) {
      var key = el.getAttribute('data-i18n-placeholder');
      if (lang[key]) el.placeholder = lang[key];
    });
    document.documentElement.lang = currentLang;
  }

  function loadLang(code, cb) {
    fetch(API + '/lang/' + code + '.json').then(function (res) {
      return res.json();
    }).then(function (data) {
      lang = data;
      currentLang = code;
      localStorage.setItem('tv-lang', code);
      applyLang();
      if (cb) cb();
    }).catch(function () {
      if (code !== 'tr') {
        loadLang('tr', cb);
      }
    });
  }
  var statusDot = $id('status-dot');
  var statusText = $id('status-text');
  var btnConnect = $id('btn-connect');
  var currentChannel = $id('current-channel');
  var volumeBar = $id('volume-bar');
  var volumeLevel = $id('volume-level');
  var channelSearch = $id('channel-search');
  var channelList = $id('channel-list');
  var quickChannelInput = $id('quick-channel-input');
  var toast = $id('toast');

  // --- Haptic ---
  function vibrate(ms) {
    if (navigator.vibrate) navigator.vibrate(ms || 25);
  }

  // --- Toast ---
  var toastTimer;
  function showToast(msg, duration) {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('show'); }, duration || 2000);
  }

  // --- API helpers ---
  function api(method, path, body) {
    var opts = { method: method, headers: {} };
    if (body) {
      opts.headers['Content-Type'] = 'application/json';
      opts.body = JSON.stringify(body);
    }
    return fetch(API + path, opts).then(function (res) {
      return res.json().then(function (data) {
        if (!res.ok) throw new Error(data.error || t('toast.error'));
        return data;
      });
    });
  }

  function sendKey(name) {
    vibrate(25);
    return api('POST', '/tv/key/' + name).catch(function (e) {
      showToast(t('toast.error') + ': ' + e.message, 3000);
    });
  }

  // --- Status ---
  function checkStatus() {
    return api('GET', '/tv/status').then(function (data) {
      if (data.reachable) {
        statusDot.className = 'dot online';
        statusText.textContent = data.session ? t('status.connected') : t('status.reaching');
      } else {
        statusDot.className = 'dot offline';
        statusText.textContent = t('status.unreachable');
      }
      return data;
    }).catch(function () {
      statusDot.className = 'dot offline';
      statusText.textContent = t('status.server_unreachable');
      return null;
    });
  }

  function connect(silent) {
    btnConnect.disabled = true;
    btnConnect.textContent = '...';
    return api('POST', '/tv/connect').then(function (data) {
      statusDot.className = 'dot online';
      statusText.textContent = t('status.connected');
      if (!silent) showToast(t('toast.connected'));
      refreshInfo();
      return data;
    }).catch(function (e) {
      if (!silent) showToast(t('toast.connect_error') + ': ' + e.message, 3000);
    }).finally(function () {
      btnConnect.disabled = false;
      btnConnect.textContent = t('btn.connect');
    });
  }

  // --- Auto connect ---
  function autoConnect() {
    checkStatus().then(function (data) {
      if (data && data.reachable && !data.session) {
        connect(true);
      } else if (data && data.session) {
        refreshInfo();
      }
    });
  }

  // --- Info refresh ---
  function refreshInfo() {
    api('GET', '/tv/channel').then(function (ch) {
      updateChannelDisplay(ch);
    }).catch(function () {});
    api('GET', '/tv/volume').then(function (vol) {
      updateVolumeDisplay(vol);
    }).catch(function () {});
  }

  function updateChannelDisplay(data) {
    if (!data) return;
    var name = data.chname || data.progName || '';
    var num = data.major || data.physicalNum || '';
    currentChannel.textContent = num ? num + ' - ' + name : name || '--';
    currentChNum = num ? String(num) : null;
    highlightCurrentChannel();
  }

  function updateVolumeDisplay(data) {
    if (!data) return;
    var level = parseInt(data.level) || 0;
    var mute = data.mute === 'true' || data.mute === true;
    volumeLevel.textContent = mute ? t('btn.mute') : level;
    volumeBar.style.width = level + '%';
    volumeBar.style.background = mute ? 'var(--red)' : 'var(--green)';
    var muteBtn = $id('btn-mute');
    if (muteBtn) {
      muteBtn.classList.toggle('muted', mute);
    }
  }

  // --- WebSocket ---
  function connectWs() {
    var proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
    ws = new WebSocket(proto + '//' + location.host + '/ws');

    ws.onmessage = function (e) {
      try {
        var msg = JSON.parse(e.data);
        if (msg.event === 'channel' || msg.event === 'channel_change') {
          updateChannelDisplay(msg.data);
        } else if (msg.event === 'volume') {
          updateVolumeDisplay(msg.data);
        } else if (msg.event === 'mute') {
          refreshInfo();
        } else if (msg.event === 'power') {
          showToast(t('toast.tv_off'), 3000);
          statusDot.className = 'dot offline';
          statusText.textContent = t('status.tv_off');
        }
      } catch (err) {}
    };

    ws.onclose = function () {
      setTimeout(connectWs, 3000);
    };
  }

  // --- Tabs ---
  document.querySelectorAll('.tab').forEach(function (tab) {
    tab.addEventListener('click', function () {
      vibrate(15);
      document.querySelectorAll('.tab').forEach(function (t) { t.classList.remove('active'); });
      document.querySelectorAll('.tab-content').forEach(function (c) { c.classList.remove('active'); });
      tab.classList.add('active');
      var target = $id('tab-' + tab.dataset.tab);
      if (target) target.classList.add('active');

      if (tab.dataset.tab === 'channels' && channels.length === 0) loadChannels();
      if (tab.dataset.tab === 'settings') loadConfig();
    });
  });

  // --- Key buttons ---
  document.querySelectorAll('[data-key]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      sendKey(btn.dataset.key);
    });
  });

  // --- Volume actions with long press repeat ---
  var repeatTimer = null;
  var repeatInterval = null;

  function startRepeat(actionFn) {
    actionFn();
    repeatTimer = setTimeout(function () {
      repeatInterval = setInterval(function () {
        vibrate(15);
        actionFn();
      }, 150);
    }, 400);
  }

  function stopRepeat() {
    clearTimeout(repeatTimer);
    clearInterval(repeatInterval);
    repeatTimer = null;
    repeatInterval = null;
  }

  document.querySelectorAll('[data-action]').forEach(function (btn) {
    var actionFn = function () {
      var action = btn.dataset.action;
      if (action === 'volume-up') {
        api('POST', '/tv/volume/up').then(function () {
          return api('GET', '/tv/volume');
        }).then(updateVolumeDisplay).catch(function () {});
      } else if (action === 'volume-down') {
        api('POST', '/tv/volume/down').then(function () {
          return api('GET', '/tv/volume');
        }).then(updateVolumeDisplay).catch(function () {});
      }
    };

    btn.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      vibrate(25);
      startRepeat(actionFn);
    });
    btn.addEventListener('pointerup', stopRepeat);
    btn.addEventListener('pointerleave', stopRepeat);
    btn.addEventListener('pointercancel', stopRepeat);
    btn.removeEventListener('click', function () {});
  });

  // Channel up/down long press
  ['channel_up', 'channel_down'].forEach(function (keyName) {
    var btn = document.querySelector('[data-key="' + keyName + '"]');
    if (!btn) return;

    btn.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      vibrate(25);
      startRepeat(function () { api('POST', '/tv/key/' + keyName).catch(function () {}); });
    });
    btn.addEventListener('pointerup', stopRepeat);
    btn.addEventListener('pointerleave', stopRepeat);
    btn.addEventListener('pointercancel', stopRepeat);
  });

  // --- Power Modal ---
  var powerModal = $id('power-modal');
  $id('btn-power').addEventListener('click', function () {
    vibrate(50);
    powerModal.classList.add('show');
  });
  $id('modal-cancel').addEventListener('click', function () {
    powerModal.classList.remove('show');
  });
  $id('modal-confirm').addEventListener('click', function () {
    powerModal.classList.remove('show');
    api('POST', '/tv/power').then(function () {
      showToast(t('toast.tv_off'), 3000);
      statusDot.className = 'dot offline';
      statusText.textContent = t('status.tv_off');
    }).catch(function (e) {
      showToast(t('toast.error') + ': ' + e.message, 3000);
    });
  });
  powerModal.addEventListener('click', function (e) {
    if (e.target === powerModal) powerModal.classList.remove('show');
  });

  // --- Connect button ---
  btnConnect.addEventListener('click', function () { connect(false); });

  // --- Channel list ---
  function loadChannels() {
    channelList.innerHTML = '<div style="text-align:center;color:var(--fg2)">' + escapeHtml(t('channels.loading')) + '</div>';
    api('GET', '/tv/channels').then(function (data) {
      channels = Array.isArray(data) ? data : (data.channel || data.data || []);
      if (!Array.isArray(channels)) channels = [];
      renderChannels(channels);
    }).catch(function (e) {
      channelList.innerHTML = '<div style="color:var(--red)">' + escapeHtml(t('toast.error')) + ': ' + escapeHtml(e.message) + '</div>';
    });
  }

  function renderChannels(list) {
    channelList.innerHTML = '';
    if (list.length === 0) {
      channelList.innerHTML = '<div style="text-align:center;color:var(--fg2);padding:1rem">' + escapeHtml(t('channels.not_found')) + '</div>';
      return;
    }

    var favList = [];
    var normalList = [];

    list.forEach(function (ch) {
      var num = String(ch.major || ch.physicalNum || ch.chNum || '');
      if (favorites.indexOf(num) !== -1) {
        favList.push(ch);
      } else {
        normalList.push(ch);
      }
    });

    if (favList.length > 0) {
      var divider = document.createElement('div');
      divider.className = 'fav-divider';
      divider.textContent = t('channels.favorites');
      channelList.appendChild(divider);
      favList.forEach(function (ch) { channelList.appendChild(createChannelItem(ch)); });

      var divider2 = document.createElement('div');
      divider2.className = 'fav-divider';
      divider2.textContent = t('channels.all');
      channelList.appendChild(divider2);
    }

    normalList.forEach(function (ch) { channelList.appendChild(createChannelItem(ch)); });
  }

  function createChannelItem(ch) {
    var num = String(ch.major || ch.physicalNum || ch.chNum || '');
    var name = ch.chname || ch.progName || ch.name || '';
    var isCurrent = currentChNum && num === currentChNum;
    var isFav = favorites.indexOf(num) !== -1;

    var item = document.createElement('div');
    item.className = 'channel-item' + (isCurrent ? ' current' : '');

    var numSpan = document.createElement('span');
    numSpan.className = 'ch-num';
    numSpan.textContent = num;

    var nameSpan = document.createElement('span');
    nameSpan.className = 'ch-name';
    nameSpan.textContent = name;

    var favBtn = document.createElement('span');
    favBtn.className = 'ch-fav' + (isFav ? ' active' : '');
    favBtn.textContent = isFav ? '★' : '☆';
    favBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      vibrate(30);
      toggleFavorite(num);
    });

    item.appendChild(numSpan);
    item.appendChild(nameSpan);
    item.appendChild(favBtn);

    item.addEventListener('click', function () {
      if (num) {
        vibrate(25);
        api('POST', '/tv/channel/' + num).then(function () {
          showToast(t('toast.channel') + ': ' + num + ' - ' + name);
        }).catch(function (e) {
          showToast(t('toast.error') + ': ' + e.message, 3000);
        });
      }
    });

    return item;
  }

  function toggleFavorite(num) {
    var idx = favorites.indexOf(num);
    if (idx !== -1) {
      favorites.splice(idx, 1);
      showToast(t('toast.fav_removed'));
    } else {
      favorites.push(num);
      showToast(t('toast.fav_added'));
    }
    localStorage.setItem('tv-favorites', JSON.stringify(favorites));
    renderChannels(channels);
  }

  function highlightCurrentChannel() {
    document.querySelectorAll('.channel-item').forEach(function (item) {
      var num = item.querySelector('.ch-num');
      if (num && currentChNum) {
        item.classList.toggle('current', num.textContent === currentChNum);
      }
    });
  }

  channelSearch.addEventListener('input', function () {
    var q = channelSearch.value.toLowerCase();
    var filtered = channels.filter(function (ch) {
      var name = (ch.chname || ch.progName || ch.name || '').toLowerCase();
      var num = String(ch.major || ch.physicalNum || ch.chNum || '');
      return name.indexOf(q) !== -1 || num.indexOf(q) !== -1;
    });
    renderChannels(filtered);
  });

  // --- Quick channel ---
  $id('btn-go-channel').addEventListener('click', function () {
    var num = quickChannelInput.value.trim();
    if (!num || !/^\d+$/.test(num)) return;
    vibrate(25);
    api('POST', '/tv/channel/' + num).then(function () {
      showToast(t('toast.channel') + ' ' + num + ' ' + t('toast.channel_selected'));
      quickChannelInput.value = '';
    }).catch(function (e) {
      showToast(t('toast.error') + ': ' + e.message, 3000);
    });
  });

  quickChannelInput.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') $id('btn-go-channel').click();
  });

  // --- Settings ---
  function loadConfig() {
    api('GET', '/config').then(function (data) {
      $id('cfg-tv-ip').value = data.TV_IP || '';
      $id('cfg-tv-pin').value = data.TV_PIN || '';
    }).catch(function (e) {
      $id('config-msg').textContent = t('toast.load_error') + ': ' + e.message;
      $id('config-msg').style.color = 'var(--red)';
    });
  }

  $id('btn-save-config').addEventListener('click', function () {
    var msg = $id('config-msg');
    var body = {
      TV_IP: $id('cfg-tv-ip').value.trim(),
      TV_PIN: $id('cfg-tv-pin').value.trim(),
    };
    vibrate(25);
    api('PUT', '/config', body).then(function (data) {
      msg.textContent = t('toast.saved');
      msg.style.color = 'var(--green)';
      if (data.restart) {
        msg.textContent += ' (' + t('toast.server_restart') + ')';
        msg.style.color = 'var(--yellow)';
      }
      setTimeout(function () { msg.textContent = ''; }, 4000);
    }).catch(function (e) {
      msg.textContent = t('toast.error') + ': ' + e.message;
      msg.style.color = 'var(--red)';
    });
  });

  // --- Helpers ---
  function escapeHtml(str) {
    var div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  // --- Language selector ---
  var langSelect = $id('cfg-lang');
  langSelect.value = currentLang;
  langSelect.addEventListener('change', function () {
    loadLang(langSelect.value);
  });

  // --- Init ---
  loadLang(currentLang, function () {
    autoConnect();
  });
  connectWs();
  setInterval(checkStatus, 15000);
})();
