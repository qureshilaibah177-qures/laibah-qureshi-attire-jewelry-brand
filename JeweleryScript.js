document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const targetElement = document.querySelector(this.getAttribute('href'));
        if (targetElement) {
            targetElement.scrollIntoView({ behavior: 'smooth' });
        }
    });
});

document.addEventListener("DOMContentLoaded", () => {
    console.log("DOM loaded. Initializing modals...");

    const mainModal = document.getElementById("productModal");
    const quickModal = document.getElementById("quickPriceModal");
    const customModal = document.getElementById("customizationModal");
    const cards = document.querySelectorAll(".card");
    
    const mainCloseBtn = document.querySelector(".close-btn");
    const quickCloseBtn = document.querySelector(".quick-close-btn");
    const customCloseBtn = document.querySelector(".custom-close-btn");
    
    const modalImg = document.getElementById("modalImg");
    const thumb1 = document.getElementById("thumb1");
    const thumb2 = document.getElementById("thumb2");
    const modalTitle = document.getElementById("modalTitle");
    const modalDescription = document.getElementById("modalDescription");
    const modalPrice = document.getElementById("modalPrice");
    const modalOldPrice = document.getElementById("modalOldPrice");
    const dynamicCustomOptions = document.getElementById("dynamicCustomOptions");
    
    const customerEmail = document.getElementById("customerEmail");
    const customerPhone = document.getElementById("customerPhone");
    const customerAddress = document.getElementById("customerAddress");
    
    const quickTitle = document.getElementById("quickTitle");
    const quickMainImg = document.getElementById("quickMainImg");
    const quickCalculatedPrice = document.getElementById("quickCalculatedPrice");
    const quickQtyVal = document.getElementById("quickQtyVal");
    const quickQtyMinus = document.getElementById("quickQtyMinus");
    const quickQtyPlus = document.getElementById("quickQtyPlus");
    
    const openCustomizationModalBtn = document.getElementById("openCustomizationModalBtn");
    const quickOpenCustomBtn = document.getElementById("quickOpenCustomBtn");
    const popupCustomizationText = document.getElementById("popupCustomizationText");
    const saveCustomizationTextBtn = document.getElementById("saveCustomizationTextBtn");
    
    let currentBasePrice = 0;
    let selectedSwatchMarkup = 0;
    let quickQty = 1;
    let customSavedData = "";

    function openFullModal(card) {
        if (!mainModal) return;
        const name = card.getAttribute("data-name");
        currentBasePrice = parseInt(card.getAttribute("data-base-price")) || 0;
        const type = card.getAttribute("data-type");
        const desc = card.getAttribute("data-description");
        const cardImg = card.querySelector("img");
        const imgSrc = cardImg ? cardImg.src : "";

        if(modalImg) modalImg.src = imgSrc;
        if(thumb1) thumb1.src = imgSrc;
        if(thumb2) thumb2.src = imgSrc; 
        if(modalTitle) modalTitle.textContent = name;
        if(modalDescription) modalDescription.textContent = desc;
        
        selectedSwatchMarkup = 0;
        customSavedData = "";
        if(popupCustomizationText) popupCustomizationText.value = "";
        
        if(customerEmail) customerEmail.value = "";
        if(customerPhone) customerPhone.value = "";
        if(customerAddress) customerAddress.value = "";

        document.querySelectorAll(".swatch-option").forEach(el => el.classList.remove("active"));
        const defaultSwatch = document.querySelector('.swatch-option[data-value="golden"]');
        if (defaultSwatch) defaultSwatch.classList.add("active");
        
        document.querySelectorAll(".size-box").forEach(el => el.classList.remove("active"));
        const defaultSize = document.querySelector(".size-box");
        if (defaultSize) defaultSize.classList.add("active");

        buildDynamicOptions(type);
        calculateMainPrice();
        mainModal.style.display = "flex";
    }

    function openQuickPriceModal(card) {
        if (!quickModal) {
            console.error("Error: Element with ID 'quickPriceModal' is missing in HTML.");
            return;
        }
        const name = card.getAttribute("data-name");
        currentBasePrice = parseInt(card.getAttribute("data-base-price")) || 0;
        const cardImg = card.querySelector("img");
        const imgSrc = cardImg ? cardImg.src : "";

        if(quickTitle) quickTitle.textContent = name;
        if(quickMainImg) quickMainImg.src = imgSrc; // Enlarges the clicked image!
        quickQty = 1;
        if(quickQtyVal) quickQtyVal.textContent = quickQty;
        customSavedData = "";
        if(popupCustomizationText) popupCustomizationText.value = "";
        
        const defaultRadio = document.querySelector('input[name="quickPayment"][value="Cash on Delivery"]');
        if(defaultRadio) defaultRadio.checked = true;

        calculateQuickPrice();
        quickModal.style.display = "flex";
    }

    // --- RENDER & ROUTE ALL 15 PIECES ---
    console.log(`Found ${cards.length} product cards.`);
    cards.forEach(card => {
        const priceBtn = card.querySelector(".clickable-price-btn");

        if (priceBtn) {
            priceBtn.addEventListener("click", (e) => {
                e.preventDefault();
                e.stopPropagation(); 
                openQuickPriceModal(card);
            });
        }

        card.addEventListener("click", (e) => {
            if (e.target.closest(".clickable-price-btn")) {
                return; 
            }
            openFullModal(card);
        });
    });

    // --- SAFETY WRAPPED CONTROLS ---
    if (quickQtyMinus) {
        quickQtyMinus.addEventListener("click", (e) => {
            e.preventDefault();
            e.stopPropagation();
            if (quickQty > 1) {
                quickQty--;
                if(quickQtyVal) quickQtyVal.textContent = quickQty;
                calculateQuickPrice();
            }
        });
    }

    if (quickQtyPlus) {
        quickQtyPlus.addEventListener("click", (e) => {
            e.preventDefault();
            e.stopPropagation();
            if (quickQty < 15) {
                quickQty++;
                if(quickQtyVal) quickQtyVal.textContent = quickQty;
                calculateQuickPrice();
            }
        });
    }

    if (openCustomizationModalBtn) {
        openCustomizationModalBtn.addEventListener("click", (e) => {
            e.preventDefault();
            e.stopPropagation();
            if(customModal) customModal.style.display = "flex"; 
        });
    }
    
    if (quickOpenCustomBtn) {
        quickOpenCustomBtn.addEventListener("click", (e) => { 
            e.preventDefault();
            e.stopPropagation();
            if(customModal) customModal.style.display = "flex"; 
        });
    }
    
    if (saveCustomizationTextBtn) {
        saveCustomizationTextBtn.addEventListener("click", (e) => {
            e.preventDefault();
            e.stopPropagation();
            if(popupCustomizationText) customSavedData = popupCustomizationText.value.trim();
            alert("Customization description details attached successfully!");
            if(customModal) customModal.style.display = "none";
        });
    }

    const quickAddToCartBtn = document.getElementById("quickAddToCartBtn");
    if (quickAddToCartBtn) {
        quickAddToCartBtn.addEventListener("click", (e) => {
            e.preventDefault();
            e.stopPropagation();
            const checkedRadio = document.querySelector('input[name="quickPayment"]:checked');
            const selectedPay = checkedRadio ? checkedRadio.value : "Cash on Delivery";
            alert(`Successfully added ${quickQty} item(s) to cart!\nPayment Method: ${selectedPay}\nCustom Specs: ${customSavedData ? customSavedData : "None"}`);
            if(quickModal) quickModal.style.display = "none";
        });
    }

    document.querySelectorAll(".swatch-option").forEach(swatch => {
        swatch.addEventListener("click", (e) => {
            e.stopPropagation();
            document.querySelectorAll(".swatch-option").forEach(el => el.classList.remove("active"));
            swatch.classList.add("active");
            selectedSwatchMarkup = parseInt(swatch.getAttribute("data-add") || 0);
            calculateMainPrice();
        });
    });

    document.querySelectorAll(".thumb-img").forEach(thumb => {
        thumb.addEventListener("click", (e) => {
            e.stopPropagation();
            document.querySelectorAll(".thumb-img").forEach(el => el.classList.remove("active"));
            thumb.classList.add("active");
            if(modalImg) modalImg.src = thumb.src;
        });
    });

    function calculateQuickPrice() {
        let total = currentBasePrice * quickQty;
        if(quickCalculatedPrice) quickCalculatedPrice.textContent = "Rs. " + total.toLocaleString();
    }

    function calculateMainPrice() {
        let singlePiecePrice = currentBasePrice + selectedSwatchMarkup;
        const typeStyleSelect = document.getElementById("typeStyle");
        if (typeStyleSelect) {
            const selectedStyleOption = typeStyleSelect.options[typeStyleSelect.selectedIndex];
            singlePiecePrice += parseInt(selectedStyleOption.getAttribute("data-add") || 0);
        }
        if(modalPrice) modalPrice.textContent = "Rs. " + singlePiecePrice.toLocaleString();
        if(modalOldPrice) modalOldPrice.textContent = "Rs. " + Math.round(singlePiecePrice / 0.85).toLocaleString();
    }

    function buildDynamicOptions(type) {
        if(!dynamicCustomOptions) return;
        dynamicCustomOptions.innerHTML = "";
        let htmlContent = "";
        if (type === "necklace") {
            htmlContent = `
                <div class="custom-group">
                    <label class="block-label">Necklace Chain Style:</label>
                    <select id="typeStyle">
                        <option value="standard" data-add="0">Standard Chain Layout</option>
                        <option value="choker" data-add="1000">Choker Fit Style (+Rs. 1,000)</option>
                    </select>
                </div>`;
        } else if (type === "earring") {
            htmlContent = `
                <div class="custom-group">
                    <label class="block-label">Earring Framework Variant:</label>
                    <select id="typeStyle">
                        <option value="standard" data-add="0">Standard Setting</option>
                        <option value="jhumka" data-add="2000">Hanging Jhumka Accents (+Rs. 2,000)</option>
                    </select>
                </div>`;
        } else if (type === "bracelet") {
            htmlContent = `
                <div class="custom-group">
                    <label class="block-label">Bracelet Link Frame:</label>
                    <select id="typeStyle">
                        <option value="standard" data-add="0">Flexible Cable Links</option>
                    </select>
                </div>`;
        }
        dynamicCustomOptions.innerHTML = htmlContent;
        document.getElementById("typeStyle")?.addEventListener("change", calculateMainPrice);
    }

    if(mainCloseBtn) mainCloseBtn.addEventListener("click", () => { mainModal.style.display = "none"; });
    if(quickCloseBtn) quickCloseBtn.addEventListener("click", () => { quickModal.style.display = "none"; });
    if(customCloseBtn) customCloseBtn.addEventListener("click", () => { customModal.style.display = "none"; });
    
    window.addEventListener("click", (e) => {
        if (e.target === mainModal) mainModal.style.display = "none";
        if (e.target === quickModal) quickModal.style.display = "none";
        if (e.target === customModal) customModal.style.display = "none";
    });
});