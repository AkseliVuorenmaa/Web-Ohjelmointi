const searchInput = document.getElementById("search");
const serviceCards = document.querySelectorAll(".service-card");
const statusText = document.getElementById("status");

if (searchInput) {

    searchInput.addEventListener("input", () => {

        const searchTerm = searchInput.value.toLowerCase();

        let visibleCards = 0;

        serviceCards.forEach(card => {

            const text = card.textContent.toLowerCase();

            if (text.includes(searchTerm)) {
                card.style.display = "block";
                visibleCards++;
            } else {
                card.style.display = "none";
            }

        });

        statusText.textContent =
            `${visibleCards} palvelua näkyvissä`;

    });

}

/* localStorage */

const nameInput = document.getElementById("name");

if (nameInput) {

    nameInput.value =
        localStorage.getItem("customerName") || "";

    nameInput.addEventListener("input", () => {

        localStorage.setItem(
            "customerName",
            nameInput.value
        );

    });

}

const form = document.querySelector("form");

if (form) {

    form.addEventListener("submit", (event) => {

        if (!form.checkValidity()) {

            event.preventDefault();

            const firstInvalid =
                form.querySelector(":invalid");

            firstInvalid.focus();
        }

    });

}

/* Onnistuiko huoltopyynnön lähetys */

const successMessage =
    document.getElementById("successMessage");

if (form && successMessage) {

    form.addEventListener("submit", (event) => {

        event.preventDefault();

        if (form.checkValidity()) {

            successMessage.textContent =
                "Huoltopyyntö vastaanotettu.";

        }

    });

}

const nameError =
    document.getElementById("nameError");

if (nameInput && nameError) {

    nameInput.addEventListener("input", () => {

        if (!nameInput.validity.valid) {

            nameError.textContent =
                "Nimi saa sisältää vain kirjaimia ja välilyöntejä.";

        } else {

            nameError.textContent = "";

        }

    });

}

const registrationInput =
    document.getElementById("registration");

const regError =
    document.getElementById("regError");

if (registrationInput && regError) {

    registrationInput.addEventListener("input", () => {

        if (!registrationInput.validity.valid) {

            regError.textContent =
                "Anna rekisterinumero muodossa ABC-123.";

        } else {

            regError.textContent = "";

        }

    });

}

const emailInput =
    document.getElementById("email");

const emailError =
    document.getElementById("emailError");

if (emailInput && emailError) {

    emailInput.addEventListener("input", () => {

        if (!emailInput.validity.valid) {

            emailError.textContent =
                "Anna sähköpostiosoite muodossa nimi@posti.com.";

        } else {

            emailError.textContent = "";

        }

    });

}