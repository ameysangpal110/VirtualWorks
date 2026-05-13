document.addEventListener('DOMContentLoaded', () => {
    fetchCoffees();

    async function fetchCoffees() {
        try {
            const response = await fetch('/api/coffees');
            const coffees = await response.json();
            renderCoffees(coffees);
        } catch (error) {
            console.error('Error fetching coffees:', error);
        }
    }

    function renderCoffees(coffees) {
        const container = document.getElementById('coffee-list');
        container.innerHTML = '';

        coffees.forEach(coffee => {
            const div = document.createElement('div');
            div.className = 'coffee-item';
            div.innerHTML = `
                <div class="coffee-info">
                    <span class="coffee-name">${coffee.name}</span>
                    <span class="coffee-votes" id="vote-count-${coffee.id}">${coffee.votes} votes</span>
                </div>
                <button class="vote-btn" data-id="${coffee.id}">Vote +1</button>
            `;
            container.appendChild(div);
        });

        document.querySelectorAll('.vote-btn').forEach(btn => {
            btn.addEventListener('click', handleVote);
        });
    }

    async function handleVote(e) {
        const id = e.target.getAttribute('data-id');
        const btn = e.target;
        
        btn.disabled = true;
        btn.textContent = 'Voting...';

        try {
            const response = await fetch(`/api/vote/${id}`, { method: 'POST' });
            if (response.ok) {
                const updatedCoffee = await response.json();
                document.getElementById(`vote-count-${id}`).textContent = `${updatedCoffee.votes} votes`;
            }
        } catch (error) {
            console.error('Error voting:', error);
        } finally {
            btn.disabled = false;
            btn.textContent = 'Vote +1';
        }
    }
});
