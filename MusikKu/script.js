const $ = (id) => document.getElementById(id);
const KUNCI_PL = "musikku_multi_pl_v9";

let dataLagu = [];
let hasilTampil = [];
let kataKunci = "";
let playlists = muatPlaylist();
let aktifId = playlists[0]?.id || null;

const audio = new Audio();
let putarKey = null;

const kosongHtml = `<div class="col-span-full rounded-2xl border border-dashed border-[#d9be76] bg-[#fffdf6] px-6 py-14 text-center space-y-1.5"><p class="text-base font-medium text-[#473019]">Belum ada lagu yang ditampilkan</p><p class="text-xs sm:text-sm text-[#7d6040]">Masukkan kata kunci di kolom pencarian untuk melihat daftar lagu.</p></div>`;
const loadingHtml = Array(4).fill(`<div class="bg-[#fffdf6] border border-[#e6d39c] rounded-2xl p-4 space-y-3 animate-pulse"><div class="aspect-square rounded-xl bg-[#f3e1a5]"></div><div class="h-4 bg-[#f3e1a5] rounded w-3/4"></div><div class="h-3 bg-[#f3e1a5] rounded w-1/2"></div></div>`).join("");

function muatPlaylist() {
    try {
        const raw = JSON.parse(localStorage.getItem(KUNCI_PL) || "[]");
        if (!Array.isArray(raw)) return [];
        return raw.map((p, i) => ({
        id: String(p?.id || `pl-${i}-${Date.now()}`),
        nama: String(p?.nama || "Playlist"),
        lagu: Array.isArray(p?.lagu) ? p.lagu : []
        }));
    } catch {
        return [];
    }
}

function simpanPlaylist() {
    try {
        localStorage.setItem(KUNCI_PL, JSON.stringify(playlists));
    } catch {}
}

const durasi = (s) => (!s ? "-" : `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`);
const plAktif = () => playlists.find((p) => String(p.id) === String(aktifId)) || playlists[0] || null;
const daftarPlLagu = (idLagu) => playlists.filter((p) => p.lagu.some((x) => String(x.id) === String(idLagu)));

const ringkasLagu = (lagu, idx = 0) => ({
    id: String(lagu?.id ?? `${lagu?.title || "lagu"}-${lagu?.artist?.name || "artis"}-${idx}`),
    title: lagu?.title || "-",
    artist: lagu?.artist?.name || "-",
    cover: lagu?.album?.cover_medium || lagu?.album?.cover_small || lagu?.album?.cover_big || "",
    duration: Number(lagu?.duration) || 0,
    preview: lagu?.preview || ""
});

function stopAudio() {
    audio.pause();
    audio.currentTime = 0;
    putarKey = null;
    syncAudioBtns();
}

function syncAudioBtns() {
    const jalan = !audio.paused;
    document.querySelectorAll("[data-key]").forEach((btn) => {
        const aktif = jalan && btn.dataset.key === putarKey;
        btn.textContent = aktif ? "Pause" : "Preview";
        btn.classList.toggle("bg-[#edd282]", aktif);
    });
}

function togglePreview(url, judul, artis, key) {
    if (!url) return;
    if (putarKey === key && !audio.paused) return audio.pause();
    if (audio.src !== url) audio.src = url;
    putarKey = key;
    syncAudioBtns();
    audio.play().then(() => {
        $("statusInfo").textContent = `Memutar: ${judul} — ${artis}`;
        syncAudioBtns();
    }).catch(() => { putarKey = null; syncAudioBtns(); });
}

audio.addEventListener("ended", () => { putarKey = null; syncAudioBtns(); });
audio.addEventListener("pause", syncAudioBtns);

function syncGridPlBtns() {
    $("gridLagu").querySelectorAll("[data-aksi='pl']").forEach((btn) => {
        const masuk = daftarPlLagu(btn.dataset.id);
        btn.textContent = masuk.length ? `Di ${masuk.length} Playlist` : "+ Playlist";
        btn.className = `w-full py-2 rounded-xl text-xs font-semibold cursor-pointer transition ${masuk.length ? "bg-[#6e4726] text-[#fdf5d9]" : "bg-[#f5e4a8] hover:bg-[#ebd488] text-[#473019]"}`;
    });
}

