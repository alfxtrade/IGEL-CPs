
const tombol = document.querySelector(".btn");

tombol.addEventListener("click", function() {
    alert("Terima kasih sudah mengunjungi ALFxTrade!");
});

function hitungRR() {

    const entry = Number(document.getElementById("entry").value);
    const sl = Number(document.getElementById("sl").value);
    const tp = Number(document.getElementById("tp").value);

    const risk = Math.abs(entry - sl);
    const reward = Math.abs(tp - entry);

    if (entry <= 0 || risk === 0 || reward === 0) {
        document.getElementById("hasil").innerText =
            "Masukkan harga yang valid!";
        return;
    }

    const rr = reward / risk;

    document.getElementById("hasil").innerText =
        "Risk Reward: 1 : " + rr.toFixed(2);
}

function hitungLot() {

    const modal = Number(document.getElementById("modal").value);
    const riskPercent = Number(document.getElementById("riskPercent").value);
    const entry = Number(document.getElementById("lotEntry").value);
    const sl = Number(document.getElementById("lotSL").value);
    const contract = Number(document.getElementById("contractSize").value);

    const hasil = document.getElementById("hasilLot");

    if (
        modal <= 0 ||
        riskPercent <= 0 ||
        riskPercent > 100 ||
        entry <= 0 ||
        sl <= 0 ||
        entry === sl ||
        contract <= 0
    ) {
        hasil.innerText = "Periksa kembali data yang dimasukkan!";
        return;
    }

    const jarakSL = Math.abs(entry - sl);
    const risikoUang = modal * riskPercent / 100;

    const lot = risikoUang / (jarakSL * contract);

    const lotAman = Math.floor(lot * 100) / 100;

    hasil.innerHTML =
        "Risiko Uang: $" + risikoUang.toFixed(2) +
        "<br>Jarak Stop Loss: $" + jarakSL.toFixed(2) +
        "<br>Estimasi Lot: " + lotAman.toFixed(3) +
        "<br>Lot Maksimal Teoretis: " + lot.toFixed(4);
}

function tampilkanJurnal() {
    const jurnal = JSON.parse(localStorage.getItem("jurnalALFxTrade")) || [];
    const daftar = document.getElementById("daftarJurnal");

    if (!daftar) {
        console.error("ID daftarJurnal tidak ditemukan di HTML!");
        return;
    }

    daftar.innerHTML = "";

    jurnal.forEach(function(item) {
        const catatan = document.createElement("div");

        const isProfit = item.status === "PROFIT";
        const warna = isProfit ? "profit" : "loss";
        const tanda = isProfit ? "+" : "-";
        const hasil = Math.abs(Number(item.hasil));

        
catatan.innerHTML = `
    <hr>
    <p>${item.tanggal || "-"}</p>
    <h3>${item.pair}</h3>
    <p>${item.posisi}</p>
    <p><span class="${warna}">${item.status}</span></p>
    <h2 class="${warna}">${tanda}$${hasil.toFixed(2)}</h2>
    <button onclick="hapusJurnal(${jurnal.indexOf(item)})" class="btn-hapus">
        HAPUS TRANSAKSI
    </button>
`;


        daftar.appendChild(catatan);
    });
}


function simpanJurnal() {
    const pair = document.getElementById("pair").value.trim();
    const posisi = document.getElementById("posisi").value;
    const status = document.getElementById("status").value;
    const nilai = document.getElementById("hasilTrading").value;

    if (pair === "" || nilai === "") {
        alert("Lengkapi semua data jurnal!");
        return;
    }

    const jurnal = JSON.parse(localStorage.getItem("jurnalALFxTrade")) || [];

    jurnal.push({
    pair: pair.toUpperCase(),
    posisi: posisi,
    status: status,
    hasil: Number(nilai),
    tanggal: new Date().toLocaleString("id-ID")
});

    localStorage.setItem("jurnalALFxTrade", JSON.stringify(jurnal));

    document.getElementById("pair").value = "";
    document.getElementById("hasilTrading").value = "";

    tampilkanJurnal();
    hitungDashboard();
    buatGrafik();
    buatGrafikEquity();

    alert("Jurnal berhasil disimpan!");
}


