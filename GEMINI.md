# Project Overview

This is a Node.js web application built with the Express framework. It follows the Model-View-Controller (MVC) architectural pattern to manage and display a catalog of products. The application uses Sequelize as an ORM to interact with a MySQL database. EJS (Embedded JavaScript) is used as the templating engine for rendering dynamic web pages.

**Core Technologies:**

*   **Backend:** Node.js, Express.js
*   **Database:** MySQL with Sequelize ORM
*   **Frontend:** EJS (Embedded JavaScript) for templating
*   **Development:** `nodemon` for automatic server restarts
*   **Testing:** `jest`

**Architecture:**

*   **`app.js`**: The main entry point of the application. It initializes the database, configures Express, sets up middleware, and starts the server. On startup, it synchronizes the Sequelize models with the database, forcefully dropping and recreating tables (`sequelize.sync({force: true})`), and then seeds the database with initial product data if the `products` table is empty.
*   **`config/database.js`**: Configures the Sequelize connection to the MySQL database using credentials from a `.env` file.
*   **`models/product.js`**: Defines the `Product` data model using Sequelize, specifying the schema for the `products` table.
*   **`routes/productRoutes.js`**: Defines the application's routes (`/`, `/products`, `/products/:id`) and maps them to the corresponding controller functions.
*   **`controllers/productController.js`**: Contains the application logic for handling incoming requests. It fetches data from the database via the `Product` model and renders the appropriate EJS views.
*   **`views/`**: Contains the EJS template files (`products.ejs`, `product-detail.ejs`) for the user interface.
*   **`public/`**: Serves static assets like CSS and images.

# Building and Running

## Prerequisites

*   Node.js and npm installed.
*   A running MySQL server.

## Setup

1.  **Clone the repository.**
2.  **Create a `.env` file** in the root directory with the following content, replacing the placeholder values with your MySQL credentials:

    ```env
    DB_HOST=localhost
    DB_USER=your_mysql_user
    DB_PASSWORD=your_mysql_password
    DB_NAME=gemini_mvc_db
    PORT=3000
    ```

3.  **Install dependencies:**
    ```bash
    npm install
    ```

## Running the Application

*   **For production:**
    ```bash
    npm start
    ```
*   **For development (with auto-reload):**
    ```bash
    npm run dev
    ```
The server will be accessible at `http://localhost:3000`.

## Running Tests

To run the test suite:
```bash
npm test
```

# Development Conventions

*   The project follows a standard MVC structure, separating concerns between data (models), logic (controllers), and presentation (views).
*   Database interaction is handled through the Sequelize ORM, promoting a model-based approach over raw SQL queries.
*   Routing is centralized in the `routes` directory.
*   Environment variables are managed via a `.env` file for security and portability.
*   The database schema is volatile during development due to `sequelize.sync({force: true})` in `app.js`, which recreates the database on every start. This is not suitable for production but is convenient for development and testing.
