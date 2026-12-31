// InkPilot Brand Playground: preview demos and token export.
// The palette and font choices live in index.html.
const $ = (id) => document.getElementById(id);
document.documentElement.classList.add("js");

function setupCard(card) {
  const find = (s) => card.querySelector(s);
  const range = find(".lpi"),
    toggle = find(".toggle");
  const syncRange = () => {
    find(".lpiValue").value = range.value;
    range.disabled = !toggle.checked;
  };
  range.oninput = toggle.onchange = syncRange;
  syncRange();
  const tabs = [...card.querySelectorAll(".tab")];
  tabs.forEach(
    (tab, i) =>
      (tab.onclick = () => {
        tabs.forEach((x) => x.setAttribute("aria-selected", String(x === tab)));
        find(".tabContent").textContent = i ? "Separated layers" : "Artwork overview";
      }),
  );
  find(".modalOpen").onclick = () => find("dialog").showModal();
  find(".toastOpen").onclick = () => {
    find(".toastSlot").innerHTML = '<div class="alert toast">✓ Settings saved (demo)</div>';
  };
  find(".processToggle").onclick = () => {
    find(".process").hidden = !find(".process").hidden;
  };
  find(".run").onclick = () => {
    const button = find(".run"),
      status = find(".status"),
      bar = find(".bar"),
      track = find(".track");
    button.disabled = true;
    status.innerHTML = '<span class="spinner"></span> Processing demo…';
    let n = 0;
    bar.style.width = "0%";
    const id = setInterval(() => {
      n = Math.min(100, n + 5);
      bar.style.width = n + "%";
      track.setAttribute("aria-valuenow", n);
      if (n === 100) {
        clearInterval(id);
        status.textContent = "✓ Demo complete — no file uploaded";
        button.disabled = false;
      }
    }, 100);
  };
}

document.querySelectorAll(".preview").forEach(setupCard);

// Export: the CSS shown on the page is the single source for every format
const output = $("output");

function syncFonts() {
  const font = (group) => `"${document.querySelector(`[name="${group}"]:checked`).value}", sans-serif`;
  output.value = output.defaultValue
    .replace(/(--font-heading: )[^;]+/, (_, name) => name + font("heading-font"))
    .replace(/(--font-family: )[^;]+/, (_, name) => name + font("body-font"));
}
document.querySelector(".fonts").onchange = syncFonts;
syncFonts();

function tokensJson() {
  const [light, dark] = output.value
    .split('[data-theme="dark"]')
    .map((block) =>
      Object.fromEntries([...block.matchAll(/--([\w-]+): ([^;]+);/g)].map((match) => [match[1], match[2]])),
    );
  return JSON.stringify({ name: "Pilot Teal", light, dark }, null, 2);
}

function download(name, text, type) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

$("css").onclick = () => download("inkpilot-tokens.css", output.value, "text/css");
$("json").onclick = () => download("inkpilot-tokens.json", tokensJson(), "application/json");
$("copy").onclick = async () => {
  try {
    await navigator.clipboard.writeText(output.value);
    $("copyMessage").textContent = "Copied.";
  } catch {
    output.select();
    $("copyMessage").textContent = "Clipboard unavailable. The text is selected, so copy it manually.";
  }
};
