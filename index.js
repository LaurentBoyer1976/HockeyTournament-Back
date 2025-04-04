// filepath: backend/index.js
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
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

// Fonction utilitaire pour lire un fichier JSON
const readJsonFile = (filePath) => {
    try {
        const data = fs.readFileSync(filePath, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error(`Erreur lors de la lecture du fichier ${filePath}:`, error);
        throw error;
    }
};

// Route pour récupérer les données des équipes
app.get('/api/teams', (req, res) => {
    const filePath = path.join(__dirname, 'data', 'Teams.json');
    try {
        const data = readJsonFile(filePath);
        res.json(data);
    } catch (error) {
        res.status(500).send('Erreur lors de la récupération des données des équipes.');
    }
});

// Route pour récupérer les données des joueurs
app.get('/api/players', (req, res) => {
    const filePath = path.join(__dirname, 'data', 'Players.json');
    try {
        const data = readJsonFile(filePath);
        res.json(data);
    } catch (error) {
        res.status(500).send('Erreur lors de la récupération des données des joueurs.');
    }
});

// Route pour récupérer les classements
app.get('/api/rankings', (req, res) => {
    const filePath = path.join(__dirname, 'data', 'Rankings.json');
    try {
        const data = readJsonFile(filePath);
        res.json(data);
    } catch (error) {
        res.status(500).send('Erreur lors de la récupération des classements.');
    }
});

// Route pour récupérer les horaires des matchs
app.get('/api/schedules', (req, res) => {
    const filePath = path.join(__dirname, 'data', 'Schedules.json');
    try {
        const data = readJsonFile(filePath);
        res.json(data);
    } catch (error) {
        res.status(500).send('Erreur lors de la récupération des horaires des matchs.');
    }
});

// Route pour récupérer les horaires des repas
app.get('/api/mealschedules', (req, res) => {
    const filePath = path.join(__dirname, 'data', 'MealSchedules.json');
    try {
        const data = readJsonFile(filePath);
        res.json(data);
    } catch (error) {
        res.status(500).send('Erreur lors de la récupération des horaires des repas.');
    }
});

// Démarrer le serveur
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});