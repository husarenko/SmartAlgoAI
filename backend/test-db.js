const { Client } = require('pg');
require('dotenv').config();

async function testConnection() {
  const client = new Client({
    connectionString: process.env.DATABASE_URL,
  });

  try {
    console.log('Спроба підключення до:', process.env.DATABASE_URL);
    await client.connect();
    console.log('Підключення успішне!');
    const res = await client.query('SELECT NOW()');
    console.log('Час на сервері БД:', res.rows[0]);
    await client.end();
  } catch (err) {
    console.error('Помилка підключення:', err.message);
    console.error('Деталі:', err);
  }
}

testConnection();
