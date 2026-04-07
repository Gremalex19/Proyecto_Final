const contactRepository = require('../repositories/contactRepository');

module.exports = {
    getAllContacts: () => {
        return contactRepository.getAll();
    },

    createContact: (contactData) => {
        const contacts = contactRepository.getAll();
        const newContact = {
            id: Date.now(),
            name: contactData.name,
            phone: contactData.phone,
            email: contactData.email,
            favorite: contactData.favorite || false,
            photo: contactData.photo || 'https://cdn-icons-png.flaticon.com/512/3135/3135715.png'
        };
        contacts.push(newContact);
        contactRepository.saveAll(contacts);
        return newContact;
    },

    updateContact: (id, updateData) => {
        const contacts = contactRepository.getAll();
        const index = contacts.findIndex(c => c.id === parseInt(id));
        if (index !== -1) {
            contacts[index] = { ...contacts[index], ...updateData };
            contactRepository.saveAll(contacts);
            return contacts[index];
        }
        return null;
    },

    deleteContact: (id) => {
        let contacts = contactRepository.getAll();
        contacts = contacts.filter(c => c.id !== parseInt(id));
        contactRepository.saveAll(contacts);
        return true;
    }
};