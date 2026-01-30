// __tests__/app.test.js

// В этом файле мы будем использовать более продвинутые техники мокинга,
// чтобы надежно изолировать тесты для app.js от остальной части тестового окружения.

describe('app.js initialization and startup', () => {
    let consoleErrorSpy, consoleLogSpy, processExitSpy;
    let mockSequelize, mockProduct;
    let appModule; // Будет содержать динамически импортированный app.js

    // Перед каждым тестом мы полностью сбрасываем кеш модулей,
    // чтобы гарантировать, что мы каждый раз загружаем свежую, незатронутую версию app.js
    // и ее зависимостей.
    beforeEach(() => {
        jest.resetModules(); // Очищаем кэш модулей

        // Определяем моки для sequelize и Product.
        mockSequelize = {
            sync: jest.fn(),
            close: jest.fn(),
        };
        mockProduct = {
            count: jest.fn(),
            bulkCreate: jest.fn(),
        };

        // Jest.mock принимает фабричную функцию. Эта фабрика будет использоваться,
        // когда app.js будет требовать эти модули.
        jest.mock('../config/database', () => mockSequelize);
        jest.mock('../models/product', () => mockProduct);
        jest.mock('mysql2/promise'); // Мокаем mysql2/promise глобально для app.js

        // Динамически импортируем app.js ПОСЛЕ того, как его зависимости замоканы.
        appModule = require('../app');
        
        // Мокаем глобальные объекты, которые могут быть затронуты
        consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
        consoleLogSpy = jest.spyOn(console, 'log').mockImplementation(() => {});
        processExitSpy = jest.spyOn(process, 'exit').mockImplementation((code) => {
            // Бросаем ошибку, чтобы остановить выполнение, но не завершать процесс Jest
            throw new Error(`process.exit called with code ${code}`);
        });
    });

    afterEach(() => {
        // Восстанавливаем все моки после каждого теста
        jest.restoreAllMocks();
    });

    describe('initializeDatabase', () => {
        it('should create the database if it does not exist', async () => {
            const mockConnection = {
                query: jest.fn().mockResolvedValue(),
                end: jest.fn().mockResolvedValue(),
            };
            // Мокаем createConnection для mysql2/promise, который уже замокан глобально
            require('mysql2/promise').createConnection.mockResolvedValue(mockConnection);

            await appModule.initializeDatabase();

            expect(require('mysql2/promise').createConnection).toHaveBeenCalledTimes(1);
            expect(mockConnection.query).toHaveBeenCalledWith(expect.stringContaining('CREATE DATABASE IF NOT EXISTS'));
            expect(mockConnection.end).toHaveBeenCalledTimes(1);
        });

        it('should log an error and throw if database connection fails', async () => {
            const mockError = new Error('DB Connection Failed');
            require('mysql2/promise').createConnection.mockRejectedValue(mockError);

            await expect(appModule.initializeDatabase()).rejects.toThrow(mockError);
            expect(console.error).toHaveBeenCalledWith('Ошибка при инициализации базы данных:', mockError);
            expect(processExitSpy).not.toHaveBeenCalled(); // initializeDatabase не вызывает process.exit напрямую
        });
    });

    describe('startApp', () => {
        let appListenSpy;

        beforeEach(() => {
            // Мокаем app.listen, чтобы сервер не запускался во время тестов
            appListenSpy = jest.spyOn(appModule.app, 'listen').mockImplementation((port, cb) => cb());
        });

        it('should call initializeDatabase, sync, seed, and listen', async () => {
            // Мокаем зависимость initializeDatabase: mysql2/promise.createConnection
            require('mysql2/promise').createConnection.mockResolvedValue({ query: jest.fn(), end: jest.fn() });
            mockSequelize.sync.mockResolvedValueOnce();
            mockProduct.count.mockResolvedValueOnce(0); // Таблица пуста
            mockProduct.bulkCreate.mockResolvedValueOnce();

            await appModule.startApp();

            expect(require('mysql2/promise').createConnection).toHaveBeenCalledTimes(1); // initializeDatabase была вызвана
            expect(mockSequelize.sync).toHaveBeenCalledWith({ force: true });
            expect(mockProduct.count).toHaveBeenCalledTimes(1);
            expect(mockProduct.bulkCreate).toHaveBeenCalledTimes(1);
            expect(appListenSpy).toHaveBeenCalledTimes(1);
            expect(processExitSpy).not.toHaveBeenCalled();
        });

        it('should not seed data if products exist', async () => {
            // Мокаем зависимость initializeDatabase: mysql2/promise.createConnection
            require('mysql2/promise').createConnection.mockResolvedValue({ query: jest.fn(), end: jest.fn() });
            mockSequelize.sync.mockResolvedValueOnce();
            mockProduct.count.mockResolvedValue(5); // В таблице есть 5 продуктов

            await appModule.startApp();

            expect(require('mysql2/promise').createConnection).toHaveBeenCalledTimes(1); // initializeDatabase была вызвана
            expect(mockSequelize.sync).toHaveBeenCalledWith({ force: true });
            expect(mockProduct.count).toHaveBeenCalledTimes(1);
            expect(mockProduct.bulkCreate).not.toHaveBeenCalled(); // Не должно быть вызвано
            expect(appListenSpy).toHaveBeenCalledTimes(1);
            expect(processExitSpy).not.toHaveBeenCalled();
        });

        it('should exit if initializeDatabase fails', async () => {
            const mockError = new Error('Initialization Failed');
            // initializeDatabase выбрасывает ошибку, мокая ее зависимость
            require('mysql2/promise').createConnection.mockRejectedValue(mockError);

            await expect(appModule.startApp()).rejects.toThrow('process.exit called with code 1');

            expect(require('mysql2/promise').createConnection).toHaveBeenCalledTimes(1); // initializeDatabase была вызвана
            expect(console.error).toHaveBeenCalledWith('Ошибка при запуске приложения:', mockError);
            expect(mockSequelize.sync).not.toHaveBeenCalled(); // sync не должен вызываться
            expect(appListenSpy).not.toHaveBeenCalled();
            expect(processExitSpy).toHaveBeenCalledWith(1);
        });

        it('should exit if sequelize.sync fails', async () => {
            // Мокаем зависимость initializeDatabase: mysql2/promise.createConnection
            require('mysql2/promise').createConnection.mockResolvedValue({ query: jest.fn(), end: jest.fn() });
            mockSequelize.sync.mockRejectedValue(new Error('Sync Failed'));

            await expect(appModule.startApp()).rejects.toThrow('process.exit called with code 1');

            expect(require('mysql2/promise').createConnection).toHaveBeenCalledTimes(1); // initializeDatabase была вызвана
            expect(mockSequelize.sync).toHaveBeenCalledWith({ force: true });
            expect(console.error).toHaveBeenCalledWith('Ошибка при запуске приложения:', expect.any(Error));
            expect(appListenSpy).not.toHaveBeenCalled();
            expect(processExitSpy).toHaveBeenCalledWith(1);
        });
    });
});
