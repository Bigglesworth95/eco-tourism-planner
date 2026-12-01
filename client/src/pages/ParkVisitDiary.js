import { useEffect, useState } from 'react';
import { Button, Checkbox, Container, FormControl, FormControlLabel, Grid, Link, MenuItem, Select, Slider, TextField, Autocomplete, InputLabel, Rating, FormLabel } from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';

const config = require('../config.json');

export default function ParkVisitDiary() {

  //state hoooks: 
  //universal hooks
  const [appAuthor, setAppAuthor] = useState('');
  const [pageSize, setPageSize] = useState(10);
  //routes
  const [hiddenGems, setHiddenGems] = useState([]);
  const [popularPicks, setPopularPicks] = useState([]);
  const [parkList, setParkList] = useState([]); //list of parks for autocomplete component
  //user inputs
  const [userName, setUserName] = useState(''); 
  const [date, setDate] = useState(null);
  const [parkVisited, setParkVisited] = useState('');
  const [favoriteSpecies, setFavoriteSpecies] = useState(''); 
  const [favoriteRestaurant, setFavoriteRestaurant] = useState(''); 
  const [favoriteRestaurantAddress, setFavoriteRestaurantAddress]= useState('');
  const [temperature, setTemperature] = useState(null); 
  const [rating, setRating]  = useState(''); 
  const [comment, setComment] = useState('');
  //autocomplete inputs
  const [speciesInput, setSpeciesInput] = useState(""); 
  const [speciesOptions, setSpeciesOptions] = useState([]);
  const [restaurantTitleInput, setRestaurantTitleInput] = useState(null); 
  const [restaurantTitleOptions, setRestaurantTitleOptions] = useState([]);
  const [restaurantAddressInput, setRestaurantAddressInput] = useState(null); 
  const [addressOptions, setAddressOptions] = useState([]);

//start effects that boot at load time
  useEffect(() => {
    fetch(`http://${config.server_host}:${config.server_port}/author/name`)
      .then(res => res.json())
      .then(resJson => setAppAuthor(resJson));

      //fetch list of parks for park autocomplete component
      fetch(`http://${config.server_host}:${config.server_port}/parksList`)
      .then(res => res.json())
      .then(resJson => {
        const parks = resJson.map(park => park.parkname);
        setParkList(parks); 
      })
      .catch(err => console.error("Failed to load park list:", err)); 

    //fetch hidden gems
    fetch(`http://${config.server_host}:${config.server_port}/hiddenGems/`)
      .then(res => res.json())
      .then(resJson => {
        const hgParks = resJson.map((park) => ({id: park.parkname, ...park}));
        setHiddenGems(hgParks); 
      }); 

      //fetch popular picks
    fetch(`http://${config.server_host}:${config.server_port}/popularPicks`)
      .then(res => res.json())
      .then(resJson => {
        const ppParks = resJson.map((park) => ({id: park.parkname, ...park})); 
        setPopularPicks(ppParks); 
      })
  }, []);

  //use effect just for search bar for species
  useEffect(()=> {
      //species autocomplete component start
      if(!speciesInput || speciesInput.trim().length < 1){
        setSpeciesOptions([]); //update user species typing option
        setFavoriteSpecies(null);   // fixes error
        return; 
      }

      //timer to prevent too many requests; update query every 300ms
      const timer = setTimeout(() => {
        fetch(`http://${config.server_host}:${config.server_port}/favoriteSpeciesAutocomplete?searchString=${speciesInput}`)
          .then((res) => res.json())//get the response from db & put to json
          .then((data) => {//put species from db into mui renderable state
            setSpeciesOptions(data);  //update species options 
          })
        .catch((err) => {
          console.error("Autocomplete error:", err); 
        })
      }, 300)

    return() => clearTimeout(timer);
  }, [speciesInput]); 

    //use effect just for search bar for restaurant title
    useEffect(()=> {
      //restaurant autocomplete component start
      if(!restaurantTitleInput || restaurantTitleInput.trim().length < 1){
        setRestaurantTitleOptions([]); //update user restaurant title typing option
        setFavoriteRestaurant(null);   // fixes error
        return; 
      }

      //timer to prevent too many requests; update query every 300ms
      const timer = setTimeout(() => {
        fetch(`http://${config.server_host}:${config.server_port}/restaurantAutocomplete?searchString=${restaurantTitleInput}&parkname=${parkVisited}`)
          .then((res) => res.json())//get the response from db & put to json
          .then((data) => {//put restaurant from db into mui renderable state
            setRestaurantTitleOptions(data);  //update restaurant title options 
          })
        .catch((err) => {
          console.error("Autocomplete error:", err); 
        })
      }, 300)

    return() => clearTimeout(timer);
  }, [restaurantTitleInput]); 

  //gets the list of restaurant options when typing a restaurant name
const handleRestaurantSelect = async (restaurantTitle) => {
  if (!restaurantTitle) {
    setAddressOptions([]); //empty list of restaurants w/ no input
    return;
  }
  //send the park and restaurant to the back end 
  const res = await fetch(`http://${config.server_host}:${config.server_port}/addressAutocomplete?restaurantTitle=${restaurantTitle}&parkname=${parkVisited}`);
  const addresses = await res.json();
  //return address options
  setAddressOptions(addresses);
};
/*
This page allows users to document their own trips:
including: the park visited, 
           favorite restaurant, 
           favorite sighted animal; 
           browse other users’ trips.
Relevant Routes: 
  1) Route 11: hidden gems
  2) route 12: popular picks
  3) route 14: add visit (post)
*/
  //post request for for add visit
  const handleAddVisit = () =>{
    fetch(`http://${config.server_host}:${config.server_port}/addvisit`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      }, 
      body: JSON.stringify({
        userName, 
        date,
        parkVisited,
        favoriteSpecies, 
        favoriteRestaurant,
        favoriteRestaurantAddress,
        temperature,
        rating: parseInt(rating),
        comment
      })
    })
    .then(res => res.json())
    .then(resJson => {
      console.log('Visit added successfully:', resJson); 
      alert('Your park visit has been logged!'); 
    })
    .catch(err=> {
      console.error('Error posting visit', err); 
      alert('Failed to save visit');
    });
  };
  //column titles for  hidden gems route
  const hiddenGemsColumns = [
    {field: 'parkname', headerName: 'Park Name', flex: 0.5 },
    { field: 'statecode', headerName: 'State', flex: 0.5 },
    { field: 'acres', headerName: 'Acres', flex: 0.5 },
    { field: 'avgrating', headerName: 'Average Rating', flex: 0.5 },
    { field: 'totalvisits', headerName: 'Total Visits', flex: 0.5 }
  ]
