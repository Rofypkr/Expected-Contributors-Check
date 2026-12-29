document.addEventListener("DOMContentLoaded", () => {
    const config = window.expectedContributorsCheckConfig || {};
    const locale = config.locale || {
        label: "Expected Number of Contributors",
        required: "Required",
        invalid: "Please enter a valid number greater than 0.",
        mismatch: "Contributor count doesn't match expectation! Expected {$expected}, found {$actual}.",
        match: "Contributor count matches expectation!",
    };

    let lastValidationSignature = "";
    let lastContinueEnabled = null;
    let loadedSubmissionId = null;

    const getSubmissionId = () => {
        const params = new URLSearchParams(window.location.search);
        const queryId = params.get("id");
        if (queryId && /^\d+$/.test(queryId)) return queryId;
        const pathMatch = window.location.pathname.match(/\/(\d+)(?:\/|$)/);
        return pathMatch ? pathMatch[1] : null;
    };

    const getStorageKey = () => `expectedContributors_${getSubmissionId() || "default"}`;

    const isContributorsStep = () => window.location.hash.toLowerCase().includes("contributor");

    const getStepScope = () => {
        const panel = Array.from(
            document.querySelectorAll("#contributors, [id*=\"contributor\" i][role=\"tabpanel\"], [role=\"tabpanel\"]")
        ).find((el) => el.offsetParent !== null && /add contributor/i.test(el.textContent));
        return panel || document.querySelector("main") || document.body;
    };

    const findContributorsAnchor = () => {
        const scope = getStepScope();
        const addBtn = Array.from(scope.querySelectorAll("button")).find(
            (b) => b.offsetParent !== null && /add contributor/i.test(b.textContent.trim())
        );
        if (addBtn) {
            const section = addBtn.closest(".pkpTable__wrapper, .listPanel, section") || addBtn.parentElement;
            if (section && section.tagName !== "MAIN" && section.tagName !== "BODY") {
                return section;
            }
        }
        const visibleTable = Array.from(scope.querySelectorAll("table, [role=\"table\"], .pkpTable")).find(
            (t) => t.offsetParent !== null
        );
        return visibleTable ? visibleTable.closest(".pkpTable__wrapper") || visibleTable : null;
    };

    const countContributors = () => {
        const scope = getStepScope();

        // Count visible "Edit" buttons inside the contributors list/table (1 per contributor row)
        const editBtns = Array.from(scope.querySelectorAll("button")).filter(
            (b) =>
                b.offsetParent !== null &&
                !b.closest("#expectedContributorsWrapper") &&
                /^edit$/i.test(b.textContent.trim())
        );
        if (editBtns.length > 0) return editBtns.length;

        // Fallback: HTML table rows
        const rows = Array.from(scope.querySelectorAll("tbody tr, [role=\"rowgroup\"] [role=\"row\"]")).filter(
            (row) => row.offsetParent !== null
        );
        if (rows.length > 0) {
            return rows.filter((row) => {
                if (row.querySelector("th, [role=\"columnheader\"]")) return false;
                if (row.classList.contains("pkpTable__emptyRow")) return false;
                return row.querySelectorAll("td, [role=\"cell\"], [role=\"gridcell\"]").length > 1;
            }).length;
        }

        return Array.from(scope.querySelectorAll(".listPanel__item")).filter((item) => item.offsetParent !== null).length;
    };

    const findContinueButton = () => {
        const buttons = Array.from(
            document.querySelectorAll(".submissionWizard__footer button, button.pkpButton--isPrimary")
        ).filter((btn) => btn.offsetParent !== null);
        return (
            buttons.find((btn) => /^(continue|next|save and continue)$/i.test(btn.textContent.trim())) ||
            buttons.find((btn) => /continue/i.test(btn.textContent.trim()))
        );
    };

    let syncTimeout = null;
    const syncExpectedWithServer = (expectedValue) => {
        const submissionId = getSubmissionId();
        const csrfToken = window.pkp?.currentUser?.csrfToken;
        if (!config.apiUrl || !submissionId || !csrfToken) return;

        clearTimeout(syncTimeout);
        syncTimeout = setTimeout(() => {
            fetch(`${config.apiUrl}/${submissionId}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "X-Csrf-Token": csrfToken,
                },
                body: JSON.stringify({
                    expectedContributors: expectedValue > 0 ? expectedValue : null,
                }),
            }).catch((err) => console.warn("[ExpectedContributorsCheck] Sync failed:", err));
        }, 400);
    };

    const loadInitialValueFromServer = async (inputField, validateFn) => {
        const submissionId = getSubmissionId();
        if (!config.apiUrl || !submissionId || loadedSubmissionId === submissionId) return;
        loadedSubmissionId = submissionId;

        try {
            const response = await fetch(`${config.apiUrl}/${submissionId}`, {
                headers: { Accept: "application/json" },
            });
            if (!response.ok) return;
            const data = await response.json();
            if (data && typeof data.expectedContributors === "number" && data.expectedContributors > 0) {
                inputField.value = String(data.expectedContributors);
                localStorage.setItem(getStorageKey(), inputField.value);
                lastValidationSignature = "";
                validateFn();
            }
        } catch (err) {
            console.warn("[ExpectedContributorsCheck] Could not fetch initial value:", err);
        }
    };

    const setContinueState = (enabled) => {
        const continueBtn = findContinueButton();
        if (!continueBtn || lastContinueEnabled === enabled) return;
        lastContinueEnabled = enabled;
        continueBtn.disabled = !enabled;
        continueBtn.style.opacity = enabled ? "1" : "0.55";
        continueBtn.style.pointerEvents = enabled ? "auto" : "none";
        continueBtn.style.cursor = enabled ? "pointer" : "not-allowed";
    };

    const validateContributors = () => {
        const inputField = document.getElementById("expectedContributors");
        const banner = document.getElementById("expectedContributorsBanner");
        if (!inputField || !banner) return;

        const rawVal = inputField.value.trim();
        const expected = parseInt(rawVal, 10);
        const actual = countContributors();
        const signature = `${rawVal}|${actual}`;

        if (signature === lastValidationSignature) {
            setContinueState(!isNaN(expected) && expected >= 1 && actual === expected);
            return;
        }
        lastValidationSignature = signature;
        localStorage.setItem(getStorageKey(), rawVal);

        if (!rawVal || isNaN(expected) || expected < 1) {
            banner.textContent = `! ${locale.invalid}`;
            banner.style.color = "#721c24";
            banner.style.backgroundColor = "#f8d7da";
            banner.style.borderColor = "#f5c6cb";
            inputField.style.borderColor = "#dc3545";
            setContinueState(false);
            return;
        }

        if (actual !== expected) {
            banner.textContent = `! Contributor count doesn't match expectation! (Expected ${expected}, found ${actual})`;
            banner.style.color = "#856404";
            banner.style.backgroundColor = "#fff3cd";
            banner.style.borderColor = "#ffeeba";
            inputField.style.borderColor = "#ffc107";
            setContinueState(false);
            return;
        }

        banner.textContent = `✓ ${locale.match}`;
        banner.style.color = "#155724";
        banner.style.backgroundColor = "#d4edda";
        banner.style.borderColor = "#c3e6cb";
        inputField.style.borderColor = "#28a745";
        setContinueState(true);
    };

    const tick = () => {
        if (!isContributorsStep()) {
            lastContinueEnabled = null;
            return;
        }

        const anchor = findContributorsAnchor();
        if (!anchor) return;

        if (!document.getElementById("expectedContributorsWrapper")) {
            lastValidationSignature = "";
            lastContinueEnabled = null;

            const wrapper = document.createElement("div");
            wrapper.id = "expectedContributorsWrapper";
            wrapper.style.cssText = "margin-bottom:1.5rem;padding:1.25rem;background:#f8f9fa;border:1px solid #dee2e6;border-radius:6px;";

            const row = document.createElement("div");
            row.style.cssText = "display:flex;align-items:center;gap:12px;flex-wrap:wrap;";

            const label = document.createElement("label");
            label.htmlFor = "expectedContributors";
            label.style.cssText = "font-weight:600;color:#212529;font-size:0.95rem;margin:0;";
            label.innerHTML = `${locale.label} <span style="color:#6c757d;font-weight:normal;font-size:0.85rem;">(${locale.required})</span>`;

            const input = document.createElement("input");
            input.type = "number";
            input.id = "expectedContributors";
            input.min = "1";
            input.step = "1";
            input.required = true;
            input.placeholder = "0";
            input.style.cssText = "padding:0.45rem 0.75rem;border:1px solid #ced4da;border-radius:4px;font-size:0.95rem;width:90px;background:#fff;";

            const banner = document.createElement("div");
            banner.id = "expectedContributorsBanner";
            banner.style.cssText = "font-size:0.875rem;padding:0.6rem 0.85rem;border-radius:4px;border:1px solid transparent;margin-top:0.75rem;";

            row.appendChild(label);
row.appendChild(input);
wrapper.appendChild(row);
wrapper.appendChild(banner);
anchor.parentNode.insertBefore(wrapper, anchor);
const savedExpected = localStorage.getItem(getStorageKey());
if (savedExpected) input.value = savedExpected;
input.addEventListener("input", () => {
const parsed = parseInt(input.value, 10);
syncExpectedWithServer(isNaN(parsed) ? 0 : parsed);
validateContributors();
});
loadInitialValueFromServer(input, validateContributors);
}
validateContributors();
};
setInterval(tick, 400);
window.addEventListener("hashchange", tick);
tick();
});
