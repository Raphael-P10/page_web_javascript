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
                })
                    .then(response => {
                        if (!response.ok) throw new Error();

                        allWorks = allWorks.filter(item => item.id !== work.id);

                        container.remove();

                        document.querySelectorAll(".gallery figure").forEach(figure => {
                            if (figure.querySelector("img").src === work.imageUrl) {
                                figure.remove();
                            }
                        });
                    })
                    .catch(() => alert("Erreur lors de la suppression de la photo"));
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
    const photo = photoInput.files[0];

    if (photo) {
        const formatsAutorises = ["image/jpeg", "image/png"];
        const tailleMax = 4 * 1024 * 1024;

        if (!formatsAutorises.includes(photo.type)) {
            alert("Veuillez sélectionner une image au format JPG ou PNG.");
            photoInput.value = "";
            return;
        }

        if (photo.size > tailleMax) {
            alert("L'image ne doit pas dépasser 4 Mo.");
            photoInput.value = "";
            return;
        }

        imagePreview.src = URL.createObjectURL(photo);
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
            .then(newWork => {
                allWorks.push(newWork);

                const figure = document.createElement("figure");
                figure.innerHTML = `
        <img src="${newWork.imageUrl}" alt="${newWork.title}">
        <figcaption>${newWork.title}</figcaption>
    `;
                document.querySelector(".gallery").appendChild(figure);

                const container = document.createElement("div");
                container.innerHTML = `
        <img src="${newWork.imageUrl}" alt="${newWork.title}">
        <button type="button">
            <i class="fa-solid fa-trash-can"></i>
        </button>
    `;

                container.querySelector("button").onclick = () => {
                    fetch(`http://localhost:5678/api/works/${newWork.id}`, {
                        method: "DELETE",
                        headers: { "Authorization": "Bearer " + token }
                    })
                        .then(response => {
                            if (!response.ok) throw new Error();

                            allWorks = allWorks.filter(item => item.id !== newWork.id);
                            container.remove();
                            figure.remove();
                        })
                        .catch(() => alert("Erreur lors de la suppression de la photo"));
                };

                modalGallery.appendChild(container);

                addPhotoForm.reset();
                imagePreview.style.display = "none";
                validateButton.classList.remove("active");

                addModal.style.display = "none";
                modal.style.display = "block";

                alert("Photo ajoutée !");
            })
            .catch(() => alert("Erreur lors de l'ajout de la photo"));
    };
}
