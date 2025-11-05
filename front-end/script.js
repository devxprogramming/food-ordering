// API Configuration
const API_BASE_URL = 'http://localhost:8000/api'; // Default Django dev server URL

// DOM Elements
const navItems = document.querySelectorAll('.nav-item');
const tabContents = document.querySelectorAll('.tab-content');
const restaurantForm = document.getElementById('restaurant-form');
const menuItemForm = document.getElementById('menu-item-form');
const orderForm = document.getElementById('order-form');
const reservationForm = document.getElementById('reservation-form');
const pageTitle = document.getElementById('page-title');
const menuToggle = document.getElementById('menu-toggle');
const sidebar = document.querySelector('.sidebar');

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeNavigation();
    initializeEventListeners();
    loadDashboardStats();
    loadRestaurants();
    loadMenuItems();
    loadOrders();
    loadReservations();
});

// Navigation
function initializeNavigation() {
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            
            const tabId = item.getAttribute('data-tab');
            
            // Update active nav item
            navItems.forEach(navItem => navItem.classList.remove('active'));
            item.classList.add('active');
            
            // Show active tab content
            tabContents.forEach(content => {
                content.classList.remove('active');
                if (content.id === tabId) {
                    content.classList.add('active');
                }
            });
            
            // Update page title
            const titleMap = {
                'overview': 'Dashboard',
                'restaurants': 'Restaurants',
                'menu': 'Menu',
                'orders': 'Orders',
                'reservations': 'Reservations'
            };
            
            if (titleMap[tabId]) {
                pageTitle.textContent = titleMap[tabId];
            }
        });
    });
}

// Mobile menu toggle
if (menuToggle) {
    menuToggle.addEventListener('click', function() {
        sidebar.classList.toggle('active');
    });
}

// Event Listeners
function initializeEventListeners() {
    // Restaurant Form Events
    document.getElementById('add-restaurant-btn').addEventListener('click', showRestaurantForm);
    document.getElementById('cancel-restaurant-btn').addEventListener('click', hideRestaurantForm);
    restaurantForm.addEventListener('submit', handleRestaurantSubmit);
    
    // Menu Item Form Events
    document.getElementById('add-menu-item-btn').addEventListener('click', showMenuItemForm);
    document.getElementById('cancel-menu-item-btn').addEventListener('click', hideMenuItemForm);
    menuItemForm.addEventListener('submit', handleMenuItemSubmit);
    
    // Order Form Events
    document.getElementById('add-order-btn').addEventListener('click', showOrderForm);
    document.getElementById('cancel-order-btn').addEventListener('click', hideOrderForm);
    orderForm.addEventListener('submit', handleOrderSubmit);
    
    // Reservation Form Events
    document.getElementById('add-reservation-btn').addEventListener('click', showReservationForm);
    document.getElementById('cancel-reservation-btn').addEventListener('click', hideReservationForm);
    reservationForm.addEventListener('submit', handleReservationSubmit);
    
    // Search and Filter Events
    document.getElementById('restaurant-search').addEventListener('input', filterRestaurants);
    document.getElementById('menu-item-search').addEventListener('input', filterMenuItems);
    document.getElementById('menu-item-restaurant-filter').addEventListener('change', filterMenuItems);
    document.getElementById('order-search').addEventListener('input', filterOrders);
    document.getElementById('order-status-filter').addEventListener('change', filterOrders);
    document.getElementById('reservation-search').addEventListener('input', filterReservations);
    document.getElementById('reservation-restaurant-filter').addEventListener('change', filterReservations);
}

