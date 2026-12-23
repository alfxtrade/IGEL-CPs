
import { supabaseClient } from "./supabase.js";

async function tampilkanProfil() {
    const { data, error } = await supabaseClient.auth.getUser();

    if (error || !data.user) {
        window.location.replace("login.html");
        return;
    }

    const user = data.user;
    const metadata = user.user_metadata || {};

    document.getElementById("profileNama").textContent =
        metadata.nama_lengkap || "-";

    document.getElementById("profileEmail").textContent =
        user.email || "-";

    document.getElementById("profileHP").textContent =
        metadata.nomor_hp || "-";

    document.getElementById("profileStatus").textContent =
        user.email_confirmed_at ? "Terverifikasi" : "Belum Terverifikasi";
}

tampilkanProfil();
