import { progress, recommend } from "./progress.js";
import { focusLength } from "./lesson.js";

const $ = id => document.getElementById(id);
const topicName = topic => $("topic").querySelector(`option[value="${topic}"]`).textContent.split(" · ")[0];

function percent(count, total) {
  if (!total) return "–";
  const rounded = Math.round(100 * count / total);
  if (count && !rounded) return "< 1 %";
  if (count < total && rounded === 100) return "> 99 %";
  return rounded + " %";
}

function showByte(review, card) {
  const { key, offset, pageSize, stored, value, source } = review.inspect(card);
  const hex = n => "0x" + n.toString(16).padStart(2, "0").toUpperCase();
  $("storageKey").textContent = key;
  $("storageInfo").textContent = `${source} · Base64 · offset ${offset} B v bloku ${pageSize} B`;
  $("byteValue").textContent = `Použitá hodnota ${hex(value)} = ${value} · v localStorage ${stored === null ? "–" : hex(stored)}`;
  const marker = value ? 7 - Math.floor(Math.log2(value)) : -1;
  $("bits").replaceChildren(...Array.from(value.toString(2).padStart(8, "0"), (bit, i) => {
    const cell = document.createElement("span");
    cell.textContent = bit;
    cell.className = marker < 0 || i < marker ? "unused" : i === marker ? "marker" : bit === "1" ? "hit" : "miss";
    cell.title = `Bit ${7 - i}`;
    return cell;
  }));
}

function showStats(review, card, groups) {
  const totals = review.totals();
  const { current, best } = review.streak();
  $("currentStreak").textContent = current;
  $("bestStreak").textContent = best;
  const { known, missed, retries, fixed } = review.session;
  $("totalCount").textContent = totals ? totals.known + totals.missed : "–";
  $("totalKnown").textContent = totals?.known ?? "–";
  $("totalMissed").textContent = totals?.missed ?? "–";
  $("sessionStats").textContent = `Od načtení stránky · ${known + missed} odpovědí · věděl ${percent(known, known + missed)} · úspěšné opravy ${fixed}/${retries}` +
    (review.incomplete() ? " · Některá data se nepodařilo uložit." : "");

  $("errorRate").textContent = totals ? percent(totals.missed, totals.known + totals.missed) : "–";
  const seen = groups.reduce((sum, group) => sum + group.seen, 0);
  const total = groups.reduce((sum, group) => sum + group.size, 0);
  $("coverage").textContent = `${seen} z ${total} karet · ${total - seen} zbývá · ${percent(seen, total)}`;
  $("coverageBar").max = total;
  $("coverageBar").value = seen;

  $("cardId").textContent = "#" + card.id;
  const direction = card.base ? "" : card.reverse ? " · AJ → ČJ" : " · ČJ → AJ";
  $("cardInfo").textContent = topicName(card.topic) + direction + (card.focused ? " · trénink chyb" : card.retry ? " · oprava" : " · běžný tah");
  $("cardPrompt").textContent = card.forms ? card.base + " · " + card.cs : $("prompt").textContent;
  const grades = review.grades(card);
  $("grades").replaceChildren(...grades.map(known => {
    const item = document.createElement("span");
    item.className = known ? "hit" : "miss";
    item.textContent = known ? "✓" : "✗";
    item.title = known ? "Věděl" : "Nevěděl";
    return item;
  }));
  const weight = review.weight(card).toLocaleString("cs", { maximumFractionDigits: 2 });
  const result = grades.length ? `Věděl ${grades.filter(Boolean).length}/${grades.length} · nejnovější vpravo` : "Nová karta";
  $("cardWeight").textContent = result + ` · váha při losování ${weight}×`;
  showByte(review, card);
}

function showMistakes(group) {
  $("category").textContent = topicName(group.topic);
  $("categoryBest").textContent = group.best;
  $("categoryStats").textContent = `Probráno ${group.seen}/${group.size} · Chybovost ${percent(group.missed, group.attempts)}`;
  $("lastPlayed").textContent = group.last ? "Naposledy " + new Date(group.last).toLocaleDateString("cs")
    : group.seen ? "Datum posledního tréninku neznáme." : "Zatím bez tréninku.";
  $("focus").disabled = !group.mistakes.length;
  $("focusInfo").textContent = group.mistakes.length
    ? `Příštích ${focusLength} otázek dá přednost kartám s nejvíce chybami.`
    : group.seen ? "V posledních pokusech nemáš žádné chyby." : "Nejdřív si vyzkoušej pár otázek.";
  $("mistakes").replaceChildren(...group.mistakes.map(({ card, errors, count }) => {
    const row = document.createElement("li");
    const result = document.createElement("b");
    result.textContent = `${errors} z ${count}`;
    const detail = document.createElement("small");
    const label = card.forms ? card.base : card.base ? card.prompt.replace("_", "___") : card.prompt;
    detail.textContent = card.forms ? card.forms.join(" – ") : card.base ? card.answer
      : `${card.reverse ? "AJ → ČJ" : "ČJ → AJ"} · ${card.focus} → ${card.answer}`;
    row.append(result, label, detail);
    return row;
  }));
}