function hitungDashboard() {
    const jurnal = JSON.parse(localStorage.getItem("jurnalALFxTrade")) || [];

    const totalTransaksi = jurnal.length;

    const profit = jurnal
        .filter(item => item.status === "PROFIT")
        .reduce((total, item) => total + Math.abs(item.hasil), 0);

    const loss = jurnal
        .filter(item => item.status === "LOSS")
        .reduce((total, item) => total + Math.abs(item.hasil), 0);

    const jumlahWin = jurnal.filter(item => item.status === "PROFIT").length;

    const winRate = totalTransaksi > 0
        ? (jumlahWin / totalTransaksi) * 100
        : 0;

    const totalPL = profit - loss;
    // MAX CONSECUTIVE WINS & LOSSES
let currentWins = 0;
let currentLosses = 0;
let maxWins = 0;
let maxLosses = 0;

jurnal.forEach(item => {
    if (item.status === "PROFIT") {
        currentWins++;
        currentLosses = 0;
        maxWins = Math.max(maxWins, currentWins);
    } else if (item.status === "LOSS") {
        currentLosses++;
        currentWins = 0;
        maxLosses = Math.max(maxLosses, currentLosses);
    }
});

// RISK OF RUIN
const riskOfRuinEl = document.getElementById("riskOfRuin");

let riskOfRuin = 0;

if (winRate < 50 && totalTransaksi > 0) {
    riskOfRuin = Math.min(
        100,
        Math.pow((100 - winRate) / 100, 10) * 100
    );
}

if (riskOfRuinEl) {
    riskOfRuinEl.innerText = riskOfRuin.toFixed(2) + "%";
    riskOfRuinEl.style.color =
        riskOfRuin >= 50 ? "#ef4444" : "#22c55e";
}

// TAMPILKAN MAX WINS 
const maxWinsEl = document.getElementById("maxWins");

if (maxWinsEl) {
    maxWinsEl.innerText = maxWins;
    maxWinsEl.style.color = "#22c55e";
}

// TAMPILKAN MAX LOSSES
const maxLossesEl = document.getElementById("maxLosses");

if (maxLossesEl) {
    maxLossesEl.innerText = maxLosses;
    maxLossesEl.style.color = "#ef4444";
}
// TAMPILKAN HASIL
document.getElementById("maxWins").innerText = maxWins;
document.getElementById("maxLosses").innerText = maxLosses;
    // AVERAGE WIN
const jumlahProfit = jurnal.filter(item => item.status === "PROFIT").length;
const averageWin = jumlahProfit > 0 ? profit / jumlahProfit : 0;

// AVERAGE LOSS
const jumlahLoss = jurnal.filter(item => item.status === "LOSS").length;
const averageLoss = jumlahLoss > 0 ? loss / jumlahLoss : 0;
// EXPECTANCY
const totalTrade = jumlahProfit + jumlahLoss;

const winRateDecimal = totalTrade > 0
    ? jumlahProfit / totalTrade
    : 0;

const lossRateDecimal = totalTrade > 0
    ? jumlahLoss / totalTrade
    : 0;

const expectancy =
    (winRateDecimal * averageWin) -
    (lossRateDecimal * averageLoss);

const expectancyEl = document.getElementById("expectancy");

if (expectancyEl) {
    expectancyEl.textContent = "$" + expectancy.toFixed(2);
    expectancyEl.style.color = expectancy >= 0
        ? "#22c55e"
        : "#ef4444";
}
// TAMPILKAN AVERAGE WIN
const averageWinEl = document.getElementById("averageWin");

if (averageWinEl) {
    averageWinEl.innerText = "+$" + averageWin.toFixed(2);
    averageWinEl.style.color = "#22c55e";
}

// TAMPILKAN AVERAGE LOSS
const averageLossEl = document.getElementById("averageLoss");

if (averageLossEl) {
    averageLossEl.innerText = "-$" + averageLoss.toFixed(2);
    averageLossEl.style.color = "#ef4444";
}
    // BEST TRADE
const bestTrade = jurnal
    .filter(item => item.status === "PROFIT")
    .reduce((max, item) => Math.max(max, Math.abs(Number(item.hasil))), 0);

// WORST TRADE
const worstTrade = jurnal
    .filter(item => item.status === "LOSS")
    .reduce((max, item) => Math.max(max, Math.abs(Number(item.hasil))), 0);

// TAMPILKAN BEST TRADE
const bestEl = document.getElementById("bestTrade");

if (bestEl) {
    bestEl.innerText = "+$" + bestTrade.toFixed(2);
    bestEl.style.color = "#22c55e";
}

// TAMPILKAN WORST TRADE
const worstEl = document.getElementById("worstTrade");

if (worstEl) {
    worstEl.innerText = "-$" + worstTrade.toFixed(2);
    worstEl.style.color = "#ef4444";
}
const profitFactor = loss > 0
    ? profit / loss
    : profit > 0 ? Infinity : 0;

const profitFactorEl = document.getElementById("profitFactor");

if (profitFactorEl) {
    profitFactorEl.innerText = Number.isFinite(profitFactor)
        ? profitFactor.toFixed(2)
        : "∞";

    profitFactorEl.style.color = profitFactor >= 1
        ? "#22c55e"
        : "#ef4444";
}
    const transaksiEl = document.getElementById("totalTransaksi");
const profitEl = document.getElementById("totalProfit");
const lossEl = document.getElementById("totalLoss");
const winRateEl = document.getElementById("winRate");

if (transaksiEl) transaksiEl.innerText = totalTransaksi;
if (profitEl) profitEl.innerText = "$" + profit.toFixed(2);
if (lossEl) lossEl.innerText = "$" + loss.toFixed(2);
if (winRateEl) winRateEl.innerText = winRate.toFixed(1) + "%";

   const pl = document.getElementById("totalPL");

if (pl) {
    pl.innerText = totalPL >= 0
        ? "+$" + totalPL.toFixed(2)
        : "-$" + Math.abs(totalPL).toFixed(2);

    pl.style.color = totalPL >= 0 ? "#22c55e" : "#ef4444";
}

} // PENUTUP hitungDashboard()

