// Shop UI with advanced filters, URL sync, sorting, pagination, cart, JSON import, and Table API checkout (RTL)
(function () {
  const MAX_PRICE = 5_000_000;
  const STORAGE_KEYS = { cart: "shop_cart_v1", data: "shop_data_v1" };
  const ENABLE_ANALYTICS =
    typeof window !== "undefined" && window.ENABLE_ANALYTICS === true;

  // Dynamic subcategories per category (extendable)
  const SUBCATS = {
    زنانه: [
      "مانتو",
      "پالتو",
      "بارانی",
      "کت",
      "دامن",
      "بلوز/شومیز",
      "شلوار",
      "لگینگ",
      "شلوارک",
      "سارافون",
      "لباس مجلسی",
      "لباس راحتی",
      "لباس زیر",
      "تاپ",
      "هودی/سویشرت",
      "شال و روسری",
      "کیف",
      "کفش",
      "اکسسوری",
      "بارداری",
      "لباس ورزشی",
    ],
    مردانه: [
      "تی‌شرت",
      "پولوشرت",
      "پیراهن",
      "شلوار",
      "شلوارک",
      "کت",
      "کاپشن",
      "پالتو",
      "پلیور/ژاکت",
      "هودی/سویشرت",
      "کفش",
      "کمربند",
      "کیف",
      "اکسسوری",
      "کت و شلوار",
      "لباس راحتی",
      "لباس ورزشی",
      "جوراب",
      "لباس زیر",
    ],
    بچگانه: [
      "نوزاد",
      "سیسمونی",
      "سرهمی",
      "لباس راحتی",
      "دخترانه",
      "پسرانه",
      "کاپشن/بافت",
      "کفش",
      "اکسسوری",
      "لباس مجلسی",
      "لباس ورزشی",
    ],
  };

  // Dynamic size options per category (broad defaults)
  const SIZE_OPTIONS = {
    زنانه: [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL",
      "34",
      "36",
      "38",
      "40",
      "42",
      "44",
    ],
    مردانه: [
      "S",
      "M",
      "L",
      "XL",
      "XXL",
      "XXXL",
      "38",
      "40",
      "42",
      "44",
      "46",
      "48",
      "50",
      "52",
    ],
    بچگانه: [
      "0-3m",
      "3-6m",
      "6-12m",
      "12-18m",
      "18-24m",
      "2-3y",
      "3-4y",
      "4-5y",
      "5-6y",
      "6-7y",
      "7-8y",
    ],
  };

  // Fallback option lists so filters show even if dataset lacks values
  const DEFAULT_COLORS = [
    "مشکی",
    "سفید",
    "طوسی",
    "آبی",
    "قرمز",
    "سبز",
    "بژ",
    "شتری",
    "صورتی",
  ];
  const DEFAULT_SEASONS = ["بهار", "تابستان", "پاییز", "زمستان", "چهارفصل"];
  const DEFAULT_PATTERNS = [
    "ساده",
    "راه‌راه",
    "چهارخانه",
    "گل‌دار",
    "چاپی",
    "نقطه‌ای",
  ];
  const DEFAULT_LENGTHS = [
    "کوتاه",
    "روی زانو",
    "زیر زانو",
    "میدی",
    "بلند",
    "ماکسی",
    "تمام قد",
  ];
  const DEFAULT_MATERIALS_OUTER = [
    "نخ",
    "لینن",
    "پنبه",
    "پشم",
    "چرم",
    "جین",
    "بافت",
    "ترکیبی",
    "پلی‌استر",
    "ساتن",
  ];
  const DEFAULT_MATERIALS_LINING = [
    "ندارد",
    "نخ",
    "ساتن",
    "پلی‌استر",
    "پشم",
    "کرک",
  ];
  const DEFAULT_LOCAL_BRANDS = [
    "Narin",
    "Golara",
    "SoftWear",
    "Darvish",
    "Atlas",
    "Warmix",
    "MiniRun",
    "TinyBear",
    "Luna",
    "Breeze",
  ];

  // Default sample products (extended) + sold & popularity for new sorts
  const SAMPLE_PRODUCTS = [
    {
      id: "p1",
      title: "مانتو لنین تابستانی",
      category: "زنانه",
      subcategory: "مانتو",
      price: 1250000,
      oldPrice: 1580000,
      createdAt: "2026-01-18",
      img: "https://images.unsplash.com/photo-1592878904946-b3cd002e4919?auto=format&fit=crop&w=800&q=60",
      brand: "Narin",
      colors: ["مشکی", "سفید", "بژ"],
      sizes: ["S", "M", "L"],
      inStock: true,
      materialOuter: "لینن",
      materialLining: "ندارد",
      season: "تابستان",
      pattern: "ساده",
      length: "روی زانو",
      freeShipping: true,
      sold: 220,
      popularity: 840,
    },
    {
      id: "p2",
      title: "پالتو پشمی",
      category: "زنانه",
      subcategory: "پالتو",
      price: 2950000,
      oldPrice: 3450000,
      createdAt: "2026-01-10",
      img: "https://images.unsplash.com/photo-1544441893-675973e31985?auto=format&fit=crop&w=800&q=60",
      brand: "Golara",
      colors: ["مشکی", "طوسی"],
      sizes: ["M", "L", "XL"],
      inStock: true,
      materialOuter: "پشم",
      materialLining: "ساتن",
      season: "زمستان",
      pattern: "ساده",
      length: "زیر زانو",
      freeShipping: false,
      sold: 85,
      popularity: 510,
    },
    {
      id: "p3",
      title: "ست لباس زیر نخی",
      category: "زنانه",
      subcategory: "لباس زیر",
      price: 420000,
      createdAt: "2026-01-25",
      img: "https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?auto=format&fit=crop&w=800&q=60",
      brand: "SoftWear",
      colors: ["صورتی", "سفید"],
      sizes: ["S", "M"],
      inStock: true,
      materialOuter: "نخ",
      materialLining: "نخ",
      season: "چهارفصل",
      pattern: "ساده",
      length: "کوتاه",
      freeShipping: true,
      sold: 410,
      popularity: 920,
    },
    {
      id: "p4",
      title: "شلوار پارچه‌ای کلاسیک",
      category: "مردانه",
      subcategory: "شلوار",
      price: 980000,
      oldPrice: 1200000,
      createdAt: "2026-01-16",
      img: "https://images.unsplash.com/photo-1520975883867-46e49f3b57c6?auto=format&fit=crop&w=800&q=60",
      brand: "Darvish",
      colors: ["مشکی", "سرمه‌ای"],
      sizes: ["M", "L", "XL"],
      inStock: true,
      materialOuter: "فاستونی",
      materialLining: "ندارد",
      season: "چهارفصل",
      pattern: "ساده",
      length: "تمام قد",
      freeShipping: false,
      sold: 310,
      popularity: 760,
    },
    {
      id: "p5",
      title: "پیراهن رسمی",
      category: "مردانه",
      subcategory: "پیراهن",
      price: 870000,
      createdAt: "2026-01-22",
      img: "https://images.unsplash.com/photo-1520975916090-3105956dac38?auto=format&fit=crop&w=800&q=60",
      brand: "Atlas",
      colors: ["سفید", "آبی یخی"],
      sizes: ["M", "L"],
      inStock: false,
      materialOuter: "پنبه",
      materialLining: "ندارد",
      season: "چهارفصل",
      pattern: "چهارخانه",
      length: "معمولی",
      freeShipping: false,
      sold: 145,
      popularity: 680,
    },
    {
      id: "p6",
      title: "ژاکت بافت",
      category: "مردانه",
      subcategory: "ژاکت",
      price: 1450000,
      oldPrice: 1650000,
      createdAt: "2026-01-05",
      img: "https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?auto=format&fit=crop&w=800&q=60",
      brand: "Warmix",
      colors: ["خاکی", "قهوه‌ای"],
      sizes: ["L", "XL", "XXL"],
      inStock: true,
      materialOuter: "بافت",
      materialLining: "ندارد",
      season: "زمستان",
      pattern: "بافت",
      length: "معمولی",
      freeShipping: true,
      sold: 180,
      popularity: 540,
    },
    {
      id: "p7",
      title: "کفش کتانی پسرانه",
      category: "بچگانه",
      subcategory: "کفش",
      price: 520000,
      createdAt: "2026-01-28",
      img: "https://images.unsplash.com/photo-1491553895911-0055eca6402d?auto=format&fit=crop&w=800&q=60",
      brand: "MiniRun",
      colors: ["آبی", "سفید"],
      sizes: ["4-5y", "6-7y"],
      inStock: true,
      materialOuter: "ترکیبی",
      materialLining: "پارچه",
      season: "بهار",
      pattern: "ساده",
      length: "-",
      freeShipping: false,
      sold: 520,
      popularity: 990,
    },
    {
      id: "p8",
      title: "ست نوزادی طرح خرس",
      category: "بچگانه",
      subcategory: "نوزاد",
      price: 390000,
      oldPrice: 450000,
      createdAt: "2026-01-21",
      img: "https://images.unsplash.com/photo-1519689680058-c3b74f0a0dc1?auto=format&fit=crop&w=800&q=60",
      brand: "TinyBear",
      colors: ["کِرِم", "بیژ"],
      sizes: ["3-6m", "6-12m"],
      inStock: true,
      materialOuter: "نخ",
      materialLining: "نخ",
      season: "چهارفصل",
      pattern: "ساده",
      length: "معمولی",
      freeShipping: true,
      sold: 260,
      popularity: 700,
    },
    {
      id: "p9",
      title: "کفش چرم زنانه",
      category: "زنانه",
      subcategory: "کفش",
      price: 1890000,
      createdAt: "2026-01-26",
      img: "https://images.unsplash.com/photo-1544989164-31dc3c645987?auto=format&fit=crop&w=800&q=60",
      brand: "Luna",
      colors: ["مشکی"],
      sizes: ["S", "M"],
      inStock: true,
      materialOuter: "چرم",
      materialLining: "چرم",
      season: "پاییز",
      pattern: "ساده",
      length: "-",
      freeShipping: false,
      sold: 95,
      popularity: 420,
    },
    {
      id: "p10",
      title: "تی‌شرت نخی",
      category: "مردانه",
      subcategory: "تی‌شرت",
      price: 420000,
      createdAt: "2026-01-27",
      img: "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=800&q=60",
      brand: "Breeze",
      colors: ["طوسی", "مشکی"],
      sizes: ["M", "L", "XL"],
      inStock: true,
      materialOuter: "نخ",
      materialLining: "ندارد",
      season: "تابستان",
      pattern: "ساده",
      length: "معمولی",
      freeShipping: true,
      sold: 630,
      popularity: 1050,
    },
    {
      id: "p11",
      title: "پالتو بلند",
      category: "زنانه",
      subcategory: "پالتو",
      price: 3120000,
      createdAt: "2026-01-12",
      img: "https://images.unsplash.com/photo-1542060748-10c28b62716d?auto=format&fit=crop&w=800&q=60",
      brand: "Golara",
      colors: ["شتری", "مشکی"],
      sizes: ["M", "L"],
      inStock: false,
      materialOuter: "پشم",
      materialLining: "ساتن",
      season: "زمستان",
      pattern: "ساده",
      length: "زیر زانو",
      freeShipping: false,
      sold: 70,
      popularity: 360,
    },
    {
      id: "p12",
      title: "ست سیسمونی مینیمال",
      category: "بچگانه",
      subcategory: "سیسمونی",
      price: 760000,
      oldPrice: 890000,
      createdAt: "2026-01-14",
      img: "https://images.unsplash.com/photo-1526401485004-2fda9f4c54a1?auto=format&fit=crop&w=800&q=60",
      brand: "TinyBear",
      colors: ["سفید", "بژ"],
      sizes: ["6-12m", "12-18m"],
      inStock: true,
      materialOuter: "نخ",
      materialLining: "نخ",
      season: "بهار",
      pattern: "ساده",
      length: "معمولی",
      freeShipping: true,
      sold: 155,
      popularity: 580,
    },
  ];

  // State
  let STATE = {
    all: [],
    filtered: [],
    currentPage: 1,
    pageSize: 12,
    sort: "newest",
    selectedColors: new Set(),
    selectedSizes: new Set(),
    selectedMaterialsOuter: new Set(),
    selectedMaterialsLining: new Set(),
    selectedSeasons: new Set(),
    selectedPatterns: new Set(),
    selectedLengths: new Set(),
    minDiscount: 0,
    maxDiscount: 90,
    freeShipping: false,
  };

  // Elements
  const els = {};
  document.addEventListener("DOMContentLoaded", init);

  function init() {
    cacheElements();
    bindEvents();

    const savedData = loadData();
    STATE.all =
      Array.isArray(savedData) && savedData.length
        ? sanitizeProducts(savedData)
        : sanitizeProducts(SAMPLE_PRODUCTS.slice());

    hydrateFiltersFromData();
    populateSubcategories(getSelectedCategory());
    populateSizes(getSelectedCategory());

    applyURLState();
    syncPriceUI();
    applyFilters();
    updateCartBadge();

    // Phase 1 only: remove extra sections (Featured + Analytics)
    (function () {
      ["featured", "analytics"].forEach(function (id) {
        var sec = document.getElementById(id);
        if (sec && sec.parentNode)
          try {
            sec.parentNode.removeChild(sec);
          } catch (_) {}
      });
    })();

    // Phase 4: initial builds
    buildAllStories();
    buildColorWall();
    setupStoriesTabs();
    setupSectionObservers();
  }

  function cacheElements() {
    els.grid = document.getElementById("productsGrid");
    els.resultsCount = document.getElementById("resultsCount");
    els.searchInput = document.getElementById("searchInput");
    els.breadcrumb = document.getElementById("breadcrumb");
    els.brandSearch = document.getElementById("brandSearch");
    // Announcement bar + support widget
    els.announceBar = document.getElementById("announceBar");
    els.announceClose = document.getElementById("announceClose");
    els.supportBtn = document.getElementById("supportBtn");
    els.supportPanel = document.getElementById("supportPanel");

    // Campaign bar elements
    els.campaignBar = document.getElementById("campaignBar");
    els.campaignClose = document.getElementById("campaignClose");
    els.campaignText = document.getElementById("campaignText");
    els.campaignLink = document.getElementById("campaignLink");
    els.campaignTimer = document.getElementById("campaignTimer");

    els.filtersForm = document.getElementById("filtersForm");
    els.subcategory = document.getElementById("subcategory");
    els.fromDate = document.getElementById("fromDate");
    els.toDate = document.getElementById("toDate");
    els.onlyDiscounted = document.getElementById("onlyDiscounted");
    els.inStockOnly = document.getElementById("inStockOnly");
    els.freeShipping = document.getElementById("freeShipping");
    els.fastShipping = document.getElementById("fastShipping");
    els.onlyNew = document.getElementById("onlyNew");
    els.localBrandOnly = document.getElementById("localBrandOnly");

    els.minDiscount = document.getElementById("minDiscount");
    els.maxDiscount = document.getElementById("maxDiscount");
    els.minDiscountVal = document.getElementById("minDiscountVal");
    els.maxDiscountVal = document.getElementById("maxDiscountVal");

    // Extra filters
    els.minRating = document.getElementById("minRating");
    els.minRatingVal = document.getElementById("minRatingVal");
    els.minStock = document.getElementById("minStock");
    els.maxStock = document.getElementById("maxStock");
    els.minStockVal = document.getElementById("minStockVal");
    els.maxStockVal = document.getElementById("maxStockVal");

    els.minPrice = document.getElementById("minPrice");
    els.maxPrice = document.getElementById("maxPrice");
    els.minRange = document.getElementById("minRange");
    els.maxRange = document.getElementById("maxRange");
    els.minRangeVal = document.getElementById("minRangeVal");
    els.maxRangeVal = document.getElementById("maxRangeVal");

    els.mobileFiltersBtn = document.getElementById("mobileFiltersBtn");
    els.filtersAside = document.getElementById("filtersAside");
    els.closeFilters = document.getElementById("closeFilters");
    els.resetFilters = document.getElementById("resetFilters");

    els.colorChips = document.getElementById("colorChips");
    els.sizeOptions = document.getElementById("sizeOptions");
    els.materialOuterChips = document.getElementById("materialOuterChips");
    els.materialLiningChips = document.getElementById("materialLiningChips");
    els.seasonChips = document.getElementById("seasonChips");
    els.patternChips = document.getElementById("patternChips");
    els.lengthChips = document.getElementById("lengthChips");
    els.brandSelect = document.getElementById("brandSelect");

    els.sortSelect = document.getElementById("sortSelect");
    els.pageSize = document.getElementById("pageSize");
    els.pagination = document.getElementById("pagination");

    // Phase 2 optional elements
    els.loadChartsBtn = document.getElementById("loadChartsBtn");

    els.importBtn = document.getElementById("importBtn");
    els.importFile = document.getElementById("importFile");
    els.resetDataBtn = document.getElementById("resetDataBtn");

    // Phase 3 elements (UI ممکن است وجود نداشته باشد)
    els.newsletterForm = document.getElementById("newsletterForm");
    els.newsletterEmail = document.getElementById("newsletterEmail");

    els.presetName = document.getElementById("presetName");
    els.savePresetBtn = document.getElementById("savePresetBtn");
    els.presetsList = document.getElementById("presetsList");

    els.wishProductId = document.getElementById("wishProductId");
    els.addWishBtn = document.getElementById("addWishBtn");
    els.wishlistList = document.getElementById("wishlistList");

    els.bundleTitle = document.getElementById("bundleTitle");
    els.bundleItems = document.getElementById("bundleItems");
    els.createBundleBtn = document.getElementById("createBundleBtn");
    els.bundlesList = document.getElementById("bundlesList");

    els.dropTitle = document.getElementById("dropTitle");
    els.dropStartsAt = document.getElementById("dropStartsAt");
    els.dropItems = document.getElementById("dropItems");
    els.createDropBtn = document.getElementById("createDropBtn");
    els.dropsList = document.getElementById("dropsList");

    els.modal = document.getElementById("previewModal");
    els.modalBackdrop = els.modal.querySelector("[data-close]");
    els.modalClose = els.modal.querySelector(".modal-close");
    els.previewImage = document.getElementById("previewImage");
    els.previewTitle = document.getElementById("previewTitle");
    els.previewMeta = document.getElementById("previewMeta");
    els.previewPrice = document.getElementById("previewPrice");
    els.previewBuy = document.getElementById("previewBuy");

    els.cartBtn = document.getElementById("cartBtn");
    els.cartDrawer = document.getElementById("cartDrawer");
    els.drawerBackdrop = els.cartDrawer.querySelector(".drawer-backdrop");
    els.closeCart = document.getElementById("closeCart");
    els.cartList = document.getElementById("cartList");
    els.cartTotal = document.getElementById("cartTotal");
    els.cartCount = document.getElementById("cartCount");
    els.clearCart = document.getElementById("clearCart");
    els.checkoutBtn = document.getElementById("checkoutBtn");

    els.toast = document.getElementById("toast");

    // Footer elements
    els.footerNewsletterForm = document.getElementById("footerNewsletterForm");
    els.footerEmail = document.getElementById("footerEmail");
    els.backToTop = document.getElementById("backToTop");
    els.yearNow = document.getElementById("yearNow");
  }

  function bindEvents() {
    document.querySelectorAll('input[name="category"]').forEach((r) => {
      r.addEventListener("change", () => {
        populateSubcategories(r.value);
        populateSizes(r.value);
        STATE.currentPage = 1;
        applyFilters();
      });
    });

    els.subcategory.addEventListener("change", () => {
      STATE.currentPage = 1;
      applyFilters();
    });

    els.minRange.addEventListener("input", () => {
      syncFromRange();
      applyFiltersDebounced();
    });
    els.maxRange.addEventListener("input", () => {
      syncFromRange();
      applyFiltersDebounced();
    });
    els.minPrice.addEventListener("input", () => {
      syncFromNumber();
      applyFiltersDebounced();
    });
    els.maxPrice.addEventListener("input", () => {
      syncFromNumber();
      applyFiltersDebounced();
    });

    els.fromDate.addEventListener("change", () => {
      STATE.currentPage = 1;
      applyFilters();
    });
    els.toDate.addEventListener("change", () => {
      STATE.currentPage = 1;
      applyFilters();
    });
    els.onlyDiscounted.addEventListener("change", () => {
      STATE.currentPage = 1;
      applyFilters();
    });
    els.inStockOnly.addEventListener("change", () => {
      STATE.currentPage = 1;
      applyFilters();
    });
    els.freeShipping.addEventListener("change", () => {
      STATE.currentPage = 1;
      applyFilters();
    });
    if (els.fastShipping)
      els.fastShipping.addEventListener("change", () => {
        STATE.currentPage = 1;
        applyFilters();
      });
    if (els.onlyNew)
      els.onlyNew.addEventListener("change", () => {
        STATE.currentPage = 1;
        applyFilters();
      });
    if (els.localBrandOnly)
      els.localBrandOnly.addEventListener("change", () => {
        STATE.currentPage = 1;
        applyFilters();
      });

    els.minDiscount.addEventListener("input", () => {
      adjustDiscountRange("min");
      applyFiltersDebounced();
    });
    els.maxDiscount.addEventListener("input", () => {
      adjustDiscountRange("max");
      applyFiltersDebounced();
    });

    if (els.minRating)
      els.minRating.addEventListener("input", () => {
        els.minRatingVal.textContent = els.minRating.value;
        STATE.currentPage = 1;
        applyFiltersDebounced();
      });
    if (els.minStock)
      els.minStock.addEventListener("input", () => {
        adjustStockRange("min");
        STATE.currentPage = 1;
        applyFiltersDebounced();
      });
    if (els.maxStock)
      els.maxStock.addEventListener("input", () => {
        adjustStockRange("max");
        STATE.currentPage = 1;
        applyFiltersDebounced();
      });

    els.brandSelect.addEventListener("change", () => {
      STATE.currentPage = 1;
      applyFilters();
    });
    if (els.searchInput) {
      els.searchInput.addEventListener("input", () => {
        STATE.currentPage = 1;
        applyFiltersDebounced();
      });
      els.searchInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          STATE.currentPage = 1;
          applyFilters();
        }
      });
    }
    if (els.brandSearch) {
      els.brandSearch.addEventListener("input", () => {
        STATE.currentPage = 1;
        applyFiltersDebounced();
      });
      els.brandSearch.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          STATE.currentPage = 1;
          applyFilters();
        }
      });
    }

    els.sortSelect.addEventListener("change", () => {
      STATE.sort = els.sortSelect.value;
      STATE.currentPage = 1;
      render();
    });
    if (els.pageSize) {
      els.pageSize.addEventListener("change", () => {
        STATE.pageSize = parseInt(els.pageSize.value, 10);
        STATE.currentPage = 1;
        render();
      });
    }

    els.filtersForm.addEventListener("submit", (e) => {
      e.preventDefault();
      STATE.currentPage = 1;
      applyFilters();
      closeFiltersOnMobile();
    });

    els.resetFilters.addEventListener("click", () => {
      setTimeout(() => {
        STATE.selectedColors.clear();
        STATE.selectedSizes.clear();
        STATE.selectedMaterialsOuter.clear();
        STATE.selectedMaterialsLining.clear();
        STATE.selectedSeasons.clear();
        STATE.selectedPatterns.clear();
        STATE.selectedLengths.clear();
        updateColorChips();
        updateSizeOptions(getSelectedCategory());
        updateMaterialOuterChips();
        updateMaterialLiningChips();
        updateSeasonChips();
        updatePatternChips();
        updateLengthChips();
        populateSubcategories(getSelectedCategory());
        resetPriceToDefault();
        els.brandSelect.value = "";
        els.fromDate.value = "";
        els.toDate.value = "";
        els.onlyDiscounted.checked = false;
        els.inStockOnly.checked = false;
        els.freeShipping.checked = false;
        // Reset Phase 1 extras
        if (els.fastShipping) els.fastShipping.checked = false;
        if (els.onlyNew) els.onlyNew.checked = false;
        if (els.localBrandOnly) els.localBrandOnly.checked = false;
        if (els.minRating) {
          els.minRating.value = 0;
          els.minRatingVal.textContent = "0";
        }
        if (els.minStock) {
          els.minStock.value = 0;
          els.minStockVal.textContent = "0";
        }
        if (els.maxStock) {
          els.maxStock.value = 1000;
          els.maxStockVal.textContent = "1000";
        }
        STATE.minDiscount = 0;
        STATE.maxDiscount = 90;
        els.minDiscount.value = 0;
        els.maxDiscount.value = 90;
        els.minDiscountVal.textContent = "0%";
        els.maxDiscountVal.textContent = "90%";
        STATE.currentPage = 1;
        applyFilters();
      }, 0);
    });

    els.mobileFiltersBtn.addEventListener("click", () => {
      setFiltersOpen(!els.filtersAside.classList.contains("open"));
    });

    // Announcement bar
    if (els.announceBar && localStorage.getItem("announceClosed") === "1")
      els.announceBar.classList.add("hidden");
    if (els.announceClose) {
      els.announceClose.addEventListener("click", (e) => {
        e.preventDefault();
        if (els.announceBar) els.announceBar.classList.add("hidden");
        localStorage.setItem("announceClosed", "1");
      });
    }

    // Campaign bar
    (function setupCampaignBar() {
      const bar = els.campaignBar;
      if (!bar) return;
      if (localStorage.getItem("campaignClosed") === "1") {
        bar.classList.add("hidden");
        return;
      }
      const ds = bar.dataset.start;
      const de = bar.dataset.end;
      const du = bar.dataset.url;
      let start = ds ? new Date(ds) : new Date(Date.now() - 1000);
      let end = de
        ? new Date(de)
        : new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);
      if (els.campaignLink) {
        if (du) {
          els.campaignLink.href = du;
          els.campaignLink.style.display = "inline";
        } else {
          els.campaignLink.style.display = "none";
        }
      }
      function fmt(ms) {
        if (ms <= 0) return "تمام شد";
        const s = Math.floor(ms / 1000);
        const d = Math.floor(s / 86400);
        const h = Math.floor((s % 86400) / 3600);
        const m = Math.floor((s % 3600) / 60);
        const sec = s % 60;
        const pad = (n) => String(n).padStart(2, "0");
        return (d ? d + " روز " : "") + pad(h) + ":" + pad(m) + ":" + pad(sec);
      }
      function update() {
        const now = new Date();
        if (now < start || now > end) {
          bar.classList.add("hidden");
          clearInterval(window._campaignInt);
          return;
        }
        const remain = end - now;
        bar.classList.remove("hidden");
        if (els.campaignTimer) els.campaignTimer.textContent = fmt(remain);
      }
      update();
      clearInterval(window._campaignInt);
      window._campaignInt = setInterval(update, 1000);
      if (els.campaignClose) {
        els.campaignClose.addEventListener("click", (e) => {
          e.preventDefault();
          bar.classList.add("hidden");
          localStorage.setItem("campaignClosed", "1");
          clearInterval(window._campaignInt);
        });
      }
    })();

    // Support widget toggle
    if (els.supportBtn && els.supportPanel) {
      const toggle = () => {
        const open = els.supportPanel.style.display !== "none";
        const next = !open;
        els.supportPanel.style.display = next ? "grid" : "none";
        els.supportBtn.setAttribute("aria-expanded", String(next));
      };
      els.supportBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        toggle();
      });
      document.addEventListener("click", (e) => {
        if (
          !els.supportPanel.contains(e.target) &&
          e.target !== els.supportBtn
        ) {
          els.supportPanel.style.display = "none";
          els.supportBtn.setAttribute("aria-expanded", "false");
        }
      });
    }

    // Breadcrumb basic handlers
    if (els.breadcrumb) {
      els.breadcrumb.addEventListener("click", (e) => {
        const a = e.target.closest("a[data-bc]");
        if (!a) return;
        e.preventDefault();
        const t = a.getAttribute("data-bc");
        if (t === "home") {
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
        if (t === "cat") {
          const v = getSelectedCategory();
          const r = document.querySelector(
            `input[name="category"][value="${v}"]`,
          );
          if (r) r.focus();
        }
      });
    }
    els.closeFilters.addEventListener("click", () => setFiltersOpen(false));

    els.modalBackdrop.addEventListener("click", closeModal);
    els.modalClose.addEventListener("click", closeModal);
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeModal();
        closeCart();
      }
    });
    document.addEventListener("click", (e) => {
      const closer = e.target.closest("[data-close]");
      if (closer) closeModal();
    });

    els.importBtn.addEventListener("click", () => els.importFile.click());
    els.importFile.addEventListener("change", handleImportFile);
    els.resetDataBtn.addEventListener("click", () => {
      saveData(SAMPLE_PRODUCTS);
      STATE.all = SAMPLE_PRODUCTS.slice();
      hydrateFiltersFromData();
      applyFilters();
      showToast("محصولات نمونه بازیابی شد");
    });

    els.cartBtn.addEventListener("click", () => {
      const isOpen = els.cartDrawer.classList.contains("open");
      isOpen ? closeCart() : openCart();
    });
    els.drawerBackdrop.addEventListener("click", closeCart);
    els.closeCart.addEventListener("click", closeCart);
    document.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-qty]");
      if (!btn) return;
      const id = btn.getAttribute("data-id");
      const type = btn.getAttribute("data-qty");
      if (type === "inc") changeQty(id, +1);
      if (type === "dec") changeQty(id, -1);
      if (type === "del") removeFromCart(id);
    });
    els.clearCart.addEventListener("click", () => {
      setCart({});
      renderCart();
      showToast("سبد خرید پاک شد");
    });
    els.checkoutBtn.addEventListener("click", checkout);

    // Phase 3 events (UI ممکن است وجود نداشته باشد)
    if (els.newsletterForm)
      els.newsletterForm.addEventListener("submit", (e) => {
        e.preventDefault();
        submitNewsletter();
      });
    if (els.savePresetBtn)
      els.savePresetBtn.addEventListener("click", saveFilterPreset);
    if (els.addWishBtn)
      els.addWishBtn.addEventListener("click", addWishlistEntry);
    if (els.createBundleBtn)
      els.createBundleBtn.addEventListener("click", createBundle);
    if (els.createDropBtn)
      els.createDropBtn.addEventListener("click", createDrop);

    // Manual charts load (optional button)
    if (ENABLE_ANALYTICS && els.loadChartsBtn) {
      els.loadChartsBtn.addEventListener("click", async () => {
        try {
          await ensureChartLibLoaded();
          buildCharts();
          updateChartsIfReady(STATE.filtered);
          showToast("نمودارها بارگذاری شد");
        } catch (_) {
          showToast("خطا در بارگذاری نمودارها");
        }
      });
    } else if (els.loadChartsBtn) {
      els.loadChartsBtn.style.display = "none";
    }

    // Footer handlers
    if (els.footerNewsletterForm) {
      els.footerNewsletterForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const email = ((els.footerEmail && els.footerEmail.value) || "").trim();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          showToast("ایمیل معتبر وارد کنید");
          return;
        }
        if (els.footerEmail) els.footerEmail.value = "";
        showToast("عضویت خبرنامه ثبت شد");
      });
    }
    if (els.backToTop) {
      els.backToTop.addEventListener("click", (e) => {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }
    if (els.yearNow) {
      els.yearNow.textContent = new Date().getFullYear();
    }

    window.addEventListener("popstate", () => {
      applyURLState();
      applyFilters();
    });
  }

  function setFiltersOpen(open) {
    els.filtersAside.classList.toggle("open", open);
    els.mobileFiltersBtn.setAttribute("aria-expanded", String(open));
  }
  function closeFiltersOnMobile() {
    if (window.matchMedia("(max-width: 840px)").matches) setFiltersOpen(false);
  }

  function getSelectedCategory() {
    const r = document.querySelector('input[name="category"]:checked');
    return r ? r.value : "زنانه";
  }

  // Build filter UIs based on data (with fallbacks)
  function hydrateFiltersFromData() {
    const brands = Array.from(
      new Set(STATE.all.map((p) => p.brand).filter(Boolean)),
    );
    els.brandSelect.innerHTML =
      '<option value="">همه برندها</option>' +
      brands
        .map(
          (b) => `<option value="${escapeHTML(b)}">${escapeHTML(b)}</option>`,
        )
        .join("");

    updateColorChips();
    updateMaterialOuterChips();
    updateMaterialLiningChips();
    updateSeasonChips();
    updatePatternChips();
    updateLengthChips();
  }

  function populateSubcategories(category) {
    const opts = SUBCATS[category] || [];
    els.subcategory.innerHTML =
      `<option value="">همه زیردسته‌ها</option>` +
      opts.map((o) => `<option value="${o}">${o}</option>`).join("");
  }

  function populateSizes(category) {
    updateSizeOptions(category);
  }
  function updateSizeOptions(category) {
    const sizes = SIZE_OPTIONS[category] || [];
    els.sizeOptions.innerHTML = sizes
      .map(
        (s) =>
          `<button type="button" class="chip ${STATE.selectedSizes.has(s) ? "selected" : ""}" data-size="${s}">${s}</button>`,
      )
      .join("");
    els.sizeOptions.querySelectorAll("[data-size]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const v = btn.getAttribute("data-size");
        if (STATE.selectedSizes.has(v)) STATE.selectedSizes.delete(v);
        else STATE.selectedSizes.add(v);
        btn.classList.toggle("selected");
        STATE.currentPage = 1;
        applyFilters();
      });
    });
  }

  function buildChipGroup(el, values, selectedSet, attr) {
    el.innerHTML = values
      .map(
        (v) =>
          `<button type="button" class="chip ${selectedSet.has(v) ? "selected" : ""}" data-${attr}="${v}">${v}</button>`,
      )
      .join("");
    el.querySelectorAll(`[data-${attr}]`).forEach((btn) => {
      btn.addEventListener("click", () => {
        const v = btn.getAttribute(`data-${attr}`);
        if (selectedSet.has(v)) selectedSet.delete(v);
        else selectedSet.add(v);
        btn.classList.toggle("selected");
        STATE.currentPage = 1;
        applyFilters();
      });
    });
  }

  function updateColorChips() {
    let colors = Array.from(
      new Set(
        STATE.all
          .flatMap((p) => (Array.isArray(p.colors) ? p.colors : []))
          .filter(Boolean),
      ),
    );
    if (!colors.length) colors = DEFAULT_COLORS;
    buildChipGroup(els.colorChips, colors, STATE.selectedColors, "color");
  }
  function updateMaterialOuterChips() {
    let vals = Array.from(
      new Set(STATE.all.map((p) => p.materialOuter).filter(Boolean)),
    );
    if (!vals.length) vals = DEFAULT_MATERIALS_OUTER;
    buildChipGroup(
      els.materialOuterChips,
      vals,
      STATE.selectedMaterialsOuter,
      "outer",
    );
  }
  function updateMaterialLiningChips() {
    let vals = Array.from(
      new Set(STATE.all.map((p) => p.materialLining).filter(Boolean)),
    );
    if (!vals.length) vals = DEFAULT_MATERIALS_LINING;
    buildChipGroup(
      els.materialLiningChips,
      vals,
      STATE.selectedMaterialsLining,
      "lining",
    );
  }
  function updateSeasonChips() {
    let vals = Array.from(
      new Set(STATE.all.map((p) => p.season).filter(Boolean)),
    );
    if (!vals.length) vals = DEFAULT_SEASONS;
    buildChipGroup(els.seasonChips, vals, STATE.selectedSeasons, "sea");
  }
  function updatePatternChips() {
    let vals = Array.from(
      new Set(STATE.all.map((p) => p.pattern).filter(Boolean)),
    );
    if (!vals.length) vals = DEFAULT_PATTERNS;
    buildChipGroup(els.patternChips, vals, STATE.selectedPatterns, "pat");
  }
  function updateLengthChips() {
    let vals = Array.from(
      new Set(STATE.all.map((p) => p.length).filter(Boolean)),
    );
    if (!vals.length) vals = DEFAULT_LENGTHS;
    buildChipGroup(els.lengthChips, vals, STATE.selectedLengths, "len");
  }

  // Price sync
  function resetPriceToDefault() {
    els.minRange.value = 0;
    els.maxRange.value = MAX_PRICE;
    syncFromRange();
  }
  function syncPriceUI() {
    syncFromRange();
  }
  function syncFromRange() {
    let minV = parseInt(els.minRange.value, 10);
    let maxV = parseInt(els.maxRange.value, 10);
    if (minV > maxV) {
      [minV, maxV] = [maxV, minV];
      els.minRange.value = minV;
      els.maxRange.value = maxV;
    }
    els.minPrice.value = minV;
    els.maxPrice.value = maxV;
    els.minRangeVal.textContent = formatNumber(minV);
    els.maxRangeVal.textContent = formatNumber(maxV);
  }
  function syncFromNumber() {
    let minN = clamp(parseInt(els.minPrice.value || "0", 10), 0, MAX_PRICE);
    let maxN = clamp(
      parseInt(els.maxPrice.value || String(MAX_PRICE), 10),
      0,
      MAX_PRICE,
    );
    if (minN > maxN) minN = maxN;
    els.minRange.value = String(minN);
    els.maxRange.value = String(maxN);
    els.minRangeVal.textContent = formatNumber(minN);
    els.maxRangeVal.textContent = formatNumber(maxN);
  }

  // Discount sync
  function adjustDiscountRange(which) {
    let minD = parseInt(els.minDiscount.value, 10);
    let maxD = parseInt(els.maxDiscount.value, 10);
    if (minD > maxD) {
      if (which === "min") maxD = minD;
      else minD = maxD;
    }
    STATE.minDiscount = minD;
    STATE.maxDiscount = maxD;
    els.minDiscount.value = minD;
    els.maxDiscount.value = maxD;
    els.minDiscountVal.textContent = minD + "%";
    els.maxDiscountVal.textContent = maxD + "%";
  }

  // Stock sync
  function adjustStockRange(which) {
    let minS = parseInt(els.minStock.value, 10);
    let maxS = parseInt(els.maxStock.value, 10);
    if (minS > maxS) {
      if (which === "min") maxS = minS;
      else minS = maxS;
    }
    els.minStock.value = String(minS);
    els.maxStock.value = String(maxS);
    els.minStockVal.textContent = String(minS);
    els.maxStockVal.textContent = String(maxS);
  }

  // Breadcrumb updater
  function updateBreadcrumb(f) {
    try {
      const bc = els.breadcrumb;
      if (!bc) return;
      const catEl = bc.querySelector('[data-bc="cat"]');
      const subEl = bc.querySelector('[data-bc="sub"]');
      const cat = f && f.category ? f.category : getSelectedCategory();
      const sub =
        f && typeof f.subcategory !== "undefined"
          ? f.subcategory
          : (els.subcategory && els.subcategory.value) || "";
      if (catEl) catEl.textContent = cat || "زنانه";
      if (subEl) subEl.textContent = sub ? sub : "همه زیردسته‌ها";
    } catch (_) {}
  }

  // Filtering + sorting + pagination
  function getFilters() {
    const category = getSelectedCategory();
    const subcategory = els.subcategory.value;
    const minPrice = parseInt(els.minRange.value, 10);
    const maxPrice = parseInt(els.maxRange.value, 10);
    const fromDate = els.fromDate.value ? new Date(els.fromDate.value) : null;
    const toDate = els.toDate.value ? new Date(els.toDate.value) : null;
    const onlyDiscounted = !!els.onlyDiscounted.checked;
    const inStockOnly = !!els.inStockOnly.checked;
    const freeShipping = !!els.freeShipping.checked;
    const brand = els.brandSelect.value;
    const brandQuery = (
      (els.brandSearch && els.brandSearch.value) ||
      ""
    ).trim();
    const colors = new Set(STATE.selectedColors);
    const sizes = new Set(STATE.selectedSizes);
    const matsOuter = new Set(STATE.selectedMaterialsOuter);
    const matsLining = new Set(STATE.selectedMaterialsLining);
    const seasons = new Set(STATE.selectedSeasons);
    const patterns = new Set(STATE.selectedPatterns);
    const lengths = new Set(STATE.selectedLengths);
    const minDiscount = STATE.minDiscount || 0;
    const maxDiscount = STATE.maxDiscount || 90;
    // Phase 1 extras
    const minRating = els.minRating
      ? parseFloat(els.minRating.value || "0")
      : 0;
    const minStock = els.minStock ? parseInt(els.minStock.value || "0", 10) : 0;
    const maxStock = els.maxStock
      ? parseInt(els.maxStock.value || "1000000", 10)
      : 1000000;
    const fastShipping = els.fastShipping ? !!els.fastShipping.checked : false;
    const onlyNew = els.onlyNew ? !!els.onlyNew.checked : false;
    const localBrandOnly = els.localBrandOnly
      ? !!els.localBrandOnly.checked
      : false;
    const searchTerm = (
      (els.searchInput && els.searchInput.value) ||
      ""
    ).trim();
    return {
      category,
      subcategory,
      minPrice,
      maxPrice,
      fromDate,
      toDate,
      onlyDiscounted,
      inStockOnly,
      brand,
      brandQuery,
      colors,
      sizes,
      matsOuter,
      matsLining,
      seasons,
      patterns,
      lengths,
      minDiscount,
      maxDiscount,
      freeShipping,
      minRating,
      minStock,
      maxStock,
      fastShipping,
      onlyNew,
      localBrandOnly,
      searchTerm,
    };
  }

  function applyFilters() {
    const f = getFilters();
    updateBreadcrumb(f);
    STATE.filtered = STATE.all.filter((p) => {
      if (p.category !== f.category) return false;
      if (f.subcategory && p.subcategory !== f.subcategory) return false;
      if (f.searchTerm) {
        const t = (p.title || "").toLowerCase();
        const b = (p.brand || "").toLowerCase();
        const q = f.searchTerm.toLowerCase();
        if (!t.includes(q) && !b.includes(q)) return false;
      }
      if (p.price < f.minPrice || p.price > f.maxPrice) return false;
      if (f.fromDate) {
        const pd = new Date(p.createdAt);
        if (pd < f.fromDate) return false;
      }
      if (f.toDate) {
        const pd = new Date(p.createdAt);
        if (pd > endOfDay(f.toDate)) return false;
      }
      if (f.onlyDiscounted && !(p.oldPrice && p.oldPrice > p.price))
        return false;
      if (f.inStockOnly && !p.inStock) return false;
      if (f.freeShipping && !p.freeShipping) return false;
      if (f.brand && p.brand !== f.brand) return false;
      if (f.brandQuery) {
        const bq = f.brandQuery.toLowerCase();
        if (
          !String(p.brand || "")
            .toLowerCase()
            .includes(bq)
        )
          return false;
      }
      if (f.colors.size) {
        const pc = new Set(p.colors || []);
        let ok = false;
        f.colors.forEach((c) => {
          if (pc.has(c)) ok = true;
        });
        if (!ok) return false;
      }
      if (f.sizes.size) {
        const ps = new Set(p.sizes || []);
        let ok = false;
        f.sizes.forEach((s) => {
          if (ps.has(s)) ok = true;
        });
        if (!ok) return false;
      }
      if (f.matsOuter.size) {
        let ok = false;
        f.matsOuter.forEach((m) => {
          if ((p.materialOuter || "") === m) ok = true;
        });
        if (!ok) return false;
      }
      if (f.matsLining.size) {
        let ok = false;
        f.matsLining.forEach((m) => {
          if ((p.materialLining || "") === m) ok = true;
        });
        if (!ok) return false;
      }
      if (f.seasons.size) {
        let ok = false;
        f.seasons.forEach((s) => {
          if ((p.season || "") === s) ok = true;
        });
        if (!ok) return false;
      }
      if (f.patterns.size) {
        let ok = false;
        f.patterns.forEach((pp) => {
          if ((p.pattern || "") === pp) ok = true;
        });
        if (!ok) return false;
      }
      if (f.lengths.size) {
        let ok = false;
        f.lengths.forEach((ll) => {
          if ((p.length || "") === ll) ok = true;
        });
        if (!ok) return false;
      }
      if (f.minRating && (p.rating || 0) < f.minRating) return false;
      const stockVal = p.stock != null ? p.stock : p.inStock ? 100 : 0;
      if (stockVal < f.minStock || stockVal > f.maxStock) return false;
      if (f.fastShipping && !p.fastShipping) return false;
      if (f.onlyNew && !isNew(p)) return false;
      if (f.localBrandOnly && !isLocalBrand(p)) return false;
      const d = discountPercent(p);
      if (d < f.minDiscount || d > f.maxDiscount) return false;
      return true;
    });
    render();
    syncURL();
  }

  let debounceTimer;
  function applyFiltersDebounced() {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(applyFilters, 120);
  }

  function render() {
    const items = STATE.filtered.slice().sort(sorter(STATE.sort));

    const total = items.length;
    const pageSize = STATE.pageSize;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    STATE.currentPage = clamp(STATE.currentPage, 1, totalPages);
    const start = (STATE.currentPage - 1) * pageSize;
    const pageItems = items.slice(start, start + pageSize);

    els.resultsCount.textContent = String(total);
    els.grid.innerHTML = pageItems.length
      ? pageItems.map(cardHTML).join("")
      : emptyStateHTML();

    els.grid.querySelectorAll('[data-action="preview"]').forEach((btn) => {
      btn.addEventListener("click", () => {
        const p = STATE.all.find((x) => x.id === btn.getAttribute("data-id"));
        if (p) openModal(p);
      });
    });
    els.grid.querySelectorAll('[data-action="buy"]').forEach((btn) => {
      btn.addEventListener("click", () => {
        const p = STATE.all.find((x) => x.id === btn.getAttribute("data-id"));
        if (p) addToCart(p);
      });
    });

    // Enhance cards: color dots and ship-fast icon
    try {
      pageItems.forEach((p) => {
        const previewBtn = els.grid.querySelector(
          `.card [data-action="preview"][data-id="${p.id}"]`,
        );
        const card = previewBtn ? previewBtn.closest(".card") : null;
        if (!card) return;
        // color dots under meta
        if (Array.isArray(p.colors) && p.colors.length) {
          const body = card.querySelector(".card-body");
          const meta = body && body.querySelector(".meta");
          if (meta && !body.querySelector(".color-dots")) {
            const wrap = document.createElement("div");
            wrap.className = "color-dots";
            wrap.setAttribute("aria-label", "رنگ‌های موجود");
            wrap.innerHTML = p.colors
              .slice(0, 6)
              .map(
                (c) =>
                  `<button class="color-dot" title="${c}" data-color-dot="${c}" style="--c:${colorHex(c)}"></button>`,
              )
              .join("");
            meta.insertAdjacentElement("afterend", wrap);
          }
        }
        // ship-fast icon near price
        if (p.fastShipping) {
          const pb = card.querySelector(".price-box");
          if (pb && !pb.querySelector(".ship-fast")) {
            const s = document.createElement("span");
            s.className = "ship-fast";
            s.title = "ارسال فوری";
            s.innerHTML = '<i class="fa-solid fa-truck-fast"></i>';
            pb.appendChild(s);
          }
        }
      });
      // delegate color dot clicks -> quick filter by color
      els.grid.querySelectorAll("[data-color-dot]").forEach((dot) => {
        dot.addEventListener("click", () => {
          const c = dot.getAttribute("data-color-dot");
          STATE.selectedColors = new Set([c]);
          updateColorChips();
          STATE.currentPage = 1;
          applyFilters();
          window.scrollTo({ top: 0, behavior: "smooth" });
        });
      });
    } catch (_) {}

    renderPagination(STATE.currentPage, totalPages);
    syncURL();

    // Phase 4 hooks
    attachCompareButtons();
    renderCompareTray();
  }

  function emptyStateHTML() {
    return `<div style=\"grid-column: 1/-1; text-align:center; padding: 28px; border: 1px dashed var(--gray-light); border-radius: 12px;\">محصولی مطابق فیلترها یافت نشد.</div>`;
  }

  function sorter(kind) {
    return (a, b) => {
      if (kind === "price-asc")
        return a.price - b.price || a.title.localeCompare(b.title);
      if (kind === "price-desc")
        return b.price - a.price || a.title.localeCompare(b.title);
      if (kind === "discount-desc") {
        const ad = discountPercent(a),
          bd = discountPercent(b);
        return bd - ad || b.price - a.price;
      }
      if (kind === "newest-discounted") {
        const ad = a.oldPrice && a.oldPrice > a.price ? 1 : 0;
        const bd = b.oldPrice && b.oldPrice > b.price ? 1 : 0;
        if (bd - ad !== 0) return bd - ad; // discounted first
        return new Date(b.createdAt) - new Date(a.createdAt);
      }
      if (kind === "best-selling") {
        const as = a.sold || 0,
          bs = b.sold || 0;
        return bs - as || new Date(b.createdAt) - new Date(a.createdAt);
      }
      if (kind === "most-popular") {
        const ap = a.popularity || 0,
          bp = b.popularity || 0;
        return bp - ap || new Date(b.createdAt) - new Date(a.createdAt);
      }
      return (
        new Date(b.createdAt) - new Date(a.createdAt) ||
        a.title.localeCompare(b.title)
      );
    };
  }

  function renderPagination(page, totalPages) {
    if (totalPages <= 1) {
      els.pagination.innerHTML = "";
      return;
    }
    let html = `<button class=\"page-btn\" data-page=\"${page - 1}\" ${page === 1 ? "disabled" : ""}><i class=\"fa-solid fa-angle-right\"></i></button>`;
    const windowSize = 5;
    const start = Math.max(1, page - Math.floor(windowSize / 2));
    const end = Math.min(totalPages, start + windowSize - 1);
    for (let i = start; i <= end; i++) {
      html += `<button class=\"page-btn ${i === page ? "active" : ""}\" data-page=\"${i}\">${i}</button>`;
    }
    html += `<button class=\"page-btn\" data-page=\"${page + 1}\" ${page === totalPages ? "disabled" : ""}><i class=\"fa-solid fa-angle-left\"></i></button>`;
    els.pagination.innerHTML = html;
    els.pagination.querySelectorAll(".page-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const p = parseInt(btn.getAttribute("data-page"), 10);
        if (!isNaN(p)) {
          STATE.currentPage = clamp(p, 1, totalPages);
          render();
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      });
    });
  }

  function cardHTML(p) {
    const hasDiscount = p.oldPrice && p.oldPrice > p.price;
    const d = hasDiscount ? discountPercent(p) : 0;
    const colors = Array.isArray(p.colors) ? p.colors.join("، ") : "";
    const tags = [];
    if (isNew(p))
      tags.push(
        `<span class=\"badge-tag gold\"><i class=\"fa-solid fa-star\"></i> جدید</span>`,
      );
    if ((p.sold || 0) >= 300)
      tags.push(
        `<span class=\"badge-tag green\"><i class=\"fa-solid fa-fire\"></i> پرفروش</span>`,
      );
    if ((p.popularity || 0) >= 800)
      tags.push(
        `<span class=\"badge-tag blue\"><i class=\"fa-regular fa-thumbs-up\"></i> محبوب</span>`,
      );
    if (p.freeShipping)
      tags.push(
        `<span class=\"badge-tag red\"><i class=\"fa-solid fa-truck\"></i> ارسال رایگان</span>`,
      );
    return `
      <article class=\"card\" aria-label=\"${escapeHTML(p.title)}\">
        <div class=\"card-media\">\n          ${hasDiscount ? `<span class=\"badge-sale\">${d}%</span>` : ""}\n          ${!p.inStock ? `<span class=\"badge-out\">ناموجود</span>` : ""}\n          ${tags.length ? `<div class=\"badge-tags\">${tags.join("")}</div>` : ""}\n          <img src=\"${p.img}\" alt=\"${escapeHTML(p.title)}\" loading=\"lazy\" />
        </div>
        <div class=\"card-body\">\n          <h3 class=\"card-title\">${escapeHTML(p.title)}</h3>\n          <div class=\"meta\">${p.brand ? escapeHTML(p.brand) + " • " : ""}${p.category} • ${p.subcategory}${colors ? " • " + colors : ""}</div>
          <div class=\"price-box\">\n            <span class=\"price\">${formatPrice(p.price)}</span>\n            ${hasDiscount ? `<span class=\"price-old\">${formatPrice(p.oldPrice)}</span>` : ""}
          </div>
          <div class=\"rating\"><span class=\"stars\">${makeStars(p.rating || 0)}</span><span>${(p.rating || 0).toFixed(1)}</span></div>
          <div class=\"card-actions\">\n            <button class=\"btn btn-ghost btn-preview\" data-action=\"preview\" data-id=\"${p.id}\"><i class=\"fa-regular fa-eye\"></i> پیش‌نمایش</button>\n            <button class=\"btn btn-primary\" data-action=\"buy\" data-id=\"${p.id}\" ${!p.inStock ? "disabled" : ""}><i class=\"fa-solid fa-cart-plus\"></i></button>
          </div>
        </div>
      </article>
    `;
  }

  // Modal
  function openModal(p) {
    els.previewImage.src = p.img;
    els.previewTitle.textContent = p.title;
    const extra = [
      p.materialOuter,
      p.materialLining,
      p.season,
      p.pattern,
      p.length,
    ]
      .filter(Boolean)
      .join(" • ");
    els.previewMeta.textContent = `${p.brand ? p.brand + " • " : ""}${p.category} • ${p.subcategory}${extra ? " • " + extra : ""}${p.freeShipping ? " • ارسال رایگان" : ""}`;
    const hasDiscount = p.oldPrice && p.oldPrice > p.price;
    els.previewPrice.innerHTML = `
      <span class=\"price\">${formatPrice(p.price)}</span>
      ${hasDiscount ? `<span class=\"price-old\">${formatPrice(p.oldPrice)}</span>` : ""}
    `;
    els.previewBuy.disabled = !p.inStock;
    els.previewBuy.onclick = () => addToCart(p);
    els.modal.classList.add("show");
    els.modal.setAttribute("aria-hidden", "false");
  }
  function closeModal() {
    document.querySelectorAll(".modal.show").forEach((m) => {
      m.classList.remove("show");
      m.setAttribute("aria-hidden", "true");
    });
    if (window._storyKeyHandler) {
      document.removeEventListener("keydown", window._storyKeyHandler);
      window._storyKeyHandler = null;
    }
    // remove story touch handlers and reset inline height
    if (window._storyTouch && window._storyTouch.img) {
      try {
        window._storyTouch.img.removeEventListener(
          "touchstart",
          window._storyTouch.onStart,
        );
        window._storyTouch.img.removeEventListener(
          "touchend",
          window._storyTouch.onEnd,
        );
      } catch (_) {}
      window._storyTouch.img.style.height = "";
      window._storyTouch = null;
    }
  }

  // Import products JSON
  async function handleImportFile(e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    try {
      const text = await file.text();
      const data = JSON.parse(text);
      if (!Array.isArray(data))
        throw new Error("ساختار فایل باید آرایه‌ای از محصولات باشد");
      const sanitized = sanitizeProducts(data);
      if (!sanitized.length) throw new Error("محصول معتبر یافت نشد");
      STATE.all = sanitized;
      saveData(STATE.all);
      STATE.selectedColors.clear();
      STATE.selectedSizes.clear();
      STATE.selectedMaterialsOuter.clear();
      STATE.selectedMaterialsLining.clear();
      STATE.selectedSeasons.clear();
      STATE.selectedPatterns.clear();
      STATE.selectedLengths.clear();
      hydrateFiltersFromData();
      populateSubcategories(getSelectedCategory());
      populateSizes(getSelectedCategory());
      resetPriceToDefault();
      STATE.minDiscount = 0;
      STATE.maxDiscount = 90;
      els.minDiscount.value = 0;
      els.maxDiscount.value = 90;
      els.minDiscountVal.textContent = "0%";
      els.maxDiscountVal.textContent = "90%";
      STATE.currentPage = 1;
      applyFilters();
      showToast("محصولات با موفقیت وارد شد");
    } catch (err) {
      console.error(err);
      showToast("خطا در واردکردن فایل");
    } finally {
      e.target.value = "";
    }
  }

  function sanitizeProducts(arr) {
    return arr
      .map((p, i) => {
        const out = {
          id: String(p.id || `imp-${i}-${Date.now()}`),
          title: String(p.title || "بدون عنوان"),
          category: String(p.category || ""),
          subcategory: String(p.subcategory || ""),
          price: Number(p.price || 0),
          oldPrice: p.oldPrice != null ? Number(p.oldPrice) : undefined,
          createdAt: p.createdAt
            ? String(p.createdAt)
            : new Date().toISOString().slice(0, 10),
          img: String(p.img || ""),
          brand: p.brand ? String(p.brand) : "",
          colors: Array.isArray(p.colors) ? p.colors.map(String) : [],
          sizes: Array.isArray(p.sizes) ? p.sizes.map(String) : [],
          inStock: !!p.inStock,
          materialOuter: p.materialOuter ? String(p.materialOuter) : "",
          materialLining: p.materialLining ? String(p.materialLining) : "",
          season: p.season ? String(p.season) : "",
          pattern: p.pattern ? String(p.pattern) : "",
          length: p.length ? String(p.length) : "",
          freeShipping: !!p.freeShipping,
          sold: p.sold != null ? Number(p.sold) : 0,
          popularity: p.popularity != null ? Number(p.popularity) : 0,
        };
        // Derived/default fields
        out.rating =
          p.rating != null
            ? Number(p.rating)
            : Math.max(
                0,
                Math.min(
                  5,
                  Math.round(((out.popularity || 0) / 400 + 3) * 2) / 2,
                ),
              );
        out.stock = p.stock != null ? Number(p.stock) : out.inStock ? 100 : 0;
        out.fastShipping = !!p.fastShipping;
        out.localBrand =
          p.localBrand != null
            ? !!p.localBrand
            : DEFAULT_LOCAL_BRANDS.includes(out.brand);
        return out;
      })
      .filter((p) => p.category && p.subcategory && p.img);
  }

  // Cart logic
  function getCart() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.cart) || "{}");
    } catch {
      return {};
    }
  }
  function setCart(obj) {
    localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(obj));
    updateCartBadge();
  }
  function addToCart(p) {
    if (!p.inStock) {
      showToast("این کالا ناموجود است");
      return;
    }
    const cart = getCart();
    cart[p.id] = (cart[p.id] || 0) + 1;
    setCart(cart);
    renderCart();
    showToast(`${p.title} به سبد خرید افزوده شد`);
  }
  function removeFromCart(id) {
    const cart = getCart();
    delete cart[id];
    setCart(cart);
    renderCart();
  }
  function changeQty(id, delta) {
    const cart = getCart();
    if (!cart[id]) return;
    cart[id] += delta;
    if (cart[id] <= 0) delete cart[id];
    setCart(cart);
    renderCart();
  }
  function updateCartBadge() {
    const cart = getCart();
    const count = Object.values(cart).reduce((a, b) => a + b, 0);
    els.cartCount.textContent = String(count);
  }

  function openCart() {
    renderCart();
    els.cartDrawer.classList.add("open");
    els.cartDrawer.setAttribute("aria-hidden", "false");
    els.cartBtn.setAttribute("aria-expanded", "true");
  }
  function closeCart() {
    els.cartDrawer.classList.remove("open");
    els.cartDrawer.setAttribute("aria-hidden", "true");
    els.cartBtn.setAttribute("aria-expanded", "false");
  }

  function renderCart() {
    const cart = getCart();
    const ids = Object.keys(cart);
    if (!ids.length) {
      els.cartList.innerHTML = '<div class="empty">سبد خرید خالی است</div>';
      els.cartTotal.textContent = formatPrice(0);
      updateCartBadge();
      return;
    }
    let total = 0;
    els.cartList.innerHTML = ids
      .map((id) => {
        const p = STATE.all.find((x) => x.id === id) || {};
        const qty = cart[id];
        const line = (p.price || 0) * qty;
        total += line;
        return `
        <div class="cart-item">
          <img src="${p.img || ""}" alt=""/>
          <div class="info">
            <div class="title">${escapeHTML(p.title || "")}</div>
            <div class="meta">${p.brand ? escapeHTML(p.brand) + " • " : ""}${p.category || ""} • ${p.subcategory || ""}</div>
            <div class="line">
              <span>${formatPrice(p.price || 0)}</span>
              <div class="qty">
                <button class="qty-btn" data-qty="dec" data-id="${id}">−</button>
                <span class="q">${qty}</span>
                <button class="qty-btn" data-qty="inc" data-id="${id}">+</button>
              </div>
            </div>
          </div>
          <button class="del" data-qty="del" data-id="${id}"><i class="fa-regular fa-trash-can"></i></button>
        </div>`;
      })
      .join("");
    els.cartTotal.textContent = formatPrice(total);
    updateCartBadge();
  }

  // Checkout using Table API
  async function checkout() {
    const cart = getCart();
    const ids = Object.keys(cart);
    if (!ids.length) {
      showToast("سبد خرید خالی است");
      return;
    }
    const items = ids.map((id) => {
      const p = STATE.all.find((x) => x.id === id);
      const qty = cart[id];
      return {
        product_id: id,
        title: p ? p.title : id,
        price: p ? p.price : 0,
        qty,
        line_total: (p ? p.price : 0) * qty,
      };
    });
    const total = items.reduce((a, b) => a + b.line_total, 0);
    const order = { items, total, status: "new" };
    try {
      const res = await fetch("tables/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(order),
      });
      if (!res.ok) throw new Error("order failed");
      await res.json();
      setCart({});
      renderCart();
      showToast("سفارش ثبت شد");
      closeCart();
    } catch (err) {
      console.error(err);
      showToast("ثبت سفارش ناموفق بود");
    }
  }

  // Toast
  function showToast(text) {
    els.toast.textContent = text;
    els.toast.classList.add("show");
    clearTimeout(els.toast._t);
    els.toast._t = setTimeout(() => els.toast.classList.remove("show"), 2000);
  }

  // URL state sync
  function applyURLState() {
    const q = parseQuery(location.search);
    if (q.c) {
      const r = document.querySelector(
        `input[name="category"][value="${q.c}"]`,
      );
      if (r) r.checked = true;
    }
    populateSubcategories(getSelectedCategory());
    populateSizes(getSelectedCategory());

    if (q.sc) els.subcategory.value = q.sc;
    if (q.minP) els.minRange.value = els.minPrice.value = q.minP;
    if (q.maxP) els.maxRange.value = els.maxPrice.value = q.maxP;

    if (q.fd) els.fromDate.value = q.fd;
    if (q.td) els.toDate.value = q.td;

    els.onlyDiscounted.checked = q.od === "1" || q.od === "true";
    els.inStockOnly.checked = q.stock === "1" || q.stock === "true";
    els.freeShipping.checked = q.free === "1" || q.free === "true";

    if (q.brand) els.brandSelect.value = q.brand;
    if (q.q && els.searchInput) els.searchInput.value = q.q;
    if (q.bq && els.brandSearch) els.brandSearch.value = q.bq;

    STATE.selectedColors = new Set(splitCSV(q.colors));
    STATE.selectedSizes = new Set(splitCSV(q.sizes));
    STATE.selectedMaterialsOuter = new Set(splitCSV(q.outer));
    STATE.selectedMaterialsLining = new Set(splitCSV(q.lining));
    STATE.selectedSeasons = new Set(splitCSV(q.seas));
    STATE.selectedPatterns = new Set(splitCSV(q.pat));
    STATE.selectedLengths = new Set(splitCSV(q.len));

    updateColorChips();
    updateSizeOptions(getSelectedCategory());
    updateMaterialOuterChips();
    updateMaterialLiningChips();
    updateSeasonChips();
    updatePatternChips();
    updateLengthChips();

    if (q.discMin) {
      STATE.minDiscount = parseInt(q.discMin, 10) || 0;
      els.minDiscount.value = STATE.minDiscount;
      els.minDiscountVal.textContent = STATE.minDiscount + "%";
    }
    if (q.discMax) {
      STATE.maxDiscount = parseInt(q.discMax, 10) || 90;
      els.maxDiscount.value = STATE.maxDiscount;
      els.maxDiscountVal.textContent = STATE.maxDiscount + "%";
    }

    // Phase 1 extras from URL
    if (q.rating) {
      if (els.minRating) {
        els.minRating.value = q.rating;
        els.minRatingVal.textContent = q.rating;
      }
    }
    if (q.minS) {
      if (els.minStock) {
        els.minStock.value = q.minS;
        els.minStockVal.textContent = q.minS;
      }
    }
    if (q.maxS) {
      if (els.maxStock) {
        els.maxStock.value = q.maxS;
        els.maxStockVal.textContent = q.maxS;
      }
    }
    if (q.fast) {
      if (els.fastShipping) {
        els.fastShipping.checked = q.fast === "1" || q.fast === "true";
      }
    }
    if (q.new) {
      if (els.onlyNew) {
        els.onlyNew.checked = q.new === "1" || q.new === "true";
      }
    }
    if (q.local) {
      if (els.localBrandOnly) {
        els.localBrandOnly.checked = q.local === "1" || q.local === "true";
      }
    }

    if (q.sort) ((els.sortSelect.value = q.sort), (STATE.sort = q.sort));
    if (q.ps && els.pageSize) {
      els.pageSize.value = q.ps;
      STATE.pageSize = parseInt(q.ps, 10) || 12;
    }
    if (q.p) {
      STATE.currentPage = parseInt(q.p, 10) || 1;
    }
  }

  function syncURL() {
    const f = getFilters();
    const params = new URLSearchParams();
    params.set("c", f.category);
    if (f.subcategory) params.set("sc", f.subcategory);
    if (f.minPrice) params.set("minP", String(f.minPrice));
    if (f.maxPrice !== MAX_PRICE) params.set("maxP", String(f.maxPrice));
    if (f.fromDate) params.set("fd", els.fromDate.value);
    if (f.toDate) params.set("td", els.toDate.value);
    if (f.onlyDiscounted) params.set("od", "1");
    if (f.inStockOnly) params.set("stock", "1");
    if (f.freeShipping) params.set("free", "1");
    if (f.brand) params.set("brand", f.brand);
    if (f.searchTerm) params.set("q", f.searchTerm);
    if (f.brandQuery) params.set("bq", f.brandQuery);
    if (f.colors.size) params.set("colors", Array.from(f.colors).join(","));
    if (f.sizes.size) params.set("sizes", Array.from(f.sizes).join(","));
    if (f.matsOuter.size)
      params.set("outer", Array.from(f.matsOuter).join(","));
    if (f.matsLining.size)
      params.set("lining", Array.from(f.matsLining).join(","));
    if (f.seasons.size) params.set("seas", Array.from(f.seasons).join(","));
    if (f.patterns.size) params.set("pat", Array.from(f.patterns).join(","));
    if (f.lengths.size) params.set("len", Array.from(f.lengths).join(","));
    if (f.minDiscount) params.set("discMin", String(f.minDiscount));
    if (f.maxDiscount !== 90) params.set("discMax", String(f.maxDiscount));
    if (f.minRating) params.set("rating", String(f.minRating));
    if (f.minStock) params.set("minS", String(f.minStock));
    if (f.maxStock && f.maxStock !== 1000000)
      params.set("maxS", String(f.maxStock));
    if (f.fastShipping) params.set("fast", "1");
    if (f.onlyNew) params.set("new", "1");
    if (f.localBrandOnly) params.set("local", "1");
    params.set("sort", STATE.sort);
    params.set("ps", String(STATE.pageSize));
    params.set("p", String(STATE.currentPage));

    const qs = params.toString();
    const url = `${location.pathname}?${qs}`;
    history.replaceState(null, "", url);
  }

  function parseQuery(qs) {
    const p = new URLSearchParams(qs);
    const o = {};
    p.forEach((v, k) => (o[k] = v));
    return o;
  }
  function splitCSV(s) {
    return (s || "").split(",").filter(Boolean);
  }

  // Utils
  function clamp(n, min, max) {
    return Math.max(min, Math.min(max, n));
  }
  function endOfDay(d) {
    const e = new Date(d);
    e.setHours(23, 59, 59, 999);
    return e;
  }
  function formatNumber(n) {
    const num = typeof n === "number" ? n : parseInt(n, 10) || 0;
    return num.toLocaleString("fa-IR");
  }
  function formatPrice(n) {
    return `${formatNumber(n)} تومان`;
  }
  function discountPercent(p) {
    return p.oldPrice && p.oldPrice > p.price
      ? Math.round((1 - p.price / p.oldPrice) * 100)
      : 0;
  }
  function escapeHTML(str) {
    return String(str).replace(
      /[&<>"']/g,
      (s) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[s],
    );
  }
  function isNew(p) {
    try {
      const d = new Date(p.createdAt);
      const now = new Date();
      const diff = (now - d) / (1000 * 60 * 60 * 24);
      return diff <= 14;
    } catch {
      return false;
    }
  }
  function isLocalBrand(p) {
    return !!p.localBrand;
  }
  function makeStars(r) {
    const full = Math.floor(r);
    const half = r - full >= 0.5;
    return (
      "★".repeat(full) +
      (half ? "½" : "") +
      "☆".repeat(5 - full - (half ? 1 : 0))
    );
  }

  // Phase 2: Featured tabs
  function setupFeaturedTabs() {
    const tabs = document.querySelectorAll("#featured .tab");
    const panels = {
      newest: document.getElementById("tab-newest"),
      best: document.getElementById("tab-best"),
      discount: document.getElementById("tab-discount"),
    };
    tabs.forEach((t) =>
      t.addEventListener("click", () => {
        tabs.forEach((x) => x.classList.remove("active"));
        document
          .querySelectorAll("#featured .h-list")
          .forEach((p) => (p.hidden = true));
        t.classList.add("active");
        const key = t.getAttribute("data-tab");
        const id =
          key === "newest"
            ? "tab-newest"
            : key === "best"
              ? "tab-best"
              : "tab-discount";
        document.getElementById(id).hidden = false;
      }),
    );
  }
  function renderFeatured() {
    const newest = STATE.all
      .slice()
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 12);
    const best = STATE.all
      .slice()
      .sort((a, b) => (b.sold || 0) - (a.sold || 0))
      .slice(0, 12);
    const discount = STATE.all
      .slice()
      .sort((a, b) => discountPercent(b) - discountPercent(a))
      .slice(0, 12);
    fillHList("tab-newest", newest);
    fillHList("tab-best", best);
    fillHList("tab-discount", discount);
  }
  function fillHList(id, arr) {
    const el = document.getElementById(id);
    if (!el) return;
    el.innerHTML = arr.map(cardHTML).join("");
    el.querySelectorAll('[data-action="preview"]').forEach((btn) => {
      btn.addEventListener("click", () => {
        const p = STATE.all.find((x) => x.id === btn.getAttribute("data-id"));
        if (p) openModal(p);
      });
    });
    el.querySelectorAll('[data-action="buy"]').forEach((btn) => {
      btn.addEventListener("click", () => {
        const p = STATE.all.find((x) => x.id === btn.getAttribute("data-id"));
        if (p) addToCart(p);
      });
    });
  }

  // Phase 2: Analytics (lazy Chart.js)
  let chartsLoaded = false;
  let priceChart, discChart;
  function setupAnalyticsObserver() {
    const target = document.getElementById("analytics");
    if (!target) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            io.disconnect();
            ensureChartLibLoaded()
              .then(() => buildCharts())
              .then(() => updateChartsIfReady(STATE.filtered));
          }
        });
      },
      { rootMargin: "200px" },
    );
    io.observe(target);
  }
  function ensureChartLibLoaded() {
    if (chartsLoaded) return Promise.resolve();
    return new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = "https://cdn.jsdelivr.net/npm/chart.js";
      s.async = true;
      s.onload = () => {
        chartsLoaded = true;
        resolve();
      };
      s.onerror = reject;
      document.head.appendChild(s);
    });
  }
  function buildCharts() {
    const canvasP = document.getElementById("priceHist");
    const canvasD = document.getElementById("discountHist");
    if (!canvasP || !canvasD) return;
    const ctxP = canvasP.getContext("2d");
    const ctxD = canvasD.getContext("2d");
    priceChart = new Chart(ctxP, {
      type: "bar",
      data: {
        labels: [],
        datasets: [{ label: "قیمت", data: [], backgroundColor: "#c9a24d" }],
      },
      options: {
        responsive: true,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { display: false } },
          y: { grid: { display: false } },
        },
      },
    });
    discChart = new Chart(ctxD, {
      type: "bar",
      data: {
        labels: [],
        datasets: [{ label: "تخفیف %", data: [], backgroundColor: "#2a2a2a" }],
      },
      options: {
        responsive: true,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { display: false } },
          y: { grid: { display: false } },
        },
      },
    });
  }
  function updateChartsIfReady(items) {
    if (!chartsLoaded || !priceChart || !discChart) return;
    const { labels: pLabels, data: pData } = makePriceBuckets(items || []);
    priceChart.data.labels = pLabels;
    priceChart.data.datasets[0].data = pData;
    priceChart.update("none");
    const { labels: dLabels, data: dData } = makeDiscountBuckets(items || []);
    discChart.data.labels = dLabels;
    discChart.data.datasets[0].data = dData;
    discChart.update("none");
  }
  function makePriceBuckets(items) {
    const buckets = 10;
    const step = Math.ceil(MAX_PRICE / buckets);
    const counts = new Array(buckets).fill(0);
    items.forEach((p) => {
      const i = Math.min(buckets - 1, Math.floor((p.price || 0) / step));
      counts[i]++;
    });
    const labels = counts.map(
      (_, i) => `${formatNumber(i * step)} تا ${formatNumber((i + 1) * step)}`,
    );
    return { labels, data: counts };
  }
  function makeDiscountBuckets(items) {
    const edges = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90];
    const counts = new Array(edges.length - 1).fill(0);
    items.forEach((p) => {
      const d = discountPercent(p);
      const i = Math.min(counts.length - 1, Math.floor(d / 10));
      counts[i]++;
    });
    const labels = counts.map((_, i) => `${edges[i]}-${edges[i + 1]}%`);
    return { labels, data: counts };
  }

  function saveData(data) {
    localStorage.setItem(STORAGE_KEYS.data, JSON.stringify(data));
  }
  function loadData() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.data) || "[]");
    } catch {
      return [];
    }
  }

  // =====================
  // Phase 3 – Table API
  // =====================
  async function apiList(table, page = 1, limit = 100) {
    const res = await fetch(`tables/${table}?page=${page}&limit=${limit}`);
    if (!res.ok) throw new Error("list failed");
    const js = await res.json();
    return js.data || [];
  }
  async function apiCreate(table, data) {
    const res = await fetch(`tables/${table}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("create failed");
    return await res.json();
  }
  async function apiDelete(table, id) {
    const res = await fetch(`tables/${table}/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error("delete failed");
  }
  async function apiPatch(table, id, data) {
    const res = await fetch(`tables/${table}/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("patch failed");
    return await res.json();
  }

  // Leads (newsletter)
  async function submitNewsletter() {
    const email = (
      (els.newsletterEmail && els.newsletterEmail.value) ||
      ""
    ).trim();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showToast("ایمیل معتبر وارد کنید");
      return;
    }
    try {
      await apiCreate("leads", { email });
      els.newsletterEmail.value = "";
      showToast("عضویت خبرنامه ثبت شد");
    } catch (err) {
      console.error(err);
      showToast("ثبت خبرنامه ناموفق بود");
    }
  }

  // Filter presets
  async function saveFilterPreset() {
    const name = ((els.presetName && els.presetName.value) || "").trim();
    if (!name) {
      showToast("نام پیش‌تنظیم را وارد کنید");
      return;
    }
    const qs = (location.search || "").replace(/^\?/, "");
    try {
      await apiCreate("filter_presets", { name, querystring: qs });
      els.presetName.value = "";
      await loadPresets();
      showToast("پیش‌تنظیم ذخیره شد");
    } catch (err) {
      console.error(err);
      showToast("ذخیره پیش‌تنظیم ناموفق بود");
    }
  }
  async function loadPresets() {
    if (!els.presetsList) return;
    try {
      const rows = await apiList("filter_presets");
      els.presetsList.innerHTML = rows
        .map((r) => {
          const url = `${location.origin}${location.pathname}${r.querystring ? "?" + r.querystring : ""}`;
          return `<div class="list-item">
          <div class="li-main">
            <strong>${escapeHTML(r.name || "")}</strong>
            <a class="link" href="${location.pathname}${r.querystring ? "?" + r.querystring : ""}">بازکردن</a>
          </div>
          <div class="li-actions">
            <button class="btn btn-ghost" data-copy="${escapeHTML(url)}">کپی لینک</button>
            <button class="btn btn-ghost" data-del="${r.id}">حذف</button>
          </div>
        </div>`;
        })
        .join("");
      els.presetsList.querySelectorAll("[data-copy]").forEach((btn) =>
        btn.addEventListener("click", async () => {
          try {
            await navigator.clipboard.writeText(btn.getAttribute("data-copy"));
            showToast("لینک کپی شد");
          } catch {
            showToast("عدم دسترسی کپی");
          }
        }),
      );
      els.presetsList.querySelectorAll("[data-del]").forEach((btn) =>
        btn.addEventListener("click", async () => {
          try {
            await apiDelete("filter_presets", btn.getAttribute("data-del"));
            await loadPresets();
            showToast("حذف شد");
          } catch (err) {
            console.error(err);
            showToast("حذف ناموفق بود");
          }
        }),
      );
    } catch (err) {
      console.error(err);
      if (els.presetsList)
        els.presetsList.innerHTML =
          '<div class="empty">عدم دسترسی به لیست</div>';
    }
  }

  // Wishlist
  async function addWishlistEntry() {
    const pid = ((els.wishProductId && els.wishProductId.value) || "").trim();
    if (!pid) {
      showToast("شناسه محصول را وارد کنید");
      return;
    }
    try {
      await apiCreate("wishlist", { product_id: pid });
      els.wishProductId.value = "";
      await loadWishlist();
      showToast("به علاقه‌مندی‌ها اضافه شد");
    } catch (err) {
      console.error(err);
      showToast("افزودن ناموفق بود");
    }
  }
  async function loadWishlist() {
    if (!els.wishlistList) return;
    try {
      const rows = await apiList("wishlist");
      els.wishlistList.innerHTML = rows
        .map((r) => {
          const p = ((STATE && STATE.all) || []).find(
            (x) => x.id === r.product_id,
          );
          const title = p ? p.title : r.product_id;
          return `<div class="list-item">
          <div class="li-main"><strong>${escapeHTML(title)}</strong><span class="muted">#${escapeHTML(r.product_id)}</span></div>
          <div class="li-actions"><button class="btn btn-ghost" data-del-w="${r.id}">حذف</button></div>
        </div>`;
        })
        .join("");
      els.wishlistList.querySelectorAll("[data-del-w]").forEach((btn) =>
        btn.addEventListener("click", async () => {
          try {
            await apiDelete("wishlist", btn.getAttribute("data-del-w"));
            await loadWishlist();
            showToast("حذف شد");
          } catch (err) {
            console.error(err);
            showToast("حذف ناموفق بود");
          }
        }),
      );
    } catch (err) {
      console.error(err);
      if (els.wishlistList)
        els.wishlistList.innerHTML =
          '<div class="empty">عدم دسترسی به لیست</div>';
    }
  }

  // Bundles
  async function createBundle() {
    const title = ((els.bundleTitle && els.bundleTitle.value) || "").trim();
    const items = ((els.bundleItems && els.bundleItems.value) || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (!title || !items.length) {
      showToast("عنوان و شناسه‌ها را وارد کنید");
      return;
    }
    try {
      await apiCreate("bundles", { title, items });
      els.bundleTitle.value = "";
      els.bundleItems.value = "";
      await loadBundles();
      showToast("باندل ایجاد شد");
    } catch (err) {
      console.error(err);
      showToast("ایجاد باندل ناموفق بود");
    }
  }
  async function loadBundles() {
    if (!els.bundlesList) return;
    try {
      const rows = await apiList("bundles");
      els.bundlesList.innerHTML = rows
        .map((r) => {
          const cnt = Array.isArray(r.items)
            ? r.items.length
            : String(r.items || "")
                .split(",")
                .filter(Boolean).length;
          return `<div class="list-item">
          <div class="li-main"><strong>${escapeHTML(r.title || "")}</strong><span class="muted">${cnt} آیتم</span></div>
          <div class="li-actions"><button class="btn btn-ghost" data-del-b="${r.id}">حذف</button></div>
        </div>`;
        })
        .join("");
      els.bundlesList.querySelectorAll("[data-del-b]").forEach((btn) =>
        btn.addEventListener("click", async () => {
          try {
            await apiDelete("bundles", btn.getAttribute("data-del-b"));
            await loadBundles();
            showToast("حذف شد");
          } catch (err) {
            console.error(err);
            showToast("حذف ناموفق بود");
          }
        }),
      );
    } catch (err) {
      console.error(err);
      if (els.bundlesList)
        els.bundlesList.innerHTML =
          '<div class="empty">عدم دسترسی به لیست</div>';
    }
  }

  // Drops
  async function createDrop() {
    const title = ((els.dropTitle && els.dropTitle.value) || "").trim();
    const startsAt = (
      (els.dropStartsAt && els.dropStartsAt.value) ||
      ""
    ).trim();
    const items = ((els.dropItems && els.dropItems.value) || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (!title || !startsAt || !items.length) {
      showToast("عنوان، زمان و آیتم‌ها را وارد کنید");
      return;
    }
    try {
      await apiCreate("drops", {
        title,
        starts_at: new Date(startsAt).toISOString(),
        items,
      });
      els.dropTitle.value = "";
      els.dropStartsAt.value = "";
      els.dropItems.value = "";
      await loadDrops();
      showToast("دراپ ایجاد شد");
    } catch (err) {
      console.error(err);
      showToast("ایجاد دراپ ناموفق بود");
    }
  }
  async function loadDrops() {
    if (!els.dropsList) return;
    try {
      const rows = await apiList("drops");
      const now = Date.now();
      els.dropsList.innerHTML = rows
        .map((r) => {
          const t = r.starts_at ? Date.parse(r.starts_at) : null;
          const status = t ? (t > now ? "آتی" : "فعال/گذشته") : "";
          const cnt = Array.isArray(r.items)
            ? r.items.length
            : String(r.items || "")
                .split(",")
                .filter(Boolean).length;
          return `<div class="list-item">
          <div class="li-main"><strong>${escapeHTML(r.title || "")}</strong><span class="muted">${formatDateTime(r.starts_at)} • ${cnt} آیتم • ${status}</span></div>
          <div class="li-actions"><button class="btn btn-ghost" data-del-d="${r.id}">حذف</button></div>
        </div>`;
        })
        .join("");
      els.dropsList.querySelectorAll("[data-del-d]").forEach((btn) =>
        btn.addEventListener("click", async () => {
          try {
            await apiDelete("drops", btn.getAttribute("data-del-d"));
            await loadDrops();
            showToast("حذف شد");
          } catch (err) {
            console.error(err);
            showToast("حذف ناموفق بود");
          }
        }),
      );
    } catch (err) {
      console.error(err);
      if (els.dropsList)
        els.dropsList.innerHTML = '<div class="empty">عدم دسترسی به لیست</div>';
    }
  }

  function formatDateTime(s) {
    if (!s) return "";
    try {
      const d = new Date(s);
      return d.toLocaleString("fa-IR");
    } catch {
      return String(s);
    }
  }

  // =====================
  // Phase 4 – Stories, Color Wall, Quick Compare (frontend-only)
  // =====================
  function getStoriesByFeed(feed, category, subs) {
    let all = STATE.all.slice();
    if (category)
      all = all.filter(
        (p) =>
          p.category === category && (!subs || subs.includes(p.subcategory)),
      );
    if (feed === "best")
      return all.sort((a, b) => (b.sold || 0) - (a.sold || 0)).slice(0, 12);
    if (feed === "discount")
      return all
        .sort((a, b) => discountPercent(b) - discountPercent(a))
        .slice(0, 12);
    return all
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 12);
  }
  function buildStoriesFor(listId, feed, category, subs) {
    const el = document.getElementById(listId);
    if (!el) return;
    const items = getStoriesByFeed(feed || "newest", category, subs);
    el.innerHTML = items
      .map(
        (p) =>
          `<button class=\"story\" data-id=\"${p.id}\"><img src=\"${p.img}\" alt=\"${escapeHTML(p.title)}\" loading=\"lazy\"><span class=\"story-title\">${escapeHTML(p.title)}</span></button>`,
      )
      .join("");
    el.querySelectorAll(".story").forEach((btn) =>
      btn.addEventListener("click", () =>
        openStory(
          items.find((x) => x.id === btn.getAttribute("data-id")),
          items,
        ),
      ),
    );
  }
  const STORY_SECTIONS = [
    { rootId: "storiesWomen", listId: "storiesWomenList", category: "زنانه" },
    { rootId: "storiesMen", listId: "storiesMenList", category: "مردانه" },
    {
      rootId: "storiesSismooni",
      listId: "storiesSismooniList",
      category: "بچگانه",
      subs: ["نوزاد", "سیسمونی"],
    },
  ];

  function buildAllStories() {
    STORY_SECTIONS.forEach((sec) =>
      buildStoriesFor(sec.listId, "newest", sec.category, sec.subs),
    );
  }

  function setupStoriesTabs() {
    STORY_SECTIONS.forEach((sec) => {
      const root = document.getElementById(sec.rootId);
      if (!root) return;
      const tabs = root.querySelectorAll(".stories-tabs .stories-tab");
      tabs.forEach((t) =>
        t.addEventListener("click", () => {
          tabs.forEach((x) => x.classList.remove("active"));
          t.classList.add("active");
          const feed = t.getAttribute("data-mode") || "newest";
          buildStoriesFor(sec.listId, feed, sec.category, sec.subs);
        }),
      );
    });
  }

  function openStory(p, list) {
    if (!p) return;
    const modal = document.getElementById("storiesModal");
    const img = document.getElementById("storyImage");
    const t = document.getElementById("storiesTitle");
    const m = document.getElementById("storiesMeta");
    const price = document.getElementById("storiesPrice");
    const buy = document.getElementById("storyBuy");
    const openBtn = document.getElementById("storyOpen");
    img.src = p.img;
    t.textContent = p.title;
    m.textContent = `${p.brand || ""} • ${p.category} • ${p.subcategory}`;
    price.innerHTML = `<span class=\"price\">${formatPrice(p.price)}</span>${p.oldPrice ? ` <span class=\"price-old\">${formatPrice(p.oldPrice)}</span>` : ""}`;
    buy.onclick = () => addToCart(p);
    openBtn.onclick = () => {
      closeModal();
      const btn = document.querySelector(
        `[data-action=\"preview\"][data-id=\"${p.id}\"]`,
      );
      if (btn) btn.click();
    };
    // lock image height to prevent jump between items (consistent per-open)
    try {
      const small = window.matchMedia("(max-width: 840px)").matches;
      const factor = small ? 0.52 : 0.64;
      img.style.height = Math.round(window.innerHeight * factor) + "px";
    } catch (_) {}
    modal.classList.add("show");
    modal.setAttribute("aria-hidden", "false");
    // navigation
    const items = list || STATE.all;
    let idx = items.findIndex((x) => x.id === p.id);
    const prev = document.getElementById("storyPrev");
    const next = document.getElementById("storyNext");
    if (prev)
      prev.onclick = () => {
        idx = (idx - 1 + items.length) % items.length;
        openStory(items[idx], items);
      };
    if (next)
      next.onclick = () => {
        idx = (idx + 1) % items.length;
        openStory(items[idx], items);
      };
    // keyboard navigation
    if (window._storyKeyHandler) {
      document.removeEventListener("keydown", window._storyKeyHandler);
    }
    window._storyKeyHandler = function (e) {
      if (e.key === "ArrowRight") {
        if (prev) prev.click();
      }
      if (e.key === "ArrowLeft") {
        if (next) next.click();
      }
      if (e.key === "Escape") {
        closeModal();
      }
    };
    document.addEventListener("keydown", window._storyKeyHandler);
    // touch swipe navigation
    try {
      const onStart = (ev) => {
        window._storyTouch = window._storyTouch || {};
        window._storyTouch.x =
          ev.changedTouches && ev.changedTouches[0]
            ? ev.changedTouches[0].clientX
            : 0;
        window._storyTouch.img = img;
        window._storyTouch.onStart = onStart;
      };
      const onEnd = (ev) => {
        const x2 =
          ev.changedTouches && ev.changedTouches[0]
            ? ev.changedTouches[0].clientX
            : 0;
        const dx = x2 - ((window._storyTouch && window._storyTouch.x) || 0);
        if (Math.abs(dx) > 30) {
          if (dx < 0) {
            if (next) next.click();
          } else {
            if (prev) prev.click();
          }
        }
      };
      img.addEventListener("touchstart", onStart, { passive: true });
      img.addEventListener("touchend", onEnd, { passive: true });
      window._storyTouch = { img, onStart, onEnd };
    } catch (_) {}
    // preload neighbors to avoid flicker
    try {
      const nextIdx = (idx + 1) % items.length;
      const prevIdx = (idx - 1 + items.length) % items.length;
      const imgNext = new Image();
      imgNext.src = items[nextIdx].img;
      const imgPrev = new Image();
      imgPrev.src = items[prevIdx].img;
    } catch (_) {}
  }

  function setupSectionObservers() {
    const catTargets = ["cat-women", "cat-men", "cat-sisemoni"]
      .map((id) => document.getElementById(id))
      .filter(Boolean);
    const trust = document.getElementById("trust");
    if (!catTargets.length && !trust) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            if (
              !window._catsBuilt &&
              (e.target.id === "cat-women" ||
                e.target.id === "cat-men" ||
                e.target.id === "cat-sisemoni")
            ) {
              window._catsBuilt = true;
              buildCategorySections();
              catTargets.forEach((t) => io.unobserve(t));
            }
            if (e.target.id === "trust") {
              e.target.classList.add("revealed");
              io.unobserve(e.target);
            }
          }
        });
      },
      { rootMargin: "150px" },
    );
    catTargets.forEach((t) => io.observe(t));
    if (trust) io.observe(trust);
  }

  function buildCategorySections() {
    const pickNewest = (arr, n = 8) =>
      arr
        .slice()
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, n);
    const women = pickNewest(STATE.all.filter((p) => p.category === "زنانه"));
    const men = pickNewest(STATE.all.filter((p) => p.category === "مردانه"));
    const sis = pickNewest(
      STATE.all.filter(
        (p) =>
          p.category === "بچگانه" &&
          ["نوزاد", "سیسمونی"].includes(p.subcategory),
      ),
    );
    if (document.getElementById("catWomenList"))
      fillHList("catWomenList", women);
    if (document.getElementById("catMenList")) fillHList("catMenList", men);
    if (document.getElementById("catSisemoniList"))
      fillHList("catSisemoniList", sis);
    const goToCat = (val) => {
      const r = document.querySelector(
        `input[name="category"][value="${val}"]`,
      );
      if (r) {
        r.checked = true;
        STATE.currentPage = 1;
        applyFilters();
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    };
    const cw = document.getElementById("catWomenMore");
    if (cw) cw.addEventListener("click", () => goToCat("زنانه"));
    const cm = document.getElementById("catMenMore");
    if (cm) cm.addEventListener("click", () => goToCat("مردانه"));
    const cs = document.getElementById("catSisemoniMore");
    if (cs) cs.addEventListener("click", () => goToCat("بچگانه"));
  }

  function buildColorWall() {
    const wall = document.getElementById("colorWallGrid");
    if (!wall) return;
    let colors = Array.from(
      new Set(
        STATE.all
          .flatMap((p) => (Array.isArray(p.colors) ? p.colors : []))
          .filter(Boolean),
      ),
    );
    if (!colors.length) colors = DEFAULT_COLORS;
    wall.innerHTML = colors
      .map((c) => {
        const hex = colorHex(c);
        return `<button class="color-cell" data-color="${c}" title="${c}"><span class="color-swatch" style="background:${hex}"></span><span>${c}</span></button>`;
      })
      .join("");
    wall.querySelectorAll(".color-cell").forEach((btn) =>
      btn.addEventListener("click", () => {
        STATE.selectedColors = new Set([btn.getAttribute("data-color")]);
        updateColorChips();
        STATE.currentPage = 1;
        applyFilters();
        window.scrollTo({ top: 0, behavior: "smooth" });
      }),
    );
  }

  const COMPARE_MAX = 3;
  let compareSet = new Set();
  function attachCompareButtons() {
    if (!els.grid) return;
    els.grid.querySelectorAll('[data-action="buy"]').forEach((btn) => {
      const id = btn.getAttribute("data-id");
      let cmp = btn.parentElement.querySelector('[data-action="compare"]');
      if (!cmp) {
        cmp = document.createElement("button");
        cmp.className = "btn btn-ghost";
        cmp.setAttribute("data-action", "compare");
        cmp.setAttribute("data-id", id);
        cmp.innerHTML = '<i class="fa-regular fa-circle-check"></i> مقایسه';
        btn.parentElement.appendChild(cmp);
      }
      cmp.onclick = () => toggleCompare(id);
    });
  }
  function toggleCompare(id) {
    if (compareSet.has(id)) compareSet.delete(id);
    else {
      if (compareSet.size >= COMPARE_MAX) {
        showToast("حداکثر ۳ محصول");
        return;
      }
      compareSet.add(id);
    }
    renderCompareTray();
  }
  function renderCompareTray() {
    const tray = document.getElementById("compareTray");
    if (!tray) return;
    const chips = document.getElementById("compareChips");
    const openBtn = document.getElementById("compareOpen");
    const clearBtn = document.getElementById("compareClear");
    const items = Array.from(compareSet)
      .map((id) => STATE.all.find((p) => p.id === id))
      .filter(Boolean);
    if (!items.length) {
      tray.setAttribute("aria-hidden", "true");
      tray.classList.remove("show");
      if (chips) chips.innerHTML = "";
      if (openBtn) openBtn.disabled = true;
      return;
    }
    tray.classList.add("show");
    tray.setAttribute("aria-hidden", "false");
    if (chips)
      chips.innerHTML = items
        .map(
          (p) =>
            `<span class="chip">${escapeHTML(p.title)}<button class="x" data-del="${p.id}">×</button></span>`,
        )
        .join("");
    if (chips)
      chips.querySelectorAll("[data-del]").forEach((x) =>
        x.addEventListener("click", () => {
          compareSet.delete(x.getAttribute("data-del"));
          renderCompareTray();
        }),
      );
    if (clearBtn)
      clearBtn.onclick = () => {
        compareSet.clear();
        renderCompareTray();
      };
    if (openBtn) {
      openBtn.disabled = items.length < 2;
      openBtn.onclick = () => openCompareModal(items);
    }
  }
  function openCompareModal(items) {
    const modal = document.getElementById("compareModal");
    const table = document.getElementById("compareTable");
    const fields = [
      { key: "img", label: "تصویر" },
      { key: "title", label: "عنوان" },
      { key: "brand", label: "برند" },
      { key: "price", label: "قیمت" },
      { key: "oldPrice", label: "قیمت قبلی" },
      { key: "category", label: "دسته" },
      { key: "subcategory", label: "زیردسته" },
      { key: "colors", label: "رنگ‌ها" },
      { key: "sizes", label: "سایزها" },
      { key: "materialOuter", label: "جنس رویه" },
      { key: "materialLining", label: "جنس آستر" },
      { key: "season", label: "فصل" },
      { key: "pattern", label: "طرح" },
      { key: "length", label: "قد" },
      { key: "freeShipping", label: "ارسال رایگان" },
      { key: "rating", label: "امتیاز" },
      { key: "discount", label: "تخفیف %" },
    ];
    const cols = items.map((p) => ({
      img: `<img src="${p.img}" alt="" style="width:80px;height:80px;object-fit:cover;border-radius:10px;">`,
      title: escapeHTML(p.title),
      brand: escapeHTML(p.brand || ""),
      price: formatPrice(p.price || 0),
      oldPrice: p.oldPrice ? formatPrice(p.oldPrice) : "-",
      category: p.category,
      subcategory: p.subcategory,
      colors: (p.colors || []).join("، "),
      sizes: (p.sizes || []).join("، "),
      materialOuter: p.materialOuter || "-",
      materialLining: p.materialLining || "-",
      season: p.season || "-",
      pattern: p.pattern || "-",
      length: p.length || "-",
      freeShipping: p.freeShipping ? "بله" : "خیر",
      rating: (p.rating || 0).toFixed(1),
      discount: discountPercent(p) ? discountPercent(p) + "%" : "-",
    }));
    let html =
      '<table class="cmp"><thead><tr><th>ویژگی</th>' +
      items.map((_, i) => `<th>محصول ${i + 1}</th>`).join("") +
      "</tr></thead><tbody>";
    fields.forEach((f) => {
      html +=
        `<tr><td>${f.label}</td>` +
        cols.map((c) => `<td>${c[f.key]}</td>`).join("") +
        "</tr>";
    });
    html += "</tbody></table>";
    if (table) table.innerHTML = html;
    if (modal) {
      modal.classList.add("show");
      modal.setAttribute("aria-hidden", "false");
    }
  }

  // Color name to hex (basic mapping for Persian color names)
  function colorHex(name) {
    const n = String(name || "").trim();
    const map = {
      مشکی: "#000000",
      سیاه: "#000000",
      سفید: "#ffffff",
      طوسی: "#888888",
      خاکستری: "#888888",
      آبی: "#1e90ff",
      سرمه‌ای: "#001f3f",
      "آبی یخی": "#b3e5ff",
      قرمز: "#e53935",
      زرشکی: "#8e0038",
      سبز: "#43a047",
      یشمی: "#2e7d32",
      صورتی: "#ec407a",
      بژ: "#d9c8b4",
      کِرِم: "#efe6d9",
      کرم: "#efe6d9",
      شتری: "#c19a6b",
      قهوه‌ای: "#6d4c41",
      خاکی: "#9e9d24",
      زرد: "#fdd835",
      نارنجی: "#fb8c00",
      بنفش: "#8e24aa",
    };
    return map[n] || "#cccccc";
  }
})();