//column titles for pop picks route
  const popularPicksColumns =  [
    {field: 'parkname', headerName: 'Park Name', flex: 0.5 },
    { field: 'statecode', headerName: 'State', flex: 0.5 },
    { field: 'acres', headerName: 'Acres', flex: 0.5 },
    { field: 'avgrating', headerName: 'Average Rating', flex: 0.5 },
    { field: 'totalvisits', headerName: 'Total Visits', flex: 0.5 },
    { field: 'favoritespecies', headerName: 'Favorite Species', flex: 0.5 },
    { field: 'totalspeciesfavorites', headerName: 'Number of Favorites', flex: 0.5 },
    { field: 'favoriterestaurant', headerName: 'Favorite Restaurant', flex: 0.5 },
    { field: 'totalrestaurantfavorites', headerName: 'Number of Favorites', flex: 0.5 },
  ]



//return the JSX for the Diary component
  return (
    <Container>
      {/*Route 14: Add visit */}
      <h1>Log Your Park Visit!</h1>
      <p>Fill out the form below to log your visit to a park and share your experience.</p>

      {/*User name input*/}
      <Grid container columnSpacing={12} rowSpacing={3}>
        <Grid item xs={6}>
          <TextField
            label="User Name"
            value={userName}
            onChange={(e) => setUserName(e.target.value)}
            fullWidth
          />
        </Grid>

        {/*Date input*/}
        <Grid item xs={6}>
          <TextField
            label="Date"
            type="date"
            value={date}
            InputLabelProps={{ shrink: true }}
            onChange={(e) => setDate(e.target.value)}
            fullWidth
          />
        </Grid>

        {/*park visited input= */}
        <Grid item xs={6}>
          <Autocomplete
            options={parkList} //use drop down to ensure valid selection
            value={parkVisited}
            onChange={(e, newValue) => setParkVisited(newValue)}
            renderInput={(params) => (
              <TextField
                {...params}
                label="Park Visited"
                variant="outlined"
                fullWidth
              />
            )}
            sx={{ width: '100%' }}
          />
        </Grid>

        {/*favorite species input*/}
        <Grid item xs={6}>
          <Autocomplete //species autocomplete component; ensure input is valid
            options={speciesOptions} //options are all species
            value={favoriteSpecies} //current selected value
            onChange={(event, newValue)=>setFavoriteSpecies(newValue)} //set value on selection
            inputValue={speciesInput} //text in input box & track key strokes
            onInputChange={(event, newInputValue) =>setSpeciesInput(newInputValue)} //tracks key strokes
            getOptionLabel={(option) => option || ""} //prevent crash on null
            isOptionEqualToValue={(option, value) => option === value} //verify selected input in list & correct
            renderInput={(params)=> (
              <TextField
                {...params}
                label = "Favorite Species (Scientific Name)"
                variant="outlined"
                fullWidth
                placeholder="e.g. Haliaeetus leucocephalus"
              />
            )}
            sx={{width: '100%'}}
          />
        </Grid>

        {/*Restaurant auto complete*/}
        <Grid item xs={6}>
          <Autocomplete //restaurant autocomplete component, eases user input and prevents typos
            options={restaurantTitleOptions} //options are all restaurants
            value={favoriteRestaurant} //current selected value
            onChange={(event, newValue)=> { //set value on selection 
              setFavoriteRestaurant(newValue);
              handleRestaurantSelect(newValue); // Fetch addresses when a restaurant is selected
            }}
            inputValue={restaurantTitleInput} //text in input box
            onInputChange={(event, newInputValue) =>setRestaurantTitleInput(newInputValue)} //track key strokes
            getOptionLabel={(option) => option || ""} //prevent crash on null
            isOptionEqualToValue={(option, value) => option === value} //how auto complete verifies input is valid 
            renderInput={(params)=> (
              <TextField
                {...params}
                label = "Favorite Restaurant"
                variant="outlined"
                fullWidth
                placeholder="e.g. McDonald's"
              />
            )}
            sx={{width: '100%'}}
          />
        </Grid>

        {/*Restaurant Addr Selection*/}
        <Grid item xs={6}>
          <FormControl fullWidth> 
            <InputLabel id="favorite-restaurant-address-label">
              Favorite Restaurant Address
            </InputLabel>

            <Select //address dropdown component, populated based on the selected restaurant
              labelId="favorite-restaurant-address-label"
              value={favoriteRestaurantAddress || ""}//currently selected addr w/ null failsafe
              label="Favorite Restaurant Address"
              onChange={(e) => setFavoriteRestaurantAddress(e.target.value)}
            >
              {addressOptions.map((addr) => (//gets one addess option per address from addr option array 
                <MenuItem key={addr} value={addr}>
                  {addr}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>

        {/*Temperature input selection*/}
        <Grid item xs={6}>
          <FormControl fullWidth>
            <FormLabel>Temperature (Fahrenheit)</FormLabel>

            <Slider
              value={temperature}
              min={-20}
              max={110}
              step={1}
              valueLabelDisplay="auto"
              onChange={(e, newValue) => setTemperature(newValue)}
              sx={{ mt: 2 }}
            />
          </FormControl>
        </Grid>
        
        {/*Overall rating input*/}
        <Grid item xs={6}>
          <FormControl fullWidth>
            <FormLabel>Rating of Overall Experience</FormLabel>
            <Rating
              value={rating}
              min={0}
              max={5}
              step={0.5}
              onChange={(e, newValue) => setRating(newValue)}
            />
          </FormControl>
        </Grid>

        {/*Comment input*/}
        <Grid item xs={12}>
          <TextField
            label="Comment"
            multiline
            rows={4}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            fullWidth
          />
        </Grid>
        <Grid item xs={12}>
          <Button onClick={() => handleAddVisit()} variant="contained" color="primary" sx={{ mt: 2 }} fullWidth>
            Add Visit
          </Button>
        </Grid>
      </Grid>

      {/*Route 11: Hidden gems*/}
      <div>
        <h1>Check Out These Hidden Gems!</h1>

        <DataGrid
          sx={{
            '& .MuiDataGrid-columnHeaderTitle':{
              whiteSpace: 'normal', 
              lineHeight: '1.2',
            }
          }}
          rows={hiddenGems}
          columns={hiddenGemsColumns}
          getRowId={(row)=>`${row.parkname}-${row.statecode}`}
          pageSize={pageSize}
          rowsPerPageOptions={[5,10,25]}
          onPageSizeChange={(newPageSize) => setPageSize(newPageSize)}
          autoHeight
          />
      </div>

      {/*Route 11: Popular Picks*/}
      <div>
        <h1>Check Out These Popular Picks!</h1>
        <DataGrid
          sx={{
            '& .MuiDataGrid-columnHeaderTitle':{
              whiteSpace: 'normal', 
              lineHeight: '1.2',
            }
          }}
          rows={popularPicks}
          columns={popularPicksColumns}
          getRowId={(row)=>`${row.parkname}-${row.statecode}`}
          pageSize={pageSize}
          rowsPerPageOptions={[5,10,25]}
          onPageSizeChange={(newPageSize) => setPageSize(newPageSize)}
          autoHeight
          />
      </div>

    </Container>
  );
}

