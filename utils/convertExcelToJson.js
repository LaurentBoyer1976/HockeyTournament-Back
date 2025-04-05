const ExcelJS = require('exceljs');
const fs = require('fs');

// Vérifier si Teams.json existe
const teamsFilePath = 'c:/Users/l-boy/OneDrive/Bureau/Formation Dev Web OC/IceHockeyTournament/HockeyTournament-Back/data/Teams.json';
if (!fs.existsSync(teamsFilePath)) {
    console.warn(`Le fichier Teams.json est introuvable au chemin : ${teamsFilePath}. Création d'un fichier par défaut.`);
    fs.writeFileSync(teamsFilePath, JSON.stringify({ teams: [] }, null, 2)); // Crée un fichier Teams.json vide
}

// Charger les équipes depuis Teams.json
const teams = JSON.parse(fs.readFileSync(teamsFilePath, 'utf-8')).teams;

// Charger les joueurs existants depuis Players.json
const playersFilePath = 'c:/Users/l-boy/OneDrive/Bureau/Formation Dev Web OC/IceHockeyTournament/HockeyTournament-Back/data/Players.json';
const playersData = JSON.parse(fs.readFileSync(playersFilePath, 'utf-8'));

// Fonction pour convertir une feuille Excel en JSON
async function convertExcelToJson(filePath) {
    try {
        const workbook = new ExcelJS.Workbook();
        await workbook.xlsx.readFile(filePath); // Charger le fichier Excel

        const jsonData = {};

        // Parcourir toutes les feuilles du classeur
        workbook.eachSheet((worksheet) => {
            const sheetData = { players: [], coaches: [], managers: [] };
            worksheet.eachRow((row, rowNumber) => {
                const rowData = {};

                // Extraction des joueurs (section principale)
                if (rowNumber > 2 && row.getCell(2).value) { // Vérifie si la colonne "Nom et Prénom" est remplie
                    rowData.year = row.getCell(1).value; // Année
                    rowData.name = row.getCell(2).value; // Nom et Prénom
                    rowData.jerseyNumber = row.getCell(3).value; // N°
                    rowData.position = row.getCell(4).value; // Pos.
                    rowData.captain = row.getCell(5).value || ''; // C.A.
                    sheetData.players.push(rowData);
                }

                // Extraction du coach (section "Coach")
                if (row.getCell(1).value === 'Coach :') {
                    const coachRow = worksheet.getRow(rowNumber + 1); // Ligne suivante pour le coach
                    sheetData.coaches.push({
                        license: coachRow.getCell(1).value, // N° Licence
                        name: coachRow.getCell(2).value // Nom et Prénom
                    });
                }

                // Extraction des dirigeants (section "Officiels d'équipe")
                if (row.getCell(1).value === 'Officiels d\'équipe :') {
                    for (let i = rowNumber + 1; i <= worksheet.rowCount; i++) {
                        const managerRow = worksheet.getRow(i);
                        if (!managerRow.getCell(2).value) break; // Arrêter si la colonne "Nom et Prénom" est vide
                        sheetData.managers.push({
                            license: managerRow.getCell(1).value, // N° Licence
                            name: managerRow.getCell(2).value, // Nom et Prénom
                            role: managerRow.getCell(3).value // Fonction
                        });
                    }
                }
            });
            jsonData[worksheet.name] = sheetData; // Associer les données à l'équipe
        });

        return jsonData;
    } catch (error) {
        console.error('Erreur lors de la conversion du fichier Excel :', error);
        throw error;
    }
}

// Utilisation de la fonction pour convertir et sauvegarder les données JSON
const filePath = 'c:/Users/l-boy/OneDrive/Documents/Hockey U11/Administratif Hockey evenement et tournoi/BDM-tournoi strasbourg.xlsx';
(async () => {
    const jsonData = await convertExcelToJson(filePath);

    // Sauvegarder toutes les données extraites dans un fichier brut unique
    const rawDataPath = 'c:/Users/l-boy/OneDrive/Bureau/Formation Dev Web OC/IceHockeyTournament/HockeyTournament-Back/data/RawData.json';
    fs.writeFileSync(rawDataPath, JSON.stringify(jsonData, null, 2));
    console.log(`Toutes les données extraites ont été sauvegardées dans ${rawDataPath}`);

    // Sauvegarder les données pour chaque équipe dans un fichier distinct
    Object.entries(jsonData).forEach(([teamName, data]) => {
        const outputPath = `c:/Users/l-boy/OneDrive/Bureau/Formation Dev Web OC/IceHockeyTournament/${teamName}.json`;
        fs.writeFileSync(outputPath, JSON.stringify(data.players, null, 2));
        console.log(`Données sauvegardées pour l'équipe ${teamName} dans ${outputPath}`);

        // Ajouter les joueurs dans Players.json
        (data.players || []).forEach((player) => {
            console.log(`Traitement du joueur : ${JSON.stringify(player)}`); // Log pour vérifier les données du joueur
            const nameParts = typeof player.name === 'string' ? player.name.split(' ') : [];
            const newPlayer = {
                id: playersData.players.length + 1,
                firstName: nameParts[0] || '', // Extraction du prénom
                lastName: nameParts.slice(1).join(' ') || '', // Extraction du nom complet après le prénom
                jerseyNumber: player.jerseyNumber || '',
                teamId: teams.indexOf(teamName) + 1, // Associer l'équipe par son index
                position: player.position || 'Unknown',
                matchesPlayed: 0,
                goals: 0,
                assists: 0,
                totalPoints: 0,
                penalties: 0
            };
            console.log(`Nouveau joueur ajouté : ${JSON.stringify(newPlayer)}`); // Log pour vérifier le joueur ajouté
            playersData.players.push(newPlayer);
        });
    });

    // Sauvegarder les joueurs mis à jour dans Players.json
    fs.writeFileSync(playersFilePath, JSON.stringify(playersData, null, 2));
    console.log(`Données des joueurs mises à jour dans ${playersFilePath}`);

    // Ajouter les coachs et dirigeants dans des fichiers séparés si nécessaire
    Object.entries(jsonData).forEach(([teamName, data]) => {
        if (data.coaches) {
            const coachesPath = `c:/Users/l-boy/OneDrive/Bureau/Formation Dev Web OC/IceHockeyTournament/${teamName}_Coaches.json`;
            fs.writeFileSync(coachesPath, JSON.stringify(data.coaches, null, 2));
            console.log(`Données des coachs sauvegardées dans ${coachesPath}`);
        }

        if (data.managers) {
            const managersPath = `c:/Users/l-boy/OneDrive/Bureau/Formation Dev Web OC/IceHockeyTournament/${teamName}_Managers.json`;
            fs.writeFileSync(managersPath, JSON.stringify(data.managers, null, 2));
            console.log(`Données des dirigeants sauvegardées dans ${managersPath}`);
        }
    });
})();

module.exports = function convertExcelToJson() {
    // Implémentez la logique ici
    console.log('convertExcelToJson appelé');
};
