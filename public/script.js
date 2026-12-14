const LIMIT = 3;
const TOKEN_KEY = 'token';

const productsListEl = document.getElementById('products');
const [prevBtn, nextBtn] = document.querySelectorAll('#pagination button');

const loginSectionEl = document.getElementById('login-section');
const catalogSectionEl = document.getElementById('catalog-section');
const userPanelEl = document.getElementById('user-panel');
const userNameEl = document.getElementById('user-name');
const logoutBtn = document.getElementById('logout-btn');

const loginFormEl = document.getElementById('login-form');
const loginInputEl = document.getElementById('login-input');
const passwordInputEl = document.getElementById('password-input');
const loginErrorEl = document.getElementById('login-error');

let currentPage = 1;

function decodeJwtPayload(token) {
  try {
    const baseUrl = token.split('.')[1];
    const base = baseUrl.replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(atob(base));
  } catch {
    return null;
  }
}

function showLoginView() {
  loginSectionEl.classList.remove('hidden');
  catalogSectionEl.classList.add('hidden');
  userPanelEl.classList.add('hidden');
}

function showCatalogView(username) {
  loginSectionEl.classList.add('hidden');
  catalogSectionEl.classList.remove('hidden');
  userPanelEl.classList.remove('hidden');
  userNameEl.innerText = username;
}

function logout() {
  localStorage.removeItem(TOKEN_KEY);
  currentPage = 1;
  showLoginView();
}

async function onLoginSubmit(event) {
  event.preventDefault();
  loginErrorEl.classList.add('hidden');

  const login = loginInputEl.value.trim();
  const password = passwordInputEl.value;

  const response = await fetch('/auth', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ login, password }),
  });

  if (!response.ok) {
    loginErrorEl.innerText = 'Invalid login or password';
    loginErrorEl.classList.remove('hidden');
    return;
  }

  const { token } = await response.json();
  localStorage.setItem(TOKEN_KEY, token);
  loginFormEl.reset();

  const payload = decodeJwtPayload(token);
  showCatalogView(payload?.login ?? login);
  await loadProducts();
}

async function getProducts(pageNumber = 1, pageLimit = LIMIT) {
  const token = localStorage.getItem(TOKEN_KEY);
  const url = `/api/products?page=${pageNumber}&limit=${pageLimit}`;

  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (response.status === 401) {
    logout();
    return null;
  }

  if (!response.ok) {
    throw new Error('Failed to load products');
  }

  const { data, pagination } = await response.json();
  return { data, pagination };
}

