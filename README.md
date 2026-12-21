# Shinryx

Браузер для **Windows 10 та 11 x64** з інтерфейсом українською та англійською. Оболонка написана на Rust, сторінки відкриваються в Microsoft Edge WebView2. Тут публікуються інсталятори й підписаний маніфест оновлень.

[Сайт Shinryx та сім живих тем](https://ayatomik.github.io/Shinryx-Releases/) · [Мініплеєр Pulse](https://ayatomik.github.io/Shinryx-Releases/#pulse)

## [Shinryx Pulse 0.10.2 · тестова версія](https://github.com/AyatomiK/Shinryx-Releases/releases/tag/v0.10.2)

[Pulse Full · 120,7 МіБ](https://github.com/AyatomiK/Shinryx-Releases/releases/download/v0.10.2/Shinryx-0.10.2-Windows-x64-Setup.exe) · [Pulse Lite · 33,5 МіБ](https://github.com/AyatomiK/Shinryx-Releases/releases/download/v0.10.2/Shinryx-0.10.2-Windows-x64-Lite-Setup.exe) · [SHA-256](https://github.com/AyatomiK/Shinryx-Releases/releases/download/v0.10.2/SHA256SUMS)

**Відновлення вкладок.** Shinryx запам’ятовує порядок та активну вкладку в кожному просторі. Під час запуску завантажується лише вибрана сторінка. Щоб очистити локальний список і починати з порожньої вкладки, вимкніть «Налаштування» → «Відновлювати вкладки під час запуску». Для пошуку сторінок, втрачених до версії 0.10.2, відкрийте історію через Ctrl + H.

**Ctrl + Shift + L** або значок ключа в адресному рядку відкриває менеджер паролів. WebView2 пропонує зберігати та оновлювати паролі на сумісних сайтах. Для ручних записів Raven Vault виберіть «Заповнити» на відповідному HTTPS-сайті. Ці записи зберігаються окремо від підказок WebView2.

**Alt + Shift + P** відкриває плеєр, **F8** у Shinryx вмикає або вимикає ігровий режим. Pulse підтримує YouTube Music, керування сумісними вкладками та локальні файли. Невідомі ігри можна додати за ім’ям EXE чи доменом. Рекомендуємо віконний режим без рамок. Події Windows перевірено на тестовому стенді, живої перевірки в грі ще не було. Хмарний вхід потребує окремого налаштування. Інсталятори не мають підпису Authenticode.

## [Shinryx 0.8.0 для Windows](https://github.com/AyatomiK/Shinryx-Releases/releases/tag/v0.8.0)

Виберіть один інсталятор. Переглянути [останній випуск](https://github.com/AyatomiK/Shinryx-Releases/releases/latest) або [контрольні суми 0.8.0](https://github.com/AyatomiK/Shinryx-Releases/releases/download/v0.8.0/SHA256SUMS).

| Версія | Файл | Голос Рейни | Голосові команди українською |
| --- | --- | --- | --- |
| Full | **[Завантажити EXE · 115,3 МіБ](https://github.com/AyatomiK/Shinryx-Releases/releases/download/v0.8.0/Shinryx-0.8.0-Windows-x64-Setup.exe)** | Так | Так, локальне розпізнавання |
| Lite | **[Завантажити EXE · 28,1 МіБ](https://github.com/AyatomiK/Shinryx-Releases/releases/download/v0.8.0/Shinryx-0.8.0-Windows-x64-Lite-Setup.exe)** | Так | Ні |

1. Закрийте попередню версію. Звірте ім’я файлу та SHA-256 у випуску. Для обчислення хешу в PowerShell використайте `Get-FileHash .\Shinryx-*-Setup.exe`.
2. Запустіть EXE та ознайомтеся з ліцензією. Якщо на комп’ютері немає WebView2, знадобиться інтернет для його встановлення.
3. Відкрийте налаштування через **Ctrl + ,**. Тут можна змінити мову, тему, привітання та режим оновлень.

> Це експериментальний випуск. EXE не має підпису Windows Authenticode. Маніфест `latest.json` підписано Ed25519 для перевірки оновлень усередині Shinryx. Перед використанням для важливих даних перевірте роботу на своїй системі.

## Сім світів Eclipse Studio

На початковій сторінці відкрийте **✧ → Eclipse Studio → Живі шпалери**. Стрілки гортають теми. Виберіть статичний фон або один із трьох рівнів анімації. Коли ви переходите на сайт або запускаєте ігровий режим, ефекти зупиняються.

![Сім тем Shinryx та панель Eclipse Studio. Знімки інтерфейсу під час тестування в Chromium](themes.jpg)

## Що всередині

- **Eclipse Studio** дає змогу вибрати одну із семи живих тем, власне відео, GIF чи зображення. Налаштовуються яскравість фону, колір акценту й прозорість. На початковій сторінці є до 21 ярлика та пошук Google.
- **Рейна** відкривається через **Ctrl + M**. Для розмов з локальною мовною моделлю окремо встановіть Ollama та модель, наприклад `qwen2.5:3b`. Підключення вимкнено за замовчуванням.
- **Veil** блокує відомі рекламні запити за локальними правилами. Базовий захист безоплатний. У **Veil Pro** можна приховувати окремі елементи на сайтах. Доступ на 30 днів коштує 49 ₴, на 365 днів — 399 ₴.
- **F8** вмикає ігровий режим. **Memory Fang** призупиняє неактивні вкладки, якщо це дозволяє WebView2. **F9** відкриває режим кіно на сайті.
- **Night Vision** затемнює світлі сторінки. **Raven Vault** захищає збережені записи через Windows DPAPI. **Shadow VPN** керує наявними VPN-профілями Windows. Власні сервери VPN до комплекту не входять.

## Veil Pro й оновлення

У Veil Pro виберіть строк, введіть Telegram або електронну пошту, скопіюйте замовлення та вставте його в коментар до переказу в банку monobank. Перевірте суму перед оплатою. Якщо коментар недоступний, не робіть переказ. Продавець перевіряє оплату й надсилає ключ вручну. Строк рахується від моменту видачі, автоматичного списання немає. Ключ діє для профілю, з якого створено замовлення. **Не публікуйте ключ, коментар чи контакт у GitHub Issues.**

Вбудований оновлювач перевіряє маніфест у GitHub Releases. Для локального оновлення потрібні оригінальний EXE вашої редакції та `latest.json` з одного випуску. Перед перезапуском збережіть роботу.

## English

[Open Releases](https://github.com/AyatomiK/Shinryx-Releases/releases) and choose one Windows x64 installer under **Assets**. Full includes offline Ukrainian speech recognition. Lite keeps the seven live themes and Reina’s recorded voice. The experimental builds require WebView2 and are not Authenticode signed. Check the release SHA-256 before installing. The built-in updater verifies a signed manifest. To switch to English, press **Ctrl + ,** and select **English** under **Мова інтерфейсу**.
