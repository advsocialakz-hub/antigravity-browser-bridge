# Antigravity Browser Bridge

Локальный мост и набор Node.js-скриптов для автоматизации работы в реальном Chrome пользователя (с активными сессиями и куками) через Chrome Extension + CDP (`chrome.debugger`) + HTTP API `http://127.0.0.1:9333`.

## Архитектура

- `server.js` — локальный HTTP-сервер моста (`127.0.0.1:9333`):
  - `GET /status` — статус подключения расширения
  - `POST /exec` — отправка команды в браузер (`tabs`, `open`, `focus`, `navigate`, `screenshot`, `dom`, `text`, `click`, `type`, `key`, `scroll`, `eval`, `upload`)
  - `GET /poll` / `POST /result` / `POST /heartbeat` — очередь команд для Chrome-расширения
- `cli.js` — удобный CLI поверх `server.js` (`node cli.js tabs`, `node cli.js dom <tabId>`, `node cli.js screenshot <tabId>` и т.д.).
- `extension/` — Chrome Extension (Manifest V3: `manifest.json`, `background.js`, `popup.html`, `popup.js`), выполняющее команды через `chrome.debugger` (CDP 1.3) и `chrome.scripting`.
- `skills/browser-bridge-operator/` — динамическая методичка (`SKILL.md` + `references/playbooks.md`) по осмотру экрана по 4 осям (X, Y, Z, State) и обходу граблей React/VKUI на Авито и ВКонтакте.

## Готовые браузерные сценарии (Playbooks & Scripts)

### 1. HD-графика через SVG + Canvas (2x / 3x PNG без артефактов)
- `compose_covers.js` — сборка HD-обложек Авито `3600×2700` (4:3 с безопасной зоной 1:1 под мобильную ленту) поверх фонов.
- `render_assets.js` и `artr_render_assets.js` — генерация обложек ВК (`3840×1536` ПК, `2160×3840` мобилка), иконок меню (`752×512`) и квадратных карточек услуг (`2000×2000`) через рендер SVG на `about:blank` в Canvas.

### 2. Автоматизация ВКонтакте (`vk_*.js`, `artr_*.js`)
- `artr_step1_info.js` — заполнение названия, описания и тематики сообщества.
- `artr_step2_settings_all.js`, `artr_sections_cta_msg.js` — настройка разделов, приоритетного блока, приветствия в сообщениях.
- `artr_upload_covers.js` — загрузка ПК и мобильной HD-обложек.
- `artr_setup_menu.js` — создание пунктов меню («Другая ссылка») и загрузка иконок.
- `artr_services.js` и `artr_fix_all_4_services.js` — добавление услуг на `vk.ru/uslugi-<id>`, выставление фиксированной цены и профильных категорий.
- `artr_topics_and_pin.js` и `artr_pin_post.js` — создание тем обсуждений (`board<id>`), публикация и закрепление поста-портфолио с вложениями.
- `vk_*.js` — скрипты из первого кейса упаковки сообщества ВК.

### 3. Автоматизация Авито
- `fill_form.js`, `fill_existing_cards.js`, `fix_types.js`, `crop_avatar.js` — работа с React-формами Авито, порталами `[role="option"]`, очисткой форматированных полей цены и загрузкой фото.

## Быстрый старт

```bash
# 1. Загрузить папку extension/ в Chrome (Режим разработчика -> Загрузить распакованное)
# 2. Запустить локальный сервер моста:
node server.js

# 3. Проверить подключение и открытые вкладки:
node cli.js status
node cli.js tabs
```
