# Interactive E-Commerce Dashboard

This is a complete, front-end-only E-Commerce Admin Dashboard created using only **Vanilla HTML, CSS, and JavaScript (ES6+)**. It uses **Local Storage** for data persistence, simulating a backend database.

## Features

### Part 1: Layout & Structure

- **Login Page:** Simulated authentication (Username: `admin`, Password: `admin123`). Access is stored in `sessionStorage`.
- **SPA Navigation:** The dashboard operates as a Single Page Application (SPA). All page transitions are handled by JavaScript without any page reloads.
- **Dashboard Home:** Features summary cards (Total Products, Total Value, etc.), a real-time clock, and a dynamic greeting.

### Part 2: Product Management (CRUD)

- **Full CRUD:** Add, Read, Update, and Delete products.
- **Data Persistence:** All product data is saved in the browser's **Local Storage**.
- **Form Validation:** The "Add/Edit Product" form includes client-side validation.
- **Dynamic Table:** All products are rendered dynamically in a table.
- **Search & Filter:** Instantly search products by name and filter by category.

### Part 3: Analytics & Visualization

- **Dynamic Stats:** The analytics page shows key metrics like average price and items out of stock.
- **Chart.js Integration:** A dynamic pie chart visualizes product stock distribution by category.

### Part 4: Advanced Interactivity

- **Theme Switcher:** A Light/Dark mode toggle. The user's preference is saved in Local Storage.
- **Sortable Columns:** Click on the "Product Name" or "Price" table headers to sort the product list.

### Part 5: UI/UX & Styling

- **Modern UI:** Clean, professional design using **CSS Grid** and **Flexbox**.
- **Responsive:** The entire layout is fully responsive, from mobile to desktop.
- **Responsive Sidebar:** The sidebar collapses into a burger menu on smaller screens.
- **Animations:** Smooth CSS transitions and hover effects are used throughout.

### Bonus Feature

- **Speech Recognition Search:** Click the microphone icon in the search bar to search for products using your voice (uses the browser's Web Speech API).
