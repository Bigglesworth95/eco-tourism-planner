const { Pool, types } = require('pg');
const config = require('./config.json')

// Override the default parsing for BIGINT (PostgreSQL type ID 20)
types.setTypeParser(20, val => parseInt(val, 10)); //DO NOT DELETE THIS

// Create PostgreSQL connection using database credentials provided in config.json
// Do not edit. If the connection fails, make sure to check that config.json is filled out correctly
const connection = new Pool({
  host: config.rds_host,
  user: config.rds_user,
  password: config.rds_password,
  port: config.rds_port,
  database: config.rds_db,
  ssl: {
    rejectUnauthorized: false,
  },
});
connection.connect((err) => err && console.log(err));

// Route 1: GET /author/:type
const author = async function(req, res) {
  const name = 'Abby Gosselin, Aram LaVan, Dan Araujo';

  if (req.params.type === 'name') {
    res.json({ data: name });
  } else {
    res.status(400).json({});
  }
}


// Route 2: GET /parksAndRestaurants
/**
 * Purpose: 
 * help users explore restaurant options near a given park  
 * @param {string|number} [req.query.minRestaurantRating] user input min rest rating threshold
 * @param {string} [req.query.parkname] user input name of the park
 * @param {string|number} [req.query.userlimit] user input on number of results to receive
 * @param {string|number} [req.quer.usermiles] user input on distance radius to search for restaurants
 * @returns the restaurant data for all restaurants within a certain radius of a park
 */
const parksAndRestaurants = async function(req, res) {
  //user inputs
  const minRestaurantRating = parseFloat(req.query.minRestaurantRating) || 4.5;
  const parkName = (req.query.parkName);
  const userLimit = parseInt(req.query.userLimit) || 20;
  const userOrderInput = (req.query.userOrderInput);
  const userMiles = (req.query.userMiles) || 50;

  const columnTranslation = {
    'rating':'r.rating',
    'distance': 'distance_miles'
    }

  /*
    distance formula found online to translate coordinates to miles
    1.5 degrees approximates to 100 miles
  */
  connection.query(`
    SELECT Title, Address, City, Category, Rating, ROUND(3959 * acos(
        cos(radians(p.latitude)) * cos(radians(r.latitude)) * cos(radians(r.longitude)
        - radians(p.longitude)) + sin(radians(p.latitude)) * sin(radians(r.latitude)
    ))::numeric, 2) AS distance_miles
    FROM Restaurants r
    JOIN Parks p on r.statecode = p.statecode
    WHERE r.rating >= $3
      AND p.parkname = $1
      AND r.latitude BETWEEN (p.latitude - 1.5) AND (p.latitude +1.5)
      AND r.longitude BETWEEN (p.longitude - 1.5) AND (p.longitude +1.5)
      AND (3959 * acos(
         cos(radians(p.latitude)) * cos(radians(r.latitude)) * cos(radians(r.longitude) - radians(p.longitude)) +
         sin(radians(p.latitude)) * sin(radians(r.latitude))
      )) <= $4
    LIMIT $2;
  `, [parkName, userLimit, minRestaurantRating, userMiles],(err, data) => {
    if (err) {
      console.log(err);
      res.json({});
    } else {
      res.json(data.rows);
    }
  });
}

// Route 3: GET /parksBySpecies
/**
 * Purpose: help users determine where to go to find a given species they are interested in viewing
 * @param {string} [rreq.query.userSpeciesName] the species the user is looking for (common name)
 * @param {string|number} [req.query.userLimit] user input number of results to receive
 * @returns a list of the parks that have a certain species and the presence of a species at the park
 */
const parksBySpecies = async function(req, res) {
  //user input
  const userSpeciesName = (req.query.userSpeciesName);
  const userLimit = parseInt(req.query.userLimit) || 20;

  connection.query(`
    SELECT p.Parkname, p.statecode, p.Acres, 
    COALESCE(NULLIF(TRIM(si.abundance), ''), 'N/A') as abundance,
    COALESCE(NULLIF(TRIM(si.seasonality), ''), 'N/A') as seasonality
    FROM parks p
    JOIN speciesInstances si
    ON p.parkname = si.parkname
    JOIN speciesName sn 
    ON si.scientificname = sn.scientificname
    WHERE sn.commonName = $1
      AND sn.commonName IS NOT NULL
      AND sn.commonName != ''
    ORDER BY p.parkName
    LIMIT $2;
  `, [userSpeciesName,userLimit],(err, data) => {
    if (err) {
      console.log(err);
      res.json({});
    } else {
      res.json(data.rows);
    }
  });
}

