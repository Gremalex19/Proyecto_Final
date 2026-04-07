const express = require('express');
const path = require('path');
const contactController = require('./controllers/contactController');

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Definición de Rutas usando el Controlador
app.get('/contacts', contactController.getContacts);
app.post('/contacts', contactController.postContact);
app.put('/contacts/:id', contactController.putContact);
app.delete('/contacts/:id', contactController.deleteContact);

app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
});