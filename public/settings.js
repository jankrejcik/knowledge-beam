import { edition } from "./edition.js";
import { progress } from "./progress.js";
import { areaChoice, catalog, focusLength, selectedTopics, topicKey, vocabulary } from "./lesson.js";
import { starts, startGroups, suggestIrregular, today } from "./learning.js";

const $ = id => document.getElementById(id);
const toTarget = "ČJ → " + edition.abbreviation;
const toCzech = edition.abbreviation + " → ČJ";

export const topicName = topic => $("topicList").querySelector(`input[value="${topic}"] + span`).textContent;

function setupEdition() {
  document.title = edition.title;
  $("editionTitle").textContent = $("introEdition").textContent = edition.title;
  $("editionGuide").textContent = "Procvičíš si slovíčka z každodenních situací přibližně na úrovni A2.";
  $("editionPrompt").textContent = "Přelož výraz. Po odkrytí uvidíš japonský zápis a výslovnost v kaně i latince.";
  $("areas").hidden = $("legacyNote").hidden = true;
  $("directionHelp").textContent = "Vyber jedno nebo víc témat. Při střídání 3:1 překládáš třikrát do " + edition.target + " a jednou do češtiny.";
  const options = $("direction").options;
  options[0].title = "Tři překlady do " + edition.target + " a jeden do češtiny";
  options[1].textContent = toTarget;
  options[2].textContent = toCzech;
  const group = document.createElement("fieldset");
  const legend = document.createElement("legend");
  legend.textContent = "Slovní zásoba";
  group.append(legend);
  for (const [topic, [title]] of Object.entries(edition.topics)) {
    const label = document.createElement("label");
    const input = document.createElement("input");
    input.type = "checkbox";
    input.value = topic;
    const caption = document.createElement("span");
    caption.textContent = title;
    label.append(input, caption);
    group.append(label);
  }
  $("topicList").replaceChildren(group);
}

export function setupTopics(players, restart, stopAudio) {
  if (edition.topics) setupEdition();
  const picker = $("topicPicker");
  const inputs = [...$("topicList").querySelectorAll("input")];
  const checked = () => inputs.filter(input => input.checked).map(input => input.value);
  const summaries = {
    all: "Všechna slovíčka", random: "Všechny oblasti", tense: "Celý přítomný čas",
    wordsTense: "Slovíčka + přítomný čas", wordsIrregular: "Slova + nepravidelná slovesa",
    grammar: "Přítomný čas + nepravidelná slovesa",
  };
  function sync() {
    const topics = selectedTopics(players.current().topic || "all");
    const key = topicKey(topics);
    const label = topics.map(topicName).join(", ");
    $("topic").value = key;
    $("topic").title = label;
    const short = { nouns: "Podst. jm.", verbs: "Slovesa", adjectives: "Příd. jm.", phrasal: "Fráz. slovesa",
      prepositions: "Předložky", be: "Be", present: "Tvary sloves", irregular: "Nepravidelná" };
    $("topicText").textContent = summaries[key] || (topics.length === 1 ? label :
      topics.length === 2 ? topics.map(t => edition.topics?.[t][1] ?? short[t]).join(" + ") : `Vybráno ${topics.length} z ${inputs.length}`);
    $("topic").setAttribute("aria-label", "Co procvičíme? " + label);
    $("directionLabel").hidden = !topics.some(t => vocabulary.includes(t));
  }
  function update() {
    const count = checked().length;
    $("toggleAll").textContent = count === inputs.length ? "Zrušit vše" : "Vybrat vše";
    $("topicNotice").textContent = count ? `Vybráno ${count} z ${inputs.length}` : "Vyber alespoň jednu oblast.";
    $("applyTopics").disabled = !count;
  }
  $("topic").onclick = () => {
    stopAudio();
    const saved = selectedTopics($("topic").value);
    for (const input of inputs) input.checked = saved.includes(input.value);
    update();
    picker.showModal();
    $("topicList").scrollTop = 0;
  };
  $("topicList").onchange = update;
  $("toggleAll").onclick = () => {
    const all = !inputs.every(input => input.checked);
    for (const input of inputs) input.checked = all;
    update();
  };
  $("cancelTopics").onclick = () => picker.close();
  $("applyTopics").onclick = () => {
    const topic = topicKey(checked());
    if (!topic) return;
    picker.close();
    if (topic === $("topic").value) return;
    players.configure({ topic });
    sync();
    restart();
  };
  return sync;
}