// Route 4: GET /restaurantStatsForAPark
/**
 * Purpose: help users get a high level idea of the restaurant scene near a given park
 * @param {string} [req.query.parkName] user input park name
 * @param {string|number} [req.query.userMiles] distance to search around the park for restaurants
 * @returns the average rating of and number of restaurants within a certain distance of a given park
 */
const restaurantStatsForAPark = async function(req, res) {
  const parkName = (req.query.parkName);
  const userMiles = parseFloat(req.query.userMiles) || 100;

  /*
   * Ranked restaurants is used to isolate restaurants within a certain radius of the park 
     uses a different distance formula 
   */
  connection.query(`
    with ranked_restaurants AS(
    SELECT p.parkname, p.statecode, p.acres, r.rating, r.address,
          (3959 * acos(
            cos(radians(p.latitude)) * cos(radians(r.latitude)) * cos(radians(r.longitude) - radians(p.longitude)) +
            sin(radians(p.latitude)) * sin(radians(r.latitude))
        )) as distance_miles
    FROM parks p
    JOIN restaurants r ON p.statecode = r.statecode
    WHERE
    r.latitude BETWEEN (p.latitude - $1/69.0) AND (p.latitude + $1/69.0)
    AND r.longitude BETWEEN (p.longitude - $1/69.0) AND (p.longitude + $1/69.0)
    )
    SELECT parkname, statecode, acres, ROUND(AVG(rating::numeric), 2) as avg_restaurant_rating, COUNT(address) as number_of_restaurants
    FROM ranked_restaurants rr
    WHERE distance_miles <= $1
    AND rr.parkname = $2
    GROUP BY parkname, statecode, acres;
  `, [userMiles, parkName],(err, data) => {
    if (err) {
      console.log(err);
      res.json({});
    } else {
      res.json(data.rows);
    }
  });
}

// Route 5: GET /bestParksAllData
/**
 * Purpose: help users identify parks that fit all of their preferences regarding weather, restaurants, and biodiversity 
 * @param {string|number} [req.query.userMonthMin] bottom threshold for range of months to search for a park to visit
 * @param {string|number} [req.query.userMonthMax] upper threshold for range of months to search for a park to visit
 * @param {string} [req.query.DesiredTypeOfLife] the category of life (e.g.) birds that you want to see at the park
 * @param {string|number} [req.query.userMiles] the max threshold distance to search for restaurants around a park
 * @param {string|number} [req.query.userTempMin] the minimum acceptable temperature during the selected months
 * @param {string|number} [req.query.userTempMax] the max acceptable temp during the selected months
 * @param {string|number} [req.query.minRestaurantRating] the min acceptable average restaurant rating
 * @param {string|number} [req.query.userLimit] number of results to receive
 * @returns a list of parks that fit users specs on weather during a time of year, minimum restaurant rating in a certain area near the park, along with info about
            the diveristy of a category of life found at that park
 */
