(function () {
  window.Symbian = window.Symbian || {};

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function svgIcon(inner, bg) {
    return (
      '<svg viewBox="0 0 36 36" class="menu-icon" aria-hidden="true">' +
      '<rect x="2" y="2" width="32" height="32" rx="7" fill="' + bg + '" opacity="0.18"/>' +
      inner +
      "</svg>"
    );
  }

  // Generate charming retro 2006 pixel-style canvas scenes
  function drawRetroScene(canvas, sceneIdx, zoom, timeTick) {
    const g = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    g.save();
    g.clearRect(0, 0, w, h);

    // Apply digital zoom around center
    g.translate(w / 2, h / 2);
    g.scale(zoom, zoom);
    g.translate(-w / 2, -h / 2);

    if (sceneIdx === 0) {
      // Парк 2006
      const sky = g.createLinearGradient(0, 0, 0, h * 0.65);
      sky.addColorStop(0, "#4ea3f1");
      sky.addColorStop(1, "#bfe4ff");
      g.fillStyle = sky;
      g.fillRect(0, 0, w, h * 0.65);

      // Sun
      g.fillStyle = "#ffe55c";
      g.beginPath();
      g.arc(w * 0.78, h * 0.2, 18, 0, Math.PI * 2);
      g.fill();

      // Animated cloud
      const cx = ((timeTick * 4) % (w + 60)) - 30;
      g.fillStyle = "rgba(255,255,255,0.9)";
      g.fillRect(cx, 28, 36, 12);
      g.fillRect(cx + 8, 20, 20, 10);

      // Grass
      g.fillStyle = "#3ba14c";
      g.fillRect(0, h * 0.62, w, h * 0.38);

      // Tree
      g.fillStyle = "#6c4528";
      g.fillRect(46, h * 0.44, 14, 48);
      g.fillStyle = "#267d36";
      g.beginPath();
      g.arc(53, h * 0.38, 24, 0, Math.PI * 2);
      g.fill();

      // Bench
      g.fillStyle = "#8a562e";
      g.fillRect(130, h * 0.67, 68, 8);
      g.fillRect(138, h * 0.75, 6, 16);
      g.fillRect(184, h * 0.75, 6, 16);
    } else if (sceneIdx === 1) {
      // Кот на ковре
      g.fillStyle = "#ffe6be";
      g.fillRect(0, 0, w, h * 0.62);
      g.fillStyle = "#c85a3a";
      g.fillRect(0, h * 0.62, w, h * 0.38);

      // Cat body
      g.fillStyle = "#f28e2b";
      g.beginPath();
      g.ellipse(w / 2, h * 0.62, 34, 40, 0, 0, Math.PI * 2);
      g.fill();
      // Ears
      g.beginPath();
      g.moveTo(w / 2 - 26, h * 0.37);
      g.lineTo(w / 2 - 14, h * 0.22);
      g.lineTo(w / 2 - 4, h * 0.35);
      g.fill();
      g.beginPath();
      g.moveTo(w / 2 + 26, h * 0.37);
      g.lineTo(w / 2 + 14, h * 0.22);
      g.lineTo(w / 2 + 4, h * 0.35);
      g.fill();
      // Head
      g.beginPath();
      g.arc(w / 2, h * 0.41, 24, 0, Math.PI * 2);
      g.fill();
      // Eyes (blink periodically)
      g.fillStyle = "#183d26";
      if (timeTick % 9 === 0) {
        g.fillRect(w / 2 - 12, h * 0.39, 7, 2);
        g.fillRect(w / 2 + 5, h * 0.39, 7, 2);
      } else {
        g.fillRect(w / 2 - 11, h * 0.38, 5, 6);
        g.fillRect(w / 2 + 6, h * 0.38, 5, 6);
      }
      // Nose
      g.fillStyle = "#ff7a90";
      g.fillRect(w / 2 - 3, h * 0.43, 6, 4);
    } else if (sceneIdx === 2) {
      // Закат на море
      const grad = g.createLinearGradient(0, 0, 0, h * 0.65);
      grad.addColorStop(0, "#3a1c5c");
      grad.addColorStop(0.6, "#d95043");
      grad.addColorStop(1, "#ffbd59");
      g.fillStyle = grad;
      g.fillRect(0, 0, w, h * 0.65);

      g.fillStyle = "#ffe17d";
      g.beginPath();
      g.arc(w / 2, h * 0.54, 24, 0, Math.PI * 2);
      g.fill();

      g.fillStyle = "#173c73";
      g.fillRect(0, h * 0.64, w, h * 0.36);

      // Shimmer
      g.fillStyle = "rgba(255, 224, 125, 0.7)";
      for (let i = 0; i < 6; i++) {
        const shift = ((timeTick + i) % 3) * 4 - 4;
        g.fillRect(w / 2 - 20 + i * 3 + shift, h * 0.67 + i * 11, 36 - i * 4, 4);
      }
    } else {
      // Космос
      g.fillStyle = "#080d1e";
      g.fillRect(0, 0, w, h);

      g.fillStyle = "#ffffff";
      for (let i = 0; i < 26; i++) {
        const sx = (i * 47 + 19) % w;
        const sy = (i * 31 + 11) % h;
        const sz = (i + timeTick) % 4 === 0 ? 3 : 2;
        g.fillRect(sx, sy, sz, sz);
      }

      // Planet
      g.fillStyle = "#4fa4ff";
      g.beginPath();
      g.arc(w * 0.52, h * 0.48, 30, 0, Math.PI * 2);
      g.fill();

      g.strokeStyle = "#ffd166";
      g.lineWidth = 4;
      g.beginPath();
      g.ellipse(w * 0.52, h * 0.48, 48, 12, -0.28, 0, Math.PI * 2);
      g.stroke();
    }

    g.restore();
  }

  function makePresetGalleryImages() {
    const titles = ["Парк 2006", "Рыжий кот", "Закат на море", "Космос"];
    const c = document.createElement("canvas");
    c.width = 240;
    c.height = 240;
    return titles.map(function (title, idx) {
      drawRetroScene(c, idx, 1, 2);
      return {
        id: "preset-" + idx,
        title: title,
        dataUrl: c.toDataURL("image/png"),
        builtin: true
      };
    });
  }

  window.Symbian.createApps = function (os) {
    const Sound = window.Symbian.Sound;
    const MultiTap = window.Symbian.MultiTap;
    const Snake = window.Symbian.Snake;

    // ---------------------------------------------------------
    // 1. СООБЩЕНИЯ
    // ---------------------------------------------------------
    const messagesApp = {
      id: "messages",
      title: "Сообщения",
      iconSvg: window.Symbian.getS60IconHtml("messages"),
      view: "menu", // menu | inbox | sent | read | pickRecipient | compose
      cursor: 0,
      boxType: "inbox",
      activeMsg: null,
      recipient: null,

      onOpen: function (params) {
        if (params && params.composeTo) {
          this.recipient = params.composeTo;
          this.openComposer("");
          return;
        }
        if (params && params.openInbox) {
          this.view = "inbox";
          this.cursor = 0;
          return;
        }
        this.view = "menu";
        this.cursor = 0;
      },

      openComposer: function (initialText) {
        this.view = "compose";
        MultiTap.reset(initialText || "", {
          onChange: function () { os.render(); }
        });
      },

      onClose: function () {
        MultiTap.detach();
      },

      getSoftkeys: function () {
        if (this.view === "menu") return ["Выбор", "", "Выход"];
        if (this.view === "inbox" || this.view === "sent") {
          const list = this.view === "inbox" ? os.state.inbox : os.state.sent;
          return [list.length ? "Открыть" : "", "", "Назад"];
        }
        if (this.view === "read") return ["Ответить", "", "Назад"];
        if (this.view === "pickRecipient") return ["Выбор", "", "Назад"];
        if (this.view === "compose") return ["Отправ.", "Режим:#", "Назад"];
        return ["", "", "Назад"];
      },

      render: function (el) {
        const unreadCount = os.state.inbox.filter(function (m) { return !m.read; }).length;

        if (this.view === "menu") {
          const items = [
            { label: "Новое сообщение", sub: "Написать SMS" },
            { label: "Входящие (" + os.state.inbox.length + ")", sub: unreadCount ? ("Новых: " + unreadCount) : "Все прочитаны" },
            { label: "Отправленные (" + os.state.sent.length + ")", sub: "Архив исходящих" }
          ];
          el.innerHTML =
            '<div class="app-header"><span>Сообщения</span><span>SMS</span></div>' +
            '<div class="s60-list">' +
            items.map(function (it, idx) {
              return (
                '<div class="s60-list-item ' + (idx === this.cursor ? "selected" : "") + '">' +
                  '<div class="s60-item-main">' +
                    '<span class="s60-item-title">' + it.label + '</span>' +
                    '<span class="s60-item-sub">' + it.sub + '</span>' +
                  '</div><span>›</span>' +
                '</div>'
              );
            }, this).join("") +
            '</div>';
          return;
        }

        if (this.view === "inbox" || this.view === "sent") {
          const isInbox = this.view === "inbox";
          const list = isInbox ? os.state.inbox : os.state.sent;
          if (!list.length) {
            el.innerHTML =
              '<div class="app-header"><span>' + (isInbox ? "Входящие" : "Отправленные") + '</span><span>0</span></div>' +
              '<div class="s60-card" style="text-align:center;padding-top:40px;">Папка пуста</div>';
            return;
          }
          el.innerHTML =
            '<div class="app-header"><span>' + (isInbox ? "Входящие" : "Отправленные") + '</span><span>' + list.length + '</span></div>' +
            '<div class="s60-list">' +
            list.map(function (m, idx) {
              const badge = isInbox && !m.read ? "● " : "";
              return (
                '<div class="s60-list-item ' + (idx === this.cursor ? "selected" : "") + '">' +
                  '<div class="s60-item-main">' +
                    '<span class="s60-item-title">' + badge + escapeHtml(m.sender || m.to) + '</span>' +
                    '<span class="s60-item-sub">' + escapeHtml(m.text) + '</span>' +
                  '</div>' +
                  '<span style="font-size:9px;opacity:0.8;">' + escapeHtml(m.time) + '</span>' +
                '</div>'
              );
            }, this).join("") +
            '</div>';
          return;
        }

        if (this.view === "read" && this.activeMsg) {
          el.innerHTML =
            '<div class="app-header"><span>' + escapeHtml(this.activeMsg.sender || this.activeMsg.to) + '</span><span>' + escapeHtml(this.activeMsg.time) + '</span></div>' +
            '<div class="s60-card">' + escapeHtml(this.activeMsg.text) + '</div>';
          return;
        }

        if (this.view === "pickRecipient") {
          el.innerHTML =
            '<div class="app-header"><span>Кому отправить</span><span>Контакты</span></div>' +
            '<div class="s60-list">' +
            os.state.contacts.map(function (c, idx) {
              return (
                '<div class="s60-list-item ' + (idx === this.cursor ? "selected" : "") + '">' +
                  '<div class="s60-item-main">' +
                    '<span class="s60-item-title">' + escapeHtml(c.name) + '</span>' +
                    '<span class="s60-item-sub">' + escapeHtml(c.phone) + '</span>' +
                  '</div>' +
                '</div>'
              );
            }, this).join("") +
            '</div>';
          return;
        }

        if (this.view === "compose") {
          el.innerHTML =
            '<div class="app-header"><span>Новое SMS: ' + escapeHtml(this.recipient ? this.recipient.name : "") + '</span></div>' +
            '<div class="composer-wrap">' +
              '<div class="composer-meta">' +
                '<span class="mode-badge">' + MultiTap.getModeLabel() + '</span>' +
                '<span>Символов: ' + MultiTap.getText().length + '/160</span>' +
              '</div>' +
              '<div class="composer-box">' + MultiTap.getDisplayHtml() + '</div>' +
              '<div style="font-size:10px;opacity:0.78;">0 = пробел, * = знаки, # = язык, C = стереть</div>' +
            '</div>';
        }
      },

      onKey: function (key) {
        if (this.view === "menu") {
          if (key === "up") this.cursor = (this.cursor + 2) % 3;
          else if (key === "down") this.cursor = (this.cursor + 1) % 3;
          else if (key === "ok" || key === "soft-left") {
            if (this.cursor === 0) {
              this.view = "pickRecipient";
              this.cursor = 0;
            } else if (this.cursor === 1) {
              this.view = "inbox";
              this.cursor = 0;
            } else {
              this.view = "sent";
              this.cursor = 0;
            }
          } else if (key === "soft-right") {
            return "exit";
          }
          return true;
        }

        if (this.view === "inbox" || this.view === "sent") {
          const list = this.view === "inbox" ? os.state.inbox : os.state.sent;
          if (key === "up" && list.length) this.cursor = (this.cursor + list.length - 1) % list.length;
          else if (key === "down" && list.length) this.cursor = (this.cursor + 1) % list.length;
          else if ((key === "ok" || key === "soft-left") && list.length) {
            this.boxType = this.view;
            this.activeMsg = list[this.cursor];
            if (this.view === "inbox") {
              this.activeMsg.read = true;
              os.savePersistent();
            }
            this.view = "read";
          } else if (key === "clear" && list.length) {
            list.splice(this.cursor, 1);
            this.cursor = Math.max(0, Math.min(this.cursor, list.length - 1));
            os.savePersistent();
            os.showToast("Сообщение удалено");
          } else if (key === "soft-right") {
            this.view = "menu";
            this.cursor = this.boxType === "sent" ? 2 : 1;
          }
          return true;
        }

        if (this.view === "read") {
          if (key === "soft-left" || key === "ok") {
            const name = this.activeMsg.sender || this.activeMsg.to;
            this.recipient = { name: name, phone: this.activeMsg.phone || "+79160000000" };
            this.openComposer("");
          } else if (key === "soft-right") {
            this.view = this.boxType;
          }
          return true;
        }

        if (this.view === "pickRecipient") {
          const list = os.state.contacts;
          if (key === "up" && list.length) this.cursor = (this.cursor + list.length - 1) % list.length;
          else if (key === "down" && list.length) this.cursor = (this.cursor + 1) % list.length;
          else if ((key === "ok" || key === "soft-left") && list.length) {
            this.recipient = list[this.cursor];
            this.openComposer("");
          } else if (key === "soft-right") {
            this.view = "menu";
            this.cursor = 0;
          }
          return true;
        }

        if (this.view === "compose") {
          if (MultiTap.handleKey(key)) return true;
          if (key === "soft-left" || key === "ok") {
            const body = MultiTap.getText().trim();
            if (!body) {
              os.showToast("Введите текст сообщения!");
              return true;
            }
            const target = this.recipient || { name: "Ваня (школа)", phone: "+79165550102" };
            const nowStr = os.getClockString();
            os.state.sent.unshift({
              to: target.name,
              phone: target.phone,
              text: body,
              time: nowStr
            });
            os.savePersistent();
            MultiTap.detach();
            this.view = "menu";
            this.cursor = 2;
            os.showToast("Сообщение отправлено!");

            // Simulated nostalgic reply after 3.5 seconds
            setTimeout(function () {
              const replies = [
                "Привет! Получил твою эсэмэску на Нокию :)",
                "Ого, ты с кнопочного пишешь? Круто!",
                "Ок, договорились! Буду после уроков в аське.",
                "Понял тебя! Как там рекорд в Змейке?"
              ];
              const replyText = replies[Math.floor(Math.random() * replies.length)];
              os.receiveIncomingSms(target.name, target.phone, replyText);
            }, 3500);
            return true;
          }
          if (key === "soft-right") {
            MultiTap.detach();
            this.view = "menu";
            this.cursor = 0;
            return true;
          }
          return true;
        }

        return false;
      }
    };

    // ---------------------------------------------------------
    // 2. КОНТАКТЫ
    // ---------------------------------------------------------
    const contactsApp = {
      id: "contacts",
      title: "Контакты",
      iconSvg: window.Symbian.getS60IconHtml("contacts"),
      view: "list", // list | detail | addName | addPhone
      cursor: 0,
      newName: "",

      onOpen: function () {
        this.view = "list";
        this.cursor = 0;
      },

      onClose: function () {
        MultiTap.detach();
      },

      getSoftkeys: function () {
        if (this.view === "list") return ["Функции", "", "Выход"];
        if (this.view === "detail") return ["Позвонить", "", "Назад"];
        if (this.view === "addName") return ["Далее", "Режим:#", "Отмена"];
        if (this.view === "addPhone") return ["Сохранить", "", "Назад"];
        return ["", "", "Назад"];
      },

      onOptions: function () {
        if (this.view !== "list") return null;
        const contact = os.state.contacts[this.cursor];
        const opts = [
          {
            label: "Добавить контакт",
            action: function () {
              contactsApp.view = "addName";
              MultiTap.reset("", { allowNewline: false, onChange: function () { os.render(); } });
            }
          }
        ];
        if (contact) {
          opts.unshift({
            label: "Написать SMS",
            action: function () {
              os.openApp("messages", { composeTo: contact });
            }
          });
          opts.unshift({
            label: "Позвонить",
            action: function () {
              os.startOutgoingCall(contact.phone, contact.name);
            }
          });
        }
        return opts;
      },

      render: function (el) {
        if (this.view === "list") {
          el.innerHTML =
            '<div class="app-header"><span>Контакты</span><span>' + os.state.contacts.length + '</span></div>' +
            '<div class="s60-list">' +
            os.state.contacts.map(function (c, idx) {
              return (
                '<div class="s60-list-item ' + (idx === this.cursor ? "selected" : "") + '">' +
                  '<div class="s60-item-main">' +
                    '<span class="s60-item-title">' + escapeHtml(c.name) + '</span>' +
                    '<span class="s60-item-sub">' + escapeHtml(c.phone) + '</span>' +
                  '</div><span>📞</span>' +
                '</div>'
              );
            }, this).join("") +
            '</div>';
          return;
        }

        if (this.view === "detail") {
          const c = os.state.contacts[this.cursor];
          if (!c) return;
          el.innerHTML =
            '<div class="app-header"><span>Карточка контакта</span></div>' +
            '<div class="s60-card">' +
              '<div style="font-size:15px;font-weight:700;margin-bottom:6px;">👤 ' + escapeHtml(c.name) + '</div>' +
              '<div><strong>Мобильный:</strong> ' + escapeHtml(c.phone) + '</div>' +
              '<div style="margin-top:10px;opacity:0.8;">Зелёная кнопка — позвонить.<br>ОК — написать SMS.</div>' +
            '</div>';
          return;
        }

        if (this.view === "addName" || this.view === "addPhone") {
          const isName = this.view === "addName";
          el.innerHTML =
            '<div class="app-header"><span>' + (isName ? "Имя контакта" : "Номер телефона") + '</span></div>' +
            '<div class="composer-wrap">' +
              '<div class="composer-meta"><span class="mode-badge">' + MultiTap.getModeLabel() + '</span></div>' +
              '<div class="composer-box">' + MultiTap.getDisplayHtml() + '</div>' +
            '</div>';
        }
      },

      onKey: function (key) {
        const list = os.state.contacts;
        if (this.view === "list") {
          if (key === "up" && list.length) this.cursor = (this.cursor + list.length - 1) % list.length;
          else if (key === "down" && list.length) this.cursor = (this.cursor + 1) % list.length;
          else if (key === "ok" && list.length) this.view = "detail";
          else if (key === "call" && list.length) os.startOutgoingCall(list[this.cursor].phone, list[this.cursor].name);
          else if (key === "soft-right") return "exit";
          return true;
        }

        if (this.view === "detail") {
          const c = list[this.cursor];
          if (key === "soft-left" || key === "call") {
            os.startOutgoingCall(c.phone, c.name);
          } else if (key === "ok") {
            os.openApp("messages", { composeTo: c });
          } else if (key === "soft-right") {
            this.view = "list";
          }
          return true;
        }

        if (this.view === "addName") {
          if (MultiTap.handleKey(key)) return true;
          if (key === "soft-left" || key === "ok") {
            const val = MultiTap.getText().trim();
            if (!val) {
              os.showToast("Введите имя");
              return true;
            }
            this.newName = val;
            this.view = "addPhone";
            MultiTap.reset("+7916", { modeIndex: 4, allowNewline: false, onChange: function () { os.render(); } });
          } else if (key === "soft-right") {
            MultiTap.detach();
            this.view = "list";
          }
          return true;
        }

        if (this.view === "addPhone") {
          if (MultiTap.handleKey(key)) return true;
          if (key === "soft-left" || key === "ok") {
            const phone = MultiTap.getText().trim();
            if (!phone) {
              os.showToast("Введите номер");
              return true;
            }
            os.state.contacts.push({ name: this.newName, phone: phone });
            os.savePersistent();
            MultiTap.detach();
            this.view = "list";
            this.cursor = os.state.contacts.length - 1;
            os.showToast("Контакт сохранён");
          } else if (key === "soft-right") {
            MultiTap.detach();
            this.view = "list";
          }
          return true;
        }

        return false;
      }
    };

    // ---------------------------------------------------------
    // 3. ЗМЕЙКА
    // ---------------------------------------------------------
    Snake.setRenderCallback(function () {
      if (os.isAppActive("snake")) os.render();
    });

    const snakeApp = {
      id: "snake",
      title: "Змейка",
      iconSvg: window.Symbian.getS60IconHtml("snake"),
      onOpen: function () { Snake.onOpen(); },
      onClose: function () { Snake.onClose(); },
      onBackground: function () { Snake.pauseIfRunning(); },
      getSoftkeys: function () { return Snake.getSoftkeys(); },
      render: function (el) { Snake.render(el); },
      onKey: function (key) { return Snake.onKey(key); }
    };

    // ---------------------------------------------------------
    // 4. КАМЕРА 2MP
    // ---------------------------------------------------------
    const cameraApp = {
      id: "camera",
      title: "Камера",
      iconSvg: window.Symbian.getS60IconHtml("camera"),
      sceneIdx: 0,
      zoom: 1,
      flashOn: true,
      tick: 0,
      animTimer: null,

      onOpen: function () {
        this.tick = 0;
        const self = this;
        if (this.animTimer) clearInterval(this.animTimer);
        this.animTimer = setInterval(function () {
          self.tick += 1;
          const canvas = document.getElementById("camera-canvas");
          if (canvas) drawRetroScene(canvas, self.sceneIdx, self.zoom, self.tick);
        }, 350);
      },

      onClose: function () {
        if (this.animTimer) {
          clearInterval(this.animTimer);
          this.animTimer = null;
        }
      },

      getSoftkeys: function () {
        return ["Снять", "Зум:↑↓", "Выход"];
      },

      render: function (el) {
        const scenes = ["Парк", "Кот", "Закат", "Космос"];
        el.innerHTML =
          '<div class="camera-wrap">' +
            '<canvas id="camera-canvas" class="camera-canvas" width="264" height="304"></canvas>' +
            '<div class="camera-hud">' +
              '<div class="camera-hud-top">' +
                '<span>📷 2.0 MP · ' + scenes[this.sceneIdx] + '</span>' +
                '<span>⚡ ' + (this.flashOn ? "Авто" : "Выкл") + '</span>' +
              '</div>' +
              '<div class="camera-reticle"></div>' +
              '<div class="camera-hud-bottom">' +
                '<span>◀ ▶ Сцена</span>' +
                '<span>Зум ' + this.zoom.toFixed(1) + 'x</span>' +
              '</div>' +
            '</div>' +
          '</div>';
        const canvas = document.getElementById("camera-canvas");
        if (canvas) drawRetroScene(canvas, this.sceneIdx, this.zoom, this.tick);
      },

      snapPhoto: function () {
        const canvas = document.getElementById("camera-canvas");
        if (!canvas) return;
        Sound.playShutter();
        if (this.flashOn) {
          const flash = document.getElementById("camera-flash");
          if (flash) {
            flash.classList.add("active");
            setTimeout(function () { flash.classList.remove("active"); }, 140);
          }
        }
        const dataUrl = canvas.toDataURL("image/png");
        const count = os.state.photos.length + 1;
        os.state.photos.unshift({
          id: "cam-" + Date.now(),
          title: "Фото_" + count + ".jpg",
          dataUrl: dataUrl,
          builtin: false
        });
        os.savePersistent();
        os.showToast("Снимок сохранён в Галерею!");
      },

      onKey: function (key) {
        if (key === "left") {
          this.sceneIdx = (this.sceneIdx + 3) % 4;
          return true;
        }
        if (key === "right") {
          this.sceneIdx = (this.sceneIdx + 1) % 4;
          return true;
        }
        if (key === "up") {
          this.zoom = Math.min(2.5, this.zoom + 0.5);
          return true;
        }
        if (key === "down") {
          this.zoom = Math.max(1, this.zoom - 0.5);
          return true;
        }
        if (key === "*") {
          this.flashOn = !this.flashOn;
          return true;
        }
        if (key === "ok" || key === "soft-left") {
          this.snapPhoto();
          return true;
        }
        if (key === "soft-right") {
          return "exit";
        }
        return false;
      }
    };

    // ---------------------------------------------------------
    // 5. ГАЛЕРЕЯ
    // ---------------------------------------------------------
    const galleryApp = {
      id: "gallery",
      title: "Галерея",
      iconSvg: window.Symbian.getS60IconHtml("gallery"),
      view: "grid", // grid | viewer
      cursor: 0,

      onOpen: function () {
        this.view = "grid";
        this.cursor = 0;
      },

      getSoftkeys: function () {
        if (this.view === "grid") return ["Открыть", "", "Выход"];
        return ["Функции", "", "Назад"];
      },

      onOptions: function () {
        const photo = os.state.photos[this.cursor];
        if (!photo) return null;
        const opts = [
          {
            label: "Сделать обоями",
            action: function () {
              os.state.wallpaper = photo.dataUrl;
              os.savePersistent();
              os.showToast("Обои обновлены!");
            }
          },
          {
            label: "Сбросить обои",
            action: function () {
              os.state.wallpaper = "";
              os.savePersistent();
              os.showToast("Стандартные обои");
            }
          }
        ];
        if (!photo.builtin) {
          opts.push({
            label: "Удалить снимок",
            action: function () {
              os.state.photos.splice(galleryApp.cursor, 1);
              galleryApp.cursor = Math.max(0, Math.min(galleryApp.cursor, os.state.photos.length - 1));
              galleryApp.view = "grid";
              os.savePersistent();
              os.showToast("Удалено");
            }
          });
        }
        return opts;
      },

      render: function (el) {
        const list = os.state.photos;
        if (this.view === "viewer" && list[this.cursor]) {
          const p = list[this.cursor];
          el.innerHTML =
            '<div class="app-header"><span>' + escapeHtml(p.title) + '</span><span>' + (this.cursor + 1) + '/' + list.length + '</span></div>' +
            '<div class="gallery-viewer">' +
              '<img src="' + p.dataUrl + '" alt="' + escapeHtml(p.title) + '" />' +
            '</div>';
          return;
        }

        el.innerHTML =
          '<div class="app-header"><span>Галерея</span><span>' + list.length + ' фото</span></div>' +
          '<div class="gallery-grid">' +
          list.map(function (p, idx) {
            return (
              '<div class="gallery-thumb ' + (idx === this.cursor ? "selected" : "") + '">' +
                '<img src="' + p.dataUrl + '" alt="' + escapeHtml(p.title) + '" />' +
                '<span>' + escapeHtml(p.title) + '</span>' +
              '</div>'
            );
          }, this).join("") +
          '</div>';
      },

      onKey: function (key) {
        const len = os.state.photos.length;
        if (!len) {
          if (key === "soft-right") return "exit";
          return true;
        }
        if (this.view === "grid") {
          if (key === "right") this.cursor = (this.cursor + 1) % len;
          else if (key === "left") this.cursor = (this.cursor + len - 1) % len;
          else if (key === "down") this.cursor = Math.min(len - 1, this.cursor + 2);
          else if (key === "up") this.cursor = Math.max(0, this.cursor - 2);
          else if (key === "ok" || key === "soft-left") this.view = "viewer";
          else if (key === "soft-right") return "exit";
          return true;
        }

        if (this.view === "viewer") {
          if (key === "right") this.cursor = (this.cursor + 1) % len;
          else if (key === "left") this.cursor = (this.cursor + len - 1) % len;
          else if (key === "soft-right") this.view = "grid";
          return true;
        }
        return false;
      }
    };

    // ---------------------------------------------------------
    // 6. МУЗЫКА / ПЛЕЕР
    // ---------------------------------------------------------
    const musicApp = {
      id: "music",
      title: "Музыка",
      iconSvg: window.Symbian.getS60IconHtml("music"),
      cursor: 0,
      playing: false,
      eqTimer: null,

      onOpen: function () {
        const tracks = Sound.getRingtoneNames();
        const idx = tracks.indexOf(os.state.ringtone);
        this.cursor = idx >= 0 ? idx : 0;
        this.playing = false;
      },

      onClose: function () {
        this.stopTrack();
      },

      stopTrack: function () {
        this.playing = false;
        Sound.stopRingtone();
        if (this.eqTimer) {
          clearInterval(this.eqTimer);
          this.eqTimer = null;
        }
      },

      playCurrent: function () {
        const tracks = Sound.getRingtoneNames();
        const name = tracks[this.cursor];
        this.playing = true;
        Sound.playRingtone(name, true);
        if (!this.eqTimer) {
          this.eqTimer = setInterval(function () {
            const bars = document.querySelectorAll(".eq-bar");
            bars.forEach(function (b) {
              b.style.height = (4 + Math.floor(Math.random() * 20)) + "px";
            });
          }, 150);
        }
      },

      getSoftkeys: function () {
        return ["Функции", this.playing ? "Пауза" : "Играть", "Выход"];
      },

      onOptions: function () {
        const tracks = Sound.getRingtoneNames();
        const name = tracks[this.cursor];
        return [
          {
            label: "Поставить на звонок",
            action: function () {
              os.state.ringtone = name;
              os.savePersistent();
              os.showToast("Мелодия звонка: " + name);
            }
          },
          {
            label: musicApp.playing ? "Остановить" : "Воспроизвести",
            action: function () {
              if (musicApp.playing) musicApp.stopTrack();
              else musicApp.playCurrent();
            }
          }
        ];
      },

      render: function (el) {
        const tracks = Sound.getRingtoneNames();
        const current = tracks[this.cursor];
        el.innerHTML =
          '<div class="music-player-top">' +
            '<div style="font-size:10px;opacity:0.8;">Проигрыватель S60</div>' +
            '<div style="font-size:13px;font-weight:700;margin-top:2px;">🎵 ' + escapeHtml(current) + '</div>' +
            '<div style="font-size:10px;margin-top:2px;">' + (this.playing ? "▶ Воспроизведение..." : "❚❚ Пауза (нажмите ОК)") + '</div>' +
            '<div class="eq-bars">' +
              '<div class="eq-bar"></div><div class="eq-bar"></div><div class="eq-bar"></div>' +
              '<div class="eq-bar"></div><div class="eq-bar"></div><div class="eq-bar"></div>' +
              '<div class="eq-bar"></div><div class="eq-bar"></div>' +
            '</div>' +
          '</div>' +
          '<div class="s60-list">' +
          tracks.map(function (t, idx) {
            const isRing = t === os.state.ringtone ? " 🔔" : "";
            return (
              '<div class="s60-list-item ' + (idx === this.cursor ? "selected" : "") + '">' +
                '<span class="s60-item-title">' + (idx + 1) + '. ' + escapeHtml(t) + isRing + '</span>' +
                '<span>' + (idx === this.cursor && this.playing ? "▶" : "♪") + '</span>' +
              '</div>'
            );
          }, this).join("") +
          '</div>';
      },

      onKey: function (key) {
        const tracks = Sound.getRingtoneNames();
        if (key === "up") {
          this.cursor = (this.cursor + tracks.length - 1) % tracks.length;
          if (this.playing) this.playCurrent();
          return true;
        }
        if (key === "down") {
          this.cursor = (this.cursor + 1) % tracks.length;
          if (this.playing) this.playCurrent();
          return true;
        }
        if (key === "ok") {
          if (this.playing) this.stopTrack();
          else this.playCurrent();
          return true;
        }
        if (key === "soft-right") {
          this.stopTrack();
          return "exit";
        }
        return false;
      }
    };

    // ---------------------------------------------------------
    // 7. ЧАСЫ / СЕКУНДОМЕР / БУДИЛЬНИК
    // ---------------------------------------------------------
    const clockApp = {
      id: "clock",
      title: "Часы",
      iconSvg: window.Symbian.getS60IconHtml("clock"),
      tab: 0, // 0: clock | 1: stopwatch | 2: alarm
      swRunning: false,
      swMs: 0,
      swLastTick: 0,
      uiTimer: null,
      alarmArmed: false,
      alarmCountdown: 0,

      onOpen: function () {
        const self = this;
        if (this.uiTimer) clearInterval(this.uiTimer);
        this.uiTimer = setInterval(function () {
          if (self.swRunning) {
            const now = Date.now();
            self.swMs += now - self.swLastTick;
            self.swLastTick = now;
          }
          if (os.isAppActive("clock")) os.render();
        }, 120);
      },

      onClose: function () {
        if (this.uiTimer) {
          clearInterval(this.uiTimer);
          this.uiTimer = null;
        }
      },

      getSoftkeys: function () {
        if (this.tab === 1) return [this.swRunning ? "Стоп" : "Старт", "◀ ▶", "Выход"];
        if (this.tab === 2) return ["Тест 5с", "◀ ▶", "Выход"];
        return ["", "◀ ▶", "Выход"];
      },

      render: function (el) {
        const tabs = ["Часы", "Секундомер", "Будильник"];
        const header =
          '<div class="app-header"><span>' + tabs[this.tab] + '</span><span>◀ ' + (this.tab + 1) + '/3 ▶</span></div>';

        if (this.tab === 0) {
          const now = new Date();
          const hhmmss = now.toLocaleTimeString("ru-RU");
          const dateStr = now.toLocaleDateString("ru-RU", { weekday: "long", day: "numeric", month: "long" });
          el.innerHTML = header +
            '<div class="s60-card" style="display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;">' +
              '<div style="font-size:32px;font-weight:700;font-variant-numeric:tabular-nums;">' + hhmmss + '</div>' +
              '<div style="margin-top:8px;font-size:12px;text-transform:capitalize;">' + dateStr + '</div>' +
              '<div style="margin-top:14px;font-size:10px;opacity:0.75;">Влево/Вправо — Секундомер и Будильник</div>' +
            '</div>';
          return;
        }

        if (this.tab === 1) {
          const tenths = Math.floor(this.swMs / 100) % 10;
          const totalSec = Math.floor(this.swMs / 1000);
          const mins = String(Math.floor(totalSec / 60)).padStart(2, "0");
          const secs = String(totalSec % 60).padStart(2, "0");
          el.innerHTML = header +
            '<div class="s60-card" style="display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;">' +
              '<div style="font-size:32px;font-weight:700;font-variant-numeric:tabular-nums;">' + mins + ':' + secs + '.' + tenths + '</div>' +
              '<div style="margin-top:12px;font-size:11px;">ОК / Левая: ' + (this.swRunning ? "Стоп" : "Старт") + '<br>Клавиша C: Сброс</div>' +
            '</div>';
          return;
        }

        el.innerHTML = header +
          '<div class="s60-card" style="display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;">' +
            '<div style="font-size:30px;">⏰</div>' +
            '<div style="font-size:14px;font-weight:700;margin:6px 0;">07:30 — В школу!</div>' +
            '<div style="font-size:11px;">' + (this.alarmArmed ? "Звонок через " + this.alarmCountdown + " сек..." : "Нажмите ОК или «Тест 5с», чтобы проверить звонок будильника") + '</div>' +
          '</div>';
      },

      triggerAlarmTest: function () {
        if (this.alarmArmed) return;
        this.alarmArmed = true;
        this.alarmCountdown = 5;
        const self = this;
        const t = setInterval(function () {
          self.alarmCountdown -= 1;
          if (self.alarmCountdown <= 0) {
            clearInterval(t);
            self.alarmArmed = false;
            Sound.playAlarm();
            os.vibrate(900);
            os.showDialog("⏰ Будильник", "Пора вставать! Доброе утро 2006!");
          } else if (os.isAppActive("clock")) {
            os.render();
          }
        }, 1000);
      },

      onKey: function (key) {
        if (key === "left") {
          this.tab = (this.tab + 2) % 3;
          return true;
        }
        if (key === "right") {
          this.tab = (this.tab + 1) % 3;
          return true;
        }
        if (this.tab === 1) {
          if (key === "ok" || key === "soft-left") {
            if (this.swRunning) {
              this.swRunning = false;
            } else {
              this.swRunning = true;
              this.swLastTick = Date.now();
            }
            return true;
          }
          if (key === "clear") {
            this.swRunning = false;
            this.swMs = 0;
            return true;
          }
        }
        if (this.tab === 2 && (key === "ok" || key === "soft-left")) {
          this.triggerAlarmTest();
          return true;
        }
        if (key === "soft-right") return "exit";
        return false;
      }
    };

    // ---------------------------------------------------------
    // 8. КАЛЬКУЛЯТОР
    // ---------------------------------------------------------
    const calcApp = {
      id: "calculator",
      title: "Калькулятор",
      iconSvg: window.Symbian.getS60IconHtml("calculator"),
      ops: ["+", "-", "×", "÷", ".", "="],
      opIdx: 0,
      current: "0",
      prev: null,
      pendingOp: null,
      freshEntry: true,

      onOpen: function () {
        this.current = "0";
        this.prev = null;
        this.pendingOp = null;
        this.freshEntry = true;
        this.opIdx = 0;
      },

      getSoftkeys: function () {
        return ["Ввести", "C: Сброс", "Выход"];
      },

      compute: function (a, op, b) {
        if (op === "+") return a + b;
        if (op === "-") return a - b;
        if (op === "×") return a * b;
        if (op === "÷") return b === 0 ? "Ошибка" : a / b;
        return b;
      },

      render: function (el) {
        const expr = this.prev !== null && this.pendingOp ? (this.prev + " " + this.pendingOp) : "";
        el.innerHTML =
          '<div class="app-header"><span>Калькулятор</span><span>0-9 + C</span></div>' +
          '<div class="calc-wrap">' +
            '<div class="calc-display">' +
              '<div class="calc-expr">' + expr + '</div>' +
              '<div class="calc-val">' + escapeHtml(this.current) + '</div>' +
            '</div>' +
            '<div class="calc-ops">' +
            this.ops.map(function (op, idx) {
              return '<div class="calc-op-btn ' + (idx === this.opIdx ? "selected" : "") + '">' + op + '</div>';
            }, this).join("") +
            '</div>' +
            '<div style="font-size:10px;opacity:0.75;text-align:center;">Цифры 0-9 для ввода, джойстик + ОК для знака</div>' +
          '</div>';
      },

      onKey: function (key) {
        if (/^[0-9]$/.test(key)) {
          if (this.current === "Ошибка" || this.freshEntry) {
            this.current = key;
            this.freshEntry = false;
          } else if (this.current.length < 12) {
            this.current = this.current === "0" ? key : (this.current + key);
          }
          return true;
        }
        if (key === "clear") {
          if (this.current.length > 1 && !this.freshEntry) {
            this.current = this.current.slice(0, -1);
          } else {
            this.current = "0";
            this.prev = null;
            this.pendingOp = null;
            this.freshEntry = true;
          }
          return true;
        }
        if (key === "left") { this.opIdx = (this.opIdx + 5) % 6; return true; }
        if (key === "right") { this.opIdx = (this.opIdx + 1) % 6; return true; }
        if (key === "up") { this.opIdx = (this.opIdx + 3) % 6; return true; }
        if (key === "down") { this.opIdx = (this.opIdx + 3) % 6; return true; }
        if (key === "ok" || key === "soft-left") {
          const chosen = this.ops[this.opIdx];
          if (chosen === ".") {
            if (this.freshEntry) {
              this.current = "0.";
              this.freshEntry = false;
            } else if (this.current.indexOf(".") === -1) {
              this.current += ".";
            }
            return true;
          }
          const num = parseFloat(this.current);
          if (isNaN(num)) {
            this.current = "0";
            return true;
          }
          if (chosen === "=") {
            if (this.prev !== null && this.pendingOp) {
              const res = this.compute(this.prev, this.pendingOp, num);
              this.current = typeof res === "number" ? String(Math.round(res * 1e7) / 1e7) : res;
              this.prev = null;
              this.pendingOp = null;
              this.freshEntry = true;
            }
          } else {
            if (this.prev !== null && this.pendingOp && !this.freshEntry) {
              const res = this.compute(this.prev, this.pendingOp, num);
              this.current = typeof res === "number" ? String(Math.round(res * 1e7) / 1e7) : res;
              this.prev = typeof res === "number" ? res : null;
            } else {
              this.prev = num;
            }
            this.pendingOp = chosen;
            this.freshEntry = true;
          }
          return true;
        }
        if (key === "soft-right") return "exit";
        return false;
      }
    };

    // ---------------------------------------------------------
    // 9. ЗАМЕТКИ
    // ---------------------------------------------------------
    const notesApp = {
      id: "notes",
      title: "Заметки",
      iconSvg: window.Symbian.getS60IconHtml("notes"),
      view: "list", // list | read | edit
      cursor: 0,

      onOpen: function () {
        this.view = "list";
        this.cursor = 0;
      },

      onClose: function () {
        MultiTap.detach();
      },

      getSoftkeys: function () {
        if (this.view === "list") return ["Функции", "", "Выход"];
        if (this.view === "read") return ["Править", "", "Назад"];
        return ["Сохранить", "Режим:#", "Отмена"];
      },

      onOptions: function () {
        if (this.view !== "list") return null;
        const opts = [
          {
            label: "Новая заметка",
            action: function () {
              notesApp.cursor = -1;
              notesApp.view = "edit";
              MultiTap.reset("", { onChange: function () { os.render(); } });
            }
          }
        ];
        if (os.state.notes.length) {
          opts.push({
            label: "Удалить заметку",
            action: function () {
              os.state.notes.splice(notesApp.cursor, 1);
              notesApp.cursor = Math.max(0, Math.min(notesApp.cursor, os.state.notes.length - 1));
              os.savePersistent();
              os.showToast("Заметка удалена");
            }
          });
        }
        return opts;
      },

      render: function (el) {
        if (this.view === "list") {
          el.innerHTML =
            '<div class="app-header"><span>Заметки</span><span>' + os.state.notes.length + '</span></div>' +
            '<div class="s60-list">' +
            (os.state.notes.length
              ? os.state.notes.map(function (n, idx) {
                  return (
                    '<div class="s60-list-item ' + (idx === this.cursor ? "selected" : "") + '">' +
                      '<div class="s60-item-main">' +
                        '<span class="s60-item-title">' + escapeHtml(n.text.split("\n")[0]) + '</span>' +
                        '<span class="s60-item-sub">' + escapeHtml(n.date) + '</span>' +
                      '</div>' +
                    '</div>'
                  );
                }, this).join("")
              : '<div class="s60-card" style="text-align:center;">Нет заметок. Нажмите Функции → Новая заметка</div>') +
            '</div>';
          return;
        }

        if (this.view === "read") {
          const n = os.state.notes[this.cursor];
          el.innerHTML =
            '<div class="app-header"><span>Заметка</span><span>' + escapeHtml(n ? n.date : "") + '</span></div>' +
            '<div class="s60-card">' + escapeHtml(n ? n.text : "") + '</div>';
          return;
        }

        el.innerHTML =
          '<div class="app-header"><span>Текст заметки</span></div>' +
          '<div class="composer-wrap">' +
            '<div class="composer-meta"><span class="mode-badge">' + MultiTap.getModeLabel() + '</span></div>' +
            '<div class="composer-box">' + MultiTap.getDisplayHtml() + '</div>' +
          '</div>';
      },

      onKey: function (key) {
        const list = os.state.notes;
        if (this.view === "list") {
          if (key === "up" && list.length) this.cursor = (this.cursor + list.length - 1) % list.length;
          else if (key === "down" && list.length) this.cursor = (this.cursor + 1) % list.length;
          else if (key === "ok" && list.length) this.view = "read";
          else if (key === "soft-right") return "exit";
          return true;
        }
        if (this.view === "read") {
          if (key === "soft-left" || key === "ok") {
            const n = list[this.cursor];
            this.view = "edit";
            MultiTap.reset(n ? n.text : "", { onChange: function () { os.render(); } });
          } else if (key === "soft-right") {
            this.view = "list";
          }
          return true;
        }
        if (this.view === "edit") {
          if (MultiTap.handleKey(key)) return true;
          if (key === "soft-left" || key === "ok") {
            const txt = MultiTap.getText().trim();
            if (!txt) {
              os.showToast("Пустая заметка");
              return true;
            }
            const now = new Date().toLocaleDateString("ru-RU");
            if (this.cursor >= 0 && list[this.cursor]) {
              list[this.cursor].text = txt;
              list[this.cursor].date = now;
            } else {
              list.unshift({ text: txt, date: now });
              this.cursor = 0;
            }
            os.savePersistent();
            MultiTap.detach();
            this.view = "list";
            os.showToast("Сохранено");
          } else if (key === "soft-right") {
            MultiTap.detach();
            this.view = "list";
            this.cursor = Math.max(0, this.cursor);
          }
          return true;
        }
        return false;
      }
    };

    // ---------------------------------------------------------
    // 10. ПРОФИЛИ
    // ---------------------------------------------------------
    const profilesApp = {
      id: "profiles",
      title: "Профили",
      iconSvg: window.Symbian.getS60IconHtml("profiles"),
      items: [
        { id: "Обычный", desc: "Стандартный звонок и вибро" },
        { id: "Без звука", desc: "Только вибросигнал, без звуков" },
        { id: "На улице", desc: "Громкий звонок для улицы" },
        { id: "Встреча", desc: "Тихий короткий сигнал" }
      ],
      cursor: 0,

      onOpen: function () {
        const idx = this.items.findIndex(function (p) { return p.id === os.state.profile; });
        this.cursor = idx >= 0 ? idx : 0;
      },

      getSoftkeys: function () {
        return ["Активир.", "", "Выход"];
      },

      render: function (el) {
        el.innerHTML =
          '<div class="app-header"><span>Профили</span><span># тихо</span></div>' +
          '<div class="s60-list">' +
          this.items.map(function (p, idx) {
            const active = p.id === os.state.profile ? " ✓" : "";
            return (
              '<div class="s60-list-item ' + (idx === this.cursor ? "selected" : "") + '">' +
                '<div class="s60-item-main">' +
                  '<span class="s60-item-title">' + p.id + active + '</span>' +
                  '<span class="s60-item-sub">' + p.desc + '</span>' +
                '</div>' +
              '</div>'
            );
          }, this).join("") +
          '</div>';
      },

      onKey: function (key) {
        if (key === "up") { this.cursor = (this.cursor + 3) % 4; return true; }
        if (key === "down") { this.cursor = (this.cursor + 1) % 4; return true; }
        if (key === "ok" || key === "soft-left") {
          const chosen = this.items[this.cursor].id;
          os.setProfile(chosen);
          os.showToast("Режим: " + chosen);
          return true;
        }
        if (key === "soft-right") return "exit";
        return false;
      }
    };

    // ---------------------------------------------------------
    // 11. ИНТЕРНЕТ (WAP 2.0 / GPRS)
    // ---------------------------------------------------------
    const browserApp = {
      id: "browser",
      title: "Интернет",
      iconSvg: window.Symbian.getS60IconHtml("browser"),
      pageId: "home",
      cursor: 0,
      loading: false,
      pages: {
        home: {
          title: "wap.nokia-club.ru",
          text: "Добро пожаловать в мобильный WAP 2.0 браузер через GPRS!",
          links: [
            { to: "news", label: "📰 Новости 2006 года" },
            { to: "weather", label: "🌤 Погода сегодня" },
            { to: "tips", label: "📱 Секреты Nokia S60" },
            { to: "about", label: "ℹ О системе Symbian" }
          ]
        },
        news: {
          title: "Новости 2006",
          text: "• Nokia N73 с камерой 3.2 МП стал хитом сезона!\n• На форумах делятся новыми играми .sis и темами.\n• СМС теперь стоит всего 1 рубль!",
          links: [{ to: "home", label: "← На главную WAP" }]
        },
        weather: {
          title: "Погода GPRS",
          text: "Москва: +18°C, переменная облачность.\nОтличный день, чтобы погулять во дворе и поиграть в Змейку!",
          links: [{ to: "home", label: "← На главную WAP" }]
        },
        tips: {
          title: "Секреты Nokia",
          text: "• *#0000# — узнать версию прошивки.\n• *#06# — показать серийный IMEI.\n• Удерживайте # — режим «Без звука».\n• Удерживайте Меню — список запущенных программ!",
          links: [{ to: "home", label: "← На главную WAP" }]
        },
        about: {
          title: "Symbian OS v9.1",
          text: "S60 3rd Edition — легендарная система с настоящей многозадачностью на кнопочных смартфонах Nokia.",
          links: [{ to: "home", label: "← На главную WAP" }]
        }
      },

      onOpen: function () {
        this.navigate("home");
      },

      navigate: function (id) {
        this.loading = true;
        this.cursor = 0;
        const self = this;
        setTimeout(function () {
          self.loading = false;
          self.pageId = id;
          if (os.isAppActive("browser")) os.render();
        }, 650);
      },

      getSoftkeys: function () {
        return ["Открыть", "", this.pageId === "home" ? "Выход" : "Назад"];
      },

      render: function (el) {
        if (this.loading) {
          el.innerHTML =
            '<div class="app-header"><span>GPRS Подключение...</span><span>3G</span></div>' +
            '<div class="s60-card" style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;text-align:center;">' +
              '<div>🌐 Загрузка WAP-страницы...</div>' +
              '<div style="width:160px;height:10px;border:1px solid #1864c4;border-radius:5px;overflow:hidden;">' +
                '<div style="width:65%;height:100%;background:#2b86f5;"></div>' +
              '</div>' +
            '</div>';
          return;
        }
        const page = this.pages[this.pageId];
        el.innerHTML =
          '<div class="app-header"><span>' + escapeHtml(page.title) + '</span><span>GPRS</span></div>' +
          '<div class="wap-page">' +
            '<div class="wap-banner">WAP 2.0 · ' + escapeHtml(page.title) + '</div>' +
            '<div style="font-size:11px;white-space:pre-line;line-height:1.4;">' + escapeHtml(page.text) + '</div>' +
            page.links.map(function (lnk, idx) {
              return '<div class="wap-link ' + (idx === this.cursor ? "selected" : "") + '">' + lnk.label + '</div>';
            }, this).join("") +
          '</div>';
      },

      onKey: function (key) {
        if (this.loading) return true;
        const page = this.pages[this.pageId];
        if (key === "up" && page.links.length) this.cursor = (this.cursor + page.links.length - 1) % page.links.length;
        else if (key === "down" && page.links.length) this.cursor = (this.cursor + 1) % page.links.length;
        else if ((key === "ok" || key === "soft-left") && page.links[this.cursor]) {
          this.navigate(page.links[this.cursor].to);
        } else if (key === "soft-right") {
          if (this.pageId !== "home") this.navigate("home");
          else return "exit";
        }
        return true;
      }
    };

    // ---------------------------------------------------------
    // 12. НАСТРОЙКИ
    // ---------------------------------------------------------
    const settingsApp = {
      id: "settings",
      title: "Настройки",
      iconSvg: window.Symbian.getS60IconHtml("settings"),
      cursor: 0,
      themes: [
        { id: "theme-olive", label: "Олива S60" },
        { id: "theme-silver", label: "Серебро S60" },
        { id: "theme-sand", label: "Песок S60" },
        { id: "theme-blue", label: "Синяя S60" }
      ],
      operators: ["MTS RUS", "Beeline", "MEGAFON", "NOKIA"],

      onOpen: function () {
        this.cursor = 0;
      },

      getSoftkeys: function () {
        return ["Изменить", "", "Выход"];
      },

      render: function (el) {
        const themeObj = this.themes.find(function (t) { return t.id === os.state.theme; }) || this.themes[0];
        const pixLabels = { "pixel-240": "Nokia 240p (пикс.)", "pixel-176": "Ретро 176p (крупно)", "pixel-off": "Сглаженный" };
        const rows = [
          { title: "Тема оформления", val: themeObj.label },
          { title: "Матрица экрана", val: pixLabels[os.state.pixelMode] || "Nokia 240p" },
          { title: "Оператор сети", val: os.state.operator },
          { title: "Звуки клавиш", val: Sound.isKeypadTones() ? "Вкл" : "Выкл" },
          { title: "Вибросигнал", val: os.state.vibration ? "Вкл" : "Выкл" },
          { title: "О телефоне (*#0000#)", val: "Symbian S60v3" },
          { title: "Перезагрузить", val: "Вкл/Выкл" }
        ];

        el.innerHTML =
          '<div class="app-header"><span>Настройки</span><span>S60</span></div>' +
          '<div class="s60-list">' +
          rows.map(function (r, idx) {
            return (
              '<div class="s60-list-item ' + (idx === this.cursor ? "selected" : "") + '">' +
                '<div class="s60-item-main">' +
                  '<span class="s60-item-title">' + r.title + '</span>' +
                  '<span class="s60-item-sub">' + r.val + '</span>' +
                '</div><span>›</span>' +
              '</div>'
            );
          }, this).join("") +
          '</div>';
      },

      onKey: function (key) {
        if (key === "up") { this.cursor = (this.cursor + 6) % 7; return true; }
        if (key === "down") { this.cursor = (this.cursor + 1) % 7; return true; }
        if (key === "ok" || key === "soft-left") {
          if (this.cursor === 0) {
            const idx = this.themes.findIndex(function (t) { return t.id === os.state.theme; });
            const next = this.themes[(idx + 1) % this.themes.length];
            os.setTheme(next.id);
            os.showToast("Тема: " + next.label);
          } else if (this.cursor === 1) {
            os.cyclePixelMode();
          } else if (this.cursor === 2) {
            const idx = this.operators.indexOf(os.state.operator);
            os.state.operator = this.operators[(idx + 1) % this.operators.length];
            os.savePersistent();
            os.updateStatusBar();
          } else if (this.cursor === 3) {
            const nextVal = !Sound.isKeypadTones();
            Sound.setKeypadTones(nextVal);
            os.state.keypadTones = nextVal;
            os.savePersistent();
          } else if (this.cursor === 4) {
            os.state.vibration = !os.state.vibration;
            os.savePersistent();
            if (os.state.vibration) os.vibrate(200);
          } else if (this.cursor === 5) {
            os.showFirmwareInfo();
          } else if (this.cursor === 6) {
            os.reboot();
          }
          return true;
        }
        if (key === "soft-right") return "exit";
        return false;
      }
    };

    const list = [
      messagesApp,
      contactsApp,
      snakeApp,
      cameraApp,
      galleryApp,
      musicApp,
      clockApp,
      calcApp,
      notesApp,
      profilesApp,
      browserApp,
      settingsApp
    ];

    const byId = {};
    list.forEach(function (a) { byId[a.id] = a; });

    return {
      list: list,
      byId: byId,
      makePresetGalleryImages: makePresetGalleryImages
    };
  };
})();
