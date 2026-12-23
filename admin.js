
import { supabaseClient } from "./supabase.js";

// Periksa login
const { data: authData, error: authError } =
    await supabaseClient.auth.getUser();

if (authError || !authData.user) {
    window.location.replace("login.html");
} else {
    // Periksa role
    const { data: profile, error: profileError } =
        await supabaseClient
            .from("profiles")
            .select("role")
            .eq("id", authData.user.id)
            .single();

    if (profileError || !profile || profile.role !== "admin") {
        alert("Akses ditolak! Khusus Admin ALFxTrade.");
        window.location.replace("index.html");
    } else {
        tampilkanMember();
    }
}

// Tampilkan daftar member
async function tampilkanMember() {
    const memberList = document.getElementById("memberList");
    const totalMember = document.getElementById("totalMember");

    const { data: members, error } =
        await supabaseClient
            .from("profiles")
            .select("id, nama_lengkap, email, nomor_hp, role")
            .order("created_at", { ascending: false });

    if (error) {
        console.error(error);
        memberList.innerHTML =
            "<tr><td colspan='5'>Gagal mengambil data member</td></tr>";
        return;
    }

    totalMember.textContent = members.length;

    memberList.innerHTML = "";

    if (members.length === 0) {
        memberList.innerHTML =
            "<tr><td colspan='5'>Belum ada member</td></tr>";
        return;
    }

    members.forEach(function(member) {
        const row = document.createElement("tr");

        const values = [
            member.nama_lengkap || "-",
            member.email || "-",
            member.nomor_hp || "-",
            "-",
            member.role || "member"
        ];

        values.forEach(function(value) {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        memberList.appendChild(row);
    });
}

// Logout
document.getElementById("logoutButton")
    .addEventListener("click", async function() {
        const { error } = await supabaseClient.auth.signOut();

        if (error) {
            alert("Logout gagal: " + error.message);
            return;
        }

        window.location.replace("login.html");
    });