const bestParksAllData = async function(req, res) {
  //user inputs
  const userMonthMin = parseInt(req.query.userMonthMin) || 1;
  const userMonthMax = parseInt(req.query.userMonthMax) || 12;
  const DesiredTypeOfLife = (req.query.DesiredTypeOfLife);
  const userMiles = parseFloat(req.query.userMiles) || 100;
  const userTempMin = parseFloat(req.query.userTempMin) || 0;
  const userTempMax = parseFloat(req.query.userTempMax) || 200;
  const minRestaurantRating = parseFloat(req.query.minRestaurantRating) || 4;
  const userLimit = parseInt(req.query.userLimit) || 20;


  /**
   * Query explanation: 
   * seasonal state weather: gets the avgerage temp for a state between user input months
   * detailed parks: counts the number of species at each level of abundance for each park
   * ranked restaurants: builds on detailed parks, making dupes of each park for each restaurant in the search radius w/ the restaurant's rating
   * final query: averages out the restaurant ratings and returns the relevant info build thru each cte
   */
  connection.query(`
    with seasonalStateWeather as (
    SELECT statename, AVG(AvgTemp) as seasonal_avg
    FROM weather
    WHERE month >= $1
    AND month <= $2
    GROUP BY StateName
  ),
  detailedParks as (
    SELECT p.parkname, statecode, acres, latitude, longitude, COUNT(si.scientificname) as number_of_species,
    SUM(CASE WHEN abundance = 'Abundant' THEN 1 ELSE 0 END) AS abundant_count,
    SUM(CASE WHEN abundance = 'Common' THEN 1 ELSE 0 END) AS common_count,
    SUM(CASE WHEN abundance = 'Rare' THEN 1 ELSE 0 END) AS rare_count,
    SUM(CASE WHEN abundance = 'Occasional' THEN 1 ELSE 0 END) as occasional_count,
    SUM(CASE WHEN abundance = 'Uncommon' THEN 1 ELSE 0 END) AS uncommon_count,
    SUM(CASE WHEN abundance = 'Unknown' OR abundance IS NULL THEN 1 ELSE 0 END) AS unknown_count
    FROM parks p
    JOIN speciesInstances si
    ON p.parkname = si.parkname
    JOIN species s
    ON si.scientificName = s.scientificName
    WHERE s.Category = $3
    GROUP BY p.parkname, statecode, acres, latitude, longitude
  ),
  ranked_restaurants AS(
    SELECT dp.parkname, dp.statecode, dp.acres, r.rating, dp.number_of_species, dp.abundant_count, dp.common_count, dp.rare_count, dp.occasional_count, dp.uncommon_count, dp.unknown_count,
          (3959 * acos(
            cos(radians(dp.latitude)) * cos(radians(r.latitude)) * cos(radians(r.longitude) - radians(dp.longitude)) +
            sin(radians(dp.latitude)) * sin(radians(r.latitude))
        )) as distance_miles
  FROM detailedParks dp
  JOIN restaurants r ON dp.statecode = r.statecode
  WHERE
    r.latitude BETWEEN (dp.latitude - $4/69.0) AND (dp.latitude + $4/69.0)
    AND r.longitude BETWEEN (dp.longitude - $4/69.0) AND (dp.longitude + $4/69.0)
  )
  SELECT rr.parkname, rr.statecode, AVG(rr.rating) as avg_restaurant_rating, rr.number_of_species, rr.abundant_count, rr.common_count, rr.rare_count, rr.occasional_count, rr.uncommon_count, rr.unknown_count
  FROM ranked_restaurants rr
  JOIN stateCodes sc
  ON rr.stateCode = sc.statecode
  JOIN seasonalStateWeather w
  ON sc.statename = w.statename
  WHERE rr.distance_miles <= $4
  AND seasonal_avg >= $5
  AND seasonal_avg <= $6
  GROUP BY rr.parkname, rr.statecode, rr.number_of_species, rr.abundant_count, rr.common_count, rr.rare_count, rr.occasional_count, rr.uncommon_count, rr.unknown_count
  HAVING AVG(rr.rating) >= $7
  ORDER BY rr.number_of_species DESC, avg_restaurant_rating DESC
  LIMIT $8;
  `, [userMonthMin,userMonthMax,DesiredTypeOfLife,userMiles,userTempMin,userTempMax,minRestaurantRating,userLimit],(err, data) => {
    if (err) {
      console.log(err);
      res.json({});
    } else {
      res.json(data.rows);
    }
  });
}

//Route 6: GET /speciesByPark
/**
 * Purpose: shows a user the different species they might encounter at a given park
 * @param {string} [req.query.parkName] the park the user wants to examine
 * @param {string} [req.query.categoryOfLife] the category of life (e.g. birds) the user wants to examine at the park
 * @returns a list of species in a given category that can be found at a given park 
 */
