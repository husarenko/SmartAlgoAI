# SmartAlgo AI

SmartAlgo AI — це передипломний проєкт на тему **"Розроблення ПЗ, що самонавчається при складанні алгоритмів студентами"**. 

Система аналізує синтаксичні дерева (AST) рішень студентів, накопичує дані про типові помилки і за допомогою алгоритмів машинного навчання генерує персоналізовані інтелектуальні підказки, постійно вдосконалюючи свою точність.

## Технологічний стек

- **Frontend:** Next.js (React), Bootstrap 5
- **Backend:** Node.js (NestJS)
- **AST Module:** Python (FastAPI)
- **Database:** PostgreSQL (основні дані), Redis (кешування та черги)
- **DevOps:** Docker, GitHub Actions

## Запуск проєкту локально

1. Запустіть бази даних (PostgreSQL, Redis):
```bash
docker-compose up -d
```

2. Запустіть бекенд:
```bash
cd backend
npm install
npm run start:dev
```

3. Запустіть фронтенд:
```bash
cd frontend
npm install
npm run dev
```

4. Запустіть AST сервіс:
```bash
cd ast-service
python -m venv venv
# Активуйте venv
pip install -r requirements.txt
uvicorn main:app --reload
```
