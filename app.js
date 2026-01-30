// Импортируем необходимые модули
const express = require('express');
const path = require('path');
const mysql = require('mysql2/promise'); // Используем mysql2/promies для async/await
require('dotenv').config(); // Для загрузки переменных окружения из .env файла

const sequelize = require('./config/database'); // Настройка подключения Sequelize
const productRoutes = require('./routes/productRoutes'); // Маршруты для товаров
const Product = require('./models/product'); // Модель товара

// --- ФУНКЦИЯ ДЛЯ ИНИЦИАЛИЗАЦИИ БАЗЫ ДАННЫХ ---
async function initializeDatabase() {
    try {
        // Определяем имя базы данных в зависимости от среды выполнения
        const dbNameToCreate = process.env.NODE_ENV === 'test' ? process.env.DB_NAME_TEST : process.env.DB_NAME;

        //Устанавливаем соединение с базой данных MySQL сервером БЕЗ указания конкретной БД
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD
        });

        // Выполняем SQL-запрос для создания базы данных, если она не существует
        await connection.query(`CREATE DATABASE IF NOT EXISTS 
        ${dbNameToCreate}
        ;`);
            console.log('База данных успешно проверена/создана.');
            // Закрываем соединение
            await connection.end();
    } catch (error) {
        // Ловим ошибку, если не удалось подключиться к MySQL или создать БД
        console.error('Ошибка при инициализации базы данных:', error);
        // Вместо завершения процесса, выбрасываем ошибку, чтобы startApp мог ее обработать
        throw error;
    }
}

// --- ОСНОВНАЯ НАСТРОЙКА ПРИЛОЖЕНИЯ ---
const app = express();
app.set('view engine', 'ejs');
app.set('views', 'views');

// --- ПРОМЕЖУТОЧНЫЕ ОБРАБОТЧИКИ (MIDDLEWARE) ---
app.use(express.static(path.join(__dirname, 'public')));

// --- МАРШРУТИЗАЦИЯ ---
app.use(productRoutes);

// --- ГЛАВНАЯ ФУНКЦИЯ ЗАПУСКА ---
async function startApp() {
    try {
        // Шаг 1: Убедиться, что БД существует
        await initializeDatabase();

        // Шаг 2: Синхронизировать модели
        const PORT = process.env.PORT || 3000;
        await sequelize.sync({force: true});
        console.log('таблицы успешно синхронизированы или пересозданы.');

        // Шаг 3: Заполнение данными (seeding)
        const count = await Product.count();
        if (count === 0) {
            console.log('Таблица товаров пуста. Заполнение тестовыми данными...');
            await Product.bulkCreate([
                {
                    name: 'Cozy Armchair',
                    description: 'A soft armchair to relax in  after a long day. Perfect for reading or watching TV.',
                    price: 250.00,
                    category: 'Furniture',
                    imageURL: '/img/armchair.jpg'
                },
                {
                    name: 'Stylish Lamp',
                    description: 'A minimalist style desk lamp. Creates a warm and cozy atmosphere in any room.',
                    price: 75.00,
                    category: 'Lighting',
                    imageURL: '/img/lamp.jpg'
                },
                {
                    name: 'Ceramic Dinnerware Set',
                    description: 'A 12-piece set. Suitable for daily use and special occasions.',
                    price: 120.00,
                    category: 'Kitchen',
                    imageURL: '/img/dinnerware.jpg'
                },
                {
                    name: 'Fluffy Rug',
                    description: 'A soft rug for the living room or bedroom. Adds warmth and comfort to any space.',
                    price: 180.00,
                    category: 'Textiles',
                    imageURL: '/img/rug.jpg'
                }                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    
            ]);
            console.log('Тестовые данные успешно добавлены.');
        }

        // Шаг 4 : Запуск сервера
        app.listen(PORT, () => {
            console.log(`Сервер запущен на порту ${PORT}. Откройте http://localhost:${PORT} в браузере.`);
        });
    } catch (err) {
        console.error('Ошибка при запуске приложения:', err);
        process.exit(1);
    }
}

// --- EXPORTS FOR TESTING ---
module.exports =  { app, initializeDatabase, startApp};

// --- START THE APP ---
// This allows the app to be imported or testing without starting the server
// Запускаем приложение
if (require.main === module) {
    startApp();
}