const speciesByPark = async function(req, res) {
  const parkName = (req.query.parkName);
  const categoryOfLife = (req.query.categoryOfLife);
  console.log({parkName, categoryOfLife})

  connection.query(`
    SELECT COALESCE(NULLIF(TRIM(n.commonname), ''), 'N/A') as commonname,
    s.scientificname, 
    COALESCE(NULLIF(TRIM(i.abundance), ''), 'N/A') as abundance
    FROM speciesinstances i 
    JOIN species s ON i.scientificname = s.scientificname
    JOIN speciesname n ON i.scientificname = n.scientificname
    WHERE i.parkname = $1
    AND category = $2
    ORDER BY CASE i.abundance
      WHEN 'Common' THEN 1
      WHEN 'Uncommon' THEN 2
      WHEN 'Occasional' THEN 3
      WHEN 'Rare' THEN 4
      WHEN 'unknown' THEN 5
      ELSE 6
    END ASC, 
    n.commonname; 
  `, [parkName, categoryOfLife],(err, data) => {
    if (err) {
      console.log(err);
      res.json({});
    } else {
      res.json(data.rows);
    }
  });
}


// Route 7: GET /nonChainRestaurants
//cache map 
const nonChainRestaurantsCache = new Map(); 
/**
 * Purpose: display the unique, local (non-chain) restaurants w/in 100 mi (approx) of a park
 * @param {string} [req.query.parkName] use park to find restaurants near
 * @returns non chain restaurants w/in 100 mi of a park & their info 
 */
const nonChainRestaurants = async function(req, res) {
  const parkName = (req.query.parkName);
  if(nonChainRestaurantsCache.has(parkName)) {
    return res.json(nonChainRestaurantsCache.get(parkName));  
  }

  //uses EXISTS subquery to verify no other restaurant exists with the same name
  connection.query(`
    SELECT Title, Address, City, Category, Rating,
    (3959 * acos(cos(radians(p.latitude)) * cos(radians(r.latitude)) * cos(radians(r.longitude) - radians(p.longitude)) + sin(radians(p.latitude)) * sin(radians(r.latitude)
    ))) AS distance_miles
    FROM restaurants r JOIN parks p on r.statecode = p.statecode
    AND p.parkname = $1
    AND r.latitude BETWEEN (p.latitude - 1.5) AND (p.latitude + 1.5)
    AND r.longitude BETWEEN (p.longitude - 1.5) AND (p.longitude +1.5)
    AND NOT EXISTS (
      SELECT 1
      FROM restaurants r2
      WHERE r2.title = r.title
      AND r2.address != r.address
    )
    ORDER BY distance_miles LIMIT 20;

  `, [parkName],(err, data) => {
    if (err) {
      console.log(err);
      res.json({});
    } else {
      nonChainRestaurantsCache.set(parkname, data.rows); 
      res.json(data.rows);
    }
  });
}

// Route 8: GET /endangeredSpecies
// uses a cache
const endangeredSpeciesCache = new Map(); 
/**
 * Purpose: give users ideas of places to visit by letting them browse rare species and where they can be found
 * @returns a list of endangered and threatened species + where they can be found
 * uses a cache
 */
const endangeredSpecies = async function(req, res) {
  const cache = 1; 
  if(endangeredSpeciesCache.has(cache)) {
    return res.json(nonChainRestaurantsCache.get(cache));  
  }
  connection.query(`
    SELECT p.ParkName, p.StateCode, s.ScientificName, 
    COALESCE(NULLIF(TRIM(s.ConservationStatus), ''), 'N/A') as conservationStatus, 
    COALESCE(NULLIF(TRIM(si.Abundance), ''), 'N/A') as abundance,
    COALESCE(NULLIF(TRIM(si.Seasonality), ''), 'N/A') as seasonality
    FROM Parks p JOIN SpeciesInstances si
    ON p.ParkName = si.ParkName
    JOIN Species s
    ON si.ScientificName = s.ScientificName
    WHERE s.ConservationStatus IN ('Endangered', 'Threatened')
    AND si.Abundance IN ('Common', 'Abundant', 'Native') AND si.Occurrence = 'Present'
    ORDER BY p.ParkName, s.ConservationStatus;
  `,
  (err, data) => {
    if (err) {
      console.log(err);
      res.json({});
    } else {
      endangeredSpeciesCache.set(cache, data.rows); 
      res.json(data.rows);
    }
  });
}

