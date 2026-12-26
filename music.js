const music = document.getElementById("background-music");
const savedTime = Number(localStorage.getItem("musicTime") || 0);
const buttonSound = new Audio("005_MainUI_Confirm_a_v1.mp3");
const hoverSound = new Audio("003_MainUI_MouseOver_a_v1.mp3");
buttonSound.preload = "auto";
hoverSound.preload = "auto";

const shouldStartAfterLogin = sessionStorage.getItem("start_music_after_login");
if (shouldStartAfterLogin) {
  sessionStorage.removeItem("start_music_after_login");
}

if (!shouldStartAfterLogin && savedTime > 0) {
  music.currentTime = savedTime;
}

function startMusic() {
  music.play().catch(() => {
    // Browser requires the user to interact before playing audio.
  });
}

function saveMusicTime() {
  localStorage.setItem("musicTime", music.currentTime);
}

startMusic();

music.addEventListener("timeupdate", () => {
  saveMusicTime(); // Save the current position so it can be resumed on another page.
});

window.addEventListener("pagehide", saveMusicTime);

document.addEventListener("click", () => {
  startMusic();
}, { once: true });

document.addEventListener("pointerover", (event) => {
  // Play the hover sound when entering a navigation button or product card.
  const hoverTarget = event.target.closest(".nav-button, .products-grid, .play-button, .back-link, .product-card");
  if (!hoverTarget || hoverTarget.contains(event.relatedTarget)) {
    return;
  }

  hoverSound.currentTime = 0;
  hoverSound.play().catch(() => {});
});

document.addEventListener("click", (event) => {
  const clickedElement = event.target.closest(".nav-button, .product-card, .play-button, .back-link, .products-grid");
  if (!clickedElement) {
    return;
  }

  // Product cards only need the click sound; they do not navigate anywhere.
  if (clickedElement.classList.contains("product-card")) {
    buttonSound.currentTime = 0;
    buttonSound.play().catch(() => {});
    return;
  }
    if (clickedElement.classList.contains("play-button")) {
    buttonSound.currentTime = 0;
    buttonSound.play().catch(() => {});
    return;
  }
      if (clickedElement.classList.contains("music-detail")) {
    buttonSound.currentTime = 0;
    buttonSound.play().catch(() => {});
    return;
  }
      if (clickedElement.classList.contains("products-grid")) {
    buttonSound.currentTime = 0;
    buttonSound.play().catch(() => {});
    return;
  }  

  const destination = clickedElement.getAttribute("onclick")?.match(/'([^']+)'/)?.[1]
    || clickedElement.getAttribute("href");
  if (!destination) {
    return;
  }

  event.preventDefault();
  event.stopImmediatePropagation();
  saveMusicTime();
  buttonSound.currentTime = 0;
  buttonSound.play().catch(() => {});

  window.setTimeout(() => {
    window.location.href = destination;
  }, 120);
}, true);

async function loadMusic() {
    const grid = document.getElementById("products-grid");

    try {
        const res = await fetch(
            "https://itunes.apple.com/search?term=pop+hits&limit=20&entity=song&country=fr"
        );

        if (!res.ok) {
            throw new Error("API request failed");
        }

        const data = await res.json();
        const songs = data.results;

        grid.innerHTML = "";

        songs.forEach(song => {
            const card = document.createElement("a");

            card.className = "product-card";
            card.href = `soundtracksdetail.html?id=${song.trackId}`;
            card.innerHTML = `
                <div class="product-image">
                    <img src="${song.artworkUrl100.replace("100x100", "600x600")}"
                         alt="Album artwork">
                </div>

                <div class="product-info">
                    <h3>${escapeHTML(song.trackName)}</h3>
                    <p>By ${escapeHTML(song.artistName)}</p>
                </div>
            `;

            grid.appendChild(card);
        });
    } catch (error) {
        console.error("Lỗi tải nhạc:", error);
        grid.textContent = "Cannot load songs.";
    }
}

function escapeHTML(text) {
    return String(text).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

window.addEventListener("DOMContentLoaded", loadMusic);