function offerStarts(select, hint) {
  for (const [label, ids] of startGroups) {
    const group = document.createElement("optgroup");
    group.label = label;
    for (const id of ids) group.append(new Option(starts[id][1], id));
    select.append(group);
  }
  const describe = () => {
    const book = !startGroups[0][1].includes(select.value);
    hint.textContent = starts[select.value][2] + (book ? " Učebnice jen napoví, kde začít. Můžeš procvičovat cokoli." : "");
  };
  select.addEventListener("change", describe);
  return describe;
}

function levelText(track, learning) {
  const direction = track.endsWith(":en") ? "do " + edition.abbreviation : track.endsWith(":cs") ? "do ČJ" : "";
  return [direction, Math.round(learning.level(track)) + "/30"].filter(Boolean).join(" ");
}

function percent(count, total) {
  if (!total) return "–";
  const rounded = Math.round(100 * count / total);
  if (count && !rounded) return "< 1 %";
  if (count < total && rounded === 100) return "> 99 %";
  return rounded + " %";
}

function cefrLabel(card) {
  if (!card.cefr) return "–";
  if (card.cefrSource === "cambridge") return `${card.cefr} (seznam Cambridge)`;
  if (card.cefrSource === "estimate") return `${card.cefr} (odhad)`;
  return card.cefr;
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
  const sum = key => groups.reduce((s,g) => s + g[key], 0);
  for (const key of ["mastered", "studying", "due"]) $(key).textContent = sum(key);
  $("learningNote").textContent = "Dovednost zvládneš po třech úspěších s odstupem. K opakování se vracejí i zvládnuté dovednosti." +
    (sum("recent") ? " Za posledních 7 dní jsi zvládl " + sum("recent") + "." : "");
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
  $("coverage").textContent = `${seen} z ${total} otázek · ${total - seen} zbývá · ${percent(seen, total)}`;
  $("coverageBar").max = total;
  $("coverageBar").value = seen;

  $("cardId").textContent = "#" + card.id;
  const direction = card.base ? "" : " · " + (card.reverse ? toCzech : toTarget);
  $("cardInfo").textContent = topicName(card.topic) + direction + (card.focused ? " · trénink chyb" : card.retry ? " · oprava" : " · běžný tah");
  const plan = review.learning.schedule(card.skill);
  const days = plan.due - today();
  const when = !plan.day ? "Zatím bez termínu" : days <= 0 ? "K opakování" : days === 1 ? "Zítra" : "Za " + days + (days < 5 ? " dny" : " dní");
  $("skillInfo").textContent = `Pojem #${card.concept} · dovednost #${card.skill} · obtížnost ${card.level}/30 · ${when}`;
  $("cardPrompt").textContent = card.forms ? card.base + " · " + card.cs : $("prompt").textContent;
  const metadata = [
    [edition.answerLabel, card.forms?.join(" · ") ?? card.en],
    ["Čtení", card.reading],
    ["Výslovnost latinkou", card.romanization],
    ["Česky", card.cs],
    ["Odpověď", card.answer],
    ["Pravidlo", card.rule],
    ["Výuková oblast", card.track],
    ["CEFR", cefrLabel(card)],
    ["Tematické štítky", card.tags?.join(", ") || "–"],
    ["Fáze opakování", plan.day ? plan.stage : "–"],
  ];
  $("cardMetadata").replaceChildren(...metadata.filter(([, value]) => value != null).flatMap(([label, value]) => {
    const term = document.createElement("dt");
    const definition = document.createElement("dd");
    term.textContent = label;
    definition.textContent = value;
    return [term, definition];
  }));
  const grades = review.grades(card);
  $("grades").replaceChildren(...grades.map(known => {
    const item = document.createElement("span");
    item.className = known ? "hit" : "miss";
    item.textContent = known ? "✓" : "✗";
    item.title = known ? "Věděl" : "Nevěděl";
    return item;
  }));
  const weight = review.weight(card).toLocaleString("cs", { maximumFractionDigits: 2 });
  const result = grades.length ? `Věděl ${grades.filter(Boolean).length}/${grades.length} · nejnovější vpravo` : "Nová otázka";
  $("cardWeight").textContent = result + ` · váha při losování ${weight}×`;
  showByte(review, card);
}

