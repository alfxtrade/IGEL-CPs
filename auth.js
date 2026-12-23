
import { supabaseClient } from "./supabase.js";

const { data, error } =
    await supabaseClient.auth.getSession();

if (error || !data.session) {
    window.location.replace("login.html");
}

const logoutButton =
    document.getElementById("logoutButton");

if (logoutButton) {
    logoutButton.addEventListener("click", async function () {
        const { error } =
            await supabaseClient.auth.signOut();

        if (error) {
            alert("Logout gagal: " + error.message);
            return;
        }

        window.location.replace("login.html");
    });
}
