// Connexion
const loginForm = document.querySelector("#login-form");

if (loginForm) {
    loginForm.addEventListener("submit", event => {
        event.preventDefault();

        fetch("http://localhost:5678/api/users/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email: document.querySelector("#email").value,
                password: document.querySelector("#password").value
            })
        })
            .then(response => {
                console.log("Statut de la réponse :", response.status);
                return response.json();
            })
            .then(data => {
                console.log("Réponse du serveur :", data);

                if (data.token) {
                    localStorage.setItem("token", data.token);
                    console.log("Token enregistré :", localStorage.getItem("token"));
                    window.location.href = "index.html";
                } else {
                    alert("Identifiants incorrects");
                }
            })
            .catch(error => {
                console.error("Erreur de connexion :", error);
                alert("Impossible de contacter le serveur.");
            });
    });
}