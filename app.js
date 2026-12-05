// Configuración de la API y paginación
const API_HOST = 'https://dummyjson.com';
const API_PATH = '/products/search';
const LIMIT = 10;
const MAX_TERMS = 5;
const FALLBACK_IMAGE = 'https://placehold.co';

// Estado de la aplicación
let terms = [];
const cache = {};

let currentTerm = '';
let currentSkip = 0;
let currentTotal = 0;

// Referencias al DOM
const searchForm = document.getElementById('searchForm');
const searchInput = document.getElementById('searchInput');
const btnBuscar = document.getElementById('btnBuscar');
const alertMessage = document.getElementById('alertMessage');
const recentTermsContainer = document.getElementById('recentTerms');
const statusInfo = document.getElementById('statusInfo');
const productsGrid = document.getElementById('productsGrid');
const paginationControls = document.getElementById('paginationControls');
const btnPrev = document.getElementById('btnPrev');
const btnNext = document.getElementById('btnNext');
const pageIndicator = document.getElementById('pageIndicator');

function showAlert(message, type = 'warning') {
    alertMessage.textContent = message;
    alertMessage.className = `alert ${type}`;
}

function clearAlert() {
    alertMessage.textContent = '';
    alertMessage.className = 'alert hidden';
}

function updateTermsHistory(normalizedTerm) {
    if (!terms.includes(normalizedTerm)) {
        terms.unshift(normalizedTerm);
        if (terms.length > MAX_TERMS) {
            const removedTerm = terms.pop();
            Object.keys(cache).forEach(key => {
                if (key.startsWith(`${removedTerm}_`)) {
                    delete cache[key];
                }
            });
        }
    }
    renderTerms();
}

function renderTerms() {
    recentTermsContainer.innerHTML = '';

    if (terms.length === 0) {
        const emptySpan = document.createElement('span');
        emptySpan.className = 'empty-history';
        emptySpan.textContent = 'Aún no hay búsquedas recientes';
        recentTermsContainer.appendChild(emptySpan);
        return;
    }

    terms.forEach(term => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = term === currentTerm ? 'term-badge active' : 'term-badge';
        btn.textContent = term;

        btn.addEventListener('click', () => {
            searchInput.value = term;
            executeSearch(term, 0);
        });

        recentTermsContainer.appendChild(btn);
    });
}

function mapProducts(rawProducts) {
    return rawProducts.map(item => ({
        id: item.id,
        title: item.title,
        category: item.category,
        price: item.price,
        stock: item.stock,
        image: (Array.isArray(item.images) && item.images.length > 0) 
            ? item.images[0] 
            : FALLBACK_IMAGE
    }));
}

function renderProducts(products, total, term, skip) {
    productsGrid.innerHTML = '';

    if (total === 0 || products.length === 0) {
        statusInfo.textContent = `No se encontraron productos para "${term}".`;
        paginationControls.classList.add('hidden');
        return;
    }

    const startItem = skip + 1;
    const endItem = Math.min(skip + products.length, total);
    statusInfo.textContent = `Mostrando ${startItem}–${endItem} de ${total} resultados para "${term}"`;

    products.forEach(product => {
        const card = document.createElement('article');
        card.className = 'product-card';

        const idEl = document.createElement('span');
        idEl.className = 'card-id';
        idEl.textContent = `ID: ${product.id}`;

        const imgWrapper = document.createElement('div');
        imgWrapper.className = 'card-img-wrapper';

        const imgEl = document.createElement('img');
        imgEl.src = product.image;
        imgEl.alt = product.title;
        imgEl.loading = 'lazy';
        imgEl.onerror = () => {
            imgEl.src = FALLBACK_IMAGE;
        };
        imgWrapper.appendChild(imgEl);

        const titleEl = document.createElement('h2');
        titleEl.className = 'card-title';
        titleEl.textContent = product.title;

        const priceEl = document.createElement('p');
        priceEl.className = 'card-price';
        priceEl.textContent = `$${Number(product.price).toFixed(2)}`;

        const categoryEl = document.createElement('p');
        categoryEl.className = 'card-meta';
        categoryEl.textContent = `Categoría: ${product.category}`;

        const stockEl = document.createElement('p');
        stockEl.className = 'card-meta';
        stockEl.textContent = `Stock: ${product.stock} unidades`;

        card.append(idEl, imgWrapper, titleEl, priceEl, categoryEl, stockEl);
        productsGrid.appendChild(card);
    });

    updatePagination(total, skip);
}

function updatePagination(total, skip) {
    if (total <= LIMIT) {
        paginationControls.classList.add('hidden');
        return;
    }

    paginationControls.classList.remove('hidden');
    const currentPage = Math.floor(skip / LIMIT) + 1;
    const totalPages = Math.ceil(total / LIMIT);

    pageIndicator.textContent = `Página ${currentPage} de ${totalPages}`;
    btnPrev.disabled = skip === 0;
    btnNext.disabled = skip + LIMIT >= total;
}

async function executeSearch(term, skip = 0) {
    clearAlert();
    currentTerm = term;
    currentSkip = skip;

    updateTermsHistory(term);

    const cacheKey = `${term}_${skip}`;

    if (cache[cacheKey]) {
        const cachedData = cache[cacheKey];
        currentTotal = cachedData.total;
        renderProducts(cachedData.results, cachedData.total, term, skip);
        return;
    }

    btnBuscar.disabled = true;
    btnPrev.disabled = true;
    btnNext.disabled = true;
    statusInfo.textContent = `Buscando "${term}"...`;
    productsGrid.innerHTML = '';

    try {
        const url = `${API_HOST}${API_PATH}?q=${encodeURIComponent(term)}&limit=${LIMIT}&skip=${skip}`;
        const response = await fetch(url);

        if (!response.ok) {
            throw new Error(`Error HTTP ${response.status} al consultar ${url}`);
        }

        const rawText = await response.text();
        let data;

        try {
            data = JSON.parse(rawText);
        } catch (parseError) {
            throw new Error(`La red devolvió HTML en lugar de JSON desde (${url}). Esto indica que el Wi-Fi institucional está bloqueando las peticiones fetch de la API.`);
        }

        const projectedProducts = mapProducts(data.products || []);
        currentTotal = data.total || 0;

        cache[cacheKey] = {
            term: term,
            results: projectedProducts,
            total: currentTotal
        };

        renderProducts(projectedProducts, currentTotal, term, skip);
    } catch (error) {
        console.error('Error en fetch:', error);
        statusInfo.textContent = '';
        paginationControls.classList.add('hidden');
        showAlert(error.message, 'error');
    } finally {
        btnBuscar.disabled = false;
    }
}

searchForm.addEventListener('submit', (event) => {
    event.preventDefault();

    const search = searchInput.value.trim().toLowerCase();

    if (!search) {
        showAlert('Por favor, escribe un término de búsqueda antes de continuar.', 'warning');
        searchInput.focus();
        return;
    }

    searchInput.value = search;
    executeSearch(search, 0);
});

btnPrev.addEventListener('click', () => {
    if (currentSkip >= LIMIT) {
        executeSearch(currentTerm, currentSkip - LIMIT);
    }
});

btnNext.addEventListener('click', () => {
    if (currentSkip + LIMIT < currentTotal) {
        executeSearch(currentTerm, currentSkip + LIMIT);
    }
});
