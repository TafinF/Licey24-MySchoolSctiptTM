// ============================================================
// КНОПКИ
// ============================================================

/**
 * Создаёт кнопки журнала (настройки и, если включена настройкой, выбор ученика) и добавляет в DOM
 * @param {HTMLElement} parentElement - элемент, в который добавляются кнопки
 * @returns {void}
 */
function createButtons(parentElement) {
    parentElement.append(createSettingsButton());
    syncPickButton(parentElement);
}

/**
 * Показывает или скрывает кнопку выбора ученика по настройке
 * По умолчанию кнопки нет: шапка журнала выглядит как на сайте
 * @param {HTMLElement} [parentElement] - контейнер кнопок; по умолчанию заголовок открытого журнала
 * @returns {void}
 */
function syncPickButton(parentElement = JournalState.watchElement) {
    if (!parentElement) return;

    const existing = parentElement.querySelector('.mscp-pick-box');

    if (!loadSettings().showPickButton) {
        existing?.remove();
        return;
    }
    if (existing) return;

    const pick = createPickButton();
    pick.style.marginRight = '8px';

    // Кнопка выбора стоит слева от кнопки настроек, как и раньше
    const settingsBox = parentElement.querySelector('.mscp-button-box');
    if (settingsBox) parentElement.insertBefore(pick, settingsBox);
    else parentElement.append(pick);
}

/**
 * Создаёт кнопку настроек дополнения
 * @returns {HTMLElement} контейнер с кнопкой
 */
function createSettingsButton() {
    const buttonContainer = document.createElement('div');
    buttonContainer.className = 'mscp-button-box';
    buttonContainer.style.cssText = 'box-shadow: 1px 1px 4px 0px rgba(0, 0, 0, 0.07); border-radius: 8px; display: inline-flex;';

    const button = document.createElement('button');
    button.className = 'mscp-button';
    button.innerHTML = createSettingsIcon();
    button.title = 'Настройки дополнения';
    button.addEventListener('click', showModal);
    buttonContainer.appendChild(button);

    return buttonContainer;
}

/**
 * Создаёт кнопку выбора ученика для ответа
 * @returns {HTMLElement} контейнер с кнопкой
 */
function createPickButton() {
    const buttonContainer = document.createElement('div');
    buttonContainer.className = 'mscp-pick-box';
    buttonContainer.style.cssText = 'box-shadow: 1px 1px 4px 0px rgba(0, 0, 0, 0.07); border-radius: 8px; display: inline-flex;';

    const button = document.createElement('button');
    button.className = 'mscp-button';
    button.innerHTML = createPickIcon();
    button.title = 'Выбрать ученика для ответа. Повторное нажатие снимает подсветку, названный ученик сегодня больше не выпадет';
    button.addEventListener('click', () => StudentPicker.pick(button));
    buttonContainer.appendChild(button);

    return buttonContainer;
}

/**
 * Создаёт кнопку расписания коллег и классов
 * @returns {HTMLElement} контейнер с кнопкой
 */
function createColleaguesButton() {
    const buttonContainer = document.createElement('div');
    buttonContainer.className = 'mscp-colleagues-box';
    buttonContainer.style.cssText = 'box-shadow: 1px 1px 4px 0px rgba(0, 0, 0, 0.07); border-radius: 8px; display: inline-flex;';

    const button = document.createElement('button');
    button.className = 'mscp-button';
    button.innerHTML = createColleaguesIcon();
    button.title = 'Расписание коллег и классов';
    button.addEventListener('click', () => Colleagues.open());
    buttonContainer.appendChild(button);

    return buttonContainer;
}

/**
 * Создаёт кнопку окна "ДЗ и комментарии"
 * @returns {HTMLElement} контейнер с кнопкой
 */
function createHomeworkButton() {
    const buttonContainer = document.createElement('div');
    buttonContainer.className = 'mscp-homework-box';
    buttonContainer.style.cssText = 'box-shadow: 1px 1px 4px 0px rgba(0, 0, 0, 0.07); border-radius: 8px; display: inline-flex;';

    const button = document.createElement('button');
    button.className = 'mscp-button';
    button.innerHTML = createHomeworkIcon();
    button.title = 'ДЗ и комментарии на уроки дня';
    button.addEventListener('click', () => HomeworkDay.open());
    buttonContainer.appendChild(button);

    return buttonContainer;
}

/**
 * Вставляет кнопки управления в заголовок журнала
 * - Ожидает загрузки DOM-элементов
 * - Создаёт стили и кнопки
 * - Применяет настройки (баннер, средний балл)
 * - Запускает обработку таблицы
 * Не ждёт сам: если элементы страницы ещё не готовы, сразу возвращает false
 * @returns {boolean} true, если кнопки уже есть на странице или были вставлены
 */
function insertButtons() {
    if (document.querySelector('.mscp-button')) return true;

    if (!document.querySelector(CONFIG.SELECTORS.MAIN_SECTION)) return false;

    const parentElement = document.querySelector(CONFIG.SELECTORS.PARENT_BUTTON_CONTAINER);
    const titleElement = parentElement?.querySelector(CONFIG.SELECTORS.JOURNAL_TITLE);
    if (!titleElement) return false;

    console.log('Вставляем кнопки управления');

    JournalState.watchElement = titleElement.parentNode;

    createStyles();
    createButtons(JournalState.watchElement);

    // Применяем настройки
    const settings = loadSettings();
    JournalState.settings = settings;

    // Удаляем баннер если включено
    if (settings.hideBanner) {
        removeBannerAndSetHeight();
    }

    processJournalTable(true);
    return true;
}
