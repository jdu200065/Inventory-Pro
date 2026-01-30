// Application State
const state = {
    products: JSON.parse(localStorage.getItem('products')) || [],
    categories: JSON.parse(localStorage.getItem('categories')) || [
        { id: 1, name: 'Electronics', color: '#3b82f6', icon: 'fa-microchip' },
        { id: 2, name: 'Clothing', color: '#8b5cf6', icon: 'fa-tshirt' },
        { id: 3, name: 'Food & Beverages', color: '#10b981', icon: 'fa-utensils' },
        { id: 4, name: 'Books', color: '#f59e0b', icon: 'fa-book' }
    ],
    currentPage: 'dashboard',
    editingProduct: null,
    editingCategory: null,
    isAuthenticated: localStorage.getItem('isAuthenticated') === 'true'
};

// Login Credentials (hardcoded)
const LOGIN_CREDENTIALS = {
    username: 'admin',
    password: 'admin123'
};

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    // Always set up login form listener first
    setupLoginForm();
    
    checkAuthentication();
    if (state.isAuthenticated) {
        initializeApp();
    } else {
        showLoginPage();
    }
});

function checkAuthentication() {
    if (!state.isAuthenticated) {
        return;
    }
}

function showLoginPage() {
    const loginPage = document.getElementById('loginPage');
    const mainContent = document.querySelector('.main-content');
    const sidebar = document.getElementById('sidebar');
    
    if (loginPage) {
        loginPage.style.display = 'flex';
    }
    if (mainContent) {
        mainContent.style.display = 'none';
    }
    if (sidebar) {
        sidebar.style.display = 'none';
    }
}

function hideLoginPage() {
    const loginPage = document.getElementById('loginPage');
    const mainContent = document.querySelector('.main-content');
    const sidebar = document.getElementById('sidebar');
    const logoutBtn = document.getElementById('logoutBtn');
    
    if (loginPage) {
        loginPage.style.display = 'none';
    }
    if (mainContent) {
        mainContent.style.display = 'block';
    }
    if (sidebar) {
        sidebar.style.display = 'flex';
    }
    if (logoutBtn) {
        logoutBtn.style.display = 'inline-flex';
    }
}

function initializeApp() {
    setupEventListeners();
    loadInitialData();
    renderDashboard();
    renderProducts();
    renderCategories();
    updateStats();
    hideLoginPage();
}

// Setup Login Form (separate so it's always available)
function setupLoginForm() {
    // Attach listener to form submit
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            e.stopPropagation();
            handleLogin();
            return false;
        }, false);
        
        // Prevent Enter key from submitting form
        const inputs = loginForm.querySelectorAll('input');
        inputs.forEach(input => {
            input.addEventListener('keydown', function(e) {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    handleLogin();
                    return false;
                }
            });
        });
    }
    
    // Also attach to button click as backup
    const loginSubmitBtn = document.getElementById('loginSubmitBtn');
    if (loginSubmitBtn) {
        loginSubmitBtn.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            handleLogin();
            return false;
        }, false);
    }
}

