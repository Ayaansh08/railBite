# RailBite 🚆🍱

RailBite is a full-stack web application that allows train passengers to order food directly to their seats. By simply entering their PNR number, customers can see restaurants (vendors) available at upcoming stations along their route, place orders, and pay online. Restaurants have their own dashboard to accept and fulfill these orders, seeing exactly when the train is arriving.

---

## 🛠️ Technical Architecture

This application is built using a modern **MVC (Model-View-Controller)** pattern for the backend and a component-based frontend.

### Frontend
- **React.js**: A JavaScript library used to build the user interface using reusable components (like `MenuModal` and `VendorCard`).
- **React Router (`react-router-dom`)**: Handles navigation between different pages (`/`, `/vendors`, `/payment`, `/vendor-dashboard`) without reloading the browser.
- **Axios**: A promise-based HTTP client used to make requests to the backend API.
- **Hooks**: Features like `useState` (for managing local state like cart items) and `useEffect` (for fetching data when a page loads).

### Backend
- **Node.js & Express.js**: The server runtime and web framework used to create RESTful APIs.
- **RESTful API**: An architectural style where endpoints are organized around resources (e.g., `GET /api/orders`, `POST /api/vendors/login`).
- **In-Memory Storage**: Data (like Orders and Mock PNRs) is currently stored in arrays in memory for demonstration purposes.

---

## 🔄 User Workflows

### 1. The Customer Flow (Ordering Food)
1. **Login**: The customer enters their 10-digit PNR number on the homepage.
2. **Train Route Mapping**: The backend looks up the PNR, finds the train journey, and calculates the upcoming stations and arrival times. The `journeyData` is stored in the browser's `localStorage`.
3. **Vendor Selection**: The user is navigated to the dashboard (`Vendors.jsx`). Here, they can see their **Current Station** and **Next Station**. They browse vendors available at their upcoming stops.
4. **Cart & Checkout**: The user adds items to a cart via a modal. Clicking "Place Order" passes the cart data to the Payment Gateway.
5. **Payment Gateway**: The user reviews the summary and simulates a payment. Upon success, the frontend calls the backend (`POST /api/orders`) to generate the order, attaching the specific `arrivalTime` for that station.

### 2. The Restaurant Partner Flow (Order Fulfillment)
1. **Vendor Login**: The restaurant staff toggles to the "Restaurant Partner" tab on the login screen and logs in using their credentials.
2. **Dashboard Overview**: They are redirected to the Vendor Dashboard (`VendorDashboard.jsx`), where the app automatically fetches their assigned orders.
3. **Order Management**:
   - The restaurant views incoming orders, the requested items, and the crucial **"Train arriving at: [Time]"** metric.
   - They click **"Accept Order"** to confirm they will prepare the food.
   - They progress the status through **"Start Preparing"**, **"Mark Out for Delivery"**, and finally **"Mark Delivered"** once the food is handed to the passenger at the station.

---

## 📖 Glossary of Technical Terms

- **State Management**: Keeping track of data that changes in the UI (e.g., items in a cart). RailBite handles this locally within components using `useState`.
- **LocalStorage**: A web storage mechanism that allows the app to store data in the browser (like the user's PNR or the Vendor's login token) so it persists even if the page is refreshed.
- **Endpoint**: A specific URL on the backend server that listens for a specific type of request (GET, POST, PATCH) to perform a function (like fetching vendors or updating an order).
- **REST (Representational State Transfer)**: A standard for building web services. In RailBite, getting an order uses a `GET` request, creating an order uses `POST`, and updating an order status uses `PATCH`.
- **Middleware**: Functions in the backend (like `errorMiddleware.js`) that intercept requests to process them before they reach the main logic, used here for handling and formatting API errors securely.

---
*Created for demonstration of an agent-driven development workflow.*
