const contactService = require('../services/contactService');

module.exports = {
    getContacts: (req, res) => {
        const contacts = contactService.getAllContacts();
        res.json(contacts);
    },

    postContact: (req, res) => {
        const newContact = contactService.createContact(req.body);
        res.status(201).json(newContact);
    },

    putContact: (req, res) => {
        const updated = contactService.updateContact(req.params.id, req.body);
        if (updated) res.json(updated);
        else res.status(404).send('Contacto no encontrado');
    },

    deleteContact: (req, res) => {
        contactService.deleteContact(req.params.id);
        res.send('Contacto eliminado');
    }
};