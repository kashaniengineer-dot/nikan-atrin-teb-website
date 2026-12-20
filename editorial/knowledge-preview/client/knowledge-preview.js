/* Private offline Knowledge Center preview — local article search only.
   Classic script (no modules, no network) so it also works from file://.
   All UI text is written with DOM text APIs; no HTML is injected. */
(function () {
  "use strict";

  function normalize(value) {
    var text = String(value === null || value === undefined ? "" : value).toLowerCase();
    var persian = "۰۱۲۳۴۵۶۷۸۹";
    var arabic = "٠١٢٣٤٥٦٧٨٩";
    var out = "";
    for (var i = 0; i < text.length; i += 1) {
      var ch = text.charAt(i);
      var p = persian.indexOf(ch);
      if (p !== -1) {
        out += String(p);
        continue;
      }
      var a = arabic.indexOf(ch);
      if (a !== -1) {
        out += String(a);
        continue;
      }
      out += ch;
    }
    return out
      .replace(/[\u064a\u0649]/g, "\u06cc")
      .replace(/\u0643/g, "\u06a9")
      .replace(/[\u0623\u0625\u0622]/g, "\u0627")
      .replace(/[\u064b-\u065f\u0670\u0640\u200c\u200f\u200e]/g, " ")
      .replace(/[\u060c\u061b\u061f.,;:!?()[\]{}"']/g, " ")
      .replace(/\s+/g, " ")
      .replace(/^\s+|\s+$/g, "");
  }

  function formatStatus(template, shown, total, query) {
    return String(template || "")
      .split("{shown}")
      .join(String(shown))
      .split("{total}")
      .join(String(total))
      .split("{query}")
      .join(query || "");
  }

  function initSearch(root) {
    var input = root.querySelector("[data-search-input]");
    var clearButton = root.querySelector("[data-search-clear]");
    var status = root.querySelector("[data-search-status]");
    var empty = root.querySelector("[data-search-empty]");
    var filterButtons = root.querySelectorAll("[data-topic-filter]");
    var list = document.querySelector("[data-article-list]");
    if (!input || !list) return;
    var items = list.querySelectorAll("[data-article-item]");
    var total = items.length;
    var activeTopic = "all";

    var index = [];
    for (var i = 0; i < items.length; i += 1) {
      index.push({
        element: items[i],
        text: normalize(items[i].getAttribute("data-search") || items[i].textContent || ""),
        topics: (items[i].getAttribute("data-topics") || "").split(/\s+/),
      });
    }

    function apply() {
      var rawQuery = String(input.value || "");
      var query = normalize(rawQuery);
      var tokens = query ? query.split(" ") : [];
      var shown = 0;
      for (var j = 0; j < index.length; j += 1) {
        var entry = index[j];
        var topicOk = activeTopic === "all" || entry.topics.indexOf(activeTopic) !== -1;
        var queryOk = true;
        for (var k = 0; k < tokens.length; k += 1) {
          if (entry.text.indexOf(tokens[k]) === -1) {
            queryOk = false;
            break;
          }
        }
        var visible = topicOk && queryOk;
        entry.element.hidden = !visible;
        if (visible) shown += 1;
      }
      if (status) {
        var template = status.getAttribute("data-status-template") || "";
        status.textContent = formatStatus(template, shown, total, rawQuery.trim());
      }
      if (empty) empty.hidden = shown !== 0;
      if (clearButton) clearButton.hidden = rawQuery.length === 0;
    }

    for (var b = 0; b < filterButtons.length; b += 1) {
      filterButtons[b].addEventListener("click", function (event) {
        var button = event.currentTarget;
        activeTopic = button.getAttribute("data-topic-filter") || "all";
        for (var j = 0; j < filterButtons.length; j += 1) {
          var isActive = filterButtons[j] === button;
          filterButtons[j].setAttribute("aria-pressed", isActive ? "true" : "false");
          if (isActive) filterButtons[j].classList.add("is-active");
          else filterButtons[j].classList.remove("is-active");
        }
        apply();
      });
    }

    input.addEventListener("input", apply);
    input.addEventListener("search", apply);
    input.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && input.value) {
        input.value = "";
        apply();
      }
    });

    if (clearButton) {
      clearButton.addEventListener("click", function () {
        input.value = "";
        apply();
        input.focus();
      });
    }

    var form = root.closest ? root.closest("form") : null;
    if (form) {
      form.addEventListener("submit", function (event) {
        event.preventDefault();
        apply();
      });
    }

    apply();
  }

  function init() {
    var roots = document.querySelectorAll("[data-knowledge-search]");
    for (var i = 0; i < roots.length; i += 1) initSearch(roots[i]);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
