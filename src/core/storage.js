// ============================================================
// ХРАНИЛИЩЕ НАСТРОЕК
// ============================================================
// Настройки лежат в хранилище Tampermonkey (GM_setValue), а не в localStorage сайта:
// сайт при своих обновлениях очищает localStorage, и настройки пользователя пропадали.
// localStorage остаётся запасным вариантом: старые версии скрипта и запуск без Tampermonkey.

/**
 * Читает сохранённое значение
 * - Сначала хранилище Tampermonkey: оно живёт отдельно от страницы и не пропадает при чистке сайта
 * - Затем localStorage; найденное там значение (настройки старой версии) переносится в хранилище
 * @param {string} key - ключ
 * @returns {string|null} сохранённое значение или null
 */
function readStored(key) {
    try {
        if (typeof GM_getValue === 'function') {
            const value = GM_getValue(key, null);
            if (value !== null && value !== undefined) return value;
        }
    } catch (error) {
        console.error('Не удалось прочитать хранилище Tampermonkey:', error);
    }

    let legacy = null;
    try {
        legacy = localStorage.getItem(key);
    } catch (error) {
        return null;
    }

    if (legacy !== null && typeof GM_setValue === 'function') writeStored(key, legacy);
    return legacy;
}

/**
 * Записывает значение в хранилище Tampermonkey, без него — в localStorage
 * @param {string} key - ключ
 * @param {string} value - значение
 * @returns {void}
 */
function writeStored(key, value) {
    try {
        if (typeof GM_setValue === 'function') {
            GM_setValue(key, value);
            return;
        }
    } catch (error) {
        console.error('Не удалось сохранить в хранилище Tampermonkey:', error);
    }

    try {
        localStorage.setItem(key, value);
    } catch (error) {
        console.error('Ошибка сохранения настроек:', error);
    }
}
