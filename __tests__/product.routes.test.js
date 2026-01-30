const request = require('supertest');
const { app } = require('../app');
const sequelize = require('../config/database');
const Product = require('../models/product');

// Тестовые данные
const testProducts = [
    { name: 'Test Lamp', description: 'A test lamp.', price: 50.00, category: 'Testing', imageURL: '/img/test.jpg' },
    { name: 'Test Chair', description: 'A test chair.', price: 150.00, category: 'Testing', imageURL: '/img/test.jpg' },
];

// --- JEST HOOKS ---
beforeEach(async () => {
    // Очищаем таблицу продуктов и заполняем ее свежими тестовыми данными
    await Product.destroy({ where: {}, truncate: true });
    await Product.bulkCreate(testProducts);
});


// --- ТЕСТОВЫЙ НАБОР ДЛЯ МАРШРУТОВ ПРОДУКТОВ ---
describe('Product Routes', () => {

    /**
     * Тесты для маршрута GET /products
     */
    describe('GET /products', () => {
        it('should return status 200 and a list of products', async () => {
            const response = await request(app).get('/products');
            
            // Проверяем статус-код
            expect(response.statusCode).toBe(200);
            // Проверяем тип контента
            expect(response.headers['content-type']).toMatch(/html/);
            // Проверяем, что в HTML содержатся названия наших тестовых продуктов
            expect(response.text).toContain('Test Lamp');
            expect(response.text).toContain('Test Chair');
        });
    });

    /**
     * Тесты для маршрута GET /products/:id
     */
    describe('GET /products/:id', () => {
        it('should return status 200 and the correct product details for a valid ID', async () => {
            // Предполагаем, что первый продукт имеет ID = 1
            const productId = 1;
            const response = await request(app).get(`/products/${productId}`);

            // Проверяем статус-код
            expect(response.statusCode).toBe(200);
            expect(response.headers['content-type']).toMatch(/html/);
            // Проверяем, что на странице деталей есть название и описание товара
            expect(response.text).toContain('Test Lamp');
            expect(response.text).toContain('A test lamp.');
        });

        it('should return status 404 for a non-existent product ID', async () => {
            const nonExistentId = 999;
            const response = await request(app).get(`/products/${nonExistentId}`);
            
            // Проверяем статус-код
            expect(response.statusCode).toBe(404);
            // Проверяем, что отображается страница с сообщением "Товар не найден"
            expect(response.text).toContain('Товар не найден');
        });

        it('should return status 404 for an invalid ID format (e.g., not a number)', async () => {
            // Sequelize's findByPk returns null for non-integer-like strings,
            // which our controller correctly handles as 'Not Found'.
            const invalidId = 'abc';
            const response = await request(app).get(`/products/${invalidId}`);

            // The controller should return a 404 status.
            expect(response.statusCode).toBe(404);
            // The response should contain the "not found" message.
            expect(response.text).toContain('Товар не найден');
        });
    });
});
