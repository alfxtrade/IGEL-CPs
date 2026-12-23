
import { supabaseClient } from "./supabase.js";

const registerForm = document.getElementById("registerForm");
const registerMessage = document.getElementById("registerMessage");

registerForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const nama = document.getElementById("nama").value.trim();
    const nomor_hp = document.getElementById("nomor_hp").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    registerMessage.textContent = "Sedang membuat akun...";

    const { data, error } = await supabaseClient.auth.signUp({
        email: email,
        password: password,
        options: {
    data: {
        nama_lengkap: nama,
        nomor_hp: nomor_hp
    }
}
    });

    if (error) {
        registerMessage.textContent = "Registrasi gagal: " + error.message;
        registerMessage.style.color = "red";
        return;
    }

    if (data.session) {
        registerMessage.textContent = "Registrasi berhasil! Silakan login.";
    } else {
        registerMessage.textContent =
            "Pendaftaran berhasil. Periksa email untuk verifikasi akun.";
    }

    registerMessage.style.color = "green";
    registerForm.reset();
});
