alert("STEP 1：script.js開始");
// SUPABASE CONNECTION

const SUPABASE_URL = "https://rkgknztugqaynqfdnvou.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_6GS1S0pKWbk89tlfs73Z3w_MYwZuDoM";

let supabaseClient = null;

try {
  if (
    !window.supabase ||
    typeof window.supabase.createClient !== "function"
  ) {
    throw new Error("Supabaseライブラリが読み込まれていません");
  }

  supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
  );

  alert("STEP 2：Supabase初期化成功！");
} catch (error) {
  alert("初期化エラー：" + error.message);
}

console.log("Supabase connected!");// ======================================
// YanwaTube
// Main JavaScript
// ======================================

const searchForm = document.getElementById("search-form");
const searchInput = document.getElementById("search-input");
const videoGrid = document.getElementById("video-grid");
const sidebar = document.getElementById("sidebar");
const menuButton = document.getElementById("menu-button");

const uploadButton = document.getElementById("upload-button");
const uploadModal = document.getElementById("upload-modal");
const closeUpload = document.getElementById("close-upload");

const sectionTitle = document.getElementById("section-title");

// ======================================
// DEMO VIDEOS
// ======================================

const videos = [
  {
    title: "YanwaTubeへようこそ！",
    channel: "YanwaTube公式",
    category: "other",
    thumbnail: "",
    views: "1,200回視聴",
    time: "1日前"
  },
  {
    title: "ゲーム動画サンプル",
    channel: "Game Channel",
    category: "game",
    thumbnail: "",
    views: "850回視聴",
    time: "2日前"
  },
  {
    title: "音楽動画サンプル",
    channel: "Music Channel",
    category: "music",
    thumbnail: "",
    views: "560回視聴",
    time: "3日前"
  }
];

// ======================================
// VIDEO DISPLAY
// ======================================

function displayVideos(list) {
  videoGrid.innerHTML = "";

  if (list.length === 0) {
    videoGrid.innerHTML = `
      <div class="empty-state">
        <div>⌕</div>
        <h3>動画が見つかりません</h3>
        <p>別のキーワードで検索してみてください。</p>
      </div>
    `;
    return;
  }

  list.forEach((video, index) => {
    const card = document.createElement("article");
    card.className = "video-card";

    card.innerHTML = `
      <div class="thumbnail">
        <div class="thumbnail-placeholder">▶</div>
      </div>

      <div class="video-info">
        <div class="channel-icon">▶</div>
        <div class="video-text">
          <h3></h3>
          <p class="channel"></p>
          <p class="video-meta"></p>
        </div>
      </div>
    `;

    card.querySelector("h3").textContent = video.title;
    card.querySelector(".channel").textContent = video.channel;
    card.querySelector(".video-meta").textContent =
      `${video.views} ・ ${video.time}`;

    card.addEventListener("click", () => {
      alert("動画再生機能は次の開発段階で追加します！");
    });

    videoGrid.appendChild(card);
  });
}

// ======================================
// SEARCH
// ======================================

searchForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const keyword = searchInput.value.trim().toLowerCase();

  const results = videos.filter(video =>
    video.title.toLowerCase().includes(keyword) ||
    video.channel.toLowerCase().includes(keyword)
  );

  sectionTitle.textContent = keyword
    ? `「${searchInput.value}」の検索結果`
    : "おすすめ動画";

  displayVideos(keyword ? results : videos);
});

// ======================================
// CATEGORY
// ======================================

function selectCategory(category) {
  let filtered = videos;

  if (category === "game" ||
      category === "music" ||
      category === "other") {
    filtered = videos.filter(video =>
      video.category === category
    );
  }

  if (category === "popular") {
    filtered = [...videos].reverse();
  }

  if (category === "new") {
    filtered = [...videos].reverse();
  }

  const titles = {
    all: "おすすめ動画",
    game: "ゲーム",
    music: "音楽",
    other: "その他",
    popular: "人気動画",
    new: "新着動画"
  };

  sectionTitle.textContent = titles[category] || "動画一覧";

  displayVideos(filtered);
}

document.querySelectorAll("[data-category]").forEach(button => {
  button.addEventListener("click", () => {
    const category = button.dataset.category;

    document.querySelectorAll("[data-category]").forEach(item => {
      item.classList.remove("active");
    });

    document.querySelectorAll(
      `[data-category="${category}"]`
    ).forEach(item => {
      item.classList.add("active");
    });

    selectCategory(category);
  });
});

// ======================================
// SIDEBAR
// ======================================

menuButton.addEventListener("click", () => {
  sidebar.classList.toggle("open");
});

// ======================================
// UPLOAD MODAL
// ======================================

uploadButton.addEventListener("click", () => {
  uploadModal.classList.add("show");
});

closeUpload.addEventListener("click", () => {
  uploadModal.classList.remove("show");
});

uploadModal.addEventListener("click", event => {
  if (event.target === uploadModal) {
    uploadModal.classList.remove("show");
  }
});

// ======================================
// HISTORY / FAVORITES
// ======================================

document.getElementById("history-button")
  .addEventListener("click", () => {
    alert("視聴履歴機能は今後追加します。");
  });

document.getElementById("favorite-button")
  .addEventListener("click", () => {
    alert("お気に入り機能は今後追加します。");
  });

// ======================================
// PROFILE
// ======================================

document.getElementById("profile-button")
  .addEventListener("click", () => {
    alert("ログイン機能は今後追加します。");
  });

// ======================================
// LOAD VIDEOS FROM SUPABASE
// ======================================

async function loadVideos() {
  try {
    if (!supabaseClient) {
      throw new Error("Supabase clientが初期化されていません");
    }

    const { data, error } = await supabaseClient
      .from("videos")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;

    console.log("取得した動画:", data);

    sectionTitle.textContent = "おすすめ動画";

    const loadedVideos = data.map(video => ({
      title: video.title,
      channel: video.channel_name,
      category: video.category,
      thumbnail: video.thumbnail_url,
      views: video.views + "回視聴",
      time: new Date(video.created_at).toLocaleDateString("ja-JP")
    }));

    displayVideos(loadedVideos);

  } catch (error) {
    console.error("動画読み込みエラー:", error);

    sectionTitle.textContent = "読み込みエラー";

    videoGrid.innerHTML = `
      <div class="empty-state">
        <h3>動画を読み込めませんでした</h3>
        <p>${error.message}</p>
      </div>
    `;
  }
}

loadVideos();

console.log("YanwaTube initialized!");

// ======================================
// SUPABASE CONNECTION TEST
// ======================================

(async function () {

  result.style.cssText = `
    position: fixed;
    bottom: 20px;
    left: 20px;
    z-index: 999999;
    background: #222;
    color: white;
    padding: 16px;
    border: 2px solid #ff3030;
    border-radius: 10px;
  `;

  result.textContent = "Supabase接続確認中...";
  document.body.appendChild(result);

  if (!supabaseClient) {
    result.textContent = "Supabaseライブラリが読み込まれていません";
    return;
  }

  try {
    const { error } = await supabaseClient
      .from("videos")
      .select("id")
      .limit(1);

    result.textContent = error
      ? "通信エラー: " + error.message
      : "Supabase接続成功！";
  } catch (error) {
    result.textContent = "エラー: " + error.message;
  }
})();
