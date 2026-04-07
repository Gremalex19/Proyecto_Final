const fs = require('fs');
const path = require('path');
const DATA_PATH = path.join(__dirname, '../data/db.json');

const readData = () => {
    const data = fs.readFileSync(DATA_PATH);
    return JSON.parse(data);
};

const writeData = (data) => {
    fs.writeFileSync(DATA_PATH, JSON.stringify(data, null, 2));
};

module.exports = {
    getAll: () => readData().contacts,
    saveAll: (contacts) => writeData({ contacts })
};