document.addEventListener('DOMContentLoaded', () => {
    const saveBtn = document.getElementById('save-btn');
    const noteContent = document.getElementById('note-content');
    const notesContainer = document.getElementById('notes-container');

    fetchNotes();

    saveBtn.addEventListener('click', async () => {
        const content = noteContent.value.trim();
        if (!content) return;

        // Visual feedback
        const originalText = saveBtn.textContent;
        saveBtn.textContent = 'Saving...';
        saveBtn.disabled = true;

        try {
            const response = await fetch('/notes', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ content })
            });
            
            if (response.ok) {
                noteContent.value = '';
                fetchNotes();
            }
        } catch (error) {
            console.error('Error saving note:', error);
        } finally {
            saveBtn.textContent = originalText;
            saveBtn.disabled = false;
        }
    });

    async function fetchNotes() {
        try {
            const response = await fetch('/notes');
            const notes = await response.json();
            
            notesContainer.innerHTML = '';
            notes.forEach(note => {
                const div = document.createElement('div');
                div.className = 'note-item';
                div.textContent = note.content;
                notesContainer.appendChild(div);
            });
        } catch (error) {
            console.error('Error fetching notes:', error);
        }
    }
});
