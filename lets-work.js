// The form writes an email; nothing is sent from this page.
// Without this script the browser still submits it through mailto:.
const letter = document.querySelector("#letter");
const { name, need, idea } = Object.fromEntries(
  ["name", "need", "idea"].map((id) => [id, document.getElementById(id)]),
);
const copy = document.querySelector("#copy");
const status = document.querySelector("#letter-status");
const address = "luisfj.velazquez@gmail.com";
const text =
  document.documentElement.lang === "es"
    ? {
        subject: (need) => `Trabajemos juntos: ${need}`,
        body: (name, need, idea) =>
          `Hola, Luis:\n\nMe llamo ${name} y necesito ayuda con ${need}.\n\n${idea}\n\n${name}`,
        opened: `¿No se abrió tu correo? Copia el mensaje y envíalo a ${address}.`,
        copied: `Mensaje copiado. Pégalo en un correo a ${address}.`,
        failed: `No se pudo copiar. Escríbeme directamente a ${address}.`,
      }
    : {
        subject: (need) => `Let’s work together: ${need}`,
        body: (name, need, idea) =>
          `Hi Luis,\n\nMy name is ${name} and I need help with ${need}.\n\n${idea}\n\n${name}`,
        opened: `Email didn’t open? Copy the message and send it to ${address}.`,
        copied: `Message copied. Paste it into an email to ${address}.`,
        failed: `Couldn’t copy the message. Write to me directly at ${address}.`,
      };

function message() {
  const topic = need.selectedOptions[0].textContent.trim();
  return {
    subject: text.subject(topic),
    body: text.body(name.value.trim(), topic, idea.value.trim()),
  };
}

letter.addEventListener("submit", (event) => {
  event.preventDefault();
  const { subject, body } = message();
  // Email clients expect CRLF line breaks in mailto: links.
  location.href = `mailto:${address}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body.replace(/\r?\n/g, "\r\n"))}`;
  status.textContent = text.opened;
});

copy.hidden = false;
copy.addEventListener("click", async () => {
  if (!letter.reportValidity()) return;
  try {
    await navigator.clipboard.writeText(message().body);
    status.textContent = text.copied;
  } catch {
    status.textContent = text.failed;
  }
});

// Each service links to the letter with its topic already chosen.
for (const link of document.querySelectorAll("[data-need]")) {
  link.addEventListener("click", (event) => {
    // Following the anchor would take focus away from the field.
    event.preventDefault();
    need.value = link.dataset.need;
    letter.scrollIntoView();
    (name.value ? idea : name).focus({ preventScroll: true });
  });
}
