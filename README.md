# Diabetes Tracker — Веб‑приложение для мониторинга диабета

[![CI](https://img.shields.io/github/actions/workflow/status/VladTer06081963/medical-diabet/ci.yml?branch=main&label=CI)](https://github.com/VladTer06081963/medical-diabet/actions)
[![Deploy](https://img.shields.io/github/actions/workflow/status/VladTer06081963/medical-diabet/pages.yml?branch=main&label=Pages)](https://github.com/VladTer06081963/medical-diabet/actions/workflows/pages.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

▶️ Live demo: https://VladTer06081963.github.io/medical-diabet/

Минимально работоспособная версия (MVP) приложения из ТЗ: ввод показателей глюкозы и давления, хранение в LocalStorage, фильтр по датам и быстрые диапазоны, сводная статистика (Summary), экспорт JSON/текстового промпта/CSV и история экспортов.

## Запуск проекта

1. Установите зависимости:
   ```bash
   npm install
   ```
2. Запустите dev‑сервер Vite:
   ```bash
   npm run dev
   ```
3. Откройте адрес из терминала (обычно http://localhost:5173).

## Стек
- React 18 + Vite
- date-fns (даты/форматирование)
- papaparse (CSV)
- clipboard-copy (копирование промпта)
- LocalStorage (персистентность данных)

## Структура
```
src/
  components/
    DataForm.jsx          // форма ввода с валидацией
    DataTable.jsx         // таблица истории с подсветкой критических значений
    DateRangePicker.jsx   // выбор диапазона + быстрые фильтры
    SummaryPanel.jsx      // карточки ключевых KPI
    ExportPanel.jsx       // экспорт JSON/Prompt/CSV + запись в историю
    ExportHistory.jsx     // таблица истории экспортов
  utils/
    storage.js            // LocalStorage CRUD, UUID, фильтры, история экспортов
    validation.js         // валидация полей и критические пороги
    analytics.js          // расчеты Summary (глюкоза, АД, тренды)
    exportFormatters.js   // формирование JSON/Prompt/CSV
  App.jsx                 // композиция всех компонентов
  main.jsx                // точка входа React
index.html                // контейнер + простые стили
```

## Реализованные требования
- Ввод данных с валидацией (глюкоза 2.0–30.0; сист. 70–200; диаст. 40–130) и визуальными ошибками.
- Автоматические дата/время (локаль пользователя), хранение Timestamp.
- Таблица истории с сортировкой по времени (новые сверху) и подсветкой:
  - Глюкоза: >10 или <4 — красная
  - Давление: >140/90 — оранжевая
- Фильтры по датам: произвольный диапазон + 7/14/30/90 дней и «Весь период».
- Summary: средняя/мин/макс/медиана, std, CV, TIR, оценочный HbA1c, разрез по контексту, тренды (простое сравнение половин периода), оповещения.
- Экспорт: JSON, человекочитаемый промпт, CSV. Скачивание файлов и копирование промпта.
- История экспортов с краткой сводкой (средняя глюкоза, среднее АД).

## Замечания и будущие улучшения
- Графическая визуализация (компонент Statistics.jsx) может быть добавлена по желанию (например, Recharts или Chart.js).
- Локализация и настройки пациента (диагноз/терапия) вынесены константой в App.jsx — можно сделать отдельную страницу настроек.
- Валидация может быть расширена (форматы, подсказки, единицы измерения ммоль/л vs мг/дл).
- Возможность редактирования записи (сейчас реализовано только удаление).

## Очистка данных
Данные и история экспортов сохраняются в LocalStorage. Очистка данных сайта в браузере удалит все записи.
