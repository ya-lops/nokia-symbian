(function () {
  window.Symbian = window.Symbian || {};

  const MODES = [
    { id: "ru_lower", label: "абв" },
    { id: "ru_upper", label: "АБВ" },
    { id: "en_lower", label: "abc" },
    { id: "en_upper", label: "ABC" },
    { id: "num", label: "123" }
  ];

  const MAPS = {
    ru_lower: {
      "1": [".", ",", "!", "?", "-", ":", "1"],
      "2": ["а", "б", "в", "г", "2"],
      "3": ["д", "е", "ё", "ж", "з", "3"],
      "4": ["и", "й", "к", "л", "4"],
      "5": ["м", "н", "о", "п", "5"],
      "6": ["р", "с", "т", "у", "6"],
      "7": ["ф", "х", "ц", "ч", "7"],
      "8": ["ш", "щ", "ъ", "ы", "8"],
      "9": ["ь", "э", "ю", "я", "9"],
      "0": [" ", "0", "\n"],
      "*": [".", ",", "!", "?", ":", ";", ")", "(", "+", "-", "*"]
    },
    en_lower: {
      "1": [".", ",", "!", "?", "-", ":", "1"],
      "2": ["a", "b", "c", "2"],
      "3": ["d", "e", "f", "3"],
      "4": ["g", "h", "i", "4"],
      "5": ["j", "k", "l", "5"],
      "6": ["m", "n", "o", "6"],
      "7": ["p", "q", "r", "s", "7"],
      "8": ["t", "u", "v", "8"],
      "9": ["w", "x", "y", "z", "9"],
      "0": [" ", "0", "\n"],
      "*": [".", ",", "!", "?", ":", ";", ")", "(", "+", "-", "*"]
    }
  };

  function escapeHtml(str) {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function createController() {
    let text = "";
    let modeIndex = 0; // default ru_lower
    let activeKey = null;
    let cycleIndex = 0;
    let commitTimer = null;
    let onChange = null;
    let allowNewline = true;

    function notify() {
      if (typeof onChange === "function") {
        onChange();
      }
    }

    function getMapForCurrentMode() {
      const modeId = MODES[modeIndex].id;
      if (modeId === "ru_lower") return MAPS.ru_lower;
      if (modeId === "ru_upper") return MAPS.ru_lower;
      if (modeId === "en_lower") return MAPS.en_lower;
      if (modeId === "en_upper") return MAPS.en_lower;
      return null;
    }

    function transformChar(ch) {
      const modeId = MODES[modeIndex].id;
      if (modeId === "ru_upper" || modeId === "en_upper") {
        return ch.toUpperCase();
      }
      return ch;
    }

    function commitPending(silent) {
      if (commitTimer) {
        clearTimeout(commitTimer);
        commitTimer = null;
      }
      if (activeKey !== null) {
        const map = getMapForCurrentMode();
        if (map && map[activeKey]) {
          const chars = map[activeKey];
          let ch = chars[cycleIndex % chars.length];
          if (ch === "\n" && !allowNewline) ch = " ";
          text += transformChar(ch);
        }
        activeKey = null;
        cycleIndex = 0;
        if (!silent) notify();
      }
    }

    function getPendingChar() {
      if (activeKey === null) return "";
      const map = getMapForCurrentMode();
      if (!map || !map[activeKey]) return "";
      const chars = map[activeKey];
      let ch = chars[cycleIndex % chars.length];
      if (ch === "\n" && !allowNewline) ch = " ";
      return transformChar(ch);
    }

    function scheduleCommit() {
      if (commitTimer) clearTimeout(commitTimer);
      commitTimer = setTimeout(function () {
        commitPending(false);
      }, 850);
    }

    return {
      reset: function (initialText, options) {
        if (commitTimer) clearTimeout(commitTimer);
        commitTimer = null;
        activeKey = null;
        cycleIndex = 0;
        text = initialText || "";
        const opts = options || {};
        onChange = opts.onChange || null;
        allowNewline = opts.allowNewline !== false;
        modeIndex = typeof opts.modeIndex === "number" ? opts.modeIndex : 0;
      },

      detach: function () {
        commitPending(true);
        onChange = null;
      },

      setText: function (val) {
        commitPending(true);
        text = val || "";
        notify();
      },

      getText: function () {
        return text + getPendingChar();
      },

      getModeLabel: function () {
        return MODES[modeIndex].label;
      },

      cycleMode: function () {
        commitPending(true);
        modeIndex = (modeIndex + 1) % MODES.length;
        notify();
      },

      handleKey: function (key) {
        if (key === "#") {
          this.cycleMode();
          return true;
        }

        if (key === "clear") {
          if (activeKey !== null) {
            if (commitTimer) clearTimeout(commitTimer);
            commitTimer = null;
            activeKey = null;
            cycleIndex = 0;
            notify();
            return true;
          }
          if (text.length > 0) {
            text = text.slice(0, -1);
            notify();
            return true;
          }
          return false;
        }

        const modeId = MODES[modeIndex].id;
        if (modeId === "num") {
          if (/^[0-9*]$/.test(key)) {
            commitPending(true);
            text += key;
            notify();
            return true;
          }
          return false;
        }

        const map = getMapForCurrentMode();
        if (!map || !map[key]) return false;

        if (activeKey === key) {
          cycleIndex = (cycleIndex + 1) % map[key].length;
        } else {
          commitPending(true);
          activeKey = key;
          cycleIndex = 0;
        }

        scheduleCommit();
        notify();
        return true;
      },

      getDisplayHtml: function () {
        const committed = escapeHtml(text);
        const pending = getPendingChar();
        if (pending) {
          const shown = pending === "\n" ? "↵" : (pending === " " ? "␣" : escapeHtml(pending));
          return committed + '<span class="pending-char">' + shown + '</span><span class="cursor-caret"></span>';
        }
        return committed + '<span class="cursor-caret"></span>';
      }
    };
  }

  window.Symbian.MultiTap = createController();
})();
