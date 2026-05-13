document.getElementById('profile-form').addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = document.getElementById('name').value;
    const bio = document.getElementById('bio').value;
    let imageUrl = document.getElementById('imageUrl').value;

    if (!imageUrl) {
        imageUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=random`;
    }

    const btn = e.target.querySelector('button');
    const originalText = btn.textContent;
    btn.textContent = 'Generating...';

    try {
        const response = await fetch('/generate-card', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, bio, imageUrl })
        });

        if (response.ok) {
            const data = await response.json();
            renderCard(data);
        }
    } catch (error) {
        console.error('Error generating card:', error);
    } finally {
        btn.textContent = originalText;
    }
});

function renderCard(data) {
    const container = document.getElementById('card-container');
    container.innerHTML = `
        <div class="profile-card">
            <img src="${data.imageUrl}" alt="${data.name}" class="profile-img" onerror="this.src='https://ui-avatars.com/api/?name=${encodeURIComponent(data.name)}'">
            <div class="profile-name">${data.name}</div>
            <div class="profile-bio">${data.bio}</div>
        </div>
    `;
}