//Route 9: GET /hiddenGems
const hiddenGemsCache = new Map(); 
/**
 * Purpose: give users ideas of places to visit by showing them parks that are highly rated without the crowds
 * @returns a list of parks with above average ratings and below average attendance
 */
const hiddenGems = async function(req, res) {
  const cache = 1; 
  if(hiddenGemsCache.has(cache)) {
    return res.json(hiddenGemsCache.get(cache));  
  }
  connection.query(`
    WITH parkStats AS (
    SELECT ParkVisited, ROUND(AVG(Rating):: numeric, 2) as avgRating, COUNT(*) as totalVisits
    FROM UserVisits GROUP BY ParkVisited)

    SELECT p.parkName, p.StateCode, p.Acres, s.avgRating, s.totalVisits
    FROM Parks p JOIN parkStats s ON p.ParkName = s.ParkVisited
    WHERE s.totalVisits <= (select avg(totalVisits) from parkStats)
    AND s.avgRating >= (select avg(avgRating) from parkStats)
    ORDER BY s.avgRating;
  `,(err, data) => {
    if (err) {
      console.log(err);
      res.json({});
    } else {
      hiddenGemsCache.set(cache, data.rows); 
      res.json(data.rows);
    }
  });
}

//Route 10: GET /popularPicks
//picks = parks, restaurants, species
const ppicksCache = new Map(); 
/**
 * Purose: help users plan their trips by showing the the favorite restaurants and species of each park 
 * @returns a list of parks and associated info include the favorite species/restaurant of each
 */
const popularPicks = async function(req, res) {
  const cache = 1; 
    if(ppicksCache.has(cache)) {
    return res.json(ppicksCache.get(cache));  
  }
  //mode...: ordered set aggregate function that finds the most freq value in the group 
  //used here to determine the most favorited species/restaurant
  connection.query(`
    WITH parkStats AS (
    SELECT 
      ParkVisited, ROUND(AVG(Rating):: numeric, 2) as avgRating, COUNT(*) as totalVisits,
      MODE() WITHIN GROUP (ORDER BY favoriteSpecies) AS favoriteSpecies,
      COUNT(DISTINCT favoriteSpecies) AS totalSpeciesFavorites, 
      MODE() WITHIN GROUP (ORDER BY favoriteRestaurant) AS favoriteRestaurant, 
      COUNT(DISTINCT favoriteRestaurant) AS totalRestaurantFavorites
    FROM UserVisits GROUP BY ParkVisited)

    SELECT p.parkName, p.StateCode, p.Acres, s.avgRating, s.totalVisits, s.favoriteSpecies, 
      s.totalSpeciesFavorites, s.favoriteRestaurant, s.totalRestaurantFavorites
    FROM Parks p JOIN parkStats s ON p.ParkName = s.ParkVisited
    WHERE s.avgRating >= (select avg(avgRating) from parkStats)
    ORDER BY s.avgRating;
  `,(err, data) => {
    if (err) {
      console.log(err);
      res.json({});
    } else {
      res.json(data.rows);
      ppicksCache.set(cache, data.rows); 
    }
  });
}
  // Route 11: GET /park/:parkName
  /**
   * Purpose: provide all the info for a park
   * @returns a list of park names & their associated info
   */
