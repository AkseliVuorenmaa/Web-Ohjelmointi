let closedDates = [];

const searchInput =
    document.getElementById("search");

const statusText =
    document.getElementById("status");

/* localStorage */

/* Huoltopyyntölomakkeen nimen tallennus */

const savedNameInput = document.getElementById("name");

if (savedNameInput) {

    savedNameInput.value =
        localStorage.getItem("customerName") || "";

    savedNameInput.addEventListener("input", () => {

        localStorage.setItem(
            "customerName",
            savedNameInput.value
        );

    });

}

/* Muiden lomaketietojen tallennus */

const savedFields = [
    "registration",
    "phone",
    "email",
    "problem",
    "date"
];

savedFields.forEach(id => {

    const field = document.getElementById(id);

    if (field) {

        field.value =
            localStorage.getItem(id) || "";

        field.addEventListener("input", () => {

            localStorage.setItem(
                id,
                field.value
            );

        });

    }

});

/* Palveluhaun tallennus */

if (searchInput) {

    searchInput.value =
        localStorage.getItem("serviceSearch") || "";

    searchInput.addEventListener("input", () => {

        localStorage.setItem(
            "serviceSearch",
            searchInput.value
        );

    });

}

/* Lomakkeen tarkistus ja fokus */

const form = document.querySelector("form");

const successMessage =
    document.getElementById("successMessage");

if (form) {

    form.addEventListener("submit", (event) => {

        event.preventDefault();

        const fields =
            form.querySelectorAll("input, textarea, select");

        let firstInvalid = null;

        fields.forEach(field => {

            const errorId =
                field.getAttribute("aria-describedby");

            const errorElement =
                errorId
                    ? document.getElementById(errorId)
                    : null;

            if (!field.validity.valid) {

                field.setAttribute("aria-invalid", "true");

                if (!firstInvalid) {
                    firstInvalid = field;
                }

                if (errorElement) {

                    if (field.id === "phone") {

                        errorElement.textContent =
                            field.validity.valueMissing
                                ? "Puhelinnumero on pakollinen kenttä."
                                : "Anna puhelinnumero käyttäen vain numeroita, esimerkiksi 0401234567.";

                    } else {

                        errorElement.textContent =
                            field.validationMessage;

                    }

                }

            } else {

                field.removeAttribute("aria-invalid");

                if (errorElement) {
                    errorElement.textContent = "";
                }

            }

        });

        if (firstInvalid) {

            if (successMessage) {
                successMessage.textContent = "";
            }

            firstInvalid.focus();
            return;
        }

        if (successMessage) {
            successMessage.textContent =
                "Lomake valmis ja tiedot tarkistettu.";
        }

    });

}

/* Onnistuiko huoltopyynnön lähetys */

const nameInput =
    document.getElementById("name");

const nameError =
    document.getElementById("nameError");

if (nameInput && nameError) {

    nameInput.addEventListener("input", () => {

        if (!nameInput.validity.valid) {

            nameInput.setAttribute(
            "aria-invalid",
            "true"
            );

            nameError.textContent =
            "Nimi saa sisältää vain kirjaimia ja välilyöntejä.";

        } else {

            nameInput.removeAttribute(
                "aria-invalid"
            );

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

            registrationInput.setAttribute(
                "aria-invalid",
                "true"
            );

            regError.textContent =
                "Anna rekisterinumero muodossa ABC-123.";

        } else {

            registrationInput.removeAttribute(
                "aria-invalid"
            );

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

            emailInput.setAttribute(
                "aria-invalid",
                "true"
            );

            emailError.textContent =
                "Anna sähköpostiosoite muodossa nimi@posti.com.";

        } else {

            emailInput.removeAttribute(
                "aria-invalid"
            );

            emailError.textContent = "";

        }

    });

}

const dateInput = document.getElementById("date");

if (dateInput) {

    dateInput.addEventListener("input", () => {

        if (!dateInput.value) {
            return;
        }

        const selectedDate =
            new Date(dateInput.value);

        const day =
            selectedDate.getDay();

        if (
            day === 0 ||
            closedDates.includes(dateInput.value)
        ) {

            alert(
                "Valittu päivä ei ole saatavilla huollolle."
            );

            dateInput.value = "";
        }

    });

}

async function loadCustomerInfo() {

    const customerInfo =
        document.getElementById("customerInfo");

    const customerLoading =
        document.getElementById("loadingCustomer");

    if (!customerInfo) {
        return;
    }

    try {

        const response = await fetch(
            "https://vectorsigma.org/briefer/api/v1/customer?customer=4&lang=fi"
        );

        const data = await response.json();

        /* E4: suljetut päivät API:sta */
        closedDates = data.closed_dates;

        customerInfo.innerHTML = `
            <p><strong>Yhteyshenkilö:</strong> ${data.contact}</p>
            <p><strong>Osoite:</strong> ${data.address}</p>

            <p><strong>Aukioloajat:</strong></p>

            <ul>
                <li>
                    ${data.hours[0].days}:
                    ${data.hours[0].open} - ${data.hours[0].close}
                </li>

                <li>
                    ${data.hours[1].days}:
                    ${data.hours[1].note}
                </li>
            </ul>
        `;

        customerLoading.style.display = "none";

    } catch (error) {

        customerLoading.textContent =
            "Asiakastietojen lataaminen epäonnistui.";

    }

}

loadCustomerInfo();

/* 4E API palvelut */

const servicesContainer =
    document.getElementById("servicesContainer");

const loading =
    document.getElementById("loading");

const loadMoreButton =
    document.getElementById("loadMore");

let allItems = [];
let visibleItems = 4;

/* E4: 429-virheen käsittely */

