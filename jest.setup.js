const sequelize = require('./config/database');
const mysql = require('mysql2/promise'); // Import mysql2/promise directly

// Этот хук выполняется один раз перед всеми тестовыми наборами
beforeAll(async () => {
    // Убедимся, что тестовая база данных существует перед синхронизацией моделей Sequelize
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD
        });

        const dbNameToCreate = process.env.DB_NAME_TEST;
        await connection.query(`CREATE DATABASE IF NOT EXISTS ${dbNameToCreate};`);
        await connection.end();
        console.log(`Тестовая база данных '${dbNameToCreate}' успешно проверена/создана.`);
    } catch (error) {
        console.error('Ошибка при подготовке тестовой базы данных:', error);
        // В тестовом окружении лучше бросить ошибку, чем выходить из процесса
        throw error; 
    }
    
    // Синхронизируем модели с базой данных.
    // { force: true } удалит существующие таблицы и создаст их заново.
    // Это гарантирует, что все тесты начинаются с чистого листа.
    await sequelize.sync({ force: true });
});

// Этот хук выполняется один раз после всех тестовых наборов
afterAll(async () => {
    // Закрываем соединение с базой данных, чтобы Jest мог корректно завершить работу.
    await sequelize.close();
});