function renderPlaylist(catatan = "") {
    $("bagianPlaylist").classList.remove("hidden");

    if (!playlists.length) {
        $("infoPlaylist").textContent = "0 lagu tersimpan · Buat nama playlist di atas";
        $("daftarPlaylist").innerHTML = `<p class="text-xs text-[#7d6040] py-4 text-center">Belum ada playlist. Ketik nama playlist lalu klik <b>+ Buat</b>.</p>`;
        return;
    }

    const pl = plAktif();
    aktifId = pl.id;
    const totalLagu = playlists.reduce((n, p) => n + p.lagu.length, 0);
    $("infoPlaylist").textContent = `${playlists.length} playlist · ${totalLagu} lagu tersimpan${catatan ? ` · ${catatan}` : ""}`;

    const tabs = `
        <div class="pb-3 flex flex-wrap gap-2 border-b border-[#efe0ad]">
        ${playlists.map((p) => `<button type="button" data-pilih="${p.id}" class="px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer border transition ${String(p.id) === String(pl.id) ? "bg-[#6e4726] text-[#fdf5d9] border-[#6e4726]" : "bg-[#fcf7e6] hover:bg-[#f5e4a8] text-[#473019] border-[#d9be76]"}">${p.nama} (${p.lagu.length})</button>`).join("")}
        </div>
    `;

    const isi = pl.lagu.length ? pl.lagu.map((item, i) => `
        <div class="py-3 flex items-center justify-between gap-3">
        <div class="flex items-center gap-3 min-w-0">
            <span class="text-xs font-bold text-[#8a6d4b] w-5">${i + 1}.</span>
            <img src="${item.cover}" alt="${item.title}" class="w-11 h-11 rounded-lg object-cover bg-[#f8e8b0] shrink-0" />
            <div class="min-w-0">
            <p class="text-sm font-semibold text-[#332212] truncate">${item.title}</p>
            <p class="text-xs text-[#6b5033] truncate">${item.artist} · ${durasi(item.duration)}</p>
            </div>
        </div>
        <div class="flex gap-2 shrink-0">
            ${item.preview ? `<button type="button" data-pl-aksi="preview" data-i="${i}" data-key="pl-${i}" class="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#f5e4a8] hover:bg-[#ebd488] border border-[#d9be76] cursor-pointer">Preview</button>` : ""}
            <button type="button" data-pl-aksi="hapus" data-id="${item.id}" class="px-3 py-1.5 rounded-lg text-xs bg-[#fcf7e6] hover:bg-[#f5e4a8] border border-[#d9be76] cursor-pointer">Hapus</button>
        </div>
        </div>
    `).join("") : `<p class="text-xs text-[#7d6040] py-5 text-center">Playlist <b>${pl.nama}</b> masih kosong.</p>`;

    $("daftarPlaylist").innerHTML = tabs + isi;
    syncAudioBtns();
}

function tutupModal() {
    $("modalDetail").classList.add("hidden");
    $("isiModal").querySelector("audio")?.pause();
}

function bukaPilihPlaylist(lagu, idx = 0) {
    const itemBaru = ringkasLagu(lagu, idx);
    stopAudio();

    $("judulModal").textContent = "Simpan ke Playlist";
    $("isiModal").innerHTML = `
        <div>
        <p class="font-bold text-[#332212]">${itemBaru.title}</p>
        <p class="text-xs text-[#7a4f28]">${itemBaru.artist}</p>
        </div>

        <div class="space-y-2">
        <p class="text-xs font-semibold text-[#6e5234]">Pilih playlist:</p>
        <div id="listCekPl" class="space-y-2">
            ${playlists.length ? playlists.map((p) => {
            const checked = p.lagu.some((x) => String(x.id) === String(itemBaru.id)) ? "checked" : "";
            return `<label class="flex items-center justify-between bg-[#fcf7e6] border border-[#e6d39c] rounded-xl px-3.5 py-2.5 cursor-pointer"><span class="text-sm font-medium text-[#332212]">${p.nama} (${p.lagu.length})</span><input type="checkbox" data-cek-pl="${p.id}" ${checked} class="accent-[#6e4726] w-4 h-4 cursor-pointer" /></label>`;
            }).join("") : `<p class="text-xs text-[#7d6040]">Belum ada playlist. Buat di bawah ini.</p>`}
        </div>
        </div>

        <div class="space-y-1.5">
        <label for="inputPlBaruModal" class="block text-xs font-semibold text-[#6e5234]">Buat playlist baru &amp; langsung masukkan lagu:</label>
        <div class="flex gap-2">
            <input id="inputPlBaruModal" type="text" placeholder="Nama playlist baru..." class="flex-1 rounded-xl bg-[#fcf7e6] border border-[#d9be76] px-3 py-2 text-xs" />
            <button id="btnBuatLangsung" type="button" class="rounded-xl bg-[#f5e4a8] hover:bg-[#ebd488] border border-[#d9be76] text-xs font-semibold px-3 py-2 cursor-pointer">+ Buat &amp; Masuk</button>
        </div>
        </div>

        <button id="btnSimpanCek" type="button" class="w-full py-2.5 rounded-xl bg-[#6e4726] hover:bg-[#57371c] text-[#fdf5d9] font-semibold cursor-pointer">Simpan Pilihan</button>
    `;

    $("btnBuatLangsung").onclick = () => {
        const nama = $("inputPlBaruModal").value.trim();
        if (!nama) return;
        let pl = playlists.find((p) => p.nama.toLowerCase() === nama.toLowerCase());
        if (!pl) {
        pl = { id: "pl-" + Date.now() + "-" + playlists.length, nama, lagu: [] };
        playlists.push(pl);
        }
        if (!pl.lagu.some((x) => String(x.id) === String(itemBaru.id))) {
        pl.lagu.push(itemBaru);
        }
        aktifId = pl.id;
        simpanPlaylist();
        renderPlaylist(`Masuk ke "${pl.nama}"`);
        syncGridPlBtns();
        tutupModal();
    };

    $("btnSimpanCek").onclick = () => {
        const tujuan = [];
        $("listCekPl").querySelectorAll("[data-cek-pl]").forEach((cb) => {
        const pl = playlists.find((p) => String(p.id) === String(cb.dataset.cekPl));
        if (!pl) return;
        if (cb.checked) {
            if (!pl.lagu.some((x) => String(x.id) === String(itemBaru.id))) pl.lagu.push(itemBaru);
            aktifId = pl.id;
            tujuan.push(pl.nama);
        } else {
            pl.lagu = pl.lagu.filter((x) => String(x.id) !== String(itemBaru.id));
        }
        });
        simpanPlaylist();
        renderPlaylist(tujuan.length ? `Masuk ke ${tujuan.join(", ")}` : "");
        syncGridPlBtns();
        tutupModal();
    };

    $("modalDetail").classList.remove("hidden");
}

function bukaDetail(i) {
    const lagu = hasilTampil[i];
    if (!lagu) return;
    const item = ringkasLagu(lagu, i);
    stopAudio();
    const masuk = daftarPlLagu(item.id);

    $("judulModal").textContent = item.title;
    $("isiModal").innerHTML = `
        <img src="${lagu.album?.cover_big || lagu.album?.cover_medium || ""}" alt="${item.title}" class="w-full aspect-square object-cover rounded-xl bg-[#f8e8b0]" />
        <div><p class="text-base font-bold text-[#332212]">${item.title}</p><p class="text-sm text-[#7a4f28]">${item.artist}</p></div>
        ${item.preview ? `<audio controls src="${item.preview}" class="w-full h-9"></audio>` : ""}
        <div class="grid grid-cols-2 gap-2 text-xs bg-[#fcf7e6] p-3 rounded-xl border border-[#efe0ad]">
        <div><span class="text-[#8a6d4b] block">Album</span><b>${lagu.album?.title || "-"}</b></div>
        <div><span class="text-[#8a6d4b] block">Durasi</span><b>${durasi(item.duration)}</b></div>
        </div>
        <div class="flex gap-2">
        <button id="btnModalPl" type="button" class="flex-1 py-2.5 rounded-xl bg-[#f5e4a8] hover:bg-[#ebd488] border border-[#d9be76] text-[#332212] font-semibold cursor-pointer">${masuk.length ? `Di ${masuk.length} Playlist` : "+ Playlist"}</button>
        <a href="${lagu.link || "#"}" target="_blank" rel="noopener noreferrer" class="flex-1 text-center py-2.5 rounded-xl bg-[#6e4726] hover:bg-[#57371c] text-[#fdf5d9] font-semibold">Buka di Deezer</a>
        </div>
    `;
    $("btnModalPl").onclick = () => bukaPilihPlaylist(lagu, i);
    $("modalDetail").classList.remove("hidden");
}

function renderHasil() {
    if (!kataKunci) {
        $("statusInfo").textContent = "Belum ada pencarian";
        $("gridLagu").innerHTML = kosongHtml;
        return;
    }
    const daftar = [...dataLagu];
    const sort = $("urutkan").value;
    if (sort === "title-asc") daftar.sort((a, b) => (a.title || "").localeCompare(b.title || "", "id"));
    else if (sort === "artist-asc") daftar.sort((a, b) => (a.artist?.name || "").localeCompare(b.artist?.name || "", "id"));
    else if (sort === "duration-desc") daftar.sort((a, b) => (b.duration || 0) - (a.duration || 0));

    hasilTampil = daftar;
    $("statusInfo").textContent = `Menampilkan ${hasilTampil.length} lagu untuk "${kataKunci}"`;
    if (!hasilTampil.length) {
        $("gridLagu").innerHTML = `<p class="col-span-full text-center text-sm text-[#7d6040] py-10">Tidak ada lagu untuk "${kataKunci}".</p>`;
        return;
    }

    $("gridLagu").innerHTML = hasilTampil.map((lagu, i) => {
        const item = ringkasLagu(lagu, i);
        const masuk = daftarPlLagu(item.id);
        return `
        <article class="bg-[#fffdf6] border border-[#e6d39c] hover:border-[#8a5a2b] rounded-2xl p-3.5 flex flex-col justify-between gap-3 transition">
            <div class="cursor-pointer" data-aksi="detail" data-i="${i}">
            <img src="${lagu.album?.cover_big || lagu.album?.cover_medium || ""}" alt="${item.title}" loading="lazy" class="w-full aspect-square object-cover rounded-xl bg-[#f8e8b0] mb-3" />
            <div class="flex items-start justify-between gap-2">
                <h3 class="font-semibold text-sm text-[#332212] line-clamp-1">${item.title}</h3>
                <span class="text-[11px] px-2 py-0.5 rounded-md bg-[#f5e4a8] text-[#57371c] shrink-0">${durasi(item.duration)}</span>
            </div>
            <p class="text-xs text-[#6b5033] line-clamp-1 mt-1">${item.artist}</p>
            <p class="text-xs text-[#8f7454] line-clamp-1">${lagu.album?.title || "-"}</p>
            </div>
            <div class="space-y-1.5">
            <div class="flex gap-1.5">
                ${item.preview ? `<button type="button" data-aksi="preview" data-i="${i}" data-key="g-${i}" class="py-2 px-2.5 rounded-xl text-xs font-semibold bg-[#f5e4a8] hover:bg-[#ebd488] border border-[#d9be76] cursor-pointer">Preview</button>` : ""}
                <button type="button" data-aksi="detail" data-i="${i}" class="flex-1 py-2 rounded-xl text-xs bg-[#f5e4a8] hover:bg-[#ebd488] cursor-pointer">Detail</button>
                <a href="${lagu.link || "#"}" target="_blank" rel="noopener noreferrer" class="flex-1 text-center py-2 rounded-xl text-xs font-semibold bg-[#6e4726] hover:bg-[#57371c] text-[#fdf5d9]">Deezer</a>
            </div>
            <button type="button" data-aksi="pl" data-id="${item.id}" data-i="${i}" class="w-full py-2 rounded-xl text-xs font-semibold cursor-pointer transition ${masuk.length ? "bg-[#6e4726] text-[#fdf5d9]" : "bg-[#f5e4a8] hover:bg-[#ebd488] text-[#473019]"}">${masuk.length ? `Di ${masuk.length} Playlist` : "+ Playlist"}</button>
            </div>
        </article>
        `;
    }).join("");
    syncAudioBtns();
}

function resetAll() {
    stopAudio();
    kataKunci = "";
    dataLagu = [];
    hasilTampil = [];
    $("inputCari").value = "";
    $("urutkan").value = "default";
    renderHasil();
}

$("formCari").addEventListener("submit", (e) => {
    e.preventDefault();
    const q = $("inputCari").value.trim();
    if (!q) return resetAll();
    stopAudio();
    kataKunci = q;
    $("urutkan").value = "default";
    $("statusInfo").textContent = `Mencari "${q}"...`;
    $("gridLagu").innerHTML = loadingHtml;

    const cb = "cbMusikKu_" + Date.now();
    const s = document.createElement("script");
    window[cb] = (res) => {
        delete window[cb];
        s.remove();
        dataLagu = Array.isArray(res?.data) ? res.data : [];
        renderHasil();
    };
    s.src = `https://api.deezer.com/search?q=${encodeURIComponent(q)}&limit=20&output=jsonp&callback=${cb}`;
    document.body.appendChild(s);
});

$("btnReset").addEventListener("click", resetAll);
$("urutkan").addEventListener("change", () => { stopAudio(); renderHasil(); });

$("gridLagu").addEventListener("click", (e) => {
    const el = e.target.closest("[data-aksi]");
    if (!el) return;
    const i = Number(el.dataset.i);
    const lagu = hasilTampil[i];
    if (el.dataset.aksi === "preview" && lagu) togglePreview(lagu.preview, lagu.title, lagu.artist?.name, `g-${i}`);
    else if (el.dataset.aksi === "detail") bukaDetail(i);
    else if (el.dataset.aksi === "pl" && lagu) bukaPilihPlaylist(lagu, i);
});

$("formPlaylistBaru").addEventListener("submit", (e) => {
    e.preventDefault();
    const nama = $("inputNamaPlaylist").value.trim();
    if (!nama) return;
    const sama = playlists.find((p) => p.nama.toLowerCase() === nama.toLowerCase());
    if (sama) aktifId = sama.id;
    else {
        const baru = { id: "pl-" + Date.now() + "-" + playlists.length, nama, lagu: [] };
        playlists.push(baru);
        aktifId = baru.id;
    }
    $("inputNamaPlaylist").value = "";
    simpanPlaylist();
    renderPlaylist(`Playlist "${nama}" aktif`);
    syncGridPlBtns();
});

$("daftarPlaylist").addEventListener("click", (e) => {
    const pilih = e.target.closest("[data-pilih]");
    if (pilih) {
        aktifId = pilih.dataset.pilih;
        if (putarKey?.startsWith("pl-")) stopAudio();
        renderPlaylist();
        return;
    }
    const btn = e.target.closest("[data-pl-aksi]");
    const pl = plAktif();
    if (!btn || !pl) return;
    if (btn.dataset.plAksi === "preview") {
        const item = pl.lagu[Number(btn.dataset.i)];
        if (item) togglePreview(item.preview, item.title, item.artist, `pl-${btn.dataset.i}`);
    } else if (btn.dataset.plAksi === "hapus") {
        stopAudio();
        pl.lagu = pl.lagu.filter((x) => String(x.id) !== String(btn.dataset.id));
        simpanPlaylist();
        renderPlaylist();
        syncGridPlBtns();
    }
});

$("btnKosongkanPlaylist").addEventListener("click", () => {
    stopAudio();
    playlists = [];
    aktifId = null;
    simpanPlaylist();
    renderPlaylist();
    syncGridPlBtns();
});

$("tutupModal").addEventListener("click", tutupModal);
$("modalDetail").addEventListener("click", (e) => { if (e.target === $("modalDetail")) tutupModal(); });

renderPlaylist();