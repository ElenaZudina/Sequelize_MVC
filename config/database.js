
//Подключаем модуль для работы с переменными окружения
require('dotenv').config();

//Импортируем Sequelize
const { Sequelize } = require('sequelize');

// --- НАСТРОЙКА ПОДКЛЮЧЕНИЯ SEQUELIZE ---

// Определяем имя базы данных в зависимости от среды выполнения
const dbName = process.env.NODE_ENV === 'test' ? process.env.DB_NAME_TEST : process.env.DB_NAME;

// Создаем новый экземпляр Sequelize, передавая ему параметры подключения
// Эти параметры считываются из файла .env, что безопасно и удобно
const sequelize = new Sequelize(
  dbName,                    // Имя базы данных (выбирается динамически)
  process.env.DB_USER,       // Имя пользователя базы данных
  process.env.DB_PASSWORD,   // Пароль пользователя базы данных
  {
    host: process.env.DB_HOST, // Хост базы данных
    //dialect: process.env.DB_DIALECT,           // Тип используемой  СУБД (в нашем случае 'mysql')
    // Опционально: можно отключить логирование каждого SQL-запроса в консоль
    dialect: 'mysql', //явно указываем диалект
    logging: false
  }
);

//Экспортируем созданный экземпляр sequelize, чтобы использовать его в других частях приложения
//Например, в app.js для синхронизации и в моделях для определения таблиц
module.exports = sequelize;