// Event Listeners
function setupEventListeners() {
    // Logout Button
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            handleLogout();
        });
    }

    // Navigation
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const page = item.dataset.page;
            if (page !== 'reports') {
                navigateToPage(page);
            }
        });
    });

    // Sidebar Toggle
    const sidebarToggle = document.getElementById('sidebarToggle');
    const mobileMenuToggle = document.getElementById('mobileMenuToggle');
    const sidebar = document.getElementById('sidebar');

    if (sidebarToggle) {
        sidebarToggle.addEventListener('click', () => {
            sidebar.classList.toggle('collapsed');
        });
    }

    if (mobileMenuToggle) {
        mobileMenuToggle.addEventListener('click', () => {
            sidebar.classList.toggle('active');
        });
    }

    // Close sidebar when clicking outside on mobile
    document.addEventListener('click', (e) => {
        if (window.innerWidth <= 768) {
            if (!sidebar.contains(e.target) && !mobileMenuToggle.contains(e.target)) {
                sidebar.classList.remove('active');
            }
        }
    });

    // Product Modal
    const addProductBtn = document.getElementById('addProductBtn');
    const quickAddBtn = document.getElementById('quickAddBtn');
    const closeModal = document.getElementById('closeModal');
    const cancelBtn = document.getElementById('cancelBtn');
    const saveProductBtn = document.getElementById('saveProductBtn');
    const productModal = document.getElementById('productModal');

    [addProductBtn, quickAddBtn].forEach(btn => {
        if (btn) {
            btn.addEventListener('click', () => openProductModal());
        }
    });

    [closeModal, cancelBtn].forEach(btn => {
        if (btn) {
            btn.addEventListener('click', () => closeProductModal());
        }
    });

    if (saveProductBtn) {
        saveProductBtn.addEventListener('click', () => saveProduct());
    }

    // Category Modal
    const addCategoryBtn = document.getElementById('addCategoryBtn');
    const closeCategoryModal = document.getElementById('closeCategoryModal');
    const cancelCategoryBtn = document.getElementById('cancelCategoryBtn');
    const saveCategoryBtn = document.getElementById('saveCategoryBtn');
    const categoryModal = document.getElementById('categoryModal');

    if (addCategoryBtn) {
        addCategoryBtn.addEventListener('click', () => openCategoryModal());
    }

    [closeCategoryModal, cancelCategoryBtn].forEach(btn => {
        if (btn) {
            btn.addEventListener('click', () => closeCategoryModal());
        }
    });

    if (saveCategoryBtn) {
        saveCategoryBtn.addEventListener('click', () => saveCategory());
    }

    // Search
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            filterProducts(e.target.value);
        });
    }

    // Filters
    const categoryFilter = document.getElementById('categoryFilter');
    const stockFilter = document.getElementById('stockFilter');

    if (categoryFilter) {
        categoryFilter.addEventListener('change', () => {
            applyFilters();
        });
    }

    if (stockFilter) {
        stockFilter.addEventListener('change', () => {
            applyFilters();
        });
    }

    // Export Stock Modal
    const exportStockModal = document.getElementById('exportStockModal');
    const closeExportModal = document.getElementById('closeExportModal');
    const cancelExportBtn = document.getElementById('cancelExportBtn');
    const confirmExportBtn = document.getElementById('confirmExportBtn');

    [closeExportModal, cancelExportBtn].forEach(btn => {
        if (btn) {
            btn.addEventListener('click', () => closeExportStockModal());
        }
    });

    if (confirmExportBtn) {
        confirmExportBtn.addEventListener('click', () => processStockExport());
    }

    if (exportStockModal) {
        exportStockModal.addEventListener('click', (e) => {
            if (e.target === exportStockModal) {
                closeExportStockModal();
            }
        });
    }

    // Export Data Button
    const exportDataBtn = document.getElementById('exportDataBtn');
    if (exportDataBtn) {
        exportDataBtn.addEventListener('click', () => exportToExcel());
    }

    // Sync Inventory Button
    const syncInventoryBtn = document.getElementById('syncInventoryBtn');
    if (syncInventoryBtn) {
        syncInventoryBtn.addEventListener('click', () => {
            window.location.reload();
        });
    }

    // Settings Save Button
    const saveSettingsBtn = document.getElementById('saveSettingsBtn');
    if (saveSettingsBtn) {
        saveSettingsBtn.addEventListener('click', () => {
            handleSaveSettings();
        });
    }

    // Close modals on overlay click
    [productModal, categoryModal].forEach(modal => {
        if (modal) {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    if (modal === productModal) {
                        closeProductModal();
                    } else {
                        closeCategoryModal();
                    }
                }
            });
        }
    });
}

// Navigation
function navigateToPage(page) {
    // Update active nav item
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
        if (item.dataset.page === page) {
            item.classList.add('active');
        }
    });

    // Update page content
    document.querySelectorAll('.page-content').forEach(content => {
        content.classList.remove('active');
    });

    const pageElement = document.getElementById(`${page}Page`);
    if (pageElement) {
        pageElement.classList.add('active');
    }

    // Update page title
    const pageTitle = document.getElementById('pageTitle');
    if (pageTitle) {
        const titles = {
            dashboard: 'Dashboard',
            products: 'Products',
            categories: 'Categories',
            settings: 'Settings'
        };
        pageTitle.textContent = titles[page] || 'Dashboard';
    }

    state.currentPage = page;

    // Close mobile sidebar
    if (window.innerWidth <= 768) {
        document.getElementById('sidebar').classList.remove('active');
    }
}