function createProductElement(product){
  // <li class="product">
  //       <div class="product-thumb"></div>
  //       <div class="product-info">
  //         <div class="product-top">
  //           <h2 class="product-title">EcoTech Solar Panel</h2>
  //         </div>
  //         <p class="product-desc">Portable 100W solar panel for outdoor use</p>
  //         <dl class="product-specs">
  //           <div><dt>SKU</dt><dd>ET-SP-001</dd></div>
  //           <div><dt>Rating</dt><dd>4.3 / 5 (54)</dd></div>
  //           <div><dt>Weight</dt><dd>3.2 kg</dd></div>
  //         </dl>
  //       </div>
  //       <div class="product-side">
  //         <p class="price">$249.99</p>
  //         <p class="stock in-stock">In stock · 15 pcs</p>
  //         <button type="button" class="btn btn-primary">Add to wishlist</button>
  //       </div>
  //     </li>
  const productEl = document.createElement('li');
  productEl.className = 'product';

  const thumbEl = document.createElement('div');
  thumbEl.className = 'product-thumb';

  const infoEl = document.createElement('div');
  infoEl.className = 'product-info';

  const topEl = document.createElement('div');
  topEl.className = 'product-top';

  const titleEl = document.createElement('h2');
  titleEl.innerText = product.name;
  titleEl.className = 'product-title';

  const descEl = document.createElement('p');
  descEl.innerText = product.description ?? '';
  descEl.className = 'product-desc';

  topEl.appendChild(titleEl);

  if (product.is_featured === 1) {
    productEl.classList.add('featured');

    const featuredEl = document.createElement('span');
    featuredEl.className = 'label label-featured';
    featuredEl.innerText = 'Featured';

    topEl.appendChild(featuredEl);
  }

  infoEl.appendChild(topEl);
  infoEl.appendChild(descEl);

  productEl.appendChild(thumbEl);
  productEl.appendChild(infoEl);

  const specsEl = document.createElement('dl');
  specsEl.className = 'product-specs';

  const skuEl = document.createElement('div');

  const skuTitleEl = document.createElement('dt');
  skuTitleEl.innerText = 'SKU';

  const skuValueEl = document.createElement('dd');
  skuValueEl.innerText = product.sku;

  skuEl.appendChild(skuTitleEl);
  skuEl.appendChild(skuValueEl);

  const ratingEl = document.createElement('div');

  const ratingTitleEl = document.createElement('dt');
  ratingTitleEl.innerText = 'Rating';

  const ratingValueEl = document.createElement('dd');
  ratingValueEl.innerText = `${product.rating_average} / 5 (${product.rating_count})`;

  ratingEl.appendChild(ratingTitleEl);
  ratingEl.appendChild(ratingValueEl);

  const weightEl = document.createElement('div');

  const weightTitleEl = document.createElement('dt');
  weightTitleEl.innerText = 'Weight';

  const weightValueEl = document.createElement('dd');
  weightValueEl.innerText = product.weight === null ? '—' : `${product.weight} kg`;

  weightEl.appendChild(weightTitleEl);
  weightEl.appendChild(weightValueEl);


  specsEl.appendChild(skuEl);
  specsEl.appendChild(ratingEl);
  specsEl.appendChild(weightEl);

  infoEl.appendChild(specsEl);

  const sideEl = document.createElement('div');
  sideEl.className = 'product-side';

  const priceEl = document.createElement('p');
  priceEl.className = 'price';
  priceEl.innerText = `$${product.price.toFixed(2)}`;

  const stockEl = document.createElement('p');
  stockEl.className = 'stock in-stock';
  stockEl.innerText = `In stock · ${product.stock_quantity} pcs`;

  const buttonEl = document.createElement('button');
  buttonEl.type = 'button';
  buttonEl.className = 'btn btn-primary';
  buttonEl.innerText = 'Add to wishlist';

  sideEl.appendChild(priceEl);
  sideEl.appendChild(stockEl);
  sideEl.appendChild(buttonEl);

  productEl.appendChild(sideEl);

  return productEl;
}

async function onPrevBtnClicked() {
    if (currentPage <= 1) {
        return;
    }

    currentPage -= 1;

    await loadProducts();
}

async function onNextBtnClicked() {
    currentPage += 1;

    await loadProducts();
}

async function loadProducts() {
  const result = await getProducts(currentPage);
  if (!result) {
    return;
  }

  const { data: products, pagination } = result;
  const fragment = new DocumentFragment();

  for (const product of products) {
    const productEl = createProductElement(product);
    fragment.appendChild(productEl);
  }

  productsListEl.replaceChildren(fragment);

  const statusEl = document.getElementById('status');
  statusEl.innerText = `Showing ${products.length} of ${pagination.total} products`;

  const pageInfoEl = document.querySelector('.page-info');
  pageInfoEl.innerText = `${pagination.page} / ${Math.max(1, pagination.totalPages)}`;

  prevBtn.disabled = !pagination.hasPrev;
  nextBtn.disabled = !pagination.hasNext;
}

function init() {
  prevBtn.addEventListener('click', onPrevBtnClicked);
  nextBtn.addEventListener('click', onNextBtnClicked);
  loginFormEl.addEventListener('submit', onLoginSubmit);
  logoutBtn.addEventListener('click', logout);
}

async function main() {
  init();

  const token = localStorage.getItem(TOKEN_KEY);
  const payload = token ? decodeJwtPayload(token) : null;

  if (payload?.login) {
    showCatalogView(payload.login);
    await loadProducts();
  } else {
    logout();
  }
}

main();