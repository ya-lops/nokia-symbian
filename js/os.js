(function () {
  window.Symbian = window.Symbian || {};

  const STORAGE_KEY = "nokia_symbian_s60_state_v1";

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function defaultData() {
    return {
      theme: "theme-olive",
      pixelMode: "pixel-240",
      operator: "MTS RUS",
      profile: "Обычный",
      ringtone: "Nokia Tune",
      keypadTones: true,
      vibration: true,
      wallpaper: "",
      contacts: [
        { name: "Мама", phone: "+79161112233" },
        { name: "Папа", phone: "+79162223344" },
        { name: "Бабушка", phone: "+79163334455" },
        { name: "Ваня (школа)", phone: "+79165550102" },
        { name: "Служба времени", phone: "100" }
      ],
      inbox: [
        {
          sender: "Мама",
          phone: "+79161112233",
          text: "Не забудь надеть шапку и позвони, как придёшь домой!",
          time: "10:15",
          read: false
        },
        {
          sender: "Ваня (школа)",
          phone: "+79165550102",
          text: "Пойдём гулять в 16:00! Какой у тебя уже рекорд в Змейке?",
          time: "Вчера",
          read: true
        },
        {
          sender: "MTS RUS",
          phone: "0890",
          text: "Добро пожаловать в 2006 год! Баланс: 145.50 руб. GPRS активен.",
          time: "2006",
          read: true
        }
      ],
      sent: [],
      notes: [
        {
          text: "Список на день:\n1. Пройти Змейку на 300 очков\n2. Сфоткать кота на 2 МП камеру\n3. Зайти в аську вечером",
          date: "04.12.2006"
        }
      ],
      userPhotos: []
    };
  }

  function loadPersisted() {
    const def = defaultData();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return def;
      const parsed = JSON.parse(raw);
      return Object.assign(def, parsed);
    } catch (e) {
      return def;
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    const Sound = window.Symbian.Sound;

    const dom = {
      phoneBody: document.getElementById("phone-body"),
      lcd: document.getElementById("lcd"),
      screen: document.getElementById("screen-content"),
      statusTitle: document.getElementById("status-title"),
      statusIndicators: document.getElementById("status-indicators"),
      statusClock: document.getElementById("status-clock"),
      softLeft: document.getElementById("softkey-left-label"),
      softCenter: document.getElementById("softkey-center-label"),
      softRight: document.getElementById("softkey-right-label"),
      optionsMenu: document.getElementById("options-menu"),
      dialogOverlay: document.getElementById("dialog-overlay"),
      taskSwitcher: document.getElementById("task-switcher"),
      toastBanner: document.getElementById("toast-banner"),
      sidePanel: document.getElementById("side-panel"),
      togglePanelBtn: document.getElementById("toggle-panel-btn"),
      demoPower: document.getElementById("demo-power"),
      demoCall: document.getElementById("demo-call"),
      demoSms: document.getElementById("demo-sms"),
      demoLock: document.getElementById("demo-lock"),
      demoMute: document.getElementById("demo-mute"),
      demoPixel: document.getElementById("demo-pixel")
    };

    const persisted = loadPersisted();
    const state = {
      power: "off", // off | booting | on
      mode: "standby", // standby | menu | app | dialer | call | incoming
      standbyShortcutIdx: 0,
      menuCursor: 0,
      activeAppId: null,
      runningApps: [],
      dialNumber: "",
      locked: false,
      unlockStage: false,
      unlockTimer: null,

      // Overlays
      optionsOpen: false,
      optionsItems: [],
      optionsCursor: 0,
      dialog: null, // { title, body }
      taskSwitcherOpen: false,
      taskCursor: 0,

      // Call state
      callData: null, // { direction, name, phone, status, seconds, caption }
      callTimer: null,

      // Persisted settings & data
      theme: ["theme-olive", "theme-silver", "theme-sand", "theme-blue"].indexOf(persisted.theme) !== -1 ? persisted.theme : "theme-olive",
      pixelMode: ["pixel-240", "pixel-176", "pixel-off"].indexOf(persisted.pixelMode) !== -1 ? persisted.pixelMode : "pixel-240",
      operator: persisted.operator,
      profile: persisted.profile,
      ringtone: persisted.ringtone,
      keypadTones: persisted.keypadTones,
      vibration: persisted.vibration,
      wallpaper: persisted.wallpaper,
      contacts: persisted.contacts,
      inbox: persisted.inbox,
      sent: persisted.sent,
      notes: persisted.notes,
      photos: []
    };

    Sound.setKeypadTones(state.keypadTones);
    Sound.setSilentProfile(state.profile === "Без звука");

    let backlightTimer = null;
    let toastTimer = null;
    let vibTimer = null;

    const os = {
      state: state,

      savePersistent: function () {
        try {
          const userPhotos = state.photos.filter(function (p) { return !p.builtin; }).slice(0, 12);
          localStorage.setItem(STORAGE_KEY, JSON.stringify({
            theme: state.theme,
            pixelMode: state.pixelMode,
            operator: state.operator,
            profile: state.profile,
            ringtone: state.ringtone,
            keypadTones: state.keypadTones,
            vibration: state.vibration,
            wallpaper: state.wallpaper,
            contacts: state.contacts,
            inbox: state.inbox,
            sent: state.sent,
            notes: state.notes,
            userPhotos: userPhotos
          }));
        } catch (e) {}
      },

      getClockString: function () {
        const d = new Date();
        return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
      },

      isAppActive: function (id) {
        return state.power === "on" && state.mode === "app" && state.activeAppId === id;
      },

      vibrate: function (ms) {
        if (!state.vibration) return;
        dom.phoneBody.classList.add("vibrating");
        if (vibTimer) clearTimeout(vibTimer);
        vibTimer = setTimeout(function () {
          dom.phoneBody.classList.remove("vibrating");
        }, ms || 350);
      },

      stopVibrate: function () {
        if (vibTimer) clearTimeout(vibTimer);
        dom.phoneBody.classList.remove("vibrating");
      },

      wakeBacklight: function () {
        if (state.power !== "on") return;
        dom.phoneBody.classList.add("backlight-on");
        if (backlightTimer) clearTimeout(backlightTimer);
        backlightTimer = setTimeout(function () {
          dom.phoneBody.classList.remove("backlight-on");
        }, 5500);
      },

      showToast: function (msg) {
        dom.toastBanner.textContent = msg;
        dom.toastBanner.classList.remove("hidden");
        if (toastTimer) clearTimeout(toastTimer);
        toastTimer = setTimeout(function () {
          dom.toastBanner.classList.add("hidden");
        }, 2300);
      },

      showDialog: function (title, body) {
        state.dialog = { title: title, body: body };
        renderOverlays();
        renderSoftkeys();
      },

      closeDialog: function () {
        state.dialog = null;
        renderOverlays();
        renderSoftkeys();
      },

      setTheme: function (themeId) {
        state.theme = themeId;
        dom.lcd.classList.remove("theme-olive", "theme-silver", "theme-sand", "theme-blue");
        dom.lcd.classList.add(themeId);
        os.savePersistent();
        os.render();
      },

      setPixelMode: function (modeId) {
        state.pixelMode = modeId;
        dom.lcd.classList.remove("pixel-240", "pixel-176", "pixel-off");
        dom.lcd.classList.add(modeId);
        if (dom.demoPixel) {
          const btnLabels = {
            "pixel-240": "📺 Экран: Nokia 240p",
            "pixel-176": "📺 Экран: Ретро 176p",
            "pixel-off": "📺 Экран: Сглаженный"
          };
          dom.demoPixel.textContent = btnLabels[modeId] || "📺 Экран: Nokia 240p";
        }
        os.savePersistent();
        os.render();
      },

      cyclePixelMode: function () {
        const order = ["pixel-240", "pixel-176", "pixel-off"];
        const next = order[(order.indexOf(state.pixelMode) + 1) % order.length];
        os.setPixelMode(next);
        const toastNames = {
          "pixel-240": "Экран: Nokia 240p (пиксели)",
          "pixel-176": "Экран: Ретро 176p (крупнее)",
          "pixel-off": "Экран: Сглаженный"
        };
        os.showToast(toastNames[next]);
      },

      setProfile: function (profileName) {
        state.profile = profileName;
        Sound.setSilentProfile(profileName === "Без звука");
        os.savePersistent();
        os.updateStatusBar();
        os.render();
      },

      updateStatusBar: function () {
        let title = state.operator;
        if (state.mode === "menu") title = "Меню";
        else if (state.mode === "dialer") title = "Набор";
        else if (state.mode === "call" || state.mode === "incoming") title = "Вызов";
        else if (state.mode === "app" && state.activeAppId && apps.byId[state.activeAppId]) {
          title = apps.byId[state.activeAppId].title;
        }
        dom.statusTitle.textContent = title;
        dom.statusClock.textContent = os.getClockString();
        const icons = [];
        const unread = state.inbox.some(function (m) { return !m.read; });
        if (unread) icons.push("✉");
        if (state.profile === "Без звука") icons.push("🔇");
        if (state.locked) icons.push("🔒");
        if (Sound.isMuted()) icons.push("🔈×");
        dom.statusIndicators.textContent = icons.join(" ");
      },

      showFirmwareInfo: function () {
        os.showDialog(
          "Nokia N73 (Symbian OS)",
          "Прошивка: V 4.0839.42.2.1\nОС: Symbian OS v9.1\nПлатформа: S60 3rd Edition\nПамять: 42 МБ + miniSD\nДата: 2006 Nokia Corp."
        );
      },

      powerOn: function () {
        if (state.power !== "off") return;
        Sound.unlock();
        state.power = "booting";
        dom.lcd.classList.remove("state-off");
        dom.screen.innerHTML =
          '<div class="boot-screen">' +
            '<div class="boot-nokia-logo">NOKIA</div>' +
            '<div class="boot-hands">🤝</div>' +
            '<div class="boot-subtitle">Connecting People</div>' +
          '</div>';
        Sound.playNokiaTune();
        setTimeout(function () {
          if (state.power !== "booting") return;
          state.power = "on";
          state.mode = "standby";
          state.locked = false;
          os.wakeBacklight();
          os.render();
        }, 2800);
      },

      powerOff: function () {
        Sound.stopRingtone();
        Sound.stopRingback();
        os.stopVibrate();
        if (state.callTimer) clearInterval(state.callTimer);
        state.runningApps.forEach(function (id) {
          if (apps.byId[id] && apps.byId[id].onClose) apps.byId[id].onClose();
        });
        state.runningApps = [];
        state.activeAppId = null;
        state.optionsOpen = false;
        state.taskSwitcherOpen = false;
        state.dialog = null;
        state.power = "off";
        dom.phoneBody.classList.remove("backlight-on");
        dom.lcd.classList.add("state-off");
        renderOverlays();
        os.render();
      },

      reboot: function () {
        os.powerOff();
        setTimeout(function () { os.powerOn(); }, 300);
      },

      openApp: function (id, params) {
        const app = apps.byId[id];
        if (!app) return;
        if (state.activeAppId && state.activeAppId !== id) {
          const prev = apps.byId[state.activeAppId];
          if (prev && prev.onBackground) prev.onBackground();
        }
        if (state.runningApps.indexOf(id) === -1) {
          state.runningApps.push(id);
        }
        state.activeAppId = id;
        state.mode = "app";
        state.optionsOpen = false;
        state.taskSwitcherOpen = false;
        if (app.onOpen) app.onOpen(params);
        os.render();
      },

      closeApp: function (id) {
        const app = apps.byId[id];
        if (app && app.onClose) app.onClose();
        state.runningApps = state.runningApps.filter(function (x) { return x !== id; });
        if (state.activeAppId === id) {
          state.activeAppId = null;
          state.mode = "menu";
        }
        os.render();
      },

      receiveIncomingSms: function (sender, phone, text) {
        if (state.power !== "on") return;
        state.inbox.unshift({
          sender: sender,
          phone: phone,
          text: text,
          time: os.getClockString(),
          read: false
        });
        os.savePersistent();
        Sound.playSmsTone();
        os.vibrate(450);
        os.showToast("✉ Новое SMS от: " + sender);
        os.updateStatusBar();
        os.render();
      },

      startOutgoingCall: function (phone, name) {
        if (state.power !== "on") return;
        const contact = state.contacts.find(function (c) { return c.phone === phone; });
        const displayName = name || (contact ? contact.name : "Неизвестный");
        state.mode = "call";
        state.optionsOpen = false;
        state.callData = {
          direction: "out",
          name: displayName,
          phone: phone,
          status: "Вызов...",
          seconds: 0,
          caption: ""
        };
        Sound.playRingback();
        os.render();

        if (state.callTimer) clearTimeout(state.callTimer);
        state.callTimer = setTimeout(function () {
          if (state.mode !== "call" || !state.callData) return;
          Sound.stopRingback();
          state.callData.status = "Соединение";
          state.callData.caption = phone === "100"
            ? "«Московское время: " + os.getClockString() + ". Точное время!»"
            : "«Алло! Привет! Крутой у тебя Symbian!»";
          os.render();
          state.callTimer = setInterval(function () {
            if (state.mode !== "call" || !state.callData) return;
            state.callData.seconds += 1;
            os.render();
          }, 1000);
        }, 2500);
      },

      triggerIncomingCall: function (name, phone) {
        if (state.power !== "on") {
          os.showToast("Сначала включите телефон!");
          return;
        }
        if (state.mode === "call" || state.mode === "incoming") return;
        state.locked = false;
        state.optionsOpen = false;
        state.taskSwitcherOpen = false;
        state.mode = "incoming";
        state.callData = {
          direction: "in",
          name: name || "Ваня (школа)",
          phone: phone || "+79165550102",
          status: "Входящий вызов",
          seconds: 0,
          caption: ""
        };
        Sound.playRingtone(state.ringtone, true);
        if (state.vibration) {
          dom.phoneBody.classList.add("vibrating");
        }
        os.render();
      },

      answerCall: function () {
        if (state.mode !== "incoming" || !state.callData) return;
        Sound.stopRingtone();
        os.stopVibrate();
        state.mode = "call";
        state.callData.status = "Разговор";
        state.callData.caption = "«Привет! Запускай Змейку или заходи в гости!»";
        if (state.callTimer) clearInterval(state.callTimer);
        state.callTimer = setInterval(function () {
          if (state.mode !== "call" || !state.callData) return;
          state.callData.seconds += 1;
          os.render();
        }, 1000);
        os.render();
      },

      endCall: function () {
        if (state.callTimer) {
          clearTimeout(state.callTimer);
          clearInterval(state.callTimer);
          state.callTimer = null;
        }
        os.stopVibrate();
        Sound.playHangup();
        state.callData = null;
        state.mode = state.activeAppId ? "app" : "standby";
        os.showToast("Вызов завершён");
        os.render();
      },

      render: function () {
        os.updateStatusBar();
        if (state.power === "off") {
          dom.screen.innerHTML =
            '<div class="off-screen" id="off-screen-btn">' +
              '<div class="off-power-icon">⏻</div>' +
              '<div class="off-title">Телефон выключен</div>' +
              '<div class="off-hint">Нажмите красную кнопку питания или кликните сюда, чтобы включить Nokia</div>' +
            '</div>';
          const btn = document.getElementById("off-screen-btn");
          if (btn) btn.addEventListener("click", function () { os.powerOn(); });
          return;
        }
        if (state.power === "booting") return;

        if (state.mode === "standby") renderStandby();
        else if (state.mode === "menu") renderMainMenu();
        else if (state.mode === "dialer") renderDialer();
        else if (state.mode === "call" || state.mode === "incoming") renderCallScreen();
        else if (state.mode === "app" && state.activeAppId && apps.byId[state.activeAppId]) {
          apps.byId[state.activeAppId].render(dom.screen);
        }

        renderOverlays();
        renderSoftkeys();
      }
    };

    const apps = window.Symbian.createApps(os);
    state.photos = (persisted.userPhotos || []).concat(apps.makePresetGalleryImages());

    // Initialize LCD theme & pixel mode
    dom.lcd.classList.remove("theme-olive", "theme-silver", "theme-sand", "theme-blue", "pixel-240", "pixel-176", "pixel-off");
    dom.lcd.classList.add(state.theme);
    dom.lcd.classList.add(state.pixelMode);

    const standbyShortcuts = ["messages", "contacts", "snake", "camera", "music"];

    function renderStandby() {
      const now = new Date();
      const timeStr = os.getClockString();
      const dateStr = now.toLocaleDateString("ru-RU", { weekday: "short", day: "numeric", month: "long" });
      const unread = state.inbox.filter(function (m) { return !m.read; }).length;
      const activeId = standbyShortcuts[state.standbyShortcutIdx];
      const activeApp = apps.byId[activeId];
      const bgStyle = state.wallpaper ? (' style="background-image:url(' + state.wallpaper + ');"') : "";

      dom.screen.innerHTML =
        '<div class="standby-screen"' + bgStyle + '>' +
          '<div class="standby-top">' +
            '<div class="standby-clock-card">' +
              '<div class="standby-time">' + timeStr + '</div>' +
              '<div class="standby-date-box">' +
                '<div>' + dateStr + '</div>' +
                '<div class="standby-profile-pill">' + escapeHtml(state.profile) + '</div>' +
              '</div>' +
            '</div>' +
          '</div>' +

          '<div class="standby-middle">' +
            '<div class="active-standby-bar">' +
              standbyShortcuts.map(function (id, idx) {
                const a = apps.byId[id];
                return '<div class="shortcut-slot ' + (idx === state.standbyShortcutIdx ? "active" : "") + '" data-shortcut="' + idx + '">' + a.iconSvg + '</div>';
              }).join("") +
            '</div>' +
            '<div class="standby-shortcut-name">' + (activeApp ? activeApp.title : "") + '</div>' +
          '</div>' +

          '<div class="standby-bottom">' +
            '<div class="standby-info-list">' +
              (unread
                ? '<div class="standby-info-row highlight" id="standby-unread-row">✉ Новых сообщений: ' + unread + '</div>'
                : '<div class="standby-info-row">📅 Нет дел на сегодня</div>') +
              '<div class="standby-info-row">🎵 Мелодия: ' + escapeHtml(state.ringtone) + '</div>' +
            '</div>' +
          '</div>' +

          (state.locked
            ? '<div class="lock-banner"><div class="lock-box">' +
                '<div style="font-size:24px;margin-bottom:6px;">🔒</div>' +
                '<div style="font-weight:700;margin-bottom:4px;">Клавиатура заблокирована</div>' +
                '<div style="font-size:11px;opacity:0.9;">' +
                  (state.unlockStage ? "Теперь нажмите клавишу <b>*</b>" : "Нажмите <b>Разбл.</b> (левая), затем <b>*</b>") +
                '</div>' +
              '</div></div>'
            : '') +
        '</div>';
    }

    function renderMainMenu() {
      dom.screen.innerHTML =
        '<div class="menu-stage">' +
          '<div class="menu-grid">' +
          apps.list.map(function (app, idx) {
            const isRunning = state.runningApps.indexOf(app.id) !== -1;
            return (
              '<div class="menu-item ' + (idx === state.menuCursor ? "selected" : "") + '" data-app-idx="' + idx + '">' +
                (isRunning ? '<span class="running-dot" title="Запущено"></span>' : '') +
                app.iconSvg +
                '<span class="menu-label">' + app.title + '</span>' +
              '</div>'
            );
          }).join("") +
          '</div>' +
          '<div class="s60-scrollbar"><div class="s60-scrollbar-thumb"></div></div>' +
        '</div>';
    }

    function renderDialer() {
      dom.screen.innerHTML =
        '<div class="app-header"><span>Набор номера</span><span>DTMF</span></div>' +
        '<div class="dialer-screen">' +
          '<div class="dialer-number-box">' + escapeHtml(state.dialNumber) + '</div>' +
          '<div style="font-size:11px;opacity:0.8;text-align:center;">Зелёная кнопка — Позвонить<br>Клавиша C — Стереть<br>Коды: *#0000# или *#06#</div>' +
        '</div>';
    }

    function renderCallScreen() {
      const c = state.callData;
      if (!c) return;
      const mins = String(Math.floor(c.seconds / 60)).padStart(2, "0");
      const secs = String(c.seconds % 60).padStart(2, "0");
      const timerTxt = c.status === "Соединение" || c.status === "Разговор" ? (" · " + mins + ":" + secs) : "";

      dom.screen.innerHTML =
        '<div class="call-screen">' +
          '<div class="call-state-badge">' + escapeHtml(c.status + timerTxt) + '</div>' +
          '<div class="call-avatar">' + (c.direction === "in" ? "📲" : "📞") + '</div>' +
          '<div class="call-name">' + escapeHtml(c.name) + '</div>' +
          '<div class="call-number">' + escapeHtml(c.phone) + '</div>' +
          (c.caption ? '<div class="call-speech">' + escapeHtml(c.caption) + '</div>' : '') +
        '</div>';
    }

    function renderSoftkeys() {
      if (state.power !== "on") return;

      if (state.dialog) {
        dom.softLeft.textContent = "ОК";
        dom.softCenter.textContent = "";
        dom.softRight.textContent = "";
        return;
      }
      if (state.optionsOpen) {
        dom.softLeft.textContent = "Выбор";
        dom.softCenter.textContent = "";
        dom.softRight.textContent = "Отмена";
        return;
      }
      if (state.taskSwitcherOpen) {
        dom.softLeft.textContent = "Перейти";
        dom.softCenter.textContent = "C: Закрыть";
        dom.softRight.textContent = "Назад";
        return;
      }
      if (state.locked) {
        dom.softLeft.textContent = "Разбл.";
        dom.softCenter.textContent = "";
        dom.softRight.textContent = "";
        return;
      }
      if (state.mode === "standby") {
        dom.softLeft.textContent = "Меню";
        dom.softCenter.textContent = "Открыть";
        dom.softRight.textContent = "Контакты";
        return;
      }
      if (state.mode === "menu") {
        dom.softLeft.textContent = "Функции";
        dom.softCenter.textContent = "Открыть";
        dom.softRight.textContent = "Выход";
        return;
      }
      if (state.mode === "dialer") {
        dom.softLeft.textContent = "Вызов";
        dom.softCenter.textContent = "";
        dom.softRight.textContent = "Отмена";
        return;
      }
      if (state.mode === "incoming") {
        dom.softLeft.textContent = "Ответить";
        dom.softCenter.textContent = "";
        dom.softRight.textContent = "Отбой";
        return;
      }
      if (state.mode === "call") {
        dom.softLeft.textContent = "";
        dom.softCenter.textContent = "";
        dom.softRight.textContent = "Заверш.";
        return;
      }
      if (state.mode === "app" && state.activeAppId && apps.byId[state.activeAppId]) {
        const sk = apps.byId[state.activeAppId].getSoftkeys
          ? apps.byId[state.activeAppId].getSoftkeys()
          : ["Функции", "", "Выход"];
        dom.softLeft.textContent = sk[0] || "";
        dom.softCenter.textContent = sk[1] || "";
        dom.softRight.textContent = sk[2] || "";
      }
    }

    function renderOverlays() {
      // Options menu
      if (state.optionsOpen && state.optionsItems.length) {
        dom.optionsMenu.classList.remove("hidden");
        dom.optionsMenu.innerHTML = state.optionsItems.map(function (it, idx) {
          return '<div class="options-item ' + (idx === state.optionsCursor ? "selected" : "") + '">' + escapeHtml(it.label) + '</div>';
        }).join("");
      } else {
        dom.optionsMenu.classList.add("hidden");
      }

      // Dialog
      if (state.dialog) {
        dom.dialogOverlay.classList.remove("hidden");
        dom.dialogOverlay.innerHTML =
          '<div class="dialog-box">' +
            '<div class="dialog-title">' + escapeHtml(state.dialog.title) + '</div>' +
            '<div class="dialog-body">' + escapeHtml(state.dialog.body) + '</div>' +
          '</div>';
      } else {
        dom.dialogOverlay.classList.add("hidden");
      }

      // Task Switcher
      if (state.taskSwitcherOpen) {
        dom.taskSwitcher.classList.remove("hidden");
        dom.taskSwitcher.innerHTML =
          '<div class="task-title">Открытые (' + state.runningApps.length + ')</div>' +
          (state.runningApps.length
            ? state.runningApps.map(function (id, idx) {
                const a = apps.byId[id];
                return '<div class="task-item ' + (idx === state.taskCursor ? "selected" : "") + '"><span>' + (a ? a.title : id) + '</span><span>●</span></div>';
              }).join("")
            : '<div style="font-size:11px;opacity:0.8;padding:8px;">Нет активных программ</div>');
      } else {
        dom.taskSwitcher.classList.add("hidden");
      }
    }

    function openOptionsMenu(items) {
      if (!items || !items.length) return;
      state.optionsItems = items;
      state.optionsCursor = 0;
      state.optionsOpen = true;
      renderOverlays();
      renderSoftkeys();
    }

    function openTaskSwitcher() {
      state.taskSwitcherOpen = true;
      state.taskCursor = 0;
      renderOverlays();
      renderSoftkeys();
    }

    function checkSecretCodes() {
      if (state.dialNumber === "*#0000#") {
        state.dialNumber = "";
        state.mode = "standby";
        os.showFirmwareInfo();
        os.render();
        return true;
      }
      if (state.dialNumber === "*#06#") {
        state.dialNumber = "";
        state.mode = "standby";
        os.showDialog("Серийный номер (IMEI)", "352748/01/948271/5\nNokia N73 Symbian S60");
        os.render();
        return true;
      }
      return false;
    }

    function handleKey(key, isLong) {
      Sound.unlock();

      if (state.power === "off") {
        if (key === "end" || key === "ok") os.powerOn();
        return;
      }
      if (state.power === "booting") return;

      os.wakeBacklight();

      // Long presses
      if (isLong) {
        if (key === "end") {
          os.powerOff();
          return;
        }
        if (key === "#" && !state.locked && state.mode === "standby") {
          const next = state.profile === "Без звука" ? "Обычный" : "Без звука";
          os.setProfile(next);
          os.showToast("Профиль: " + next);
          return;
        }
        if (key === "menu" && !state.locked && state.mode !== "incoming" && state.mode !== "call") {
          openTaskSwitcher();
          return;
        }
      }

      const isDialingKey = (state.mode === "dialer" || (state.mode === "standby" && !state.locked)) && /^[0-9*#]$/.test(key);
      Sound.playKeyTone(key, isDialingKey);

      // Modal dialog active
      if (state.dialog) {
        if (key === "ok" || key === "soft-left" || key === "soft-right" || key === "end") {
          os.closeDialog();
        }
        return;
      }

      // Incoming call priority
      if (state.mode === "incoming") {
        if (key === "call" || key === "soft-left" || key === "ok") os.answerCall();
        else if (key === "end" || key === "soft-right") os.endCall();
        return;
      }

      // Active call priority
      if (state.mode === "call") {
        if (key === "end" || key === "soft-right") os.endCall();
        return;
      }

      // Keypad lock handling
      if (state.locked) {
        if (key === "soft-left") {
          state.unlockStage = true;
          if (state.unlockTimer) clearTimeout(state.unlockTimer);
          state.unlockTimer = setTimeout(function () {
            state.unlockStage = false;
            os.render();
          }, 2500);
          os.render();
        } else if (key === "*" && state.unlockStage) {
          state.locked = false;
          state.unlockStage = false;
          os.showToast("Клавиатура разблокирована");
          os.render();
        }
        return;
      }

      // Task Switcher overlay
      if (state.taskSwitcherOpen) {
        const len = state.runningApps.length;
        if (key === "up" && len) state.taskCursor = (state.taskCursor + len - 1) % len;
        else if (key === "down" && len) state.taskCursor = (state.taskCursor + 1) % len;
        else if ((key === "ok" || key === "soft-left") && len) {
          const targetId = state.runningApps[state.taskCursor];
          state.taskSwitcherOpen = false;
          os.openApp(targetId);
          return;
        } else if (key === "clear" && len) {
          const killId = state.runningApps[state.taskCursor];
          os.closeApp(killId);
          state.taskCursor = Math.max(0, Math.min(state.taskCursor, state.runningApps.length - 1));
        } else if (key === "soft-right" || key === "menu" || key === "end") {
          state.taskSwitcherOpen = false;
        }
        renderOverlays();
        renderSoftkeys();
        return;
      }

      // Options Popup Menu
      if (state.optionsOpen) {
        const len = state.optionsItems.length;
        if (key === "up") state.optionsCursor = (state.optionsCursor + len - 1) % len;
        else if (key === "down") state.optionsCursor = (state.optionsCursor + 1) % len;
        else if (key === "ok" || key === "soft-left") {
          const item = state.optionsItems[state.optionsCursor];
          state.optionsOpen = false;
          if (item && item.action) item.action();
          os.render();
          return;
        } else if (key === "soft-right" || key === "end") {
          state.optionsOpen = false;
          os.render();
          return;
        }
        renderOverlays();
        return;
      }

      // Global hardware shortcuts
      if (key === "end") {
        if (state.mode === "app" && state.activeAppId) {
          const curApp = apps.byId[state.activeAppId];
          if (curApp && curApp.onBackground) curApp.onBackground();
        }
        state.mode = "standby";
        state.dialNumber = "";
        os.render();
        return;
      }

      if (key === "menu") {
        if (state.mode === "menu") {
          state.mode = "standby";
        } else {
          if (state.mode === "app" && state.activeAppId) {
            const curApp = apps.byId[state.activeAppId];
            if (curApp && curApp.onBackground) curApp.onBackground();
          }
          state.mode = "menu";
        }
        os.render();
        return;
      }

      // Standby screen
      if (state.mode === "standby") {
        if (key === "left") {
          state.standbyShortcutIdx = (state.standbyShortcutIdx + standbyShortcuts.length - 1) % standbyShortcuts.length;
        } else if (key === "right") {
          state.standbyShortcutIdx = (state.standbyShortcutIdx + 1) % standbyShortcuts.length;
        } else if (key === "ok") {
          os.openApp(standbyShortcuts[state.standbyShortcutIdx]);
          return;
        } else if (key === "soft-left") {
          state.mode = "menu";
        } else if (key === "soft-right") {
          os.openApp("contacts");
          return;
        } else if (key === "call") {
          os.openApp("contacts");
          return;
        } else if (/^[0-9*#]$/.test(key)) {
          state.mode = "dialer";
          state.dialNumber = key;
        }
        os.render();
        return;
      }

      // Dialer
      if (state.mode === "dialer") {
        if (/^[0-9*#]$/.test(key)) {
          if (state.dialNumber.length < 18) state.dialNumber += key;
          if (checkSecretCodes()) return;
        } else if (key === "clear") {
          state.dialNumber = state.dialNumber.slice(0, -1);
          if (!state.dialNumber) state.mode = "standby";
        } else if (key === "call" || key === "soft-left" || key === "ok") {
          if (state.dialNumber) {
            os.startOutgoingCall(state.dialNumber);
            return;
          }
        } else if (key === "soft-right") {
          state.dialNumber = "";
          state.mode = "standby";
        }
        os.render();
        return;
      }

      // Main Menu (3x4 grid)
      if (state.mode === "menu") {
        if (key === "left") state.menuCursor = (state.menuCursor + 11) % 12;
        else if (key === "right") state.menuCursor = (state.menuCursor + 1) % 12;
        else if (key === "up") state.menuCursor = (state.menuCursor + 9) % 12;
        else if (key === "down") state.menuCursor = (state.menuCursor + 3) % 12;
        else if (key === "ok") {
          os.openApp(apps.list[state.menuCursor].id);
          return;
        } else if (/^[1-9]$/.test(key)) {
          const idx = parseInt(key, 10) - 1;
          if (apps.list[idx]) {
            state.menuCursor = idx;
            os.openApp(apps.list[idx].id);
            return;
          }
        } else if (key === "soft-left") {
          openOptionsMenu([
            { label: "Открыть", action: function () { os.openApp(apps.list[state.menuCursor].id); } },
            { label: "Открытые прогр.", action: function () { openTaskSwitcher(); } },
            { label: "Заблокировать", action: function () { state.locked = true; state.mode = "standby"; } }
          ]);
          return;
        } else if (key === "soft-right") {
          state.mode = "standby";
        }
        os.render();
        return;
      }

      // Active App
      if (state.mode === "app" && state.activeAppId && apps.byId[state.activeAppId]) {
        const app = apps.byId[state.activeAppId];
        if (key === "soft-left" && app.onOptions) {
          const opts = app.onOptions();
          if (opts && opts.length) {
            openOptionsMenu(opts);
            return;
          }
        }
        const res = app.onKey ? app.onKey(key) : false;
        if (res === "exit") {
          os.closeApp(state.activeAppId);
          return;
        }
        os.render();
      }
    }

    // ---------------------------------------------------------
    // HARDWARE POINTER & KEYBOARD EVENTS
    // ---------------------------------------------------------
    const buttons = document.querySelectorAll(".hw-btn[data-key]");
    buttons.forEach(function (btn) {
      const key = btn.getAttribute("data-key");
      let pressTimer = null;
      let didLong = false;

      btn.addEventListener("pointerdown", function (e) {
        e.preventDefault();
        btn.classList.add("pressed");
        didLong = false;
        pressTimer = setTimeout(function () {
          didLong = true;
          handleKey(key, true);
        }, 650);
      });

      const release = function () {
        btn.classList.remove("pressed");
        if (pressTimer) {
          clearTimeout(pressTimer);
          pressTimer = null;
        }
      };

      btn.addEventListener("pointerup", function () {
        const wasLong = didLong;
        release();
        if (!wasLong) handleKey(key, false);
      });

      btn.addEventListener("pointerleave", release);
      btn.addEventListener("pointercancel", release);
    });

    // Click inside LCD items (Main Menu & Standby shortcuts)
    dom.screen.addEventListener("click", function (e) {
      if (state.power !== "on") return;
      const appCard = e.target.closest("[data-app-idx]");
      if (appCard && state.mode === "menu") {
        const idx = parseInt(appCard.getAttribute("data-app-idx"), 10);
        state.menuCursor = idx;
        os.openApp(apps.list[idx].id);
        return;
      }
      const sc = e.target.closest("[data-shortcut]");
      if (sc && state.mode === "standby" && !state.locked) {
        const idx = parseInt(sc.getAttribute("data-shortcut"), 10);
        state.standbyShortcutIdx = idx;
        os.openApp(standbyShortcuts[idx]);
        return;
      }
      if (e.target.closest("#standby-unread-row") && state.mode === "standby" && !state.locked) {
        os.openApp("messages", { openInbox: true });
      }
    });

    // PC Keyboard mapping
    const keyMap = {
      ArrowUp: "up",
      ArrowDown: "down",
      ArrowLeft: "left",
      ArrowRight: "right",
      Enter: "ok",
      " ": "ok",
      q: "soft-left",
      Q: "soft-left",
      й: "soft-left",
      Й: "soft-left",
      e: "soft-right",
      E: "soft-right",
      у: "soft-right",
      У: "soft-right",
      m: "menu",
      M: "menu",
      ь: "menu",
      Ь: "menu",
      c: "call",
      C: "call",
      с: "call",
      С: "call",
      Backspace: "clear",
      Delete: "clear",
      Escape: "end",
      "*": "*",
      "#": "#"
    };

    document.addEventListener("keydown", function (e) {
      let mapped = keyMap[e.key];
      if (!mapped && /^[0-9]$/.test(e.key)) mapped = e.key;
      if (!mapped) return;
      e.preventDefault();

      // Highlight corresponding hardware button
      const hwBtn = document.querySelector('.hw-btn[data-key="' + mapped + '"]');
      if (hwBtn) {
        hwBtn.classList.add("pressed");
        setTimeout(function () { hwBtn.classList.remove("pressed"); }, 110);
      }

      handleKey(mapped, e.shiftKey && (mapped === "menu" || mapped === "#" || mapped === "end"));
    });

    // Companion Panel Demo Buttons
    dom.togglePanelBtn.addEventListener("click", function () {
      dom.sidePanel.classList.toggle("collapsed");
      dom.togglePanelBtn.textContent = dom.sidePanel.classList.contains("collapsed") ? "▸" : "▾";
    });

    dom.demoPower.addEventListener("click", function () {
      Sound.unlock();
      if (state.power === "off") os.powerOn();
      else os.powerOff();
    });

    dom.demoCall.addEventListener("click", function () {
      Sound.unlock();
      const callers = [
        ["Ваня (школа)", "+79165550102"],
        ["Мама", "+79161112233"],
        ["Папа", "+79162223344"]
      ];
      const pick = callers[Math.floor(Math.random() * callers.length)];
      os.triggerIncomingCall(pick[0], pick[1]);
    });

    dom.demoSms.addEventListener("click", function () {
      Sound.unlock();
      if (state.power !== "on") {
        os.showToast("Сначала включите телефон!");
        return;
      }
      const msgs = [
        ["Бабушка", "+79163334455", "Пирожки готовы! Заходи после школы!"],
        ["Ваня (школа)", "+79165550102", "Смотри, я уже в Змейке 250 очков набрал!"],
        ["MTS RUS", "0890", "Вам начислено 50 бесплатных SMS на выходные!"]
      ];
      const pick = msgs[Math.floor(Math.random() * msgs.length)];
      os.receiveIncomingSms(pick[0], pick[1], pick[2]);
    });

    dom.demoLock.addEventListener("click", function () {
      Sound.unlock();
      if (state.power !== "on") return;
      state.locked = !state.locked;
      state.unlockStage = false;
      if (state.locked) state.mode = "standby";
      os.render();
    });

    dom.demoMute.addEventListener("click", function () {
      Sound.unlock();
      const next = !Sound.isMuted();
      Sound.setMuted(next);
      dom.demoMute.textContent = next ? "🔇 Звук: Выкл" : "🔊 Звук: Вкл";
      os.updateStatusBar();
    });

    if (dom.demoPixel) {
      os.setPixelMode(state.pixelMode);
      dom.demoPixel.addEventListener("click", function () {
        Sound.unlock();
        os.cyclePixelMode();
      });
    }

    // Live clock update
    setInterval(function () {
      if (state.power === "on") {
        os.updateStatusBar();
        if (state.mode === "standby") {
          const tEl = dom.screen.querySelector(".standby-time");
          if (tEl) tEl.textContent = os.getClockString();
        }
      }
    }, 10000);

    // Initial render (powered off, ready for user click to unlock audio)
    os.render();
  });
})();
