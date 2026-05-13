document.addEventListener('DOMContentLoaded', () => {
    fetchMembers();

    async function fetchMembers() {
        try {
            const response = await fetch('/api/members');
            const members = await response.json();
            renderMembers(members);
            updateStats(members);
        } catch (error) {
            console.error('Error fetching members:', error);
        }
    }

    function renderMembers(members) {
        const container = document.getElementById('team-list');
        container.innerHTML = '';

        members.forEach(member => {
            const div = document.createElement('div');
            div.className = 'member-item';
            
            const initial = member.name.charAt(0).toUpperCase();
            const statusClass = member.is_available ? 'status-available' : 'status-unavailable';
            const statusText = member.is_available ? 'Available' : 'Busy';
            const checkedAttr = member.is_available ? 'checked' : '';

            div.innerHTML = `
                <div class="member-info">
                    <div class="avatar">${initial}</div>
                    <div class="member-name">${member.name}</div>
                </div>
                <div style="display: flex; align-items: center;">
                    <label class="switch">
                        <input type="checkbox" class="toggle-availability" data-id="${member.id}" ${checkedAttr}>
                        <span class="slider"></span>
                    </label>
                    <span class="status-text ${statusClass}" id="status-text-${member.id}">${statusText}</span>
                </div>
            `;
            container.appendChild(div);
        });

        document.querySelectorAll('.toggle-availability').forEach(toggle => {
            toggle.addEventListener('change', handleToggle);
        });
    }

    async function handleToggle(e) {
        const id = e.target.getAttribute('data-id');
        const isAvailable = e.target.checked;
        const statusTextEl = document.getElementById(`status-text-${id}`);
        
        statusTextEl.textContent = 'Updating...';
        statusTextEl.className = 'status-text';

        try {
            const response = await fetch(`/api/members/${id}/toggle`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ is_available: isAvailable })
            });

            if (response.ok) {
                fetchMembers();
            }
        } catch (error) {
            console.error('Error toggling status:', error);
            e.target.checked = !isAvailable;
            fetchMembers(); 
        }
    }

    function updateStats(members) {
        const total = members.length;
        const available = members.filter(m => m.is_available).length;

        document.getElementById('total-count').textContent = total;
        document.getElementById('available-count').textContent = available;
    }
});