let grafikTrading;

function buatGrafik() {
    const jurnal = JSON.parse(localStorage.getItem("jurnalALFxTrade")) || [];

    const totalProfit = jurnal
        .filter(item => item.status === "PROFIT")
        .reduce((total, item) => total + Math.abs(item.hasil), 0);

    const totalLoss = jurnal
        .filter(item => item.status === "LOSS")
        .reduce((total, item) => total + Math.abs(item.hasil), 0);

    const canvas = document.getElementById("grafikTrading");

    if (!canvas || typeof Chart === "undefined") {
        return;
    }

    if (grafikTrading) {
        grafikTrading.destroy();
    }

    grafikTrading = new Chart(canvas, {
        type: "bar",
        data: {
            labels: ["Profit", "Loss"],
            datasets: [{
                label: "Hasil Trading (USD)",
                data: [totalProfit, totalLoss],
                backgroundColor: ["#38bdf8", "#f87171"]
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    labels: { color: "white" }
                }
            },
            scales: {
                x: { ticks: { color: "white" } },
                y: {
                    beginAtZero: true,
                    ticks: { color: "white" }
                }
            }
        }
    });
}

hitungDashboard();
buatGrafik();

tampilkanJurnal();

hitungDashboard();
buatGrafik();

let grafikEquity;