// Dashboard
function renderDashboard() {
    updateStats();
    renderRecentActivity();
    renderDashboardCategories();
    renderDashboardItems();
    populateCategoryFilter();
}

function renderDashboardCategories() {
    const container = document.getElementById('dashboardCategoriesList');
    if (!container) return;

    if (state.categories.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: var(--text-secondary); padding: 2rem;">No categories yet</p>';
        return;
    }

    container.innerHTML = state.categories.map(category => {
        const productCount = state.products.filter(p => p.categoryId === category.id).length;
        return `
            <div class="category-list-item">
                <div class="category-list-icon" style="background: ${category.color}">
                    <i class="fas ${category.icon || 'fa-tag'}"></i>
                </div>
                <div class="category-list-info">
                    <div class="category-list-name">${category.name}</div>
                    <div class="category-list-count">${productCount} product${productCount !== 1 ? 's' : ''}</div>
                </div>
            </div>
        `;
    }).join('');
}

function renderDashboardItems() {
    const container = document.getElementById('itemsStatusList');
    if (!container) return;

    const inStockItems = state.products.filter(p => {
        const status = getStockStatus(p.stock, p.lowStockThreshold || 10);
        return status.class === 'in-stock';
    });

    const lowStockItems = state.products.filter(p => {
        const status = getStockStatus(p.stock, p.lowStockThreshold || 10);
        return status.class === 'low-stock';
    });

    const outOfStockItems = state.products.filter(p => {
        const status = getStockStatus(p.stock, p.lowStockThreshold || 10);
        return status.class === 'out-of-stock';
    });

    container.innerHTML = `
        <div class="status-group">
            <div class="status-group-header">
                <div class="status-group-icon" style="background: var(--success-color);">
                    <i class="fas fa-check-circle"></i>
                </div>
                <div class="status-group-title">In Stock</div>
                <div class="status-group-count">${inStockItems.length}</div>
            </div>
            ${inStockItems.length > 0 ? `
                <div class="status-items">
                    ${inStockItems.slice(0, 5).map(item => `
                        <div class="status-item">
                            <span class="status-item-name">${item.name}</span>
                            <span class="status-item-stock">${item.stock} units</span>
                        </div>
                    `).join('')}
                    ${inStockItems.length > 5 ? `<div style="text-align: center; color: var(--text-secondary); font-size: 0.85rem; padding-top: 0.5rem;">+${inStockItems.length - 5} more</div>` : ''}
                </div>
            ` : ''}
        </div>
        <div class="status-group">
            <div class="status-group-header">
                <div class="status-group-icon" style="background: var(--warning-color);">
                    <i class="fas fa-exclamation-triangle"></i>
                </div>
                <div class="status-group-title">Low Stock</div>
                <div class="status-group-count">${lowStockItems.length}</div>
            </div>
            ${lowStockItems.length > 0 ? `
                <div class="status-items">
                    ${lowStockItems.slice(0, 5).map(item => `
                        <div class="status-item">
                            <span class="status-item-name">${item.name}</span>
                            <span class="status-item-stock">${item.stock} units</span>
                        </div>
                    `).join('')}
                    ${lowStockItems.length > 5 ? `<div style="text-align: center; color: var(--text-secondary); font-size: 0.85rem; padding-top: 0.5rem;">+${lowStockItems.length - 5} more</div>` : ''}
                </div>
            ` : ''}
        </div>
        <div class="status-group">
            <div class="status-group-header">
                <div class="status-group-icon" style="background: var(--danger-color);">
                    <i class="fas fa-times-circle"></i>
                </div>
                <div class="status-group-title">Out of Stock</div>
                <div class="status-group-count">${outOfStockItems.length}</div>
            </div>
            ${outOfStockItems.length > 0 ? `
                <div class="status-items">
                    ${outOfStockItems.slice(0, 5).map(item => `
                        <div class="status-item">
                            <span class="status-item-name">${item.name}</span>
                            <span class="status-item-stock">0 units</span>
                        </div>
                    `).join('')}
                    ${outOfStockItems.length > 5 ? `<div style="text-align: center; color: var(--text-secondary); font-size: 0.85rem; padding-top: 0.5rem;">+${outOfStockItems.length - 5} more</div>` : ''}
                </div>
            ` : ''}
        </div>
    `;
}

