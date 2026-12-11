const STORAGE_KEY = "little-moments-birthday-wish";
const defaultWish = {
  recipient: "Noreen",
  sender: "someone who adores you",
  message: "Happy birthday to the sweetest girl, Noreen! May your day be sprinkled with giggles, your favorite treats, the warmest hugs, and all the love your beautiful heart can hold. Keep shining, keep dreaming, and never forget how wonderfully loved you are. Today is your little reminder that the world is brighter with you in it. ♡"
};
const photoPaths = ["./assets/noreen-1.svg", "./assets/noreen-2.svg", "./assets/noreen-3.svg"];
const welcomeScreen = document.getElementById("welcomeScreen");
const wishScreen = document.getElementById("wishScreen");
const status = document.getElementById("actionStatus");
const panel = document.getElementById("personalizePanel");
let wish = loadWish();

function loadWish() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return saved ? Object.assign({}, defaultWish, saved) : Object.assign({}, defaultWish);
  } catch {
    return Object.assign({}, defaultWish);
  }
}
function persistWish() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(wish));
    document.getElementById("savedNote").textContent = "Your personal wish is saved on this device.";
  } catch {
    document.getElementById("savedNote").textContent = "This browser could not save the wish, but you can still download it.";
  }
}
function showScreen(screen) {
  const showingWish = screen === wishScreen;
  welcomeScreen.hidden = showingWish;
  wishScreen.hidden = !showingWish;
  welcomeScreen.classList.toggle("active", !showingWish);
  wishScreen.classList.toggle("active", showingWish);
  window.scrollTo({ top: 0, behavior: "smooth" });
}
function renderWish() {
  document.querySelectorAll(".recipient-name").forEach(function (el) {
    el.textContent = wish.recipient || defaultWish.recipient;
  });
  document.querySelectorAll(".sender-name").forEach(function (el) {
    el.textContent = wish.sender || defaultWish.sender;
  });
  document.getElementById("wishMessage").textContent = wish.message || defaultWish.message;
  document.getElementById("recipientInput").value = wish.recipient === defaultWish.recipient ? "" : wish.recipient;
  document.getElementById("senderInput").value = wish.sender === defaultWish.sender ? "" : wish.sender;
  document.getElementById("messageInput").value = wish.message === defaultWish.message ? "" : wish.message;
}
function loadImage(path) {
  return new Promise(function (resolve, reject) {
    const image = new Image();
    image.onload = function () { resolve(image); };
    image.onerror = function () { reject(new Error("A card illustration could not be loaded.")); };
    image.src = path;
  });
}
function drawRoundedImage(ctx, image, x, y, width, height, radius) {
  const imageRatio = image.width / image.height;
  const frameRatio = width / height;
  let sx = 0, sy = 0, sw = image.width, sh = image.height;
  if (imageRatio > frameRatio) {
    sw = image.height * frameRatio;
    sx = (image.width - sw) / 2;
  } else {
    sh = image.width / frameRatio;
    sy = (image.height - sh) / 2;
  }
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.arcTo(x + width, y, x + width, y + radius, radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.arcTo(x + width, y + height, x + width - radius, y + height, radius);
  ctx.lineTo(x + radius, y + height);
  ctx.arcTo(x, y + height, x, y + height - radius, radius);
  ctx.lineTo(x, y + radius);
  ctx.arcTo(x, y, x + radius, y, radius);
  ctx.closePath();
  ctx.clip();
  ctx.drawImage(image, sx, sy, sw, sh, x, y, width, height);
  ctx.restore();
}
async function makeBirthdayCard() {
  const photos = await Promise.all(photoPaths.map(loadImage));
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Your browser could not prepare the birthday card.");
  const gradient = ctx.createLinearGradient(0, 0, 1080, 1350);
  gradient.addColorStop(0, "#fff0e8");
  gradient.addColorStop(0.52, "#f8c6d9");
  gradient.addColorStop(1, "#d7b8ef");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 1080, 1350);
  ctx.textAlign = "center";
  ctx.fillStyle = "#79506f";
  ctx.font = "700 26px Arial";
  ctx.fillText("A LITTLE BIRTHDAY MAGIC", 540, 92);
  ctx.fillStyle = "#552f51";
  ctx.font = "700 68px Georgia";
  ctx.fillText("Happy birthday, " + (wish.recipient || defaultWish.recipient) + "!", 540, 184, 980);
  drawRoundedImage(ctx, photos[0], 95, 235, 890, 490, 28);
  drawRoundedImage(ctx, photos[1], 95, 750, 430, 250, 22);
  drawRoundedImage(ctx, photos[2], 555, 750, 430, 250, 22);
  ctx.fillStyle = "#552f51";
  ctx.font = "italic 700 43px Georgia";
  ctx.fillText("You make life a little sweeter.", 540, 1075, 980);
  ctx.fillStyle = "#684663";
  ctx.font = "25px Arial";
  const words = (wish.message || defaultWish.message).split(/\s+/);
  const lines = [];
  let line = "";
  words.forEach(function (word) {
    const next = line ? line + " " + word : word;
    if (ctx.measureText(next).width > 860 && line) { lines.push(line); line = word; }
    else { line = next; }
  });
  if (line) lines.push(line);
  lines.slice(0, 4).forEach(function (value, index) { ctx.fillText(value, 540, 1128 + index * 32, 900); });
  ctx.fillStyle = "#79506f";
  ctx.font = "700 20px Arial";
  ctx.fillText("MADE WITH LOVE  ♥  " + (wish.sender || defaultWish.sender), 540, 1294, 980);
  return new Promise(function (resolve) { canvas.toBlob(resolve, "image/png"); });
}
function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(function () { URL.revokeObjectURL(url); }, 1200);
}
async function downloadBirthdayCard() {
  status.textContent = "Making your birthday card…";
  try {
    const blob = await makeBirthdayCard();
    if (!blob) throw new Error("The birthday card image could not be created.");
    const safeName = (wish.recipient || defaultWish.recipient).toLowerCase().replace(/[^a-z0-9]+/g, "-");
    downloadBlob(blob, "happy-birthday-" + safeName + ".png");
    persistWish();
    status.textContent = "Your birthday card is ready to post. ♡";
  } catch (error) {
    status.textContent = error.message || "The card could not be downloaded.";
  }
}
async function shareWish() {
  status.textContent = "Preparing your shareable card…";
  try {
    const blob = await makeBirthdayCard();
    if (!blob) throw new Error("The birthday card image could not be created.");
    const file = new File([blob], "birthday-wish.png", { type: "image/png" });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], title: "Happy birthday, " + wish.recipient + "!", text: wish.message });
      status.textContent = "Your birthday card has been shared. ♡";
      return;
    }
    downloadBlob(blob, "birthday-wish.png");
    if (navigator.share) {
      try {
        await navigator.share({ title: "Happy birthday, " + wish.recipient + "!", text: wish.message + "\n\n— " + wish.sender });
        status.textContent = "Your card was downloaded and your wish was shared.";
        return;
      } catch (error) {
        if (error.name === "AbortError") {
          status.textContent = "Your card is downloaded and ready to post.";
          return;
        }
      }
    }
    status.textContent = "Your card is downloaded and ready for WhatsApp status.";
  } catch (error) {
    if (error.name === "AbortError") status.textContent = "No worries — your card is still here.";
    else status.textContent = error.message || "The card could not be shared.";
  }
}
document.getElementById("openButton").addEventListener("click", function () { showScreen(wishScreen); });
document.getElementById("backButton").addEventListener("click", function () { showScreen(welcomeScreen); });
document.getElementById("editToggle").addEventListener("click", function () {
  panel.hidden = !panel.hidden;
  document.getElementById("editToggle").innerHTML = panel.hidden ? "Make it personal <span>＋</span>" : "Close personalisation <span>−</span>";
  if (!panel.hidden) document.getElementById("recipientInput").focus();
});
panel.addEventListener("submit", function (event) {
  event.preventDefault();
  wish = {
    recipient: document.getElementById("recipientInput").value.trim() || defaultWish.recipient,
    sender: document.getElementById("senderInput").value.trim() || defaultWish.sender,
    message: document.getElementById("messageInput").value.trim() || defaultWish.message
  };
  renderWish();
  persistWish();
  status.textContent = "Your birthday wish has been updated. ♡";
});
document.getElementById("saveButton").addEventListener("click", downloadBirthdayCard);
document.getElementById("shareButton").addEventListener("click", shareWish);
document.getElementById("dateLabel").textContent = new Intl.DateTimeFormat(undefined, { month: "long", day: "numeric", year: "numeric" }).format(new Date());
renderWish();
const sparkleField = document.getElementById("sparkleField");
for (let i = 0; i < 32; i += 1) {
  const sparkle = document.createElement("span");
  sparkle.className = "sparkle";
  sparkle.textContent = i % 4 === 0 ? "✦" : "·";
  sparkle.style.left = (Math.random() * 100) + "%";
  sparkle.style.top = (Math.random() * 100) + "%";
  sparkle.style.setProperty("--duration", (2 + Math.random() * 4) + "s");
  sparkle.style.setProperty("--delay", (Math.random() * 5) + "s");
  sparkleField.appendChild(sparkle);
}