function buatGrafikEquity() {
    const jurnal = JSON.parse(localStorage.getItem("jurnalALFxTrade")) || [];

    let saldo = 0;
    const labels = [];
    const dataEquity = [];

    jurnal.forEach(function(item, index) {
        const hasil = Math.abs(Number(item.hasil));

        saldo += item.status === "PROFIT" ? hasil : -hasil;

        labels.push("Trade " + (index + 1));
        dataEquity.push(saldo);
    });

    // Statistik Equity

const starting = 0;
const current = saldo;

const highest = dataEquity.length
    ? Math.max(...dataEquity)
    : 0;

const lowest = dataEquity.length
    ? Math.min(...dataEquity)
    : 0;
// Perhitungan Drawdown
let peak = 0;
let maxDD = 0;
let maxDDMoney = 0;

dataEquity.forEach(function(value) {
    peak = Math.max(peak, value);

    if (peak > 0) {
    const drawdown = ((peak - value) / peak) * 100;
    maxDD = Math.max(maxDD, drawdown);

    const drawdownMoney = peak - value;
    maxDDMoney = Math.max(maxDDMoney, drawdownMoney);
}
});

const currentDD = peak > 0
    ? ((peak - saldo) / peak) * 100
    : 0;

document.getElementById("currentDrawdown").textContent =
    currentDD.toFixed(2) + "%";

document.getElementById("maxDrawdown").textContent =
    maxDD.toFixed(2) + "%";
    // RECOVERY FACTOR
const recoveryFactor = maxDDMoney > 0
    ? saldo / maxDDMoney
    : 0;

const recoveryEl = document.getElementById("recoveryFactor");

if (recoveryEl) {
    recoveryEl.textContent = recoveryFactor.toFixed(2);
    recoveryEl.style.color = recoveryFactor >= 1
        ? "#22c55e"
        : "#ef4444";
}
    console.log("Current Drawdown:", currentDD);
console.log("Max Drawdown:", maxDD);
document.getElementById("startingBalance").textContent =
    "$" + starting.toFixed(2);

const currentEl = document.getElementById("currentEquity");

if (currentEl) {
    currentEl.textContent = "$" + current.toFixed(2);
    currentEl.style.color = current >= 0 ? "#22c55e" : "#ef4444";
}

document.getElementById("highestEquity").textContent =
    "$" + highest.toFixed(2);

document.getElementById("lowestEquity").textContent =
    "$" + lowest.toFixed(2);

    const nilaiEquity = document.getElementById("nilaiEquity");

    if (nilaiEquity) {
        nilaiEquity.textContent = "Equity: $" + saldo.toFixed(2);
    }

    const canvas = document.getElementById("grafikEquity");

    if (!canvas || typeof Chart === "undefined") return;

    if (grafikEquity) {
        grafikEquity.destroy();
    }

    grafikEquity = new Chart(canvas, {
        type: "line",
        data: {
            labels: labels,
            datasets: [{
                label: "Equity (USD)",
                data: dataEquity,
                segment: {
    borderColor: function(context) {
        const awal = context.p0.parsed.y;
        const akhir = context.p1.parsed.y;

        return akhir >= awal ? "#22c55e" : "#ef4444";
    }
},
borderColor: "#22c55e",
backgroundColor: "rgba(56,189,248,0.15)",
                fill: true,
                tension: 0.3,
                pointRadius: 5,
                pointBackgroundColor: "#ffffff",
                pointBorderColor: "#38bdf8"
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    labels: { color: "white" }
                },
                tooltip: {
                    enabled: true
                }
            },
            scales: {
                x: {
                    ticks: { color: "white" }
                },
                y: {
                    ticks: {
                        color: "white",
                        callback: value => "$" + Number(value).toFixed(2)
                    }
                }
            }
        },
        plugins: [{
            id: "equityLabels",
            afterDatasetsDraw(chart) {
                const ctx = chart.ctx;
                const meta = chart.getDatasetMeta(0);

                ctx.save();
                ctx.font = "bold 12px Arial";
                ctx.fillStyle = "#ffffff";
                ctx.textAlign = "center";

                meta.data.forEach((point, index) => {
                    const value = dataEquity[index];

                    ctx.fillText(
                        "$" + Number(value).toFixed(2),
                        point.x,
                        point.y - 12
                    );
                });

                ctx.restore();
            }
        }]
    });
}