const park = async function(req, res) {
  connection.query(`
    SELECT *
    FROM Parks
    WHERE parkname = '${req.params.parkName}'  
    `, (err, data) => {
    if (err) {
      console.log(err);
      res.json({});
    } else {
      res.json(data.rows[0]);
    }
  });
}

  // Route 12: POST /addVisit
  /**
   * Purpose: encourage user interaction; collect additional data for future improvements
* @param {string} req.body.userName Username of the visitor.
 * @param {string} req.body.date Date of the visit.
 * @param {string} req.body.parkVisited Name of the visited park.
 * @param {string} [req.body.favoriteSpecies] Optional favorite species spotted.
 * @param {string} [req.body.favoriteRestaurant] Optional favorite nearby restaurant.
 * @param {string} [req.body.favoriteRestaurantAddress] Address of the favorite restaurant.
 * @param {number|string} [req.body.temperature] Temperature during the visit.
 * @param {number|string} req.body.rating User rating for the visit.
 * @param {string} [req.body.comment] Additional feedback or comments.
*/
const addVisit = async function(req,res){
  const userName = req.body.userName;
  const date = req.body.date;
  const parkVisited = req.body.parkVisited;
  const favoriteSpecies = req.body.favoriteSpecies;
  const favoriteRestaurant = req.body.favoriteRestaurant;
  const favoriteRestaurantAddress = req.body.favoriteRestaurantAddress;
  const temperature = req.body.temperature;
  const rating = req.body.rating;
  const comment = req.body.comment;
  connection.query(
    `INSERT INTO UserVisits 
    (UserName, Date, ParkVisited, FavoriteSpecies, FavoriteRestaurant,
    FavoriteRestaurantAddress, Temperature, Rating, Comment)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) 
     RETURNING *;`,
     [userName,date,parkVisited,favoriteSpecies,favoriteRestaurant,favoriteRestaurantAddress,temperature,rating,comment],
     (err,data) => {
      if (err){
        console.log(err);
        res.json({}) 
      } else {
        res.json(data.rows[0])
      }
     });
}

// Route 13: GET /parksList
/**
 * Purpose: used for park autocomplete/drop down menu
 * @returns a list of park names
 */
const parksList = async function(req, res) {
  connection.query(`
    SELECT parkname
    FROM Parks
    ORDER BY parkname
  `, (err, data) => {
    if (err) {
      console.log(err);
      res.json({});
    } else {
      res.json(data.rows);
    }
  });
}

//Route 14: GET /speciesAutocomplete
/**
 * Purpose: enables species autocomplete by commonname
 * @param {string} [req.query.searchString] user keystrokes to get a species
 * @returns a list of species that match the present input
 */
const speciesAutocomplete = async function(req, res) {
  //extract the user input string for species search from url
  const searchString = req.query.searchString; 
  if (!searchString || searchString.trim().length < 1) {
    return res.json([]);
  }

  //prep the name for access in the sql query below
  //matches all species that feature a consecutive series of letters
  const partialName = '%' + searchString.trim() + '%';

  //ilike to prevent case sensitivity
  connection.query(`
    SELECT DISTINCT commonname
    FROM speciesname
    WHERE commonname ILIKE $1
      AND commonname IS NOT NULL
      AND commonname != ''
    ORDER BY commonname ASC
    LIMIT 10
    `, [partialName], (err, data) => {
      if(err) {
        console.log(err); 
        res.json([]); 
      } else {
        //prep output for node autocomplete
        const suggestions = data.rows.map(row=> row.commonname); 
        res.json(suggestions);//send data back
      }
    })
}

// Route: 15 GET /parkMonthlyTemps
/**
 * Purpose: help users decide where to visit by providing monthly temps for a park 
 * @param {string} [req.query.parkName] 
 * @returns the average temperature of a park based on state for a given park
 */
const parkMonthlyTemps = async function(req, res) {
  const parkName = req.query.parkName;

  if (!parkName) {
    return res.status(400).json({ error: "parkName query parameter is required" });
  }

  connection.query(
    `
    WITH parkState AS (
      SELECT sc.statename
      FROM Parks p
      JOIN StateCodes sc
      ON p.statecode = sc.statecode
      WHERE p.parkname = $1
    )
    SELECT w.month, AVG(w.avgtemp) AS avg_temp
    FROM Weather w
    JOIN parkState ps
    ON w.statename = ps.statename
    GROUP BY w.month
    ORDER BY w.month;
    `,
    [parkName],
    (err, data) => {
      if (err) {
        console.log(err);
        res.json({});
      } else {
        res.json(data.rows);
      }
    }
  );
};

// Route: 16 GET /randomSpecies
/**
 * Purpose: intended to provide an interactive component to the app
 * @param {string} [req.query.parkName] user input park name
 * @returns a the names of a random species found at a given park
 */
