// ============================================================
// ВЫДАЧА ДЗ НА САЙТЕ: диалоги подтверждения и материалы КТП
// ============================================================

/**
 * Диалоги подтверждения при выдаче домашнего задания
 * - selector: кнопка "Подтвердить" диалога
 * - setting: настройка, включающая автоподтверждение
 */
const HOMEWORK_CONFIRM_DIALOGS = [
    {
        /** "Изменение состава учащихся" при выборе "Выборочно" */
        selector: '[data-test-id="LIHomeworkAlertConfirm-confirm"], [data-test-component="LIHomeworkAlertConfirm-confirm"]',
        setting: 'homeworkAutoConfirm'
    },
    {
        /** "Выдача домашнего задания ученикам" после кнопки "Выдать задание" */
        selector: '[data-test-id="HTManagerFooterAlertConfirmAddingHomeTask-confirm"], [data-test-component="HTManagerFooterAlertConfirmAddingHomeTask-confirm"]',
        setting: 'homeworkAutoIssue'
    }
];

/** Кнопка "Открыть описание" в окне прикрепления материалов к домашнему заданию */
const HOMEWORK_OPEN_DESCRIPTION_SELECTOR = '[data-test-id="Footer.homework_creation"], [data-test-component="Footer.homework_creation"]';

/** Боковая панель "Домашнее задание к уроку" с материалами, добавленными к ДЗ */
const HOMEWORK_SIDE_PAGE_SELECTOR = '[data-test-id="HTManagerSidePage"], [data-test-component="HTManagerSidePage"]';

/** Кнопка удаления (крестик) у материала в боковой панели ДЗ */
const HOMEWORK_MATERIAL_REMOVE_SELECTOR = '[data-test-id^="materialCardDeleteUp-"], [data-test-component^="materialCardDeleteUp-"]';

/** Кнопка закрытия боковой панели ДЗ */
const HOMEWORK_SIDE_PAGE_CLOSE_SELECTOR = '[data-test-id="HTManagerSidePage-closeSidePage"], [data-test-component="HTManagerSidePage-closeSidePage"]';

/** @type {number} До какого времени ждать описание, чтобы открепить материалы, прикреплённые из КТП */
let pendingKtpDetachUntil = 0;

/**
 * Ждёт, пока кнопка станет доступной, и нажимает её
 * @param {HTMLButtonElement} button - кнопка
 * @returns {void}
 */
function clickWhenReady(button) {
    let attempts = 0;
    const click = () => {
        if (!button.isConnected) return;
        if (button.disabled && attempts++ < 30) {
            setTimeout(click, 100);
            return;
        }
        if (!button.disabled) button.click();
    };
    setTimeout(click, 0);
}

/**
 * Проверяет, что диалог подтверждения — это "Добавить материалы из урока КТП?"
 * @param {HTMLButtonElement} button - кнопка подтверждения
 * @returns {boolean} true, если это диалог материалов КТП
 */
function isKtpMaterialsDialog(button) {
    let element = button;
    for (let depth = 0; depth < 4 && element; depth++, element = element.parentElement) {
        const text = element.innerText || '';
        if (text.includes('Добавить материалы из урока КТП') || text.includes('Добавить материалы из занятия КТП')) {
            return true;
        }
    }
    return false;
}

/**
 * Сам подтверждает прикрепление материалов из КТП и запоминает, что их нужно открепить
 * @param {HTMLButtonElement} confirmButton - кнопка "Прикрепить"
 * @returns {void}
 */
function handleHomeworkKtp(confirmButton) {
    if (confirmButton.dataset.mscpHandled) return;
    if (!loadSettings().homeworkAutoKtp) return;

    confirmButton.dataset.mscpHandled = '1';
    pendingKtpDetachUntil = Date.now() + 60000;

    // Если учитель выбрал "Редактировать КТП", откреплять уже нечего
    confirmButton.parentElement
        ?.querySelector('[data-test-id="LIHomeworkAlertConfirm-close"], [data-test-component="LIHomeworkAlertConfirm-close"]')
        ?.addEventListener('click', () => { pendingKtpDetachUntil = 0; }, { once: true });

    clickWhenReady(confirmButton);
}

