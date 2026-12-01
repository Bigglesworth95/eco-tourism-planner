const express = require('express');
const cors = require('cors');
const config = require('./config');
const routes = require('./routes');

const app = express();
app.use(cors({
  origin: '*',
}));
app.use(express.json());
// We use express to define our various API endpoints and
// provide their handlers that we implemented in routes.js
app.get('/author/:type', routes.author);
//app.get('/parksAndWeather', routes.parksAndWeather);
app.get('/parksAndRestaurants', routes.parksAndRestaurants);
app.get('/parksBySpecies', routes.parksBySpecies);
app.get('/restaurantStatsForAPark', routes.restaurantStatsForAPark);
app.get('/bestState', routes.bestState);
app.get('/bestParksAllData', routes.bestParksAllData);
app.get('/speciesByPark', routes.speciesByPark);
app.get('/nonChainRestaurants', routes.nonChainRestaurants);
app.get('/endangeredSpecies', routes.endangeredSpecies);
app.get('/hiddenGems', routes.hiddenGems);
app.get('/popularPicks', routes.popularPicks);
app.get('/park/:parkName', routes.park);
app.post('/addVisit', routes.addVisit);
app.get('/parksList', routes.parksList);
app.get('/speciesAutocomplete', routes.speciesAutocomplete);
app.get('/favoriteSpeciesAutocomplete', routes.favoriteSpeciesAutocomplete);
app.get("/parkMonthlyTemps", routes.parkMonthlyTemps);
app.get("/randomSpecies", routes.randomSpecies);
app.get("/restaurantAutocomplete", routes.restaurantAutocomplete);
app.get("/addressAutocomplete", routes.addressAutocomplete);


app.listen(config.server_port, () => {
  console.log(`Server running at http://${config.server_host}:${config.server_port}/`)
});

module.exports = app;