const randomSpecies = async function(req, res) {
  const parkName = req.query.parkName;

  connection.query(
    `
    SELECT si.parkname,
           si.scientificname,
           sn.commonname
    FROM speciesInstances si
    JOIN speciesName sn
      ON si.scientificname = sn.scientificname
    WHERE si.parkname = $1
    ORDER BY RANDOM()
    LIMIT 1;
    `,
    [parkName],
    (err, data) => {
      if (err) {
        console.log(err);
        res.json({});
      } else {
        res.json(data.rows[0] || {});
      }
    }
  );
};

// Route 17: GET /bestState
/**
 * Purpose: help users determine where to visit by state using their stated preferences
 * @param {string|number} [req.query.userMonthMin] min month range for search
 * @param {string|number} [req.query.userMonthMax] max month range for search
 * @param {string|number} [req.query.userMiles] max distance for restaurant consideration
 * @param {string|number} [req.query.userTempMin] min acceptable temperature for a time period
 * @param {string|number} [req.query.userTempMax] max acceptable temp for a time period
 * @param {string|number} [req.query.minRestaurantRating] min acceptable average restaurant rating
 * @param {string|number} [req.query.userLimit] limit number of results
 * @returns a list providing a state, the number of its parks, its total park acreage, and its average restaurant rating
 */
const bestState = async function(req, res) {
  const userMonthMin = parseInt(req.query.userMonthMin) || 1;
  const userMonthMax = parseInt(req.query.userMonthMax) || 12;
  const userMiles = parseFloat(req.query.userMiles) || 100;
  const userTempMin = parseFloat(req.query.userTempMin) || 0;
  const userTempMax = parseFloat(req.query.userTempMax) || 200;
  const minRestaurantRating = parseFloat(req.query.minRestaurantRating) || 4;
  const userLimit = parseInt(req.query.userLimit) || 20;

  /**
   * Query explanation: 
   * seasonal state weather: collects average temp for each state during the user determined time interval
   * ranked restaurants: for each park, collects all restaurants within approx 100 mi
   * final query: uses the ctes to get the states and their aggregated park/restaurant info
   */
  connection.query(`
    with seasonalStateWeather as (
    SELECT statename, AVG(AvgTemp) as seasonal_avg
    FROM weather
    WHERE month >= $1
    AND month <= $2
    GROUP BY StateName
  ),
  ranked_restaurants AS(
    SELECT p.parkname, p.statecode, p.acres, r.rating,
          (3959 * acos(
            cos(radians(p.latitude)) * cos(radians(r.latitude)) * cos(radians(r.longitude) - radians(p.longitude)) +
            sin(radians(p.latitude)) * sin(radians(r.latitude))
        )) as distance_miles
  FROM parks p
  JOIN restaurants r ON p.statecode = r.statecode
  WHERE
    r.latitude BETWEEN (p.latitude - $3/69.0) AND (p.latitude + $3/69.0)
    AND r.longitude BETWEEN (p.longitude - $3/69.0) AND (p.longitude + $3/69.0)
  )
  SELECT rr.statecode, COUNT(DISTINCT rr.parkname) as num_parks, SUM(rr.acres) as total_acres, AVG(rr.rating) as avg_restaurant_rating
  FROM ranked_restaurants rr
  JOIN stateCodes sc
  ON rr.statecode = sc.statecode
  JOIN seasonalStateWeather w
  ON sc.statename = w.statename
  WHERE rr.distance_miles <= $3
  AND seasonal_avg >= $4
  AND seasonal_avg <= $5
  GROUP BY rr.statecode
  HAVING AVG(rr.rating) >= $6
  ORDER BY avg_restaurant_rating DESC
  LIMIT 1;

  `, [userMonthMin,userMonthMax,userMiles,userTempMin,userTempMax,minRestaurantRating],(err, data) => {
    if (err) {
      console.log(err);
      res.json({});
    } else {
      res.json(data.rows);
    }
  });
};

//Route 18: GET /favoriteSpeciesAutocomplete
/**
 * Purpose: enable autocomplete by scientific name to ensure accurate species posts
 * @param {string} [req.query.searchString] capture user input for a species
 * @returns a list of matching species
 */
