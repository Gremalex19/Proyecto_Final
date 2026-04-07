// --- 1. REFERENCIAS A ELEMENTOS DEL HTML ---
const contactForm = document.getElementById('contactForm');
const contactList = document.getElementById('contactList');
const searchInput = document.getElementById('searchInput');
const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');

// Variable global para rastrear qué contacto queremos borrar
let idParaBorrar = null;

// --- 2. LÓGICA DE NAVEGACIÓN (SPA) ---
function showSection(sectionId) {
    const sections = document.querySelectorAll('.view');
    sections.forEach(s => s.classList.add('hidden'));
    
    document.getElementById(`${sectionId}-section`).classList.remove('hidden');

    if (sectionId === 'contacts') fetchContacts();
    if (sectionId === 'favorites') renderFavorites();
    if (sectionId === 'manage') renderManageView();
    if (sectionId === 'home') updateHomeCount();
}

// --- 3. FUNCIÓN PARA DESPLEGAR/CERRAR EL REGISTRO ---
function toggleRegistrationForm() {
    const container = document.getElementById('registrationContainer');
    const btn = document.getElementById('btnOpenForm');

    const isHidden = container.classList.toggle('hidden');

    if (isHidden) {
        btn.innerHTML = "+ Nuevo Contacto";
        btn.style.backgroundColor = "#3498db";
        contactForm.reset();
        delete contactForm.dataset.editingId;
        document.getElementById('submitBtn').innerText = 'Guardar Contacto';
    } else {
        btn.innerHTML = "✖ Cerrar";
        btn.style.backgroundColor = "#e74c3c";
    }
}

// --- 4. CRUD OPS (RENDERIZADO CON FOTOS) ---
async function fetchContacts() {
    try {
        const response = await fetch('/contacts');
        const contacts = await response.json();
        renderContacts(contacts);
    } catch (e) { console.error(e); }
}

function renderContacts(contacts) {
    contactList.innerHTML = '';
    contacts.sort((a, b) => a.name.localeCompare(b.name));
    contacts.forEach(c => {
        const div = document.createElement('div');
        div.className = 'contact-card';
        
        // Poner una foto por default si no tiene o está vacía
        const photoSrc = c.photo && c.photo.trim() !== "" 
            ? c.photo 
            : 'https://cdn-icons-png.flaticon.com/512/3135/3135715.png';
        
        div.innerHTML = `
            <img src="${photoSrc}" class="contact-photo" alt="Perfil">
            <div class="contact-info">
                <strong>${c.name}</strong>
                <p>📞 ${c.phone}</p>
                <p>📧 ${c.email}</p> 
            </div>`;
        contactList.appendChild(div);
    });
}

async function renderFavorites() {
    const res = await fetch('/contacts');
    const data = await res.json();
    const favs = data.filter(c => c.favorite);
    const container = document.getElementById('favoritesList');
    container.innerHTML = favs.length ? '' : '<p>No hay favoritos aún.</p>';
    
    favs.forEach(c => {
        const div = document.createElement('div');
        div.className = 'contact-card';
        const photoSrc = c.photo && c.photo.trim() !== "" 
            ? c.photo 
            : 'https://cdn-icons-png.flaticon.com/512/3135/3135715.png';
        
        div.innerHTML = `
            <img src="${photoSrc}" class="contact-photo" alt="Perfil">
            <div class="contact-info">
                <strong>${c.name} ⭐</strong>
                <p>📞 ${c.phone}</p>
                <p>📧 ${c.email}</p>
            </div>`;
        container.appendChild(div);
    });
}

async function renderManageView() {
    const res = await fetch('/contacts');
    const data = await res.json();
    const container = document.getElementById('manageList');
    container.innerHTML = '';
    
    data.forEach(c => {
        const div = document.createElement('div');
        div.className = 'contact-card';
        const photoSrc = c.photo && c.photo.trim() !== "" 
            ? c.photo 
            : 'https://cdn-icons-png.flaticon.com/512/3135/3135715.png';
        
        div.innerHTML = `
            <img src="${photoSrc}" class="contact-photo" alt="Perfil">
            <div class="contact-info">
                <strong>${c.name}</strong>
                <p>📞 ${c.phone}</p>
                <p>📧 ${c.email}</p>
            </div>
            <div class="actions">
                <button class="btn-fav" onclick="toggleFavorite(${c.id})">⭐</button>
                <button class="btn-edit" onclick="editContact(${c.id})">✏️</button>
                <button class="btn-delete" onclick="abrirModalBorrar(${c.id})">🗑️</button>
            </div>`;
        container.appendChild(div);
    });
}

