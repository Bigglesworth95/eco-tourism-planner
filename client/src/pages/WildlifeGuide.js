import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Container, Link, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Autocomplete, TextField, Grid, FormControl, Select, MenuItem, Button} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import ParkCard from '../components/ParkCard';
const config = require('../config.json');

export default function WildLifeGuidePage() {
  // We use the setState hook to persist information across renders (such as the result of our API calls)
  //Set Author state to be used in the footer of the page
  const [appAuthor, setAppAuthor] = useState('');
  const [pageSize, setPageSize] = useState(10);
  //route data 
  const [parkBySpeciesData, setParkBySpeciesData] = useState([]); //route 3
  const [speciesByParkData, setSpeciesByParkData] = useState([]);  //route 6
  const [endangeredSpecies, setEndangeredSpecies] = useState([]); //route 8
  const [parkList, setParkList] = useState([]); //list of parks for autocomplete component
  const [selectedPark, setSelectedPark] = useState(null); //for park card component
  //USER INPUTS
  const [categoryOfLife6, setCategoryOfLife6] = useState("Bird");//for route 6
  const [parkName6, setParkName6] = useState(null);//for route 6
  const [userLimit3, setUserLimit4] = useState(20); //route 3
  const [userSpeciesName3, setUserSpeciesName3] = useState("");//route 3

  //autocomplete inputs
  const [speciesInput, setSpeciesInput] = useState(""); 
  const [speciesOptions, setSpeciesOptions] = useState([]);
  

  //default view upon page load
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

      //fetch endangered species
      fetch(`http://${config.server_host}:${config.server_port}/endangeredSpecies/`)
        .then(res => res.json())
        .then(resJson => {// spec = singular species
          const species = resJson.map((spec) => ({id: spec.scientificname, ...spec}));
          setEndangeredSpecies(species); 
      });
  }, []);


  //use effect just for search bar for species
  useEffect(()=> {
      //species autocomplete component start
      if(!speciesInput || speciesInput.trim().length < 1){
        setSpeciesOptions([]); //update user species typing option
        setUserSpeciesName3(null);   // fixes error
        return; 
      }

      //timer to prevent too many requests; update query every 300ms
      const timer = setTimeout(() => {
        fetch(`http://${config.server_host}:${config.server_port}/speciesAutocomplete?searchString=${speciesInput}`)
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

  //route 3: get parks by species
  const parkBySpeciesSearch  = () => {
    fetch(`http://${config.server_host}:${config.server_port}/parksBySpecies?`+
      `userSpeciesName=${userSpeciesName3}`+
      `&userLimit=${userLimit3}`)
      .then(res => res.json())
      .then(resJson => {
        const parks = resJson.map((park)=> ({id: park.parkname, ...park}))
        setParkBySpeciesData(parks) ;
      })
      .catch((e) => {
        console.error("Something went wrong: ", e)
      });
  }

    //route 6: get species by park name 
  const speciesByParkSearch = () => {
    fetch(`http://${config.server_host}:${config.server_port}/speciesByPark?`+
      `parkName=${parkName6}`+
      `&categoryOfLife=${categoryOfLife6}`)
      .then(res => res.json())
      .then(resJson => {
        const species = resJson.map((species)=> ({ ...species}))
        setSpeciesByParkData(species) ;
      })
      .catch((e) => {
        console.error("Something went wrong: ", e)
      });
  }


  //data grid rendering column names & formatting
  const speciesByParkColumns = [
    { field: 'commonname', headerName: 'Common Name', flex: 0.5 },
    { field: 'scientificname', headerName: 'Scientific Name', flex: 0.5 },
    { field: 'abundance', headerName: 'Abundance', flex: 0.5 },
  ]

  const parkBySpeciesColumns =  [
    {field: 'parkname', headerName: 'Park Name', flex: 0.5, renderCell: (params) =>
      <Link onClick={() => setSelectedPark(params.row.parkname)}>{params.row.parkname}</Link>
     },
    { field: 'statecode', headerName: 'State', flex: 0.5 },
    { field: 'acres', headerName: 'Acres', flex: 0.5 },
    { field: 'abundance', headerName: 'Abundance', flex: 0.5 },
    { field: 'seasonality', headerName: 'Seasonality', flex: 0.5 },
  ]

    const endangeredSpeciesColumns =  [
    {field: 'parkname', headerName: 'Park Name', flex: 0.5, renderCell: (params) =>
      <Link onClick={() => setSelectedPark(params.row.parkname)}>{params.row.parkname}</Link>
     },
    { field: 'scientificname', headerName: 'Species Name (scientific)', flex: 0.5 },
    { field: 'conservationstatus', headerName: 'Conservation Status', flex: 0.5 },
    { field: 'abundance', headerName: 'Abundance', flex: 0.5 },
    { field: 'seasonality', headerName: 'Seasonality', flex: 0.5 },
  ]
  //java script front end rendering
  return (
    <Container>
      <div>
        <h1>Explore Biodiversity By Park!</h1>
        <p> Select the park and category of life you'd like to explore </p>
        <Grid container columnSpacing={5} rowSpacing={0}>
          {/*route 6: species by park*/}
          <Grid item xs={6}>
            <p>Park</p>
              <Autocomplete          
                options={parkList} //drop down is parklist set upon loading the page               
                value={parkName6} //selected option is parkname 6 for route 6
                onChange={(e, newValue) => setParkName6(newValue)} // update value with each key stroke
                renderInput={(params) => (
                  <TextField 
                    {...params} 
                    variant="outlined"
                    fullWidth
                  />
                )}
                sx={{ width: '100%', mb: 3 }}
              />
            </Grid>


          {/*Category of Life selection for park search */}
          <Grid item xs={6}>
            <p>Category of Life</p> 
            <FormControl style={{ width: "100%" }}>
              <Select
                value={categoryOfLife6} //cat life gets a dropdown; not many options
                label="Category of Life"
                onChange={(e) => setCategoryOfLife6(e.target.value)}
              >
                <MenuItem value="Algae">Algae</MenuItem>
                <MenuItem value="Amphibian">Amphibian</MenuItem>
                <MenuItem value="Bird">Bird</MenuItem>
                <MenuItem value="Crab/Lobster/Shrimp">Crab/Lobster/Shrimp</MenuItem>
                <MenuItem value="Fish">Fish</MenuItem>
                <MenuItem value="Fungi">Fungi</MenuItem>
                <MenuItem value="Insect">Insect</MenuItem>
                <MenuItem value="Invertebrate">Invertebrate</MenuItem>
                <MenuItem value="Mammal">Mammal</MenuItem>
                <MenuItem value="Nonvascular Plant">Nonvascular Plant</MenuItem>
                <MenuItem value="Reptile">Reptile</MenuItem>
                <MenuItem value="Slug/Snail">Slug/Snail</MenuItem>
                <MenuItem value="Spider/Scorpion">Spider/Scorpion</MenuItem>
                <MenuItem value="Vascular Plant">Vascular Plant</MenuItem>
              </Select>
            </FormControl>
          </Grid>
        </Grid>
        
        <Grid item xs={12} sx={{ mt: 5, mb: 5 }}>
          <Button onClick={() => speciesByParkSearch() }  size = "large" variant ="contained" color = "primary" fullWidth>
            Search
          </Button>
        </Grid>
        <DataGrid
          sx={{
          '& .MuiDataGrid-columnHeaderTitle': {
            whiteSpace: 'normal',
            lineHeight: '1.2',
            }
          }}
          rows={speciesByParkData}
          columns={speciesByParkColumns}
          getRowId={(row) => `${row.scientificname}-${row.commonname}-${row.abundance}`}
          pageSize={pageSize}
          rowsPerPageOptions={[5, 10, 25]}
          onPageSizeChange={(newPageSize) => setPageSize(newPageSize)}
          autoHeight
        />
      </div>
      
      {/*Route 3: parks by species*/}
        {selectedPark && (
          <ParkCard
            parkName={selectedPark}
            handleClose={() => setSelectedPark(null)}
          />
        )}
      <div>
        <h1>Find Parks To See Your Favorite Species!</h1>
        <p> Pick a species of plant, animal, etc. and we'll show you where to find it! </p>

          {/*set user limit with drop down */}
        <Grid container columnSpacing={5} rowSpacing={0}>
          <Grid item xs={6}>
            <p>Results Limit</p>
            <FormControl style={{width: "100%"}}>
              <Select
                value={userLimit3}
                label = "Limit"
                onChange = {(e)=>setUserLimit4(e.target.value)}>
                  <MenuItem value={5}>5 parks</MenuItem> 
                  <MenuItem value={10}>10 parks</MenuItem> 
                  <MenuItem value={20}>20 parks</MenuItem> 
                </Select>
            </FormControl>
            </Grid>


          {/*common species name */}
          <Grid item xs={6}>
            <p>Common Species Name</p>
            <Autocomplete 
              options={speciesOptions} //all common species are an option
              value={userSpeciesName3} //set the selected value for route 3
              onChange={(event, newValue)=>setUserSpeciesName3(newValue)} //update selected option when user picks something
              inputValue={speciesInput} //text visible in input field 
              onInputChange={(event, newInputValue) =>setSpeciesInput(newInputValue)}//update options for every key stroke
              getOptionLabel={(option) => option || ""} //drop down displays text or blank;
              isOptionEqualToValue={(option, value) => option === value} //only allow for valid selections
              renderInput={(params)=> (// render
                <TextField
                  {...params}
                  variant="outlined"
                  fullWidth
                  placeholder="Type a species (e.g. Bald Eagle)"
                />
              )}
              sx={{width: '100%'}}
            />
          </Grid>
        </Grid>
        
        <Grid item xs={12} sx={{ mt: 5, mb: 5 }}>
          <Button onClick={() => parkBySpeciesSearch() }  size = "large" variant ="contained" color = "primary" fullWidth>
            Search Parks
          </Button>
        </Grid>
        <DataGrid
          sx={{
          '& .MuiDataGrid-columnHeaderTitle': {
            whiteSpace: 'normal',
            lineHeight: '1.2',
            }
          }}
          rows={parkBySpeciesData}
          columns={parkBySpeciesColumns}
          getRowId={(row) => `${row.parkname}-${row.statecode}`}
          pageSize={pageSize}
          rowsPerPageOptions={[5, 10, 25]}
          onPageSizeChange={(newPageSize) => setPageSize(newPageSize)}
          autoHeight
        />
      </div>

      {/*Route 8: Endangered spcies */}
      <div>
        <h1>Discover Endangered Species </h1>
        <p> Many of America’s parks are home to rare and vulnerable wildlife.
          Explore the table below to see which endangered species live in each park and learn more about their abundance and seasonal patterns. </p>
        
        <DataGrid
          sx={{
          '& .MuiDataGrid-columnHeaderTitle': {
            whiteSpace: 'normal',
            lineHeight: '1.2',
            }
          }}
          rows={endangeredSpecies}
          columns={endangeredSpeciesColumns}
          getRowId={(row) => `${row.scientificname}-${row.parkname}`}
          pageSize={pageSize}
          rowsPerPageOptions={[5, 10, 25]}
          onPageSizeChange={(newPageSize) => setPageSize(newPageSize)}
          autoHeight
        />
      </div>
    </Container>
  );
}