buatGrafikEquity();

/* ACTIVE SIDEBAR MENU */

const sidebarLinks = document.querySelectorAll(".sidebar a");

sidebarLinks.forEach(link => {
    link.addEventListener("click", function () {
        sidebarLinks.forEach(item => {
            item.classList.remove("active");
        });

        this.classList.add("active");
    });
});

/* CONNECT DASHBOARD SUMMARY */

function updateDashboardSummary() {
    const connections = [
        ["startingBalance", "summaryStarting"],
        ["currentEquity", "summaryEquity"],
        ["totalProfit", "summaryProfit"],
        ["totalLoss", "summaryLoss"]
    ];

    connections.forEach(function (item) {
        const source = document.getElementById(item[0]);
        const target = document.getElementById(item[1]);

        if (source && target) {
            target.innerText = source.innerText;
        }
    });
}

updateDashboardSummary();

const summaryObserver = new MutationObserver(function () {
    updateDashboardSummary();
});

["startingBalance", "currentEquity", "totalProfit", "totalLoss"].forEach(function (id) {
    const element = document.getElementById(id);

    if (element) {
        summaryObserver.observe(element, {
            childList: true,
            characterData: true,
            subtree: true
        });
    }
});

// ALFxTRADE LIVE CLOCK

function updateDashboardClock() {
    const now = new Date();

    const dateElement = document.getElementById("dashboardDate");
    const timeElement = document.getElementById("dashboardTime");

    if (dateElement) {
        dateElement.innerText = now.toLocaleDateString("id-ID", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        });
    }

    if (timeElement) {
        timeElement.innerText = now.toLocaleTimeString("id-ID");
    }
}

updateDashboardClock();
setInterval(updateDashboardClock, 1000);

// FILTER TRADING JOURNAL
const searchPair = document.getElementById("searchPair");
const filterStatus = document.getElementById("filterStatus");

if (searchPair) {
    searchPair.addEventListener("input", tampilkanJurnal);
}

if (filterStatus) {
    filterStatus.addEventListener("change", tampilkanJurnal);
}

function hapusJurnal(index) {
    const konfirmasi = confirm("Yakin ingin menghapus transaksi ini?");

    if (!konfirmasi) return;

    const jurnal = JSON.parse(localStorage.getItem("jurnalALFxTrade")) || [];

    jurnal.splice(index, 1);

    localStorage.setItem("jurnalALFxTrade", JSON.stringify(jurnal));

    tampilkanJurnal();
    hitungDashboard();
    buatGrafik();
    buatGrafikEquity();

    alert("Transaksi berhasil dihapus!");
}

function exportJurnal() {
    const jurnal = JSON.parse(localStorage.getItem("jurnalALFxTrade")) || [];

    if (jurnal.length === 0) {
        alert("Belum ada transaksi untuk diekspor!");
        return;
    }

    let csv = "Tanggal,Pair,Posisi,Status,Hasil USD\n";

    jurnal.forEach(function(item) {
        const baris = [
            item.tanggal || "-",
            item.pair || "-",
            item.posisi || "-",
            item.status || "-",
            item.hasil || 0
        ];

        csv += baris.map(function(nilai) {
            return '"' + String(nilai).replace(/"/g, '""') + '"';
        }).join(",") + "\n";
    });

    const blob = new Blob(["\uFEFF" + csv], {
        type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "ALFxTrade_Trading_Journal.csv";

    link.click();

    URL.revokeObjectURL(url);

    alert("Jurnal berhasil diekspor!");
}
