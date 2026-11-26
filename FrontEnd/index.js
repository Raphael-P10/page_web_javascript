// Récupération et affichage des projets
var allWorks = [];

fetch("http://localhost:5678/api/works")
    .then(response => response.json())
    .then(works => {
        allWorks = works;
        const gallery = document.querySelector(".gallery");

        if (gallery) {
            works.forEach(work => {
                const figure = document.createElement("figure");
                figure.innerHTML = `
                    <img src="${work.imageUrl}" alt="${work.title}">
                    <figcaption>${work.title}</figcaption>
                `;
                gallery.appendChild(figure);
            });
        }
    });

// Récupération des catégories
fetch("http://localhost:5678/api/categories")
    .then(response => response.json())
    .then(categories => {
        const filters = document.querySelector(".filters");
        const categorySelect = document.querySelector("#category");

        if (filters) {
            const buttonTous = document.createElement("button");
            buttonTous.textContent = "Tous";
            buttonTous.classList.add("active");
            buttonTous.onclick = () => filterWorkByCategory(null, buttonTous);
            filters.appendChild(buttonTous);
        }

        categories.forEach(category => {
            if (filters) {
                const button = document.createElement("button");
                button.textContent = category.name;
                button.onclick = () => filterWorkByCategory(category.id, button);
                filters.appendChild(button);
            }

            if (categorySelect) {
                const option = document.createElement("option");
                option.value = category.id;
                option.textContent = category.name;
                categorySelect.appendChild(option);
            }
        });
    });

// Filtrage des projets
function filterWorkByCategory(categoryId, selectedButton) {

    document.querySelectorAll(".filters button").forEach(button => {
        button.classList.remove("active");
    });

    selectedButton.classList.add("active");

    document.querySelectorAll(".gallery figure").forEach(figure => {
        const title = figure.querySelector("figcaption").textContent;
        const work = allWorks.find(work => work.title === title);

        figure.style.display =
            categoryId === null || work.categoryId === categoryId ? "" : "none";
    });
}