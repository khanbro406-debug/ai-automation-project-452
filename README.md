# Автоматизация записи на консультацию

[![hexlet-check](https://github.com/khanbro406-debug/ai-automation-project-452/actions/workflows/hexlet-check.yml/badge.svg)](https://github.com/khanbro406-debug/ai-automation-project-452/actions)

Serverless-функция на JavaScript принимает заявку с сайта, проверяет данные и рабочее время
по Москве, выбирает консультанта по теме и создаёт событие в Яндекс Календаре по CalDAV.
Календарь рассылает клиенту приглашение. Функция разрешает запросы с сайта школы через CORS.

Учебный проект Хекслета: https://ru.hexlet.io/programs/ai-automation
Как это должно работать: https://cdn6.hexlet.io/12Q5BFPbGEZ1.gif

## Стек

- JavaScript

## Установка

```bash
git clone https://github.com/khanbro406-debug/ai-automation-project-452.git
cd ai-automation-project-452
npm ci
```

## Использование

Публичный адрес функции: https://functions.yandexcloud.net/d4e4kd7ipgo04llskq0b

Перед публикацией задайте переменные окружения:

- `CALDAV_URL` — адрес календаря CalDAV;
- `CALDAV_USER` — логин владельца календаря;
- `CALDAV_PASSWORD` — пароль приложения CalDAV;
- `ALLOWED_ORIGIN` — origin сайта, например `https://hexlet-components.github.io`
  (без `/` в конце).

Не сохраняйте пароль в репозитории. Команда `make deploy` собирает пакет и публикует новую
версию функции с заданными переменными окружения. Локальные проверки запускаются командами
`make lint` и `make test`.

---

<details>
<summary>Автоматические тесты Хекслета</summary>

Тесты запускаются на каждый коммит. За запуск отвечает файл `.github/workflows/hexlet-check.yml` — не удаляйте и не переименовывайте ни его, ни репозиторий.

</details>

## О Хекслете

[Хекслет](https://ru.hexlet.io/) — школа программирования: авторские программы обучения с практикой, поддержкой наставников и реальными проектами, которые остаются в резюме. Этот репозиторий — один из таких проектов.
