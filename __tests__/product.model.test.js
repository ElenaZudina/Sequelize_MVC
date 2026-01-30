const sequelize = require('../config/database');
const Product = require('../models/product');

// --- JEST HOOKS ---
// Перед каждым тестом в этом файле очищаем таблицу
beforeEach(async () => {
    await Product.destroy({ where: {}, truncate: true });
});


// --- ТЕСТОВЫЙ НАБОР ДЛЯ МОДЕЛИ PRODUCT ---
describe('Product Model', () => {

    /**
     * Тест на успешное создание продукта
     */
    it('should create a product successfully with valid data', async () => {
        const productData = {
            name: 'Test Product',
            description: 'This is a description.',
            price: 99.99,
            category: 'Electronics',
            imageURL: '/img/test.jpg'
        };

        // Создаем запись в БД
        const product = await Product.create(productData);

        // Проверяем, что ID является числом, а не конкретным значением
        expect(product.id).toEqual(expect.any(Number));
        expect(product.name).toBe(productData.name);
        expect(product.description).toBe(productData.description);
        // При сравнении десятичных чисел преобразуем их в строки или числа
        expect(parseFloat(product.price)).toBe(productData.price);
        expect(product.category).toBe(productData.category);
        expect(product.imageURL).toBe(productData.imageURL);
    });

    /**
     * Тест на валидацию: поле 'name' не может быть null
     */
    it('should fail to create a product if name is null', async () => {
        // Используем expect.assertions, чтобы убедиться, что проверка в catch была выполнена
        expect.assertions(1);

        try {
            await Product.create({
                name: null, // Невалидное значение
                description: 'A product without a name.',
                price: 10.00
            });
        } catch (error) {
            // Ожидаем, что Sequelize выбросит ошибку валидации
            // Имя ошибки может варьироваться, но `SequelizeValidationError` - стандартное
            expect(error.name).toBe('SequelizeValidationError');
        }
    });

    /**
     * Тест, проверяющий, что необязательные поля могут быть null
     */
    it('should create a product successfully when optional fields are null', async () => {
        const productData = {
            name: 'Minimal Product' // Только обязательное поле
        };

        const createdProduct = await Product.create(productData);
        // Перечитываем продукт из БД, чтобы получить его реальное состояние
        const refetchedProduct = await Product.findByPk(createdProduct.id);

        expect(refetchedProduct.id).toEqual(expect.any(Number));
        expect(refetchedProduct.name).toBe(productData.name);
        // Проверяем, что необязательные поля действительно null в базе данных
        expect(refetchedProduct.description).toBeNull();
        expect(refetchedProduct.price).toBeNull();
        expect(refetchedProduct.category).toBeNull();
        expect(refetchedProduct.imageURL).toBeNull();
    });

     /**
     * Тест на обновление (Update) продукта
     */
     it('should update a product successfully', async () => {
        // Сначала создаем продукт
        const product = await Product.create({ name: 'Old Name', price: 10.00 });
        
        // Обновляем его
        const newName = 'New Name';
        const newPrice = 20.50;
        await product.update({ name: newName, price: newPrice });

        // Перечитываем продукт из БД, чтобы убедиться в изменениях
        const updatedProduct = await Product.findByPk(product.id);

        expect(updatedProduct.name).toBe(newName);
        expect(parseFloat(updatedProduct.price)).toBe(newPrice);
    });

    /**
     * Тест на удаление (Delete) продукта
     */
    it('should delete a product successfully', async () => {
        // Создаем продукт
        const product = await Product.create({ name: 'To Be Deleted' });
        
        // Убеждаемся, что он есть
        let foundProduct = await Product.findByPk(product.id);
        expect(foundProduct).not.toBeNull();

        // Удаляем
        await product.destroy();

        // Убеждаемся, что его больше нет
        foundProduct = await Product.findByPk(product.id);
        expect(foundProduct).toBeNull();
    });
});
