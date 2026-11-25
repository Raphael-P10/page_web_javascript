// Connexion
const loginForm = document.querySelector("#login-form");

if (loginForm) {
    loginForm.addEventListener("submit", event => {
        event.preventDefault();

        fetch("http://localhost:5678/api/users/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                email: document.querySelector("#email").value,
                password: document.querySelector("#password").value
            })
        })
            .then(response => response.json())
            .then(data => {
                if (data.token) {
                    localStorage.setItem("token", data.token);
                    window.location.href = "index.html";
                } else {
                    alert("Identifiants incorrects");
                }
            });
    });
}