import { readFile, writeFile } from 'fs'; // Utilisation d'import
const filePath = './data/Players.json'; // Chemin corrigé

readFile(filePath, 'utf8', (err, data) => {
  if (err) throw err;

  const jsonData = JSON.parse(data);
  jsonData.players.sort((a, b) => a.teamId - b.teamId);

  writeFile(filePath, JSON.stringify(jsonData, null, 2), 'utf8', (err) => {
    if (err) throw err;
    console.log('Les joueurs ont été triés par teamId.');
  });
});