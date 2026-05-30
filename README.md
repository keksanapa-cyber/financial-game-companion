# Financial Game Companion

Небольшой HTML-companion для финансовой настольной игры.

## Что умеет MVP

- вести карточку игрока;
- считать monthly cashflow;
- считать passive income и progress до цели;
- хранить assets, liabilities, incomes и expenses;
- вести журнал ходов из реальной партии;
- сохранять состояние в browser localStorage;
- экспортировать карточку в JSON.

## Как открыть напрямую

Открой файл `index.html` в браузере.

```text
cashflow-companion/index.html
```

## Если Safari не открывает файл

Самый простой способ на Mac: открой двойным кликом файл:

```text
cashflow-companion/start.command
```

Или вручную:

Запусти локальный сервер из этой папки:

```bash
cd /Users/kirillhavronin/Documents/meta/cashflow-companion
python3 -m http.server 4173 --bind 127.0.0.1
```

Потом открой:

```text
http://127.0.0.1:4173/
```

## Что можно добавить дальше

- импорт JSON обратно в карточку;
- несколько игроков;
- готовые profession templates;
- печатную player sheet;
- режим подсказок по следующему ходу;
- синхронизацию между устройствами через Google Sheets.
