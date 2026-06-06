# Калории — PWA

Счётчик калорий на день. 2 000 ккал, разбивка по приёмам пищи.

## Локальный запуск

```bash
npm install
npm run dev
```

## Деплой на Vercel через GitHub

1. Залей репозиторий на GitHub
2. Зайди на vercel.com → New Project → выбери репо
3. Vercel сам определит Vite — просто жми Deploy
4. Готово. При каждом `git push` — автодеплой

## Установка на iPhone

1. Открой сайт в Safari
2. Поделиться (Share) → «На экран "Домой"» (Add to Home Screen)
3. Назови «Калории» → Добавить

Приложение откроется без адресной строки как нативное.

## Структура

```
src/
  App.jsx       — весь UI и логика
  index.css     — глобальные стили и анимации
  main.jsx      — точка входа React
public/
  icon-192.png  — иконка для Android/PWA
  icon-512.png  — иконка большая
  apple-touch-icon.png — иконка для iPhone
index.html      — HTML-оболочка
vite.config.js  — Vite + PWA плагин
```
