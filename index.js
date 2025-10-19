// --- DOM Element Selection ---
const generateBtn = document.getElementById('generateBtn');
const addressInput = document.getElementById('address-data');
const shippingTypeSelect = document.getElementById('shipping-type');
const themeToggle = document.getElementById('theme-toggle');
const errorMessageDiv = document.getElementById('error-message');
const csvOutput = document.getElementById('csv-output');
const copyBtn = document.getElementById('copyBtn');
const clearBtn = document.getElementById('clearBtn');
const clearTextareaBtn = document.getElementById('clearTextareaBtn');
const uppercaseBtn = document.getElementById('uppercaseBtn');

let labelsData = [];

// --- Core Functions ---

/**
 * Renders all labels from the labelsData array into a single CSV block.
 */
const renderCsv = () => {
    csvOutput.innerHTML = ''; // Clear previous content

    labelsData.forEach((label, index) => {
        const lineText = label.text;
        // Split only on the first comma to separate the identifier from the rest
        const parts = lineText.split(/,(.+)/);

        if (parts.length > 1) {
            // Create a span for the identifier to apply color
            const identifierSpan = document.createElement('span');
            identifierSpan.className = 'csv-identifier';
            identifierSpan.textContent = parts[0];

            // Add newline unless it's the last item
            const trailingText = (index === labelsData.length - 1) ? '' : '\n';
            const restText = document.createTextNode(',' + parts[1] + trailingText);

            // Append both to the output element
            csvOutput.appendChild(identifierSpan);
            csvOutput.appendChild(restText);
        } else {
            // Fallback for lines that might not be formatted correctly
            const trailingText = (index === labelsData.length - 1) ? '' : '\n';
            const fullLine = document.createTextNode(lineText + trailingText);
            csvOutput.appendChild(fullLine);
        }
    });
};

/**
 * Adds one or more new labels from the textarea.
 */
const addLabels = () => {
    errorMessageDiv.textContent = ''; // Clear previous errors
    const fullText = addressInput.value.trim();
    if (!fullText) {
        errorMessageDiv.textContent = 'Pole danych adresowych jest puste.';
        return;
    }

    // Split by one or more empty lines.
    const addressBlocks = fullText.split(/\n\s*\n/);

    let codesAdded = 0;
    let errorsFound = false;

    addressBlocks.forEach((block) => {
        const addressLines = block
            .trim()
            .split('\n')
            .map(line => line.trim().toUpperCase()) // Convert each line to uppercase
            .filter(line => line);

        if (addressLines.length > 0) {
            if (addressLines.length >= 4) {
                const shippingType = shippingTypeSelect.value;
                const identifier = addressLines[0];
                const addressString = addressLines.join('\n');
                const formattedString = `${identifier},"${addressString}",${shippingType},${shippingType}`;

                // Check for duplicates before adding
                if (!labelsData.some(label => label.text === formattedString)) {
                    const newLabel = { text: formattedString };
                    labelsData.push(newLabel);
                    codesAdded++;
                }
            } else {
                errorsFound = true;
            }
        }
    });

    if (codesAdded > 0) {
        saveAndRender();
        addressInput.value = ''; // Clear textarea on success
    }

    if (errorsFound) {
        errorMessageDiv.textContent = 'Niektóre bloki adresowe były niekompletne (min. 4 linie) i zostały pominięte.';
    } else if (codesAdded === 0 && !errorsFound) {
        errorMessageDiv.textContent = 'Nie dodano nowych etykiet. Mogą już istnieć lub dane są niekompletne.';
    }
};

/**
 * Clears all labels from the data and the view.
 */
const clearAll = () => {
    labelsData = [];
    saveAndRender();
};

/**
 * Copies the generated CSV text to the clipboard.
 */
const copyToClipboard = () => {
    if (labelsData.length === 0) return;
    // Reconstruct the text directly from the source data for accuracy
    const fullCsvText = labelsData.map(label => label.text).join('\n');

    navigator.clipboard.writeText(fullCsvText).then(() => {
        const originalHtml = copyBtn.innerHTML;
        copyBtn.innerHTML = '<i class="fas fa-check"></i> Skopiowano!';
        setTimeout(() => {
            copyBtn.innerHTML = originalHtml;
        }, 2000);
    }).catch(err => {
        console.error('Błąd podczas kopiowania do schowka:', err);
        errorMessageDiv.textContent = 'Błąd kopiowania.';
    });
};

/**
 * Saves the current label data to localStorage and re-renders the CSV.
 */
const saveAndRender = () => {
    localStorage.setItem('csvLabelsData', JSON.stringify(labelsData));
    renderCsv();
};

/**
 * Applies the selected theme and saves the preference.
 * @param {string} theme - The theme to apply ('light' or 'dark').
 */
const applyTheme = (theme) => {
    localStorage.setItem('theme', theme);
    if (theme === 'light') {
        document.body.classList.add('light-theme');
        document.documentElement.setAttribute('theme', 'light');
    } else {
        document.body.classList.remove('light-theme');
        document.documentElement.setAttribute('theme', 'dark');
    }

    // Update background effect if available
    if (window.GlassEffect && window.GlassEffect.updateTheme) {
        window.GlassEffect.updateTheme();
    }
};

// --- Event Listeners ---
generateBtn.addEventListener('click', addLabels);
copyBtn.addEventListener('click', copyToClipboard);
clearBtn.addEventListener('click', clearAll);

clearTextareaBtn.addEventListener('click', () => {
    addressInput.value = '';
});

uppercaseBtn.addEventListener('click', () => {
    addressInput.value = addressInput.value.toUpperCase();
});

themeToggle.addEventListener('click', () => {
    const isLight = document.body.classList.contains('light-theme');
    applyTheme(isLight ? 'dark' : 'light');
});

// --- Initial Setup on Page Load ---
window.addEventListener('load', () => {
    // Load theme
    const savedTheme = localStorage.getItem('theme') || 'dark';
    applyTheme(savedTheme);

    // Load saved labels
    const savedLabelData = localStorage.getItem('csvLabelsData');
    if (savedLabelData) {
        labelsData = JSON.parse(savedLabelData);
    }
    renderCsv();
});