// --- 5. MANEJADOR DEL FORMULARIO (MODIFICADO CON VALIDACIONES ESTRICTAS) ---
contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    // Captura de valores y limpieza de espacios (trim)
    const rawName = document.getElementById('name').value;
    const nameValue = rawName.trim();
    const phoneValue = document.getElementById('phone').value.trim();
    const emailValue = document.getElementById('email').value;
    const photoValue = document.getElementById('photo').value.trim();

    // VALIDACIÓN DE NOMBRE: Solo letras y espacios internos, NO números, NO solo espacios
    const nameRegex = /^[a-zA-ZÀ-ÿ\s]+$/;
    
    if (nameValue === "") {
        showAlert("⚠️ El nombre no puede estar vacío o contener solo espacios.");
        return;
    }

    if (!nameRegex.test(nameValue)) {
        showAlert("⚠️ Nombre no válido. Solo se permiten letras (sin números ni símbolos).");
        return;
    }

    // VALIDACIÓN DE TELÉFONO: Exactamente 10 números, SIN letras
    const phoneRegex = /^[0-9]{10}$/; 
    if (!phoneRegex.test(phoneValue)) {
        showAlert("⚠️ El teléfono debe tener exactamente 10 números y no incluir letras.");
        return;
    }

    const id = contactForm.dataset.editingId;
    const method = id ? 'PUT' : 'POST';
    const url = id ? `/contacts/${id}` : '/contacts';

    // FOTO POR DEFAULT: Si el campo está vacío, asigna la silueta
    const finalPhoto = photoValue === "" 
        ? 'https://cdn-icons-png.flaticon.com/512/3135/3135715.png' 
        : photoValue;

    const payload = {
        name: nameValue,
        phone: phoneValue,
        email: emailValue,
        photo: finalPhoto
    };

    try {
        const response = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (response.ok) {
            toggleRegistrationForm();
            fetchContacts();
            showAlert("✅ Proceso completado correctamente.");
        }
    } catch (error) {
        console.error("Error al guardar:", error);
        showAlert("❌ Error al conectar con el servidor.");
    }
});

// --- 6. ELIMINAR ---
function abrirModalBorrar(id) {
    idParaBorrar = id;
    document.getElementById('confirmDeleteModal').style.display = 'flex';
}

function closeDeleteModal() {
    document.getElementById('confirmDeleteModal').style.display = 'none';
}

confirmDeleteBtn.addEventListener('click', async () => {
    if (idParaBorrar) {
        await fetch(`/contacts/${idParaBorrar}`, { method: 'DELETE' });
        closeDeleteModal();
        renderManageView();
    }
});

// --- 7. EDITAR ---
async function editContact(id) {
    const res = await fetch('/contacts');
    const data = await res.json();
    const c = data.find(item => item.id === id);
    
    if (c) {
        document.getElementById('name').value = c.name;
        document.getElementById('phone').value = c.phone;
        document.getElementById('email').value = c.email;
        document.getElementById('photo').value = c.photo || ''; 
        
        contactForm.dataset.editingId = id;
        document.getElementById('submitBtn').innerText = 'Actualizar Contacto';

        showSection('contacts');

        const container = document.getElementById('registrationContainer');
        if (container.classList.contains('hidden')) {
            toggleRegistrationForm();
        }
    }
}

// --- FAVORITOS CON ALERTA ---
async function toggleFavorite(id) {
    const res = await fetch('/contacts');
    const data = await res.json();
    const c = data.find(item => item.id === id);
    
    const nuevoEstado = !c.favorite;

    await fetch(`/contacts/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ favorite: nuevoEstado })
    });

    // Alerta solicitada por el profe al agregar a favoritos
    if (nuevoEstado) {
        showAlert(`⭐ ¡${c.name} ha sido agregado a favoritos!`);
    }

    renderManageView();
}

// --- 8. UTILIDADES ---
function showAlert(msg) {
    document.getElementById('alertMessage').innerText = msg;
    document.getElementById('customAlert').style.display = 'flex';
}

function closeAlert() { 
    document.getElementById('customAlert').style.display = 'none'; 
}

async function updateHomeCount() {
    const res = await fetch('/contacts');
    const data = await res.json();
    document.getElementById('totalCount').innerText = data.length;
}

// BUSCADOR
searchInput.addEventListener('input', async (e) => {
    const term = e.target.value.toLowerCase();
    const res = await fetch('/contacts');
    const data = await res.json();
    const filtered = data.filter(c => 
        c.name.toLowerCase().includes(term) || 
        c.email.toLowerCase().includes(term)
    );
    renderContacts(filtered);
});

// Inicio de la App
showSection('home');