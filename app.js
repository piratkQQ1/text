// Получение элементов страницы
const sourceText = document.getElementById("sourceText");
const testButton = document.getElementById("testButton");
const findButton = document.getElementById("findButton");
const cleanButton = document.getElementById("cleanButton");

const results = document.getElementById("results");
const cleanedText = document.getElementById("cleanedText");
const statistics = document.getElementById("statistics");

const searchInput = document.getElementById("searchInput");
const caseSensitive = document.getElementById("caseSensitive");
const matchCount = document.getElementById("matchCount");
const preview = document.getElementById("preview");

// Тестовый текст
const testText = `<div>   Привет!   Срочная  РЕКЛАМА нового курса. </div>
Контакты менеджера: ivan.petrov@example.com, support@shop-test.ru (дубль: ivan.petrov@example.com).
Телефоны: +7 (999) 123-45-67, 8-800-555-35-35 и +7 905 111 22 33.

<p>Ссылки:</p> https://developer.mozilla.org/ru/docs/Web/JavaScript и http://example.org/promo?id=42
Цены: базовый тариф 1500 ₽, расширенный 4 990 руб., скидка 250$ только сегодня!
Это не спам, всё абсолютно Бесплатно!`;

// Вставка тестового текста
function insertTestText() {
    sourceText.value = testText;
    updatePreview();
}

// Создание блока с найденными данными
function renderCategory(container, title, items) {
    const heading = document.createElement("h3");
    heading.textContent = `${title} (${items.length})`;
    container.appendChild(heading);

    if (items.length === 0) {
        const message = document.createElement("p");
        message.textContent = "Не найдено";
        container.appendChild(message);
        return;
    }

    const list = document.createElement("ul");

    items.forEach(item => {
        const li = document.createElement("li");
        li.textContent = item;
        list.appendChild(li);
    });

    container.appendChild(list);
}

// Извлечение данных
function findData() {
    const text = sourceText.value;

    // Email
    const emails = text.match(
        /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g
    ) || [];

    // Ссылки
    const urls = (text.match(/https?:\/\/[^\s<>"']+/gi) || [])
        .map(url => url.replace(/[.,!?;:)\]]+$/g, ""));

    // Телефоны
    const phones = text.match(
        /(?:\+7|8)[\s(.-]*\d{3}[)\s.-]*\d{3}[\s.-]*\d{2}[\s.-]*\d{2}/g
    ) || [];

    // Цены
    const prices = text.match(
        /(?:\d{1,3}(?:[ \u00A0]\d{3})+|\d+)(?:[.,]\d+)?\s*(?:₽|\$|руб\.?)/gi
    ) || [];

    // Удаление дубликатов
    const uniqueEmails = [...new Set(emails)];
    const uniqueUrls = [...new Set(urls)];
    const uniquePhones = [...new Set(phones)];
    const uniquePrices = [...new Set(prices)];

    // Вывод результатов
    results.textContent = "";

    renderCategory(results, "Email", uniqueEmails);
    renderCategory(results, "Телефоны", uniquePhones);
    renderCategory(results, "Ссылки", uniqueUrls);
    renderCategory(results, "Цены", uniquePrices);
}

// Очистка текста
function cleanText() {
    const original = sourceText.value;

    let cleaned = original
        // Удаление HTML-тегов
        .replace(/<[^>]+>/g, "")

        // Замена повторяющихся пробелов и табуляций
        .replace(/[ \t]+/g, " ")

        // Удаление пробелов в начале и конце строк
        .replace(/^[ \t]+|[ \t]+$/gm, "")

        // Удаление лишних пустых строк
        .replace(/\n{3,}/g, "\n\n")

        // Замена стоп-слов
        .replace(
            /(?<![\p{L}\p{N}_])(реклама|спам|бесплатно)(?![\p{L}\p{N}_])/giu,
            "***"
        );

    // Статистика
    const before = original.length;
    const after = cleaned.length;
    const removed = before - after;

    // Вывод очищенного текста
    cleanedText.textContent = cleaned;

    statistics.textContent =
        `Символов до очистки: ${before} | ` +
        `После очистки: ${after} | ` +
        `Удалено символов: ${removed}`;
}

// Экранирование специальных символов регулярного выражения
function escapeRegex(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Живой поиск и подсветка
function updatePreview() {
    const text = sourceText.value;
    const query = searchInput.value;

    preview.textContent = "";
    matchCount.textContent = "Найдено совпадений: 0";

    // Если поле поиска пустое
    if (!query) {
        preview.textContent = text;
        return;
    }

    const safeQuery = escapeRegex(query);
    const flags = caseSensitive.checked ? "g" : "gi";

    // Создание безопасного регулярного выражения
    const regex = new RegExp(`(${safeQuery})`, flags);

    // Разделение текста на части
    const parts = text.split(regex);

    let count = 0;

    parts.forEach((part, index) => {
        // Совпадения находятся в элементах с нечётным индексом
        if (index % 2 === 1) {
            const mark = document.createElement("mark");
            mark.textContent = part;
            preview.appendChild(mark);
            count++;
        } else {
            preview.appendChild(
                document.createTextNode(part)
            );
        }
    });

    matchCount.textContent = `Найдено совпадений: ${count}`;
}

// Обработчики событий
testButton.addEventListener("click", insertTestText);

findButton.addEventListener("click", findData);

cleanButton.addEventListener("click", cleanText);

searchInput.addEventListener("input", updatePreview);

caseSensitive.addEventListener("change", updatePreview);

sourceText.addEventListener("input", updatePreview);
