// filepath: backend/index.js
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const connectDB = require('./db'); // Importer la configuration MongoDB
const DataModel = require('./models/DataModel'); // Importer le modèle
const convertExcelToJson = require('./utils/convertExcelToJson'); // Importer la fonction

const app = express();
const PORT = 3000;

// Connexion à MongoDB
connectDB();

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Route pour vérifier que le backend fonctionne
app.get('/', (req, res) => {
    res.send('Backend is running!');
});

// Route pour récupérer les données d'une seule feuille du fichier "BDM-tournoi strasbourg.xlsx"
app.get('/bdm-data/:sheetName', async (req, res) => {
    try {
        const filePath = 'c:/Users/l-boy/OneDrive/Documents/Hockey U11/Administratif Hockey evenement et tournoi/BDM-tournoi strasbourg.xlsx';
        const sheetName = req.params.sheetName; // Nom de la feuille à lire (passé dans l'URL)

        // Convertir les données Excel en JSON
        const jsonData = await convertExcelToJson(filePath, sheetName);

        // Sauvegarder les données dans MongoDB
        const savedData = await DataModel.create({
            sheetName: sheetName,
            data: jsonData,
        });

        // Envoyer les données JSON en réponse
        res.json(savedData);
    } catch (error) {
        console.error('Erreur lors de la lecture du fichier Excel :', error);
        res.status(500).send('Erreur lors de la lecture du fichier Excel.');
    }
});

// Démarrer le serveur
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});