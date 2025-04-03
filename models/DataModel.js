const mongoose = require('mongoose');

// Définir le schéma pour les données
const DataSchema = new mongoose.Schema({
    sheetName: { type: String, required: true }, // Nom de la feuille
    data: { type: Array, required: true }, // Données extraites
});

// Créer le modèle
const DataModel = mongoose.model('Data', DataSchema);

module.exports = DataModel;