function showMistakes(group) {
  $("category").textContent = topicName(group.topic);
  $("categoryBest").textContent = group.best;
  $("categoryStats").textContent = `Probráno ${group.seen}/${group.size} · Chybovost ${percent(group.missed, group.attempts)}`;
  $("lastPlayed").textContent = group.last ? "Naposledy " + new Date(group.last).toLocaleDateString("cs")
    : group.seen ? "Datum posledního tréninku neznáme." : "Zatím bez tréninku.";
  const length = focusLength(group.mistakes.length);
  $("focus").disabled = !length;
  $("focus").textContent = length ? `Procvičit moje chyby · ${length} otázek` : "Procvičit moje chyby";
  const direction = vocabulary.includes(group.topic) ? " v původním směru překladu" : "";
  $("focusInfo").textContent = group.mistakes.length
    ? `Zopakuješ si chyby${direction} i další otázky z této oblasti. Po ${length} odpovědích se vrátíš k rozdělané otázce. Kdykoli můžeš zvolit „Zpět k otázce“.`
    : group.seen ? "V posledních pokusech nemáš žádné chyby." : "Nejdřív si vyzkoušej pár otázek.";
  $("mistakes").replaceChildren(...group.mistakes.map(({ card, errors, count }) => {
    const row = document.createElement("li");
    const result = document.createElement("b");
    result.textContent = `${errors} z ${count}`;
    const detail = document.createElement("small");
    const label = card.forms ? card.base : card.base ? card.prompt.replace("_", "___") : card.prompt;
    detail.textContent = card.forms ? card.forms.join(" – ") : card.base ? card.answer
      : `${card.reverse ? toCzech : toTarget} · ${card.focus} → ${card.answer}`;
    row.append(result, label, detail);
    return row;
  }));
}

function setupQuestionCatalog() {
  const search = $("catalogSearch");
  const sort = $("catalogSort");
  const previous = $("catalogPrevious");
  const next = $("catalogNext");
  const pageSize = 30;
  const normalize = text => text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
  let entries, matches;
  let page = 0;

  function showPage() {
    const start = page * pageSize;
    const end = Math.min(start + pageSize, matches.length);
    $("catalogCount").textContent = matches.length ? `${start + 1}–${end} z ${matches.length}` : "Žádné otázky";
    previous.disabled = !page;
    next.disabled = end >= matches.length;
    $("catalogResults").replaceChildren(...matches.slice(start, end).map(({ card, detail }) => {
      const row = document.createElement("li");
      const label = document.createElement("span");
      const info = document.createElement("small");
      label.textContent = card.forms?.join(" · ") ?? card.en;
      info.textContent = detail + " · " + card.cs;
      row.append(label, info);
      return row;
    }));
  }

  function update() {
    entries ??= catalog().flatMap(({ topic, cards }) => {
      const name = topicName(topic);
      return cards.map(card => {
        const direction = card.reverse === undefined ? "" : card.reverse ? toCzech : toTarget;
        const detail = [`#${card.id}`, name, direction, `${card.level}/30`, card.cefr && cefrLabel(card), ...(card.tags ?? [])]
          .filter(Boolean).join(" · ");
        const key = normalize([detail, card.en, card.cs, card.english, card.czech, card.reading, card.romanization, card.prompt,
          card.forms?.join(" "), card.track, "#" + card.concept].join(" "));
        return { card, detail, key };
      });
    });
    const terms = normalize(search.value).trim().split(/\s+/);
    const order = Number(sort.value);
    matches = entries.filter(entry => terms.every(term => entry.key.includes(term)))
      .sort((a, b) => order * (a.card.level - b.card.level) || a.card.id - b.card.id);
    page = 0;
    showPage();
  }

  $("questionCatalog").ontoggle = event => {
    if (event.currentTarget.open && !entries) update();
  };
  search.oninput = sort.onchange = update;
  previous.onclick = () => { page--; showPage(); };
  next.onclick = () => { page++; showPage(); };
}

