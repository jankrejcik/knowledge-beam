export function setupFeedback($, getQuestion) {
  const dialog = $("feedback");
  const title = $("feedbackTitle");
  const form = $("feedbackForm");
  const note = $("feedbackNote");
  const result = $("feedbackResult");
  const send = $("sendFeedback");
  const cancel = $("cancelFeedback");
  let question;
  let closeTimer;

  $("openFeedback").onclick = () => {
    question = getQuestion();
    if (!question) return;
    clearTimeout(closeTimer);
    title.textContent = "Odeslat ke kontrole";
    form.hidden = false;
    $("feedbackPrompt").textContent = question.prompt;
    note.value = "";
    note.disabled = false;
    result.textContent = "";
    send.disabled = false;
    dialog.showModal();
  };
  cancel.onclick = () => dialog.close();
  dialog.oncancel = event => {
    if (cancel.disabled) event.preventDefault();
  };

  form.onsubmit = async event => {
    event.preventDefault();
    if (send.disabled) return;
    send.disabled = cancel.disabled = note.disabled = true;
    result.textContent = "Odesílám…";
    try {
      const response = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...question, note: note.value }),
        redirect: "error",
        signal: AbortSignal.timeout(10000),
      });
      if (!response.ok || !(await response.json()).ok) throw Error("Feedback was not saved");
      title.textContent = "Odesláno, díky!";
      form.hidden = true;
      cancel.disabled = false;
      title.focus();
      closeTimer = setTimeout(() => dialog.close(), 1400);
    } catch {
      result.textContent = "Odeslání se nezdařilo. Zkus to znovu.";
      send.disabled = cancel.disabled = note.disabled = false;
      send.focus();
    }
  };
}
