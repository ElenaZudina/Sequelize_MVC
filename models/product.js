
//Импортируем необходимые типы данных из Sequelize
const { DataTypes } = require('sequelize');
// Импортируем экземпляр sequelize, которые мы настроили в config/database.js
const sequelize = require('../config/database');

// --- ОПРЕДЕЛЕНИЕ МОДЕЛИ "PRODUCT" ---

//Модель в Sequelize - это абстракция, которая представляет таблицу в вашей базе данных
//Здесь мы определяем модель "Product", которая будет соответствовать таблице "products" в базе данных
const Product = sequelize.define('Product', {
    //Sequelize автоматически создась поле 'id' как первичный ключ (PRIMARY KEY)
    // с автоинкрементом, поэтому его можно не определять явно

    // Поле 'name' (название товара)
    name: {
        type: DataTypes.STRING, // Тип данных - строка
        allowNull: false       // Это поле не может быть пустым (эквивалентно NOT NULL в SQL)
    },

    // Поле 'description' (описание товара)
    description: {
        type: DataTypes.TEXT,  // Тип данных - текст (подходит для длинных описаний)
        allowNull: true       // Это поле может быть пустым
    },

    // Поле 'price' (цена товара)
    price: {
        type: DataTypes.DECIMAL(10, 2), // Тип данных - десятичное число (10 знаков всего, 2 после запятой)
        allowNull: true       // Поле может быть пустым
    },

    //Поле 'category' (категория товара)
    category: {
        type: DataTypes.STRING, // Тип данных - строка
        allowNull: true       // Это поле может быть пустым
    },

    // Поле для хранения URL изображения товара
    imageURL: {
        type: DataTypes.STRING, // Тип данных - строка
        allowNull: true       // Это поле может быть пустым
    }

    // Sequelize также автоматически добавляет поля 'createdAt' и 'updatedAt' 
    // для отслеживания времени создания и обновления записей
});

// Экспортируем модель Product, чтобы использовать его в других частях приложения
// например, в контроллерах для выполнения запросов к таблице товаров
module.exports = Product;