/**
 * Обрабатывает появившийся диалог подтверждения
 * - Поднимает диалог над остальными окнами (поповер "Выбор учащихся" иначе перекрывает его)
 * - Если включена настройка, сам нажимает "Подтвердить"
 * Каждый диалог обрабатывается один раз
 * @param {HTMLButtonElement} confirmButton - кнопка "Подтвердить"
 * @param {string} setting - ключ настройки автоподтверждения
 * @returns {void}
 */
function handleHomeworkConfirm(confirmButton, setting) {
    if (confirmButton.dataset.mscpHandled) return;

    // У диалога материалов КТП своя настройка: не даём "Подтверждать смену учеников" нажимать его
    if (isKtpMaterialsDialog(confirmButton)) {
        handleHomeworkKtp(confirmButton);
        return;
    }

    confirmButton.dataset.mscpHandled = '1';

    // Диалог лежит прямо в body отдельным контейнером со своим z-index
    let wrapper = confirmButton;
    while (wrapper.parentElement && wrapper.parentElement !== document.body) {
        wrapper = wrapper.parentElement;
    }
    wrapper.style.zIndex = '2000';

    if (loadSettings()[setting]) {
        clickWhenReady(confirmButton);
    }
}

/**
 * Нажимает "Открыть описание" в окне прикрепления материалов, если включена настройка
 * Или если нужно открыть описание, чтобы открепить материалы КТП
 * Каждая кнопка нажимается один раз
 * @param {HTMLButtonElement} button - кнопка "Открыть описание"
 * @returns {void}
 */
function handleHomeworkDescription(button) {
    if (button.dataset.mscpHandled) return;

    const settings = loadSettings();
    if (!settings.homeworkAutoDescription && Date.now() >= pendingKtpDetachUntil) return;

    button.dataset.mscpHandled = '1';
    clickWhenReady(button);
}

/**
 * Убирает материалы, прикреплённые из КТП, из боковой панели домашнего задания
 * @returns {void}
 */
function removeKtpMaterials() {
    if (!pendingKtpDetachUntil) return;
    if (Date.now() > pendingKtpDetachUntil) {
        pendingKtpDetachUntil = 0;
        return;
    }

    const sidePage = document.querySelector(HOMEWORK_SIDE_PAGE_SELECTOR);
    if (!sidePage) return;

    const buttons = [...sidePage.querySelectorAll(HOMEWORK_MATERIAL_REMOVE_SELECTOR)];
    if (!buttons.length) {
        if (sidePage.innerText.includes('Добавлено к ДЗ отсутствуют')) pendingKtpDetachUntil = 0;
        return;
    }

    let clicked = false;
    buttons.forEach(button => {
        if (button.disabled || button.dataset.mscpRemoved) return;
        button.dataset.mscpRemoved = '1';
        button.click();
        clicked = true;
    });
    if (!clicked) return;

    pendingKtpDetachUntil = 0;

    // Если описание открывалось только ради открепления, возвращаем окно в прежний вид
    if (!loadSettings().homeworkAutoDescription) {
        document.querySelector(HOMEWORK_SIDE_PAGE_CLOSE_SELECTOR)?.click();
    }
}

/**
 * Следит за появлением диалогов и окна материалов при выдаче домашнего задания
 * @returns {void}
 */
function initHomeworkConfirm() {
    const observer = new MutationObserver(() => {
        removeKtpMaterials();

        const descriptionButton = document.querySelector(HOMEWORK_OPEN_DESCRIPTION_SELECTOR);
        if (descriptionButton) handleHomeworkDescription(descriptionButton);

        HOMEWORK_CONFIRM_DIALOGS.forEach(({ selector, setting }) => {
            const button = document.querySelector(selector);
            if (button) handleHomeworkConfirm(button, setting);
        });
    });
    observer.observe(document.body, { childList: true, subtree: true });
}
