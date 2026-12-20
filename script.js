
// Elementy strony

const kontener = document.querySelector(".mieszkania");
const karty = Array.from(document.querySelectorAll(".karta"));

const filtrCeny = document.getElementById("filtr-ceny");
const filtrPokoi = document.getElementById("filtr-pokoi");
const filtrMetraz = document.getElementById("filtr-metraz");
const filtrStatus = document.getElementById("filtr-status");
const sortowanie = document.getElementById("sortowanie");

const ograniczonyRuch = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
);

let wybraneMieszkanie = "";

// Formatowanie cen

function formatujCene(cena) {
    return Number(cena).toLocaleString("pl-PL");
}

// Przewijanie do mieszkań

document.getElementById("zobacz-mieszkania")
    .addEventListener("click", function () {

        document.getElementById("oferty").scrollIntoView({
            behavior: ograniczonyRuch.matches ? "auto" : "smooth"
        });

    });

// Obliczanie ceny za metr kwadratowy

karty.forEach(function (karta) {

    const cena = Number(karta.dataset.cena);
    const metraz = Number(karta.dataset.metraz);

    const cenaZaMetr = Math.round(cena / metraz);

    karta.querySelector(".cena").textContent =
        formatujCene(cena) + " zł";

    karta.querySelector(".cena-za-metr").textContent =
        formatujCene(cenaZaMetr) + " zł/m²";

});

// Filtrowanie mieszkań

function filtrujMieszkania() {

    const budzet = filtrCeny.value;
    const pokoje = filtrPokoi.value;
    const metraz = filtrMetraz.value;
    const status = filtrStatus.value;

    let liczbaWynikow = 0;

    karty.forEach(function (karta) {

        const cena = Number(karta.dataset.cena);
        const powierzchnia = Number(karta.dataset.metraz);
        const liczbaPokoi = karta.dataset.pokoje;
        const statusMieszkania = karta.dataset.status;

        const pasujeCena =
            budzet === "all" || cena <= Number(budzet);

        const pasujaPokoje =
            pokoje === "all" || liczbaPokoi === pokoje;

        const pasujeMetraz =
            metraz === "all" || powierzchnia <= Number(metraz);

        const pasujeStatus =
            status === "all" || statusMieszkania === status;

        const pasuje =
            pasujeCena &&
            pasujaPokoje &&
            pasujeMetraz &&
            pasujeStatus;

        karta.hidden = !pasuje;

        if (pasuje) {
            liczbaWynikow++;
        }

    });

    document.getElementById("licznik-mieszkan").textContent =
        "Znaleziono mieszkań: " + liczbaWynikow;

    document.getElementById("brak-wynikow").hidden =
        liczbaWynikow !== 0;

}

// Uruchamianie filtrów

[
    filtrCeny,
    filtrPokoi,
    filtrMetraz,
    filtrStatus
].forEach(function (filtr) {

    filtr.addEventListener("change", filtrujMieszkania);

});

// Sortowanie według ceny

function sortujMieszkania() {

    const kierunek = sortowanie.value;

    const posortowane = [...karty].sort(function (a, b) {

        const cenaA = Number(a.dataset.cena);
        const cenaB = Number(b.dataset.cena);

        return kierunek === "asc"
            ? cenaA - cenaB
            : cenaB - cenaA;

    });

    posortowane.forEach(function (karta) {
        kontener.appendChild(karta);
    });

}

sortowanie.addEventListener("change", sortujMieszkania);

// Czyszczenie filtrów

document.getElementById("reset-filtrow")
    .addEventListener("click", function () {

        filtrCeny.value = "all";
        filtrPokoi.value = "all";
        filtrMetraz.value = "all";
        filtrStatus.value = "all";
        sortowanie.value = "asc";

        sortujMieszkania();
        filtrujMieszkania();

    });

// Otwieranie szczegółów mieszkań

karty.forEach(function (karta) {

    karta.querySelector("button")
        .addEventListener("click", function () {

            const numer = karta.dataset.numer;
            const cena = Number(karta.dataset.cena);
            const metraz = Number(karta.dataset.metraz);
            const sprzedane = karta.dataset.status === "sprzedane";

            wybraneMieszkanie = numer;

            document.getElementById("nazwa-oferty").textContent =
                "Mieszkanie " + numer;

            document.getElementById("zdjecie-oferty").src =
                karta.querySelector("img").src;

            document.getElementById("opis-oferty").textContent =
                karta.querySelector(".opis-mieszkania").textContent;

            document.getElementById("cena-oferty").textContent =
                formatujCene(cena) + " zł";

            document.getElementById("metr-oferty").textContent =
                formatujCene(Math.round(cena / metraz)) + " zł/m²";

            const statusOferty = document.getElementById("status-oferty");

            statusOferty.textContent =
                karta.querySelector(".status").textContent;

            statusOferty.className =
                "status " + karta.dataset.status;

            const zapytaj = document.getElementById("zapytaj-oferte");

            zapytaj.disabled = sprzedane;

            zapytaj.textContent = sprzedane
                ? "Mieszkanie sprzedane"
                : "Zapytaj o mieszkanie";

            document.getElementById("okno-oferty").showModal();

        });

});

// Zamykanie okna oferty

document.getElementById("zamknij-oferte")
    .addEventListener("click", function () {

        document.getElementById("okno-oferty").close();

    });

// Przejście do formularza kontaktowego

document.getElementById("zapytaj-oferte")
    .addEventListener("click", function () {

        const karta = karty.find(function (element) {
            return element.dataset.numer === wybraneMieszkanie;
        });

        if (!karta || karta.dataset.status === "sprzedane") {
            return;
        }

        document.getElementById("wybor-mieszkania").value =
            wybraneMieszkanie;

        document.getElementById("okno-oferty").close();

        document.getElementById("kontakt").scrollIntoView({
            behavior: ograniczonyRuch.matches ? "auto" : "smooth"
        });

    });

// Formularz demonstracyjny

document.getElementById("formularz-kontaktowy")
    .addEventListener("submit", function (event) {

        event.preventDefault();

        document.getElementById("status-formularza").textContent =
            "Formularz działa poprawnie! To wersja demonstracyjna – wiadomość nie została wysłana.";

        this.reset();

    });

// Animacje podczas przewijania

if ("IntersectionObserver" in window && !ograniczonyRuch.matches) {

    const obserwator = new IntersectionObserver(function (elementy) {

        elementy.forEach(function (element) {

            if (element.isIntersecting) {

                element.target.classList.add("widoczna");

                obserwator.unobserve(element.target);

            }

        });

    }, {
        threshold: 0.05
    });

    document.querySelectorAll(".karta, .zaleta, #kontakt, .stopka")
        .forEach(function (element) {

            element.classList.add("animacja");

            obserwator.observe(element);

        });

}

// Strzałka powrotu na górę

const powrotGora = document.getElementById("powrot-gora");

function aktualizujStrzalke() {

    powrotGora.hidden = window.scrollY <= 500;

}

window.addEventListener("scroll", aktualizujStrzalke);

window.addEventListener("pageshow", aktualizujStrzalke);

powrotGora.addEventListener("click", function () {

    window.scrollTo({
        top: 0,
        behavior: ograniczonyRuch.matches ? "auto" : "smooth"
    });

});

// Uruchomienie funkcji po załadowaniu strony

sortujMieszkania();
filtrujMieszkania();
aktualizujStrzalke();
