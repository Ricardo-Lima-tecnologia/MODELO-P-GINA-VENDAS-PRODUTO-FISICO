(function () {
    if (window.__rapiWidgetReady || window.__rapiAtcHold) return;
    var tag = document.currentScript;
    var pid = (tag && tag.getAttribute("data-pid")) || "";
    var BTN = 'button[name="add"],button[type="submit"],input[type="submit"],.product-form__submit,[data-add-to-cart],[data-add-to-cart-button],.add-to-cart,.add_to_cart,.add_to_cart_button,.btn--add-to-cart,.single_add_to_cart_button,.shop-add-to-cart-button,.main-product-atc';
    var FORM = 'form[action*="/cart/add"]';
    var LIMIT = 3500;
    var st = (window.__rapiAtcHold = { on: true, el: null, form: null, kind: "", timer: 0 });
    var css = document.createElement("style");
    css.textContent = ".rapi-atc-holding{cursor:progress!important;opacity:.7}";
    document.head.appendChild(css);

    function mine(f) {
        var p = f.querySelector('[name="product-id"]');
        return !p || !pid || p.value === pid;
    }

    function busy(on) {
        if (!st.el) return;
        st.el.classList.toggle("rapi-atc-holding", on);
        if (on) st.el.setAttribute("aria-busy", "true");
        else st.el.removeAttribute("aria-busy");
    }

    function release() {
        if (!st.on) return;
        st.on = false;
        clearTimeout(st.timer);
        document.removeEventListener("click", onClick, true);
        document.removeEventListener("submit", onSubmit, true);
        document.removeEventListener("rapi:widget-ready", release);
        busy(false);
        var el = st.el;
        var form = st.form;
        var kind = st.kind;
        st.el = st.form = null;
        st.kind = "";
        if (!kind) return;
        setTimeout(function () {
            if (kind === "click" && el && el.isConnected) el.click();
            else if (form && form.isConnected && form.requestSubmit) form.requestSubmit();
        }, 0);
    }

    function hold(e, f, b, kind) {
        e.preventDefault();
        e.stopImmediatePropagation();
        if (st.kind) return;
        st.kind = kind;
        st.form = f;
        st.el = b || f.querySelector(BTN);
        busy(true);
        st.timer = setTimeout(release, LIMIT);
    }

    function onClick(e) {
        if (!st.on || !e.target || !e.target.closest) return;
        var b = e.target.closest(BTN);
        if (!b || b.closest("shopify-accelerated-checkout,.shopify-payment-button")) return;
        var f = b.form || b.closest(FORM);
        if (!f || !f.matches(FORM) || !mine(f)) return;
        hold(e, f, b, "click");
    }

    function onSubmit(e) {
        if (!st.on) return;
        var f = e.target;
        if (!f || !f.matches || !f.matches(FORM) || !mine(f)) return;
        hold(e, f, null, "submit");
    }

    document.addEventListener("click", onClick, true);
    document.addEventListener("submit", onSubmit, true);
    document.addEventListener("rapi:widget-ready", release);
})();