async function fetchWithRetry(url) {

    const maxAttempts = 3;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {

        const response = await fetch(url);

        if (response.status !== 429) {
            return response;
        }

        if (attempt === maxAttempts) {
            throw new Error(
                "Palvelin on ruuhkautunut. Yritä myöhemmin uudelleen."
            );
        }

        const retryAfter =
            response.headers.get("Retry-After");

        const seconds = Number(retryAfter);

        const waitTime =
            retryAfter !== null &&
            Number.isFinite(seconds) &&
            seconds >= 0
                ? seconds * 1000
                : 2000;

        if (loading) {
            loading.textContent =
                `Palvelin on ruuhkautunut. Odotetaan uutta yritystä (${attempt}/${maxAttempts}).`;
        }

        await new Promise(resolve =>
            setTimeout(resolve, waitTime)
        );

    }

}

async function loadServices() {

    if (!servicesContainer) {
        return;
    }

    try {

        loading.style.display = "block";
        loading.textContent = "Ladataan palveluita...";

        allItems = [];

        let nextUrl =
            "https://vectorsigma.org/briefer/api/v1/items?customer=4&lang=fi";

        while (nextUrl) {

            const response = await fetchWithRetry(nextUrl);

            if (!response.ok) {
                throw new Error(
                    "Palveluiden lataaminen epäonnistui."
                );
            }

            const data = await response.json();

            allItems.push(...(data.items || []));

            nextUrl = data.next || null;

        }

        if (allItems.length === 0) {

            servicesContainer.innerHTML =
                "<p>Palveluita ei löytynyt.</p>";

            if (statusText) {
                statusText.textContent =
                    "0 palvelua näkyvissä";
            }

            if (loadMoreButton) {
                loadMoreButton.style.display = "none";
            }

            loading.style.display = "none";
            return;
        }

        if (searchInput && searchInput.value) {

            const searchTerm =
                searchInput.value.toLowerCase();

            const filteredItems =
                allItems.filter(item =>
                    item.name.toLowerCase().includes(searchTerm)
                );

            renderServices(filteredItems);

        } else {

            renderServices(allItems);

        }

        loading.style.display = "none";

    } catch (error) {

        loading.style.display = "block";
        loading.textContent = error.message;

    }

}

function renderServices(items) {

    servicesContainer.innerHTML = "";

    const itemsToShow =
        items.slice(0, visibleItems);

    itemsToShow.forEach(item => {

        const priceText =
            item.price_from !== null
                ? `${item.price_from} €`
                : "Pyydä tarjous";

        const durationText =
            item.duration_h !== null
                ? `${item.duration_h} h`
                : "Sovitaan erikseen";

        const includesText =
            Array.isArray(item.includes)
                ? item.includes.join(", ")
                : "Ei tietoa";

        servicesContainer.innerHTML += `

            <section class="service-card">

                <h3>${item.name}</h3>

                <p>
                    <strong>Hinta alkaen:</strong>
                    ${priceText}
                </p>

                <p>
                    <strong>Kesto:</strong>
                    ${durationText}
                </p>

                <p>
                    <strong>Sisältää:</strong>
                    ${includesText}
                </p>

            </section>

        `;
    });

    if (statusText) {
        statusText.textContent =
            `${itemsToShow.length} palvelua näkyvissä`;
    }

    if (visibleItems >= items.length) {
        loadMoreButton.style.display = "none";
    } else {
        loadMoreButton.style.display = "inline-block";
    }
}

if (loadMoreButton) {

    loadMoreButton.addEventListener(
        "click",
        () => {

            visibleItems += 4;

            const searchTerm =
                searchInput ? searchInput.value.toLowerCase() : "";

            const filteredItems =
                allItems.filter(item =>
                    item.name.toLowerCase().includes(searchTerm)
                );

            renderServices(filteredItems);

        }
    );
}

/* API-data haku */

if (searchInput) {

    searchInput.addEventListener(
        "input",
        () => {

            const searchTerm =
                searchInput.value.toLowerCase();

            const filteredItems =
                allItems.filter(item =>
                    item.name
                        .toLowerCase()
                        .includes(searchTerm)
                );

            renderServices(filteredItems);

        }
    );
}



loadServices();

async function loadNews() {

    const newsContainer =
        document.getElementById("news");

    const loadingNews =
        document.getElementById("loadingNews");

    if (!newsContainer) {
        return;
    }

    try {

        const response = await fetch(
            "https://vectorsigma.org/briefer/api/v1/news?customer=4&lang=fi"
        );

        if (!response.ok) {
            throw new Error();
        }

        const data = await response.json();

        loadingNews.style.display = "none";

        data.items.slice(0, 3).forEach(item => {

            const date =
                new Date(item.date);

            const formattedDate =
                `${date.getDate()}.${date.getMonth() + 1}.${date.getFullYear()}`;

            const isRead =
                localStorage.getItem(item.id) === "true";

            newsContainer.innerHTML += `

                <article
                    class="news-item"
                    data-id="${item.id}"
                    data-read="${isRead}">

                    <h3>${item.title}</h3>

                    <p>${formattedDate}</p>

                    <p>${item.text}</p>

                    <button
                        onclick="markNewsAsRead('${item.id}')">

                        Merkitse luetuksi

                    </button>

                </article>

            `;
        });


    } catch {

        loadingNews.textContent =
            "Uutisia ei voitu ladata.";

    }

}


function markNewsAsRead(id) {

    localStorage.setItem(id, "true");

    const article =
        document.querySelector(
            `[data-id="${id}"]`
        );

    if (article) {

        article.setAttribute(
            "data-read",
            "true"
        );

    }

}


loadNews();
