
// Импортируем модуль Express
const express = require('express');
// Импортируем контроллер для работы с товарами
const productController = require('../controllers/productController');

// --- ОПРЕДЕЛЕНИЕ МАРШРУТОВ ---

// Создаем экземпляр Router из Express
// Router позволяет группировать обработчики маршрутов и использовать их в основном приложении
const router = express.Router();

// Маршрут для главной страницы ('/)
// При GET-запросе на этот URL будет вызываться функция getAllProducts из productController
// Эта страница будет отображать список всех товаров
router.get('/', productController.getAllProducts);

// Маршрут для страницы со списком всех товаров ('/products')
// Он также ведет на тот же обработчик, что и главная страница
router.get('/products', productController.getAllProducts);

//Маршрут для детальной страницы товара
// ':id' - это динамический параметр. Express поместит значение из URL (например, '1' из /products/1)
// в req.params.id, которое мы затем используем в контроллере для поиска конкретного товара
router.get('/products/:id', productController.getProductById);

// Экспортируем настроенный роутер, чтобы использовать его в основном файле приложения (app.js)
module.exports = router;
