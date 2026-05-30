# Deploy To GitHub Pages

Рекомендуемый безопасный путь: создать отдельный GitHub repository только для этой папки.

Не публикуй весь `/Users/kirillhavronin/Documents/meta`: там есть рабочий контекст, second-brain и потенциально приватные данные.

## Вариант A: через GitHub UI

1. Создай новый repository, например `financial-game-companion`.
2. Загрузи в него только файлы из папки `cashflow-companion/`.
3. Открой `Settings -> Pages`.
4. В `Build and deployment` выбери:
   - Source: `Deploy from a branch`
   - Branch: `main`
   - Folder: `/root`
5. GitHub даст ссылку вида:

```text
https://YOUR_USERNAME.github.io/financial-game-companion/
```

## Вариант B: через GitHub CLI

Из папки `cashflow-companion/`:

```bash
git init
git add .
git commit -m "Initial financial game companion"
gh repo create financial-game-companion --public --source=. --remote=origin --push
```

Потом включи Pages:

```bash
gh api \
  --method POST \
  -H "Accept: application/vnd.github+json" \
  /repos/YOUR_USERNAME/financial-game-companion/pages \
  -f source.branch=main \
  -f source.path=/
```

## Ограничения текущей версии

- Данные сохраняются в `localStorage` конкретного устройства.
- Если открыть приложение на телефоне и Mac, это будут две разные карточки.
- Для настоящей синхронизации нужен backend: Google Sheets, Supabase, Firebase или маленький API.