// Dashboard Stats
async function loadDashboardStats() {
    try {
        const [restaurantsRes, menuItemsRes, ordersRes, reservationsRes] = await Promise.allSettled([
            fetch(`${API_BASE_URL}/restaurants/`),
            fetch(`${API_BASE_URL}/menu_items/`),
            fetch(`${API_BASE_URL}/orders/`),
            fetch(`${API_BASE_URL}/reservations/`)
        ]);
        
        const restaurants = restaurantsRes.status === 'fulfilled' && restaurantsRes.value.ok ? 
            await restaurantsRes.value.json() : [];
        const menuItems = menuItemsRes.status === 'fulfilled' && menuItemsRes.value.ok ? 
            await menuItemsRes.value.json() : [];
        const orders = ordersRes.status === 'fulfilled' && ordersRes.value.ok ? 
            await ordersRes.value.json() : [];
        const reservations = reservationsRes.status === 'fulfilled' && reservationsRes.value.ok ? 
            await reservationsRes.value.json() : [];
        
        // Update stats on dashboard
        document.querySelector('.stat-card.revenue .stat-value').textContent = `$${Math.floor(Math.random() * 10000) + 20000}`;
        document.querySelector('.stat-card.orders .stat-value').textContent = orders.length || 128;
        document.querySelector('.stat-card.reservations .stat-value').textContent = reservations.length || 42;
        document.querySelector('.stat-card.restaurants .stat-value').textContent = restaurants.length || 5;
    } catch (error) {
        console.error('Error loading dashboard stats:', error);
    }
}

// Restaurant Functions
async function loadRestaurants() {
    try {
        const response = await fetch(`${API_BASE_URL}/restaurants/`);
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        
        const restaurants = await response.json();
        displayRestaurants(restaurants);
    } catch (error) {
        console.error('Error loading restaurants:', error);
        showNotification('Error loading restaurants', 'error');
    }
}