function updateStats() {
    const totalProducts = state.products.length;
    const inStock = state.products.filter(p => p.stock > 0).length;
    const lowStock = state.products.filter(p => p.stock > 0 && p.stock <= (p.lowStockThreshold || 10)).length;
    const totalValue = state.products.reduce((sum, p) => sum + (p.stock * p.price), 0);

    animateValue('totalProducts', totalProducts);
    animateValue('inStock', inStock);
    animateValue('lowStock', lowStock);
    animateValue('totalValue', totalValue, true);
}

function animateValue(elementId, value, isCurrency = false) {
    const element = document.getElementById(elementId);
    if (!element) return;

    const duration = 1000;
    const start = 0;
    const increment = value / (duration / 16);
    let current = start;

    const timer = setInterval(() => {
        current += increment;
        if (current >= value) {
            current = value;
            clearInterval(timer);
        }
        element.textContent = isCurrency 
            ? `$${Math.floor(current).toLocaleString()}` 
            : Math.floor(current).toLocaleString();
    }, 16);
}

function renderRecentActivity() {
    const activityList = document.getElementById('activityList');
    if (!activityList) return;

    const activities = [
        { type: 'add', message: 'New product added: iPhone 15 Pro', time: '2 hours ago', icon: 'fa-plus', color: '#10b981' },
        { type: 'update', message: 'Stock updated for MacBook Pro', time: '5 hours ago', icon: 'fa-edit', color: '#3b82f6' },
        { type: 'warning', message: 'Low stock alert: AirPods Pro', time: '1 day ago', icon: 'fa-exclamation-triangle', color: '#f59e0b' },
        { type: 'add', message: 'New category created: Accessories', time: '2 days ago', icon: 'fa-tag', color: '#8b5cf6' }
    ];

    activityList.innerHTML = activities.map(activity => `
        <div class="activity-item">
            <div class="activity-icon" style="background: ${activity.color}">
                <i class="fas ${activity.icon}"></i>
            </div>
            <div class="activity-content">
                <div class="activity-title">${activity.message}</div>
                <div class="activity-time">${activity.time}</div>
            </div>
        </div>
    `).join('');
}