const favoriteSpeciesAutocomplete = async function(req, res) {
  //extract the user input string for species search from url
  const searchString = req.query.searchString; 
  if (!searchString || searchString.trim().length < 1) {
    return res.json([]);
  }

  //prep the name for access in the sql query below
  //use % before and after the string to get all possible matches
  const partialName = '%' + searchString.trim() + '%';
  //use ilike to prevent case sensitivity
  connection.query(`
    SELECT DISTINCT scientificname
    FROM speciesname
    WHERE scientificname ILIKE $1
      AND scientificname IS NOT NULL
      AND scientificname != ''
    ORDER BY scientificname ASC
    LIMIT 10
    `, [partialName], (err, data) => {
      if(err) {
        console.log(err); 
        res.json([]); 
      } else {
        //prep output for node autocomplete
        const suggestions = data.rows.map(row=> row.scientificname); 
        res.json(suggestions);//send data back
      }
    })
}

// Route 18: GET /restaurantAutocomplete
/**
 * Purpose: provide a list of restaurants w/in 100 mi of a given park
 * @param {string} [req.query.searchString] capture user input on a restaurant
 * @param {string} [req.query.parkname] user input on a park
 * @returns a list of matching restaurants
 */
const restaurantAutocomplete = async function(req, res) {
  //user user input park to determine restaurant possibilities
  const searchString = req.query.searchString;
  if (!searchString || searchString.trim().length < 1) {
    return res.json([]);
  }
  const partialName = '%'+ searchString.trim() + '%';
  const parkname = req.query.parkname; 

  connection.query(`
    SELECT DISTINCT r.title
    FROM restaurants r
    JOIN parks p ON p.parkname = $2
    WHERE title ILIKE $1
      AND title IS NOT NULL
      AND title != ''
      AND r.latitude BETWEEN(p.latitude - 1.5) AND (p.latitude +1.5)
      AND r.longitude BETWEEN(p.longitude - 1.5) AND (p.longitude +1.5)
    ORDER BY title ASC
    LIMIT 10
  `, [partialName, parkname], (err, data) => {
    if (err) {
      console.log(err);
      res.json([]);
    } else {
      const suggestions = data.rows.map(row => row.title);
      res.json(suggestions);
    }
  });
};

// Route: 19 GET /addressAutocomplete
/**
 * Purpose: determine the address of a given restaurant
 * @param {string} [req.query.restaurantTitle] user input restaurant
 * @param {string} [req.query.parkname] user input park
 * @returns the matching restaurant address for a given restaurant
 */
const addressAutocomplete = async function (req, res) {
  //use prior input restaurant & park to determine restaurant addr
  const restaurantTitle = req.query.restaurantTitle;
  if (!restaurantTitle || restaurantTitle.trim() === "") {
    return res.json([]); 
  }
  const parkname = req.query.parkname; 

  connection.query(
    `
      SELECT DISTINCT address
      FROM restaurants r
      JOIN parks p ON p.parkname = $2
      WHERE title = $1
        AND address IS NOT NULL
        AND address != ''
        AND r.latitude BETWEEN(p.latitude - 1.5) AND (p.latitude +1.5)
        AND r.longitude BETWEEN(p.longitude - 1.5) AND (p.longitude +1.5)
        AND r.statecode = p.statecode
      ORDER BY address ASC; 
    `,
    [restaurantTitle, parkname],
    (err, data) => {
      if (err) {
        console.error(err);
        return res.json([]);
      }

      const suggestions = data.rows.map(row => row.address);
      res.json(suggestions);
    }
  );
};




module.exports = {
  author,
  parksAndRestaurants,
  parksBySpecies,
  restaurantStatsForAPark,
  bestParksAllData,
  speciesByPark,
  nonChainRestaurants,
  endangeredSpecies,
  hiddenGems,
  popularPicks,
  park,
  addVisit,
  parksList,
  speciesAutocomplete,
  parkMonthlyTemps,
  randomSpecies,
  bestState,
  favoriteSpeciesAutocomplete,
  restaurantAutocomplete,
  addressAutocomplete
}

