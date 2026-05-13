document.addEventListener('DOMContentLoaded', () => {
    const fetchBtn = document.getElementById('fetch-btn');
    const currentQuote = document.getElementById('current-quote');
    const historyList = document.getElementById('history-list');

    loadHistory();

    fetchBtn.addEventListener('click', async () => {
        fetchBtn.disabled = true;
        fetchBtn.textContent = 'Fetching...';
        
        currentQuote.innerHTML = '<div class="loader">Loading quote...</div>';

        try {
            const response = await fetch('/api/quote');
            const data = await response.json();
            
            if (response.ok) {
                renderCurrentQuote(data);
                loadHistory(); // Refresh history
            } else {
                currentQuote.innerHTML = `<div style="color: red;">Error: ${data.error}</div>`;
            }
        } catch (error) {
            currentQuote.innerHTML = `<div style="color: red;">Network Error</div>`;
        } finally {
            fetchBtn.disabled = false;
            fetchBtn.textContent = 'Fetch New Quote';
        }
    });

    function renderCurrentQuote(data) {
        currentQuote.innerHTML = `
            <div class="quote-text">${data.content}</div>
            <div class="quote-author">- ${data.author}</div>
        `;
    }

    async function loadHistory() {
        try {
            const response = await fetch('/api/history');
            const history = await response.json();
            
            historyList.innerHTML = '';
            history.forEach(item => {
                const div = document.createElement('div');
                div.className = 'history-item';
                div.innerHTML = `
                    <div class="history-text">"${item.content}"</div>
                    <div class="history-author">- ${item.author}</div>
                `;
                historyList.appendChild(div);
            });
        } catch (error) {
            console.error('Error loading history:', error);
        }
    }
});