// Products
function renderProducts() {
    const tbody = document.getElementById('productsTableBody');
    if (!tbody) return;

    if (state.products.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="8" class="empty-state">
                    <i class="fas fa-box-open"></i>
                    <h3>No products yet</h3>
                    <p>Add your first product to get started</p>
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = state.products.map(product => {
        const category = state.categories.find(c => c.id === product.categoryId);
        const status = getStockStatus(product.stock, product.lowStockThreshold || 10);
        
        return `
            <tr>
                <td>
                    <input type="checkbox" class="product-checkbox" data-id="${product.id}">
                </td>
                <td>
                    <div style="font-weight: 600; color: var(--text-primary);">${product.name}</div>
                    ${product.description ? `<div style="font-size: 0.85rem; color: var(--text-secondary);">${product.description}</div>` : ''}
                </td>
                <td>${product.sku}</td>
                <td>
                    <span style="display: inline-flex; align-items: center; gap: 0.5rem;">
                        <span style="width: 12px; height: 12px; border-radius: 50%; background: ${category?.color || '#3b82f6'};"></span>
                        ${category?.name || 'Uncategorized'}
                    </span>
                </td>
                <td>${product.stock}</td>
                <td>$${product.price.toFixed(2)}</td>
                <td>
                    <span class="status-badge ${status.class}">
                        <i class="fas ${status.icon}"></i>
                        ${status.text}
                    </span>
                </td>
                <td>
                    <div class="table-actions">
                        <button class="table-action-btn" onclick="exportStock(${product.id})" title="Export Stock">
                            <i class="fas fa-arrow-down"></i>
                        </button>
                        <button class="table-action-btn" onclick="editProduct(${product.id})" title="Edit">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="table-action-btn danger" onclick="deleteProduct(${product.id})" title="Delete">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');

    populateCategoryFilter();
}

function getStockStatus(stock, threshold) {
    if (stock === 0) {
        return { class: 'out-of-stock', icon: 'fa-times-circle', text: 'Out of Stock' };
    } else if (stock <= threshold) {
        return { class: 'low-stock', icon: 'fa-exclamation-triangle', text: 'Low Stock' };
    } else {
        return { class: 'in-stock', icon: 'fa-check-circle', text: 'In Stock' };
    }
}

function populateCategoryFilter() {
    const categoryFilter = document.getElementById('categoryFilter');
    const productCategory = document.getElementById('productCategory');

    const categoryOptions = state.categories.map(cat => 
        `<option value="${cat.id}">${cat.name}</option>`
    ).join('');

    if (categoryFilter) {
        categoryFilter.innerHTML = '<option value="">All Categories</option>' + categoryOptions;
    }

    if (productCategory) {
        productCategory.innerHTML = '<option value="">Select Category</option>' + categoryOptions;
    }
}

// Product Modal
function openProductModal(productId = null) {
    const modal = document.getElementById('productModal');
    const form = document.getElementById('productForm');
    const modalTitle = document.getElementById('modalTitle');

    if (productId) {
        const product = state.products.find(p => p.id === productId);
        if (product) {
            state.editingProduct = product;
            modalTitle.textContent = 'Edit Product';
            document.getElementById('productName').value = product.name;
            document.getElementById('productSKU').value = product.sku;
            document.getElementById('productCategory').value = product.categoryId;
            document.getElementById('productStock').value = product.stock;
            document.getElementById('productPrice').value = product.price;
            document.getElementById('productDescription').value = product.description || '';
            document.getElementById('lowStockThreshold').value = product.lowStockThreshold || 10;
        }
    } else {
        state.editingProduct = null;
        modalTitle.textContent = 'Add Product';
        form.reset();
        document.getElementById('lowStockThreshold').value = 10;
    }

    populateCategoryFilter();
    modal.classList.add('active');
}

function closeProductModal() {
    const modal = document.getElementById('productModal');
    const form = document.getElementById('productForm');
    modal.classList.remove('active');
    form.reset();
    state.editingProduct = null;
}

function saveProduct() {
    const form = document.getElementById('productForm');
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }

    const productData = {
        name: document.getElementById('productName').value.trim(),
        sku: document.getElementById('productSKU').value.trim(),
        categoryId: parseInt(document.getElementById('productCategory').value),
        stock: parseInt(document.getElementById('productStock').value),
        price: parseFloat(document.getElementById('productPrice').value),
        description: document.getElementById('productDescription').value.trim(),
        lowStockThreshold: parseInt(document.getElementById('lowStockThreshold').value) || 10
    };

    if (state.editingProduct) {
        // Update existing product
        const index = state.products.findIndex(p => p.id === state.editingProduct.id);
        if (index !== -1) {
            state.products[index] = { ...state.editingProduct, ...productData };
            showAlert('success', 'Product updated successfully!');
        }
    } else {
        // Add new product
        const newProduct = {
            id: Date.now(),
            ...productData,
            createdAt: new Date().toISOString()
        };
        state.products.push(newProduct);
        showAlert('success', 'Product added successfully!');
    }

    saveToLocalStorage();
    closeProductModal();
    renderProducts();
    updateStats();
    renderDashboardItems();
    renderDashboardCategories();
}

function editProduct(id) {
    openProductModal(id);
}

function deleteProduct(id) {
    if (confirm('Are you sure you want to delete this product?')) {
        state.products = state.products.filter(p => p.id !== id);
        saveToLocalStorage();
        renderProducts();
        updateStats();
        renderDashboardItems();
        renderDashboardCategories();
        showAlert('success', 'Product deleted successfully!');
    }
}

function filterProducts(searchTerm) {
    const rows = document.querySelectorAll('#productsTableBody tr');
    const term = searchTerm.toLowerCase();

    rows.forEach(row => {
        const text = row.textContent.toLowerCase();
        row.style.display = text.includes(term) ? '' : 'none';
    });
}

function applyFilters() {
    const categoryFilter = document.getElementById('categoryFilter');
    const stockFilter = document.getElementById('stockFilter');
    const categoryId = categoryFilter?.value;
    const stockStatus = stockFilter?.value;

    let filtered = state.products;

    if (categoryId) {
        filtered = filtered.filter(p => p.categoryId === parseInt(categoryId));
    }

    if (stockStatus) {
        filtered = filtered.filter(p => {
            const status = getStockStatus(p.stock, p.lowStockThreshold || 10);
            return status.class === stockStatus;
        });
    }

    const tbody = document.getElementById('productsTableBody');
    if (!tbody) return;

    if (filtered.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="8" class="empty-state">
                    <i class="fas fa-search"></i>
                    <h3>No products found</h3>
                    <p>Try adjusting your filters</p>
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = filtered.map(product => {
        const category = state.categories.find(c => c.id === product.categoryId);
        const status = getStockStatus(product.stock, product.lowStockThreshold || 10);
        
        return `
            <tr>
                <td>
                    <input type="checkbox" class="product-checkbox" data-id="${product.id}">
                </td>
                <td>
                    <div style="font-weight: 600; color: var(--text-primary);">${product.name}</div>
                    ${product.description ? `<div style="font-size: 0.85rem; color: var(--text-secondary);">${product.description}</div>` : ''}
                </td>
                <td>${product.sku}</td>
                <td>
                    <span style="display: inline-flex; align-items: center; gap: 0.5rem;">
                        <span style="width: 12px; height: 12px; border-radius: 50%; background: ${category?.color || '#3b82f6'};"></span>
                        ${category?.name || 'Uncategorized'}
                    </span>
                </td>
                <td>${product.stock}</td>
                <td>$${product.price.toFixed(2)}</td>
                <td>
                    <span class="status-badge ${status.class}">
                        <i class="fas ${status.icon}"></i>
                        ${status.text}
                    </span>
                </td>
                <td>
                    <div class="table-actions">
                        <button class="table-action-btn" onclick="exportStock(${product.id})" title="Export Stock">
                            <i class="fas fa-arrow-down"></i>
                        </button>
                        <button class="table-action-btn" onclick="editProduct(${product.id})" title="Edit">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="table-action-btn danger" onclick="deleteProduct(${product.id})" title="Delete">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

// Categories
function renderCategories() {
    const grid = document.getElementById('categoriesGrid');
    if (!grid) return;

    if (state.categories.length === 0) {
        grid.innerHTML = `
            <div class="empty-state" style="grid-column: 1 / -1;">
                <i class="fas fa-tags"></i>
                <h3>No categories yet</h3>
                <p>Add your first category to organize products</p>
            </div>
        `;
        return;
    }

    grid.innerHTML = state.categories.map(category => {
        const productCount = state.products.filter(p => p.categoryId === category.id).length;
        return `
            <div class="category-card" onclick="editCategory(${category.id})">
                <div class="category-header">
                    <div class="category-icon" style="background: ${category.color}">
                        <i class="fas ${category.icon || 'fa-tag'}"></i>
                    </div>
                    <button class="table-action-btn" onclick="event.stopPropagation(); deleteCategory(${category.id})" title="Delete">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
                <div class="category-name">${category.name}</div>
                <div class="category-count">${productCount} product${productCount !== 1 ? 's' : ''}</div>
            </div>
        `;
    }).join('');
}

function openCategoryModal(categoryId = null) {
    const modal = document.getElementById('categoryModal');
    const form = document.getElementById('categoryForm');
    const modalTitle = modal.querySelector('h2');

    if (categoryId) {
        const category = state.categories.find(c => c.id === categoryId);
        if (category) {
            state.editingCategory = category;
            modalTitle.textContent = 'Edit Category';
            document.getElementById('categoryName').value = category.name;
            document.getElementById('categoryColor').value = category.color;
        }
    } else {
        state.editingCategory = null;
        modalTitle.textContent = 'Add Category';
        form.reset();
        document.getElementById('categoryColor').value = '#3b82f6';
    }

    modal.classList.add('active');
}

function closeCategoryModal() {
    const modal = document.getElementById('categoryModal');
    const form = document.getElementById('categoryForm');
    modal.classList.remove('active');
    form.reset();
    state.editingCategory = null;
}

function saveCategory() {
    const form = document.getElementById('categoryForm');
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }

    const categoryData = {
        name: document.getElementById('categoryName').value.trim(),
        color: document.getElementById('categoryColor').value,
        icon: 'fa-tag'
    };

    if (state.editingCategory) {
        const index = state.categories.findIndex(c => c.id === state.editingCategory.id);
        if (index !== -1) {
            state.categories[index] = { ...state.editingCategory, ...categoryData };
            showAlert('success', 'Category updated successfully!');
        }
    } else {
        const newCategory = {
            id: Date.now(),
            ...categoryData
        };
        state.categories.push(newCategory);
        showAlert('success', 'Category added successfully!');
    }

    saveToLocalStorage();
    closeCategoryModal();
    renderCategories();
    populateCategoryFilter();
}

function editCategory(id) {
    openCategoryModal(id);
}

function deleteCategory(id) {
    const productCount = state.products.filter(p => p.categoryId === id).length;
    if (productCount > 0) {
        showAlert('error', `Cannot delete category. ${productCount} product(s) are using it.`);
        return;
    }

    if (confirm('Are you sure you want to delete this category?')) {
        state.categories = state.categories.filter(c => c.id !== id);
        saveToLocalStorage();
        renderCategories();
        populateCategoryFilter();
        showAlert('success', 'Category deleted successfully!');
    }
}

// Alerts
function showAlert(type, message, title = null) {
    const container = document.getElementById('alertContainer');
    if (!container) return;

    const icons = {
        success: 'fa-check-circle',
        error: 'fa-exclamation-circle',
        warning: 'fa-exclamation-triangle',
        info: 'fa-info-circle'
    };

    const titles = {
        success: 'Success',
        error: 'Error',
        warning: 'Warning',
        info: 'Info'
    };

    const alert = document.createElement('div');
    alert.className = `alert ${type}`;
    alert.innerHTML = `
        <i class="fas ${icons[type]} alert-icon"></i>
        <div class="alert-content">
            <div class="alert-title">${title || titles[type]}</div>
            <div class="alert-message">${message}</div>
        </div>
        <button class="alert-close" onclick="this.parentElement.remove()">
            <i class="fas fa-times"></i>
        </button>
    `;

    container.appendChild(alert);

    // Auto remove after 5 seconds
    setTimeout(() => {
        if (alert.parentElement) {
            alert.style.animation = 'slideInRight 0.3s ease-out reverse';
            setTimeout(() => alert.remove(), 300);
        }
    }, 5000);
}

// Local Storage
function saveToLocalStorage() {
    localStorage.setItem('products', JSON.stringify(state.products));
    localStorage.setItem('categories', JSON.stringify(state.categories));
}

function loadInitialData() {
    // Add some sample data if empty
    if (state.products.length === 0) {
        state.products = [
            {
                id: 1,
                name: 'iPhone 15 Pro',
                sku: 'IPH15PRO-001',
                categoryId: 1,
                stock: 25,
                price: 999.99,
                description: 'Latest iPhone with advanced features',
                lowStockThreshold: 10,
                createdAt: new Date().toISOString()
            },
            {
                id: 2,
                name: 'MacBook Pro 16"',
                sku: 'MBP16-001',
                categoryId: 1,
                stock: 8,
                price: 2499.99,
                description: 'Professional laptop for creators',
                lowStockThreshold: 10,
                createdAt: new Date().toISOString()
            },
            {
                id: 3,
                name: 'AirPods Pro',
                sku: 'APP-001',
                categoryId: 1,
                stock: 5,
                price: 249.99,
                description: 'Premium wireless earbuds',
                lowStockThreshold: 10,
                createdAt: new Date().toISOString()
            }
        ];
        saveToLocalStorage();
    }
}

// Login Functions
function handleLogin() {
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;
    const errorDiv = document.getElementById('loginError');

    if (username === LOGIN_CREDENTIALS.username && password === LOGIN_CREDENTIALS.password) {
        state.isAuthenticated = true;
        localStorage.setItem('isAuthenticated', 'true');
        hideLoginPage();
        initializeApp();
    } else {
        if (errorDiv) {
            errorDiv.textContent = 'Invalid username or password';
            errorDiv.style.display = 'block';
        }
        setTimeout(() => {
            if (errorDiv) {
                errorDiv.style.display = 'none';
            }
        }, 3000);
    }
}

function handleLogout() {
    state.isAuthenticated = false;
    localStorage.setItem('isAuthenticated', 'false');
    showLoginPage();
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.reset();
    }
}

// Export Stock Functions
function exportStock(productId) {
    const product = state.products.find(p => p.id === productId);
    if (!product) return;

    const modal = document.getElementById('exportStockModal');
    const form = document.getElementById('exportStockForm');
    
    document.getElementById('exportProductId').value = product.id;
    document.getElementById('exportProductName').value = product.name;
    document.getElementById('exportCurrentStock').value = product.stock;
    document.getElementById('exportQuantity').value = '';
    document.getElementById('exportQuantity').max = product.stock;
    document.getElementById('exportReason').value = '';
    
    modal.classList.add('active');
}

function closeExportStockModal() {
    const modal = document.getElementById('exportStockModal');
    const form = document.getElementById('exportStockForm');
    modal.classList.remove('active');
    form.reset();
}

function processStockExport() {
    const form = document.getElementById('exportStockForm');
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }

    const productId = parseInt(document.getElementById('exportProductId').value);
    const quantity = parseInt(document.getElementById('exportQuantity').value);
    const reason = document.getElementById('exportReason').value.trim();

    const product = state.products.find(p => p.id === productId);
    if (!product) {
        showAlert('error', 'Product not found!');
        return;
    }

    if (quantity <= 0) {
        showAlert('error', 'Quantity must be greater than 0!');
        return;
    }

    if (quantity > product.stock) {
        showAlert('error', `Cannot export more than available stock (${product.stock} units)!`);
        return;
    }

    // Update stock
    product.stock = product.stock - quantity;
    
    // Prevent negative stock
    if (product.stock < 0) {
        product.stock = 0;
    }

    // Add export record to activity (optional, for tracking)
    const exportRecord = {
        productId: product.id,
        productName: product.name,
        quantity: quantity,
        reason: reason || 'No reason provided',
        timestamp: new Date().toISOString()
    };

    // Save to localStorage
    saveToLocalStorage();
    
    // Update UI
    closeExportStockModal();
    renderProducts();
    updateStats();
    renderDashboardItems();
    
    showAlert('success', `Successfully exported ${quantity} unit(s) of ${product.name}. Remaining stock: ${product.stock}`);
}

// Export to Excel
function exportToExcel() {
    if (state.products.length === 0) {
        showAlert('warning', 'No products to export!');
        return;
    }

    // Create CSV content
    const headers = ['Product Name', 'SKU', 'Category', 'Stock', 'Price', 'Status', 'Description'];
    const rows = state.products.map(product => {
        const category = state.categories.find(c => c.id === product.categoryId);
        const status = getStockStatus(product.stock, product.lowStockThreshold || 10);
        
        return [
            product.name,
            product.sku,
            category?.name || 'Uncategorized',
            product.stock,
            product.price.toFixed(2),
            status.text,
            product.description || ''
        ];
    });

    // Convert to CSV
    const csvContent = [
        headers.join(','),
        ...rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    ].join('\n');

    // Add BOM for Excel compatibility
    const BOM = '\uFEFF';
    const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
    
    // Create download link
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `inventory_export_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    showAlert('success', 'Data exported successfully!');
}

// Settings Functions
function handleSaveSettings() {
    const username = document.getElementById('settingsUsername').value.trim();
    const email = document.getElementById('settingsEmail').value.trim();
    const language = document.getElementById('settingsLanguage').value;
    const theme = document.getElementById('settingsTheme').checked;
    const notifications = document.getElementById('settingsNotifications').checked;

    // Validate email if provided
    if (email && !isValidEmail(email)) {
        showAlert('error', 'Please enter a valid email address');
        return;
    }

    // Show success message
    showAlert('success', 'Settings updated');
}

function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Make functions globally available
window.editProduct = editProduct;
window.deleteProduct = deleteProduct;
window.editCategory = editCategory;
window.deleteCategory = deleteCategory;
window.exportStock = exportStock;
