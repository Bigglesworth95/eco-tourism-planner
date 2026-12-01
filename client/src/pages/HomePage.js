import { useEffect, useState } from 'react';
import { Button, Rating, Container, FormControlLabel, Grid, Link, Slider, TextField, FormControl, InputLabel, Select, MenuItem, Box } from '@mui/material';
import { NavLink } from 'react-router-dom';
import { DataGrid } from '@mui/x-data-grid';

import ParkCard from '../components/ParkCard';
const config = require('../config.json');

export default function HomePage() {
//state hooks:
  const [appAuthor, setAppAuthor] = useState('');
  const [pageSize, setPageSize] = useState(10);
  const [data, setData] = useState([]);
    //user inputs
  const [selectedPark, setPark] = useState(null);
  const [months, setMonths] = useState([1, 12]);
  const [tempRange, setTempRange] = useState([40, 70]);
  const [restaurantRating, setRestaurantRating] = useState(4);
  const [restaurantDistance, setRestaurantDistance] = useState(50);
  const [categoryOfLife, setCategoryOfLife] = useState('');
  const [limit, setLimit] = useState(10);
  const [bestState, setBestState] = useState('');

//useEffect to fetch author name and best parks data on page load
  useEffect(() => {
    fetch(`http://${config.server_host}:${config.server_port}/author/name`)
      .then(res => res.json())
      .then(resJson => setAppAuthor(resJson.data));

      fetch(`http://${config.server_host}:${config.server_port}/bestParksAllData`)
      .then(res => res.json())
      .then(resJson => {
        const parks = resJson.map((park) => ({ id: park.parkname, ...park }));
        setData(parks);
      });
  }, []);

  //search function to fetch best parks data based on user input filters
  const search = () => {
    //fetch best parks query + params
    fetch(`http://${config.server_host}:${config.server_port}/bestParksAllData?&userMonthMin=${months[0]}&userMonthMax=${months[1]}` +
      `&userTempMin=${tempRange[0]}&userTempMax=${tempRange[1]}` +
      `&minRestaurantRating=${restaurantRating}` +
      `&userMiles=${restaurantDistance}` +
      `&DesiredTypeOfLife=${categoryOfLife}` +
      `&userLimit=${limit}`
    )
      .then(res => res.json())
      .then(resJson => {
        const parks = resJson.map((park) => ({ id: park.parkname, ...park }));
        setData(parks);
      })
      .catch((e) => {
        console.error("Something went wrong fetching best parks: ", e)
      });
      //fetch best state + params
    fetch(`http://${config.server_host}:${config.server_port}/bestState?&userMonthMin=${months[0]}&userMonthMax=${months[1]}` +
      `&userTempMin=${tempRange[0]}&userTempMax=${tempRange[1]}` +
      `&minRestaurantRating=${restaurantRating}` +
      `&userMiles=${restaurantDistance}` +
      `&userLimit=${limit}`
    )
      .then(res => res.json())
      .then(resJson => {
        setBestState(resJson[0].statecode);
      })
      .catch((e) => {
        console.error("Something went wrong fetching best state: ", e)
      });
  }

//define the columns for the DataGrid component
  const columns = [
    { field: 'parkname', headerName: 'Park Name', flex: 1, renderCell: (params) => (
      <Link onClick={() => setPark(params.row.parkname)}>{params.row.parkname}</Link>
    ) },
    { field: 'statecode', headerName: 'State Code', flex: 0.5 },
    { field: 'avg_restaurant_rating', headerName: 'Average Restaurant Rating', flex: 0.5 },
    { field: 'number_of_species', headerName: 'Total Number of Species', flex: 0.5 },
    { field: 'abundant_count', headerName: 'Abundant Species Count', flex: 0.5 },
    { field: 'common_count', headerName: 'Common Species Count', flex: 0.5 },
    { field: 'rare_count', headerName: 'Rare Species Count', flex: 0.5 },
    { field: 'occasional_count', headerName: 'Occasional Species Count', flex: 0.5 },
    { field: 'uncommon_count', headerName: 'Uncommon Species Count', flex: 0.5 },
    { field: 'unknown_count', headerName: 'Unknown Species Count', flex: 0.5 },
  ]
 
//return the JSX for the HomePage component
  return (
    <Container>
       {selectedPark && <ParkCard parkName={selectedPark} handleClose={() => setPark(null)} />}
      <h1>Park Search</h1>
      <p> Use the filters below to search for parks that meet your criteria. We'll also tell you the best overall state for you to visit!</p>

      <Grid container columnSpacing={5} rowSpacing={0}>
        {/*Category of Life selection for park search */}
        <Grid item xs={12}>
          <p>Category of Life</p>

          <FormControl style={{ width: "95%" }}>
            <Select
              value={categoryOfLife}
              label="Category of Life"
              onChange={(e) => setCategoryOfLife(e.target.value)}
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

        {/*Weather temp selection*/}
        <Grid item xs={12}>
          <h5>Weather Filters</h5>
        </Grid>
        {/* month range selection for park search */}
        <Grid item xs={6}>
          <p>Month Range</p>
          <Slider
            value={months}
            min={1}
            max={12}
            step={1}
            onChange={(e, newValue) => setMonths(newValue)}
            valueLabelDisplay='auto'
          />
        </Grid>

        {/* temperature range selection for park search */}
        <Grid item xs={6}>
          <p>Temperature Range (Fahrenheit)</p>
          <Slider
            value={tempRange}
            min={-20}
            max={110}
            step={1}
            onChange={(e, newValue) => setTempRange(newValue)}
            valueLabelDisplay='auto'
          />
        </Grid>

        {/*Restaurant rating*/}
        <Grid item xs={12}>
          <h5>Restaurant Filters</h5>
        </Grid>
        {/* min rating selection for restaurant search */}
        <Grid item xs={6}>
          <p>Minimum Restaurant Rating</p>
          <Rating
            value={restaurantRating}
            min={0}
            max={5}
            step={0.5}
            onChange={(e, newValue) => setRestaurantRating(newValue)}
            valueLabelDisplay='auto'
          />
        </Grid>

        {/* Max Distance for restaurant search */}
        <Grid item xs={6}>
          <p>Maximum Restaurant Distance</p>
          <TextField value={restaurantDistance} onChange={(e) => setRestaurantDistance(e.target.value)} style={{ width: "100%" }}/>
        </Grid>
        <Grid item xs={12}>
          <h5>Result Filters</h5>
        </Grid>        
        

        {/* Limit Number of Results */}
        <Grid item xs={6}>
          <p>Limit Number of Results</p>
          <TextField value={limit} onChange={(e) => setLimit(e.target.value)} style={{ width: "100%" }}/>
        </Grid>

      </Grid>
      {/* Search Button */}
      <Grid item xs={12} sx={{ mt: 5, mb: 5 }}>
        <Button onClick={() => search() }  size = "large" variant ="contained" color = "primary" fullWidth>
          Search
        </Button>
      </Grid>
      <Grid item xs={12}>
        <h2>Results</h2>
      </Grid>
      <Grid item xs={12}>
        <h3>The best state for you to visit is: {bestState}</h3>
      </Grid>

      {/* DataGrid component to display the search results */}
      <DataGrid
        sx={{
        '& .MuiDataGrid-columnHeaderTitle': {
          whiteSpace: 'normal',
          lineHeight: '1.2',
          }
        }}
        rows={data}
        columns={columns}
        pageSize={pageSize}
        rowsPerPageOptions={[5, 10, 25]}
        onPageSizeChange={(newPageSize) => setPageSize(newPageSize)}
        autoHeight
      />
      <p>Created by: {appAuthor}</p>
    </Container>
  );
};
