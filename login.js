import { supabaseClient } from "./supabase.js";
const loginForm = document.getElementById("loginForm");
const loginMessage = document.getElementById("loginMessage");

loginForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    loginMessage.textContent = "Sedang memproses login...";

    const { data, error } = await supabaseClient.auth.signInWithPassword({
        email: email,
        password: password
    });

    if (error) {
        loginMessage.textContent = "Login gagal: " + error.message;
        loginMessage.style.color = "red";
        return;
    }

    loginMessage.textContent = "Login berhasil!";
    loginMessage.style.color = "green";

    window.location.href = "index.html";
});