export function setupSettings({ players, getCard, switchPlayer, train, syncMode, voices, stopAudio, previewVoice }) {
  const dialog = $("stats");
  let groups, adding, scroll, selected;

  function notice() {
    $("localNotice").textContent = players.saved() && !players.review().incomplete()
      ? "Účty a výsledky jsou uložené v tomto prohlížeči."
      : "Některé změny zůstávají jen v paměti. Zkontroluj úložiště prohlížeče.";
  }

  const picker = $("voicePicker");
  const voiceLabel = voice => voice ? `${voice.name} (${voice.lang})` : "Automaticky";
  const selectedVoice = available => available.find(v => v.voiceURI === players.current().voice);

  function updateVoices() {
    const available = voices();
    $("voiceName").textContent = available.length ? voiceLabel(selectedVoice(available)) : "Anglický hlas není dostupný";
    $("voice").disabled = !available.length;
  }
  window.speechSynthesis?.addEventListener("voiceschanged", updateVoices);

  $("voice").onclick = () => {
    const available = voices();
    const current = selectedVoice(available);
    $("voiceList").replaceChildren(...[undefined, ...available].map(voice => {
      const button = document.createElement("button");
      button.type = "submit";
      button.textContent = voiceLabel(voice);
      button.setAttribute("aria-pressed", String(voice === current));
      button.onclick = () => {
        players.configure({ voice: voice?.voiceURI ?? "" });
        updateVoices();
        notice();
      };
      return button;
    }));
    picker.showModal();
    $("voiceList").querySelector('[aria-pressed="true"]').focus();
  };
  // Native select has no reliable close event when the choice stays the same.
  picker.onclose = previewVoice;
  picker.onclick = event => {
    if (event.target === picker) picker.close();
  };

  function overview() {
    $("back").hidden = $("detail").hidden = $("editPlayer").hidden = true;
    $("preferences").hidden = false;
    $("statsTitle").textContent = "Nastavení";
    const current = players.current();
    $("player").replaceChildren(...players.list.map(p => new Option(p.name, p.id)));
    $("player").value = current.id;
    $("player").disabled = players.list.length === 1;
    $("mode").value = current.mode || "swipe";
    updateVoices();
    notice();
    groups = progress(players.review());
    const card = getCard();
    showStats(players.review(), card, groups);
    $("topicStats").replaceChildren(...groups.map(group => {
      const row = document.createElement("button");
      row.className = "topicRow" + (group.topic === card.topic ? " current" : "");
      const name = document.createElement("span");
      name.textContent = topicName(group.topic);
      const bar = document.createElement("progress");
      bar.max = group.size;
      bar.value = group.seen;
      bar.setAttribute("aria-label", "Pokrytí");
      const record = document.createElement("span");
      record.className = "topicBest";
      record.textContent = `Nejdelší řada · ${group.best}`;
      name.append(bar, record);
      const seen = document.createElement("span");
      seen.textContent = `${group.seen}/${group.size}`;
      const rate = document.createElement("span");
      rate.textContent = percent(group.missed, group.attempts);
      row.append(name, seen, rate);
      row.onclick = () => {
        selected = row;
        scroll = dialog.scrollTop;
        $("preferences").hidden = true;
        $("back").hidden = $("detail").hidden = false;
        $("statsTitle").textContent = "Výsledky";
        showMistakes(group);
        $("focus").onclick = () => start(group, "Procvičování chyb", group.mistakes);
        dialog.scrollTop = 0;
        $("back").focus();
      };
      return row;
    }));
  }

  function start(group, reason, mistakes) {
    dialog.close();
    train(group.topic, reason, mistakes);
  }

  $("back").onclick = () => {
    $("back").hidden = $("detail").hidden = true;
    $("preferences").hidden = false;
    $("statsTitle").textContent = "Nastavení";
    dialog.scrollTop = scroll;
    selected.focus({ preventScroll: true });
  };
  $("recommend").onclick = () => {
    const { group, reason } = recommend(groups);
    start(group, reason);
  };
  $("openStats").onclick = () => {
    stopAudio();
    overview();
    dialog.showModal();
    dialog.scrollTop = 0;
  };

  function edit(add) {
    adding = add;
    $("editPlayer").hidden = false;
    $("nameLabel").textContent = add ? "Jméno nového hráče" : "Nové jméno";
    $("playerName").value = add ? "" : players.current().name;
    $("nameError").textContent = "";
    $("playerName").focus();
    $("playerName").select();
  }
  $("rename").onclick = () => edit(false);
  $("addPlayer").onclick = () => edit(true);
  $("cancelPlayer").onclick = () => { $("editPlayer").hidden = true; };
  $("playerName").onkeydown = event => {
    if (event.key === "Enter") $("savePlayer").click();
  };
  $("savePlayer").onclick = () => {
    const error = players.namePlayer($("playerName").value, adding);
    if (error) {
      $("nameError").textContent = error;
      return;
    }
    if (adding) switchPlayer();
    overview();
  };
  $("player").onchange = () => {
    players.select($("player").value);
    switchPlayer();
    overview();
  };
  $("mode").onchange = () => {
    players.configure({ mode: $("mode").value });
    syncMode();
    notice();
  };
}
