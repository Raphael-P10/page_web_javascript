// Mode édition et déconnexion
const token = localStorage.getItem("token");
const editionMode = document.querySelector("#edition-mode");
const filters = document.querySelector(".filters");
const editButton = document.querySelector("#edit-button");
const login = document.querySelector("#login");

if (token) {
    if (editionMode) editionMode.style.display = "block";
    if (filters) filters.style.display = "none";
    if (editButton) editButton.style.display = "block";

    if (login) {
        login.textContent = "logout";
        login.href = "#";
        login.onclick = () => {
            localStorage.removeItem("token");
            window.location.href = "index.html";
        };
    }
}

// Première modale
const modal = document.querySelector("#modal");
const modalGallery = document.querySelector("#modal-gallery");

if (token && editButton && modal) {
    editButton.onclick = () => {
        modal.style.display = "block";
        modalGallery.innerHTML = "";

        allWorks.forEach(work => {
            const container = document.createElement("div");
            container.innerHTML = `
                <img src="${work.imageUrl}" alt="${work.title}">
                <button type="button">
                    <i class="fa-solid fa-trash-can"></i>
                </button>
            `;

            container.querySelector("button").onclick = () => {
                fetch(`http://localhost:5678/api/works/${work.id}`, {
                    method: "DELETE",
                    headers: { "Authorization": "Bearer " + token }
                }).then(() => window.location.reload());
            };

            modalGallery.appendChild(container);
        });
    };
}

const closeModal = document.querySelector("#close-modal");

if (closeModal) {
    closeModal.onclick = () => modal.style.display = "none";
}

// Deuxième modale
const addPhotoButton = document.querySelector("#add-photo-button");
const addModal = document.querySelector("#add-modal");
const backModal = document.querySelector("#back-modal");
const closeAddModal = document.querySelector("#close-add-modal");

if (addPhotoButton) {
    addPhotoButton.onclick = () => {
        modal.style.display = "none";
        addModal.style.display = "flex";
    };
}

if (backModal) {
    backModal.onclick = () => {
        addModal.style.display = "none";
        modal.style.display = "block";
    };
}

if (closeAddModal) {
    closeAddModal.onclick = () => addModal.style.display = "none";
}

// Aperçu photo
const photoInput = document.querySelector("#photo");
const imagePreview = document.querySelector("#image-preview");

photoInput.onchange = () => {
    if (photoInput.files[0]) {
        imagePreview.src = URL.createObjectURL(photoInput.files[0]);
        imagePreview.style.display = "block";
    }
};

// Ajout d'une photo
const addPhotoForm = document.querySelector("#add-photo-form");

const validateButton = addPhotoForm.querySelector("button[type='submit']");

function checkForm() {
    const photo = photoInput.files[0];
    const title = document.querySelector("#title").value.trim();
    const category = document.querySelector("#category").value;

    validateButton.classList.toggle("active", !!(photo && title && category));
}

photoInput.addEventListener("change", checkForm);
document.querySelector("#title").addEventListener("input", checkForm);
document.querySelector("#category").addEventListener("change", checkForm);

if (addPhotoForm) {
    addPhotoForm.onsubmit = event => {
        event.preventDefault();
        if (!validateButton.classList.contains("active")) return;

        const photo = document.querySelector("#photo").files[0];
        const title = document.querySelector("#title").value.trim();
        const category = document.querySelector("#category").value;

        if (!photo || !title || !category) {
            alert("Veuillez remplir tous les champs.");
            return;
        }

        const formData = new FormData();
        formData.append("image", photo);
        formData.append("title", title);
        formData.append("category", category);

        fetch("http://localhost:5678/api/works", {
            method: "POST",
            headers: { "Authorization": "Bearer " + token },
            body: formData
        })
            .then(response => {
                if (!response.ok) throw new Error();
                return response.json();
            })
            .then(() => {
                alert("Photo ajoutée !");
                window.location.reload();
            })
            .catch(() => alert("Erreur lors de l'ajout de la photo"));
    };
}
