# Заявки з сайту → таблиця, Gmail, Telegram

Форма на сайті надсилає заявку на Google Apps Script (`Code.gs`). Скрипт:
1. додає рядок у лист **Leads** таблиці (Date, Name, Phone, E-mail, Interested in, Message, Page, Status);
2. шле лист на `NOTIFY_EMAIL`;
3. шле повідомлення в Telegram у чат `TG_CHAT_ID` ботом `TG_TOKEN`.

## Налаштування (≈5 хв)

1. **Таблиця.** sheets.new → назви «BFIX — заявки».
2. **Скрипт.** У таблиці: Розширення → Apps Script. Видали все в `Code.gs`, встав вміст файлу `Code.gs`, збережи (Ctrl+S).
3. **Налаштування скрипта.** Ліворуч ⚙ Project Settings → Script properties → Add script property — додай три:
   - `TG_TOKEN` — токен бота
   - `TG_CHAT_ID` — ID чату (дам я)
   - `NOTIFY_EMAIL` — пошта для заявок (можна кілька через кому)
4. **Дозволи + тест.** Зверху вибери функцію `testLead` → Run → дозволь доступ (Advanced → Go to … → Allow). Має з'явитись рядок у таблиці, лист і повідомлення в Telegram.
5. **Публікація.** Deploy → New deployment → ⚙ Select type → Web app.
   - Execute as: **Me**
   - Who has access: **Anyone**
   - Deploy → скопіюй **Web app URL** (закінчується на `/exec`) і надішли мені.
6. Я вставляю URL у `src/data/site.ts` → форма на всіх сторінках починає слати заявки.

> Якщо змінюєш код скрипта — Deploy → Manage deployments → ✎ → Version: New version → Deploy. Тоді URL лишається той самий.

## Передача клієнту

1. **Таблиця:** Share → додай пошту клієнта як Editor → потім біля нього «Transfer ownership». Скрипт переходить разом із таблицею.
2. **Скрипт:** клієнт зі свого акаунта відкриває Розширення → Apps Script → запускає `testLead` (дає дозволи) → Deploy → New deployment (Web app, Me, Anyone) → новий URL вставляємо в `src/data/site.ts`.
3. **Пошта:** у Script properties змінити `NOTIFY_EMAIL` на пошту клієнта.
4. **Бот:** клієнт пише боту будь-що → у @BotFather: /mybots → бот → Transfer Ownership → Choose recipient. Потрібен увімкнений пароль двоетапної перевірки Telegram (заздалегідь).
5. **Новий токен:** клієнт у @BotFather робить /revoke → новий токен вставляє в `TG_TOKEN`.
6. **Група заявок:** зробити клієнта адміністратором, себе прибрати.
7. Тестова заявка з сайту.