export function setupSettings({ players, getCard, switchPlayer, train, syncMode, voices, stopAudio, previewVoice, restart }) {
  setupQuestionCatalog();
  const dialog = $("stats");
  const intro = $("intro");
  const firstHint = offerStarts($("firstLevel"), $("firstHint"));
  const startHint = offerStarts($("startLevel"), $("startHint"));
  let adding, scroll, selected, manualIrregular;
  const areas = () => edition.topics ? edition.startingTopics?.[$("firstLevel").value] ?? "all" : areaChoice($("useWords").checked, $("useTense").checked, $("useIrregular").checked);

  function updateStart() {
    const invalid = !areas();
    $("areaError").hidden = !invalid;
    $("beginPractice").disabled = invalid;
    $("beginPractice").textContent = "Začít procvičovat";
  }
  $("areas").onchange = event => {
    if (event.target === $("useIrregular")) manualIrregular = true;
    updateStart();
  };
  $("firstLevel").onchange = () => {
    if (!edition.topics && !manualIrregular) $("useIrregular").checked = suggestIrregular($("firstLevel").value);
    updateStart();
  };

  function step(second) {
    $("introGuide").hidden = second;
    $("introStart").hidden = $("prevStep").hidden = !second;
    $("stepCount").textContent = second ? "2 ze 2" : "1 ze 2";
    $("introTitle").textContent = second ? "Kde začneme?" : "Jak na to";
    if (second) updateStart();
    else {
      $("beginPractice").textContent = "Pokračovat →";
      $("beginPractice").disabled = false;
    }
    $("introTitle").focus({preventScroll: true});
    $("introTitle").parentElement.scrollTop = 0;
  }

  function gestureHelp() {
    return players.current().mode === "buttons"
      ? "Po puštění vyber „Věděl jsem“ nebo „Nevěděl jsem“."
      : "Po zobrazení šipek táhni doprava (věděl jsem) nebo nahoru (nevěděl jsem).";
  }

  function showIntro() {
    manualIrregular = false;
    $("firstLevel").value = players.review().learning.start();
    if (!edition.topics) {
      $("useWords").checked = $("useTense").checked = true;
      $("useIrregular").checked = suggestIrregular($("firstLevel").value);
    }
    firstHint();
    $("introGesture").textContent = gestureHelp();
    intro.showModal();
    step(false);
  }
  $("prevStep").onclick = () => step(false);
  $("beginPractice").onclick = () => {
    if ($("introStart").hidden) return step(true);
    if (!areas()) return;
    intro.close();
    players.review().learning.setStart($("firstLevel").value);
    players.configure({ introSeen: true, topic: areas(), firstTip: true });
    switchPlayer();
  };
  intro.oncancel = event => {
    if (!$("introStart").hidden) {
      event.preventDefault();
      step(false);
    } else {
      event.preventDefault();
      intro.close();
      players.configure({ introSeen: true, topic: edition.topics ? "all" : "wordsTense", firstTip: true });
      switchPlayer();
    }
  };

  function showLevel() {
    const learning = players.review().learning;
    const card = getCard();
    $("pace").value = players.current().pace ?? "adaptive";
    $("adaptiveOptions").hidden = $("pace").value === "full";
    $("adaptiveOptions").open = false;
    $("fullHint").hidden = !$("adaptiveOptions").hidden;
    $("startLevel").value = learning.start();
    $("levelChange").hidden = true;
    startHint();
    $("levelStatus").hidden = !learning.placing() && $("pace").value === "full";
    $("placement").hidden = !learning.placing();
    $("placementBar").value = $("placementBar").max - learning.remaining();
    $("levelText").textContent = learning.placing()
      ? `Probíhá úvodní odhad obtížnosti · ${$("placementBar").value} z ${$("placementBar").max}`
      : `${topicName(card.topic)} · odhad ${levelText(card.track, learning)}`;
  }
  $("pace").onchange = () => {
    players.configure({ pace: $("pace").value });
    restart();
    overview();
  };
  $("startLevel").onchange = () => {
    $("levelChange").hidden = $("startLevel").value === players.review().learning.start();
  };
  $("cancelLevel").onclick = showLevel;
  $("adaptiveOptions").ontoggle = () => {
    if (!$("adaptiveOptions").open) showLevel();
  };
  $("applyLevel").onclick = () => {
    players.review().learning.setStart($("startLevel").value);
    restart();
    overview();
  };

  function notice() {
    $("localNotice").textContent = players.saved() && !players.review().incomplete()
      ? "Každý uživatel má vlastní výsledky a nastavení v tomto prohlížeči."
      : "Některé změny zůstávají jen v paměti. Zkontroluj úložiště prohlížeče.";
  }

  const picker = $("voicePicker");
  const voiceLabel = voice => voice ? `${voice.name} (${voice.lang})` : "Automaticky";
  const selectedVoice = available => available.find(v => v.voiceURI === players.current().voice);

  function updateVoices() {
    const available = voices();
    $("voiceName").textContent = available.length ? voiceLabel(selectedVoice(available)) : edition.missingVoice;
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
    $("helpGesture").textContent = gestureHelp();
    showLevel();
    updateVoices();
    notice();
    const groups = progress(players.review());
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
        const learning = players.review().learning;
        $("topicLevels").textContent = learning.placing() ? $("levelText").textContent :
          "Odhad obtížnosti · " + [...group.tracks].map(t => levelText(t, learning)).join(" · ");
        $("focus").onclick = () => {
          dialog.close();
          train(group.topic, group.mistakes);
        };
        dialog.scrollTop = 0;
        $("back").focus();
      };
      return row;
    }));
  }

  $("back").onclick = () => {
    $("back").hidden = $("detail").hidden = true;
    $("preferences").hidden = false;
    $("statsTitle").textContent = "Nastavení";
    dialog.scrollTop = scroll;
    selected.focus({ preventScroll: true });
  };
  $("openStats").onclick = () => {
    stopAudio();
    $("help").open = false;
    overview();
    dialog.showModal();
    dialog.scrollTop = 0;
  };

  function edit(add) {
    adding = add;
    $("editPlayer").hidden = false;
    $("nameLabel").textContent = add ? "Jméno nového uživatele" : "Nové jméno";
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
    if (adding) {
      dialog.close();
      switchPlayer();
      return;
    }
    overview();
  };
  $("player").onchange = () => {
    players.select($("player").value);
    switchPlayer();
    if (intro.open) {
      dialog.close();
      return;
    }
    overview();
  };
  $("mode").onchange = () => {
    players.configure({ mode: $("mode").value });
    $("helpGesture").textContent = gestureHelp();
    syncMode();
    notice();
  };

  return function welcome() {
    if (players.current().introSeen) return false;
    const totals = players.review().totals();
    if (totals?.known || totals?.missed) {
      players.configure({ introSeen: true });
      return false;
    }
    showIntro();
    return true;
  };
}