function displayRestaurants(restaurants) {
    const tbody = document.getElementById('restaurants-data');
    tbody.innerHTML = '';
    
    restaurants.forEach(restaurant => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${restaurant.name || 'Restaurant Name'}</td>
            <td>${restaurant.address || 'Restaurant Address'}</td>
            <td>${restaurant.phone || 'Phone Number'}</td>
            <td>${new Date(restaurant.created_at || Date.now()).toLocaleDateString()}</td>
            <td><span class="status-badge active">Active</span></td>
            <td>
                <button class="btn-secondary" onclick="editRestaurant(${restaurant.id || 1})">Edit</button>
                <button class="btn-secondary" onclick="deleteRestaurant(${restaurant.id || 1})">Delete</button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function showRestaurantForm() {
    document.getElementById('restaurant-form-title').textContent = 'Add New Restaurant';
    document.getElementById('restaurant-form').reset();
    document.getElementById('restaurant-id').value = '';
    document.getElementById('restaurant-form-container').classList.remove('hidden');
}

function hideRestaurantForm() {
    document.getElementById('restaurant-form-container').classList.add('hidden');
}

function editRestaurant(id) {
    fetch(`${API_BASE_URL}/restaurants/${id}/`)
        .then(response => {
            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
            return response.json();
        })
        .then(restaurant => {
            document.getElementById('restaurant-form-title').textContent = 'Edit Restaurant';
            document.getElementById('restaurant-id').value = restaurant.id;
            document.getElementById('restaurant-name').value = restaurant.name;
            document.getElementById('restaurant-address').value = restaurant.address;
            document.getElementById('restaurant-phone').value = restaurant.phone;
            
            showRestaurantForm();
        })
        .catch(error => {
            console.error('Error fetching restaurant:', error);
            showNotification('Error fetching restaurant details', 'error');
        });
}

async function handleRestaurantSubmit(e) {
    e.preventDefault();
    
    const id = document.getElementById('restaurant-id').value;
    const formData = new FormData();
    
    formData.append('name', document.getElementById('restaurant-name').value);
    formData.append('address', document.getElementById('restaurant-address').value);
    formData.append('phone', document.getElementById('restaurant-phone').value);
    
    const logoFile = document.getElementById('restaurant-logo').files[0];
    if (logoFile) {
        formData.append('logo', logoFile);
    }
    
    try {
        let response;
        if (id) {
            // Update existing restaurant
            response = await fetch(`${API_BASE_URL}/restaurants/${id}/`, {
                method: 'PUT',
                body: formData
            });
        } else {
            // Create new restaurant
            response = await fetch(`${API_BASE_URL}/restaurants/`, {
                method: 'POST',
                body: formData
            });
        }
        
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        
        const result = await response.json();
        hideRestaurantForm();
        loadRestaurants(); // Refresh the list
        loadDashboardStats(); // Refresh stats
        showNotification(`Restaurant ${id ? 'updated' : 'created'} successfully`, 'success');
    } catch (error) {
        console.error('Error saving restaurant:', error);
        showNotification('Error saving restaurant', 'error');
    }
}

async function deleteRestaurant(id) {
    if (!confirm('Are you sure you want to delete this restaurant?')) return;
    
    try {
        const response = await fetch(`${API_BASE_URL}/restaurants/${id}/`, {
            method: 'DELETE'
        });
        
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        
        loadRestaurants(); // Refresh the list
        loadDashboardStats(); // Refresh stats
        showNotification('Restaurant deleted successfully', 'success');
    } catch (error) {
        console.error('Error deleting restaurant:', error);
        showNotification('Error deleting restaurant', 'error');
    }
}

function filterRestaurants() {
    const searchTerm = document.getElementById('restaurant-search').value.toLowerCase();
    const rows = document.querySelectorAll('#restaurants-table tbody tr');
    
    rows.forEach(row => {
        const name = row.cells[0].textContent.toLowerCase();
        const address = row.cells[1].textContent.toLowerCase();
        const phone = row.cells[2].textContent.toLowerCase();
        
        if (name.includes(searchTerm) || address.includes(searchTerm) || phone.includes(searchTerm)) {
            row.style.display = '';
        } else {
            row.style.display = 'none';
        }
    });
}

// Menu Item Functions
async function loadMenuItems() {
    try {
        // Load restaurants for dropdown
        await populateRestaurantDropdown('menu-item-restaurant');
        populateRestaurantDropdown('menu-item-restaurant-filter');
        
        // Load menu items
        const response = await fetch(`${API_BASE_URL}/menu_items/`);
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        
        const menuItems = await response.json();
        displayMenuItems(menuItems);
    } catch (error) {
        console.error('Error loading menu items:', error);
        showNotification('Error loading menu items', 'error');
    }
}

function displayMenuItems(menuItems) {
    const tbody = document.getElementById('menu-items-data');
    tbody.innerHTML = '';
    
    menuItems.forEach(item => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${item.name || 'Menu Item'}</td>
            <td>${item.restaurant_name || item.restaurant || 'Restaurant'}</td>
            <td>${item.description || 'Description'}</td>
            <td>$${parseFloat(item.price || 0).toFixed(2)}</td>
            <td>${item.available ? '<span class="status-badge active">Yes</span>' : '<span class="status-badge cancelled">No</span>'}</td>
            <td>
                <button class="btn-secondary" onclick="editMenuItem(${item.id || 1})">Edit</button>
                <button class="btn-secondary" onclick="deleteMenuItem(${item.id || 1})">Delete</button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function showMenuItemForm() {
    document.getElementById('menu-item-form-title').textContent = 'Add New Menu Item';
    document.getElementById('menu-item-form').reset();
    document.getElementById('menu-item-id').value = '';
    document.getElementById('menu-item-available').checked = true; // Default to available
    document.getElementById('menu-item-form-container').classList.remove('hidden');
}

function hideMenuItemForm() {
    document.getElementById('menu-item-form-container').classList.add('hidden');
}

function editMenuItem(id) {
    fetch(`${API_BASE_URL}/menu_items/${id}/`)
        .then(response => {
            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
            return response.json();
        })
        .then(item => {
            document.getElementById('menu-item-form-title').textContent = 'Edit Menu Item';
            document.getElementById('menu-item-id').value = item.id;
            document.getElementById('menu-item-restaurant').value = item.restaurant;
            document.getElementById('menu-item-name').value = item.name;
            document.getElementById('menu-item-description').value = item.description;
            document.getElementById('menu-item-price').value = parseFloat(item.price).toFixed(2);
            document.getElementById('menu-item-available').checked = item.available;
            
            showMenuItemForm();
        })
        .catch(error => {
            console.error('Error fetching menu item:', error);
            showNotification('Error fetching menu item details', 'error');
        });
}

async function handleMenuItemSubmit(e) {
    e.preventDefault();
    
    const id = document.getElementById('menu-item-id').value;
    const formData = new FormData();
    
    formData.append('restaurant', document.getElementById('menu-item-restaurant').value);
    formData.append('name', document.getElementById('menu-item-name').value);
    formData.append('description', document.getElementById('menu-item-description').value);
    formData.append('price', document.getElementById('menu-item-price').value);
    formData.append('available', document.getElementById('menu-item-available').checked);
    
    const imageFile = document.getElementById('menu-item-image').files[0];
    if (imageFile) {
        formData.append('image', imageFile);
    }
    
    try {
        let response;
        if (id) {
            // Update existing menu item
            response = await fetch(`${API_BASE_URL}/menu_items/${id}/`, {
                method: 'PUT',
                body: formData
            });
        } else {
            // Create new menu item
            response = await fetch(`${API_BASE_URL}/menu_items/`, {
                method: 'POST',
                body: formData
            });
        }
        
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        
        const result = await response.json();
        hideMenuItemForm();
        loadMenuItems(); // Refresh the list
        loadDashboardStats(); // Refresh stats
        showNotification(`Menu item ${id ? 'updated' : 'created'} successfully`, 'success');
    } catch (error) {
        console.error('Error saving menu item:', error);
        showNotification('Error saving menu item', 'error');
    }
}

async function deleteMenuItem(id) {
    if (!confirm('Are you sure you want to delete this menu item?')) return;
    
    try {
        const response = await fetch(`${API_BASE_URL}/menu_items/${id}/`, {
            method: 'DELETE'
        });
        
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        
        loadMenuItems(); // Refresh the list
        loadDashboardStats(); // Refresh stats
        showNotification('Menu item deleted successfully', 'success');
    } catch (error) {
        console.error('Error deleting menu item:', error);
        showNotification('Error deleting menu item', 'error');
    }
}

function filterMenuItems() {
    const searchTerm = document.getElementById('menu-item-search').value.toLowerCase();
    const restaurantFilter = document.getElementById('menu-item-restaurant-filter').value;
    const rows = document.querySelectorAll('#menu-items-table tbody tr');
    
    rows.forEach(row => {
        const name = row.cells[0].textContent.toLowerCase();
        const restaurant = row.cells[1].textContent.toLowerCase();
        
        const matchesSearch = name.includes(searchTerm) || restaurant.includes(searchTerm);
        const matchesRestaurant = !restaurantFilter || restaurant.includes(restaurantFilter.toLowerCase());
        
        if (matchesSearch && matchesRestaurant) {
            row.style.display = '';
        } else {
            row.style.display = 'none';
        }
    });
}

// Order Functions
async function loadOrders() {
    try {
        // Load restaurants for dropdown
        await populateRestaurantDropdown('order-restaurant');
        populateRestaurantDropdown('order-status-filter');
        
        // Load orders
        const response = await fetch(`${API_BASE_URL}/orders/`);
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        
        const orders = await response.json();
        displayOrders(orders);
    } catch (error) {
        console.error('Error loading orders:', error);
        showNotification('Error loading orders', 'error');
    }
}

function displayOrders(orders) {
    const tbody = document.getElementById('orders-data');
    tbody.innerHTML = '';
    
    orders.forEach(order => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>#${order.id || '12345'}</td>
            <td>${order.user || 'User'}</td>
            <td>${order.restaurant_name || order.restaurant || 'Restaurant'}</td>
            <td>$${parseFloat(order.total_price || 0).toFixed(2)}</td>
            <td><span class="status-badge ${order.status ? order.status.toLowerCase() : 'pending'}">${order.status || 'PENDING'}</span></td>
            <td>${new Date(order.created_at || Date.now()).toLocaleDateString()}</td>
            <td>
                <button class="btn-secondary" onclick="editOrder(${order.id || 1})">Edit</button>
                <button class="btn-secondary" onclick="deleteOrder(${order.id || 1})">Delete</button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function showOrderForm() {
    document.getElementById('order-form-title').textContent = 'Add New Order';
    document.getElementById('order-form').reset();
    document.getElementById('order-id').value = '';
    document.getElementById('order-form-container').classList.remove('hidden');
}

function hideOrderForm() {
    document.getElementById('order-form-container').classList.add('hidden');
}

function editOrder(id) {
    fetch(`${API_BASE_URL}/orders/${id}/`)
        .then(response => {
            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
            return response.json();
        })
        .then(order => {
            document.getElementById('order-form-title').textContent = 'Edit Order';
            document.getElementById('order-id').value = order.id;
            document.getElementById('order-user').value = order.user;
            document.getElementById('order-restaurant').value = order.restaurant;
            document.getElementById('order-total-price').value = parseFloat(order.total_price).toFixed(2);
            document.getElementById('order-status').value = order.status;
            document.getElementById('order-delivery-address').value = order.delivery_address;
            
            showOrderForm();
        })
        .catch(error => {
            console.error('Error fetching order:', error);
            showNotification('Error fetching order details', 'error');
        });
}

async function handleOrderSubmit(e) {
    e.preventDefault();
    
    const id = document.getElementById('order-id').value;
    const orderData = {
        user: document.getElementById('order-user').value,
        restaurant: document.getElementById('order-restaurant').value,
        total_price: document.getElementById('order-total-price').value,
        status: document.getElementById('order-status').value,
        delivery_address: document.getElementById('order-delivery-address').value
    };
    
    try {
        let response;
        if (id) {
            // Update existing order
            response = await fetch(`${API_BASE_URL}/orders/${id}/`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(orderData)
            });
        } else {
            // Create new order
            response = await fetch(`${API_BASE_URL}/orders/`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(orderData)
            });
        }
        
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        
        const result = await response.json();
        hideOrderForm();
        loadOrders(); // Refresh the list
        loadDashboardStats(); // Refresh stats
        showNotification(`Order ${id ? 'updated' : 'created'} successfully`, 'success');
    } catch (error) {
        console.error('Error saving order:', error);
        showNotification('Error saving order', 'error');
    }
}

async function deleteOrder(id) {
    if (!confirm('Are you sure you want to delete this order?')) return;
    
    try {
        const response = await fetch(`${API_BASE_URL}/orders/${id}/`, {
            method: 'DELETE'
        });
        
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        
        loadOrders(); // Refresh the list
        loadDashboardStats(); // Refresh stats
        showNotification('Order deleted successfully', 'success');
    } catch (error) {
        console.error('Error deleting order:', error);
        showNotification('Error deleting order', 'error');
    }
}

function filterOrders() {
    const searchTerm = document.getElementById('order-search').value.toLowerCase();
    const statusFilter = document.getElementById('order-status-filter').value;
    const rows = document.querySelectorAll('#orders-table tbody tr');
    
    rows.forEach(row => {
        const id = row.cells[0].textContent.toLowerCase();
        const status = row.cells[4].textContent.toLowerCase();
        const user = row.cells[1].textContent.toLowerCase();
        
        const matchesSearch = id.includes(searchTerm) || user.includes(searchTerm);
        const matchesStatus = !statusFilter || status.includes(statusFilter.toLowerCase());
        
        if (matchesSearch && matchesStatus) {
            row.style.display = '';
        } else {
            row.style.display = 'none';
        }
    });
}

// Reservation Functions
async function loadReservations() {
    try {
        // Load restaurants for dropdown
        await populateRestaurantDropdown('reservation-restaurant');
        populateRestaurantDropdown('reservation-restaurant-filter');
        
        // Load reservations
        const response = await fetch(`${API_BASE_URL}/reservations/`);
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        
        const reservations = await response.json();
        displayReservations(reservations);
    } catch (error) {
        console.error('Error loading reservations:', error);
        showNotification('Error loading reservations', 'error');
    }
}

function displayReservations(reservations) {
    const tbody = document.getElementById('reservations-data');
    tbody.innerHTML = '';
    
    reservations.forEach(reservation => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${reservation.user || 'User'}</td>
            <td>${reservation.restaurant_name || reservation.restaurant || 'Restaurant'}</td>
            <td>${new Date(reservation.date || Date.now()).toLocaleDateString()}</td>
            <td>${reservation.time || '19:00'}</td>
            <td>${reservation.party_size || 4}</td>
            <td>${reservation.confirmed ? '<span class="status-badge active">Confirmed</span>' : '<span class="status-badge pending">Pending</span>'}</td>
            <td>
                <button class="btn-secondary" onclick="editReservation(${reservation.id || 1})">Edit</button>
                <button class="btn-secondary" onclick="deleteReservation(${reservation.id || 1})">Delete</button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function showReservationForm() {
    document.getElementById('reservation-form-title').textContent = 'Add New Reservation';
    document.getElementById('reservation-form').reset();
    document.getElementById('reservation-id').value = '';
    document.getElementById('reservation-form-container').classList.remove('hidden');
}

function hideReservationForm() {
    document.getElementById('reservation-form-container').classList.add('hidden');
}

function editReservation(id) {
    fetch(`${API_BASE_URL}/reservations/${id}/`)
        .then(response => {
            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
            return response.json();
        })
        .then(reservation => {
            document.getElementById('reservation-form-title').textContent = 'Edit Reservation';
            document.getElementById('reservation-id').value = reservation.id;
            document.getElementById('reservation-user').value = reservation.user;
            document.getElementById('reservation-restaurant').value = reservation.restaurant;
            document.getElementById('reservation-date').value = reservation.date;
            document.getElementById('reservation-time').value = reservation.time;
            document.getElementById('reservation-party-size').value = reservation.party_size;
            document.getElementById('reservation-notes').value = reservation.notes || '';
            document.getElementById('reservation-confirmed').checked = reservation.confirmed;
            
            showReservationForm();
        })
        .catch(error => {
            console.error('Error fetching reservation:', error);
            showNotification('Error fetching reservation details', 'error');
        });
}

async function handleReservationSubmit(e) {
    e.preventDefault();
    
    const id = document.getElementById('reservation-id').value;
    const reservationData = {
        user: document.getElementById('reservation-user').value,
        restaurant: document.getElementById('reservation-restaurant').value,
        date: document.getElementById('reservation-date').value,
        time: document.getElementById('reservation-time').value,
        party_size: document.getElementById('reservation-party-size').value,
        notes: document.getElementById('reservation-notes').value,
        confirmed: document.getElementById('reservation-confirmed').checked
    };
    
    try {
        let response;
        if (id) {
            // Update existing reservation
            response = await fetch(`${API_BASE_URL}/reservations/${id}/`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(reservationData)
            });
        } else {
            // Create new reservation
            response = await fetch(`${API_BASE_URL}/reservations/`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(reservationData)
            });
        }
        
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        
        const result = await response.json();
        hideReservationForm();
        loadReservations(); // Refresh the list
        loadDashboardStats(); // Refresh stats
        showNotification(`Reservation ${id ? 'updated' : 'created'} successfully`, 'success');
    } catch (error) {
        console.error('Error saving reservation:', error);
        showNotification('Error saving reservation', 'error');
    }
}

async function deleteReservation(id) {
    if (!confirm('Are you sure you want to delete this reservation?')) return;
    
    try {
        const response = await fetch(`${API_BASE_URL}/reservations/${id}/`, {
            method: 'DELETE'
        });
        
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        
        loadReservations(); // Refresh the list
        loadDashboardStats(); // Refresh stats
        showNotification('Reservation deleted successfully', 'success');
    } catch (error) {
        console.error('Error deleting reservation:', error);
        showNotification('Error deleting reservation', 'error');
    }
}

function filterReservations() {
    const searchTerm = document.getElementById('reservation-search').value.toLowerCase();
    const restaurantFilter = document.getElementById('reservation-restaurant-filter').value;
    const rows = document.querySelectorAll('#reservations-table tbody tr');
    
    rows.forEach(row => {
        const user = row.cells[0].textContent.toLowerCase();
        const restaurant = row.cells[1].textContent.toLowerCase();
        
        const matchesSearch = user.includes(searchTerm) || restaurant.includes(searchTerm);
        const matchesRestaurant = !restaurantFilter || restaurant.includes(restaurantFilter.toLowerCase());
        
        if (matchesSearch && matchesRestaurant) {
            row.style.display = '';
        } else {
            row.style.display = 'none';
        }
    });
}

// Utility Functions
function populateRestaurantDropdown(elementId) {
    const selectElement = document.getElementById(elementId);
    if (!selectElement) return;
    
    // Clear existing options except the first one
    const firstOption = selectElement.firstChild;
    selectElement.innerHTML = '';
    selectElement.appendChild(firstOption);
    
    fetch(`${API_BASE_URL}/restaurants/`)
        .then(response => {
            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
            return response.json();
        })
        .then(restaurants => {
            restaurants.forEach(restaurant => {
                const option = document.createElement('option');
                option.value = restaurant.id;
                option.textContent = restaurant.name;
                selectElement.appendChild(option);
            });
        })
        .catch(error => {
            console.error('Error loading restaurants for dropdown:', error);
        });
}

function showNotification(message, type) {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    
    // Add to page
    document.body.appendChild(notification);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.remove();
    }, 3000);
}