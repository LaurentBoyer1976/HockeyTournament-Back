const fs = require('fs');
const path = require('path');

// Chemin vers le fichier JSON source
const inputFilePath = path.join(__dirname, '../data/TournoiU11Planning2025.json');

// Chemin pour sauvegarder le fichier JSON contenant les équipes
const outputFilePath = path.join(__dirname, '../data/Teams.json');

// Fonction pour extraire les noms des équipes
function extractTeams() {
    try {
        // Lire le fichier JSON source
        const rawData = fs.readFileSync(inputFilePath, 'utf8');
        const jsonData = JSON.parse(rawData);

        // Extraire les noms des équipes
        const teams = jsonData
            .filter(item => item.null && !item.null.includes('SAMEDI') && !item.null.includes('DIMANCHE') && !item.null.includes('REPAS') && !item.null.includes('HORAIRES')) // Filtrer les lignes pertinentes
            .map(item => item.null) // Récupérer la colonne "null" contenant les noms des équipes
            .filter(name => name && name.trim() !== ''); // Supprimer les valeurs nulles ou vides

        // Créer un objet JSON avec les équipes
        const teamsJson = { teams };

        // Sauvegarder les équipes dans un nouveau fichier JSON
        fs.writeFileSync(outputFilePath, JSON.stringify(teamsJson, null, 2), 'utf8');
        console.log('Les équipes ont été extraites et sauvegardées dans Teams.json');
    } catch (error) {
        console.error('Erreur lors de l\'extraction des équipes :', error);
    }
}

// Exécuter la fonction
extractTeams();