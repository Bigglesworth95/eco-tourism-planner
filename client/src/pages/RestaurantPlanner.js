import { useEffect, useState } from 'react';
import { Button, Checkbox, Container, FormControl, FormControlLabel, Grid, Link, MenuItem, Select, Slider, TextField, Autocomplete, Box, Dialog, DialogTitle, DialogContent } from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import ParkCard from '../components/ParkCard';

const config = require('../config.json');

export default function RestaurantPlannerPage() {
  // We use the setState hook to persist information across renders (such as the result of our API calls)
  //Set Author state to be used in the footer of the page
  const [appAuthor, setAppAuthor] = useState('');
  const [pageSize, setPageSize] = useState(10);
  const [parksAndRestaurantsData, setParksAndRestaurantsData] = useState([]);//r2
  const [restaurantStatsForAParkData, setRestaurantStatsForAParkData] = useState([]);//4 
  const [nonChainRestaurantsData, setNonChainRestaurantsData] = useState([]); 
  const [parkList, setParkList] = useState([]); //list of parks for autocomplete component
  const [selectedPark, setSelectedPark] = useState(null); //for Park Card
  //for address popup dialog
  const [addressDialogOpen, setAddressDialogOpen] = useState(false);
  const [selectedAddress, setSelectedAddress] = useState("");
  //USER INPUTS
  const [minRestaurantRating3, setMinRestaurantRating3] = useState(4);//for route 2
  const [parkName3, setPark3] = useState("");//for route 2
  const [parkName5, setPark5] = useState("");//for route 4
  const [parkName9, setPark9] = useState("");//for route 4
  const [userLimit3, setUserLimit3] = useState(20); //route 2
  const [userLimit5, setUserLimit5] = useState(20); //route 4
  const [userMiles3, setUserMiles3] = useState(50);//for route 2
  const [userMiles5, setUserMiles5] = useState(50);//for route 4
  const [userOrderInput3, setUserOrderInput3] = useState('rating');// for route 2

  //on page load, get the author names & parks
  useEffect(() => {
    fetch(`http://${config.server_host}:${config.server_port}/author/name`)
      .then(res => res.json())
      .then(resJson => setAppAuthor(resJson));

    //fetch list of parks for autocomplete component
    fetch(`http://${config.server_host}:${config.server_port}/parksList`)
    .then(res => res.json())
    .then(resJson => {
      const parks = resJson.map(park => park.parkname);
      setParkList(parks); 
    })
    .catch(err => console.error("Failed to load park list:", err));
    
  }, []); 

  //route 2: parks and restaurants search
  const parksAndRestaurantsSearch = () => {
    fetch(`http://${config.server_host}:${config.server_port}/parksAndRestaurants?`+
      `parkName=${parkName3}`+
      `&userLimit=${userLimit3}`+
      `&userOrderInput=${userOrderInput3}`+
      `&minRestaurantRating=${minRestaurantRating3}`+
      `&userMiles=${userMiles3}`)
      .then(res => res.json())
      .then(resJson => {
        const restaurants = resJson.map((restaurant, index) => {
          let cleanAddress = restaurant.address; //attempt at cutting restaurant name from address; ineffective
          const commaIndex = cleanAddress.indexOf(',');
          if (commaIndex !== -1) {
            cleanAddress = cleanAddress.substring(commaIndex + 1).trim();
          }
          return {
            id: restaurant.id || `${restaurant.title}-${index}`,
            ...restaurant, 
            address: cleanAddress
          }; 
        });
        setParksAndRestaurantsData(restaurants); 
      })
      .catch((e) => {
        console.error("Something went wrong: ", e)
      });
  }

    //route 4: restaurant stats for a park 
  const restaurantStatsForAParkSearch  = () => {
    fetch(`http://${config.server_host}:${config.server_port}/restaurantStatsForAPark?`+
      `parkName=${parkName5}`+
      `&userMiles=${userMiles5}`)
      .then(res => res.json())
      .then(resJson => {
        const parks = resJson.map((park)=> ({id: park.parkname, ...park}))
        setRestaurantStatsForAParkData(parks) ;
      })
      .catch((e) => {
        console.error("Something went wrong: ", e)
      });
  }

      //route 7: non chain restaurants
  const nonchainRestaurantsSearch  = () => {
    fetch(`http://${config.server_host}:${config.server_port}/nonChainRestaurants?`+
      `parkName=${parkName9}`)
      .then(res => res.json())
      .then(resJson => {
        const parks = resJson.map((park)=> ({id: park.parkname, ...park}))
        setNonChainRestaurantsData(parks) ;
      })
      .catch((e) => {
        console.error("Something went wrong: ", e)
      });
  }
//restaurant columns + addr on click 
  const parksAndRestaurantsColumns = [
    {
    field: 'title',
    headerName: 'Restaurant Name',
    flex: 0.5,
    renderCell: (params) => (
      <Link
        component="button"
        underline="hover"
        color="primary"
        onClick={() => openAddressDialog(params.row.address)}
      >
        {params.value}
      </Link>
    )
  },
    { field: 'city', headerName: 'City', flex: 0.5 },
    { field: 'category', headerName: 'Food Category', flex: 0.5 },
    { field: 'rating', headerName: 'Rating', flex: 0.5 },
    { field: 'distance_miles', headerName: 'Approx Distance From Park (miles)', flex: 0.5 },
  ]

  //non chain restaurant column headers + addr on click
  const nonChainRestaurantsColumns = [
    {
      field: 'title',
      headerName: 'Restaurant Name',
      flex: 0.5,
      renderCell: (params) => (
        <Link
          component="button"
          underline="hover"
          color="primary"
          onClick={() => openAddressDialog(params.row.address)}
        >
          {params.value}
        </Link>
      )
    },
    { field: 'city', headerName: 'City', flex: 0.5 },
    { field: 'category', headerName: 'Category', flex: 0.5 },
    { field: 'rating', headerName: 'Rating', flex: 0.5 },
  ]
  //for restaurant popup
  const openAddressDialog = (address) => {
  setSelectedAddress(address);
  setAddressDialogOpen(true);
  };

  const closeAddressDialog = () => {
    setAddressDialogOpen(false);
  };

  //render js
  return (
    <Container>
      
      {/*Route 2: Parks & Restaurants*/}
      <div>
        <h1>Find Restaurants Near Your Park!</h1>
        <p> Select the park and restaurant info to find the best options! </p>
        {/*set user limit with drop down */}
        <Grid container columnSpacing={5} rowSpacing={0}>
          <Grid item xs={6}>
            <p>Results Limit</p>
            <FormControl style={{width: "100%"}}>
              <Select
                value={userLimit3}
                label = "Limit"
                onChange = {(e)=>setUserLimit3(e.target.value)}>
                  <MenuItem value={10}>10 restaurants</MenuItem> 
                  <MenuItem value={20}>20 restaurants</MenuItem> 
                  <MenuItem value={50}>50 restaurants</MenuItem> 
                </Select>
            </FormControl>
            </Grid>

          {/*select park */}
          <Grid item xs={6}>
            <p>Park</p>
              <Autocomplete          
                options={parkList} // list of park names from route 13
                value={parkName3} //set to selected value
                onChange={(e, newValue) => setPark3(newValue)} //update value on change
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

          {/*user order input */}
          <Grid item xs={6}>
            <p>order By</p>
            <FormControl style={{ width: "100%" }}>
              <Select
                value={userOrderInput3}
                label="Order By"
                onChange={(e) => setUserOrderInput3(e.target.value)}
              >
                <MenuItem value="rating">Highest Rated</MenuItem>
                <MenuItem value="distance">Closest Distance</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          {/*Min Restaurant Rating*/}
          <Grid item xs={6}>
            <p>Minimum Restaurant Rating</p>
              <FormControl style={{width: "100%"}}>
                <Select
                  value={minRestaurantRating3}
                  label = "Rating"
                  onChange = {(e)=>setMinRestaurantRating3(e.target.value)}>
                    <MenuItem value={3}>3 Stars</MenuItem> 
                    <MenuItem value={3.5}>3.5 Stars</MenuItem> 
                    <MenuItem value={4}>4 Stars</MenuItem>
                    <MenuItem value={4.5}>4.5 Stars</MenuItem>  
                </Select>
              </FormControl>
          </Grid>

          {/*User Miles*/}
          <Grid item xs={6}>
            <p>Max Distance From the Park (Miles)</p>
            <FormControl style={{width: "100%"}}>
              <Select 
                value={userMiles3}
                label = "Miles"
                onChange={(e) => setUserMiles3(e.target.value)}>
                  <MenuItem value = {5}>5 Miles</MenuItem>
                  <MenuItem value = {25}>25 Miles</MenuItem>
                  <MenuItem value = {50}>50 Miles</MenuItem>
                  <MenuItem value = {100}>100 Miles</MenuItem>
                </Select>
            </FormControl>
          </Grid>

        </Grid>
        
        <Grid item xs={12} sx={{ mt: 5, mb: 5 }}>
          <Button onClick={
            () => parksAndRestaurantsSearch() }  
            size = "large" 
            variant ="contained" 
            color = "primary" 
            fullWidth>
            Search Restaurants
          </Button>
        </Grid>
        <DataGrid
          sx={{
          '& .MuiDataGrid-columnHeaderTitle': {
            whiteSpace: 'normal',
            lineHeight: '1.2',
            }
          }}
          rows={parksAndRestaurantsData}
          columns={parksAndRestaurantsColumns}
          getRowId={(row) => `${row.title}-${row.address}`}
          pageSize={pageSize}
          rowsPerPageOptions={[5, 10, 25]}
          onPageSizeChange={(newPageSize) => setPageSize(newPageSize)}
          autoHeight
        />
        <Dialog open={addressDialogOpen} onClose={closeAddressDialog}>
          <DialogTitle>Restaurant Address</DialogTitle>
          <DialogContent>
            {selectedAddress}
          </DialogContent>
        </Dialog>
      </div>
        
        {/*Route 4: restaurant stats for a park*/}
      <div>
        <h1>Find Info About All Restaurants Near Your Park!</h1>
        <p> Choose a park and find out what kind of food options are nearby! </p>

        {/*set user limit with drop down */}
        <Grid container columnSpacing={5} rowSpacing={0}>
          {/*User Miles*/}
          <Grid item xs={6}>
            <p>Max Distance From the Park (Miles)</p>
            <FormControl style={{width: "100%"}}>
              <Select 
                value={userMiles5}
                label = "Miles"
                onChange={(e) => setUserMiles5(e.target.value)}>
                  <MenuItem value = {5}>5 Miles</MenuItem>
                  <MenuItem value = {25}>25 Miles</MenuItem>
                  <MenuItem value = {50}>50 Miles</MenuItem>
                  <MenuItem value = {100}>100 Miles</MenuItem>
                </Select>
            </FormControl>
          </Grid>

          {/*select park */}
          <Grid item xs={6}>
            <p>Park</p>
              <Autocomplete          
                options={parkList}// list of park names from route 13
                value={parkName5}
                onChange={(e, newValue) => setPark5(newValue)}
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
        </Grid>
        
        <Grid item xs={12} sx={{ mt: 5, mb: 5 }}>
          <Button onClick={
            () => restaurantStatsForAParkSearch() }  
            size = "large" 
            variant ="contained" 
            color = "primary" 
            fullWidth>
            Get Restaurant Data for a Park
          </Button>
        </Grid>
        {selectedPark && (
          <ParkCard
            parkName={selectedPark}
            handleClose={() => setSelectedPark(null)}
          />
        )}
        {restaurantStatsForAParkData?.length > 0 && (
          
          <Box
            sx={{
              border: "5px solid #446443",
              borderRadius: "8px",
              padding: "16px",
              marginTop: "16px"
            }}
          >
            <h1>
              <Link
                onClick={() => setSelectedPark(restaurantStatsForAParkData[0].parkname)}
              >
                {restaurantStatsForAParkData[0].parkname}
              </Link>
            </h1>
            <p><strong>State Code:</strong> {restaurantStatsForAParkData[0].statecode}</p>
            <p><strong>Acres:</strong> {restaurantStatsForAParkData[0].acres}</p>
            <p><strong>Average Restaurant Rating:</strong> {restaurantStatsForAParkData[0].avg_restaurant_rating}</p>
            <p><strong>Number of Restaurants:</strong> {restaurantStatsForAParkData[0].number_of_restaurants}</p>
          </Box>
        )}
      </div>

      {/*Route 7: non chain restaurants*/}
      <div>
        <h1>Find Local Favorites -- non-chain spots -- Near Your Park!</h1>
        <p> Select a park to find the local choices! </p>

        {/*set user limit with drop down */}
        <Grid container columnSpacing={5} rowSpacing={0}>
          {/*select park */}
          <Grid item xs={6}>
            <p>Park</p>
              <Autocomplete          
                options={parkList}       
                value={parkName9}
                onChange={(e, newValue) => setPark9(newValue)}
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
        </Grid>
        
        <Grid item xs={12} sx={{ mt: 5, mb: 5 }}>
          <Button onClick={
            () => nonchainRestaurantsSearch() }  
            size = "large" 
            variant ="contained" 
            color = "primary" 
            fullWidth>
            Find Local Restaurants
          </Button>
        </Grid>
        <DataGrid
          sx={{
          '& .MuiDataGrid-columnHeaderTitle': {
            whiteSpace: 'normal',
            lineHeight: '1.2',
            }
          }}
          rows={nonChainRestaurantsData}
          columns={nonChainRestaurantsColumns}
          getRowId={(row) => `${row.title}-${row.address}`}
          pageSize={pageSize}
          rowsPerPageOptions={[5, 10, 25]}
          onPageSizeChange={(newPageSize) => setPageSize(newPageSize)}
          autoHeight
        />
        <Dialog open={addressDialogOpen} onClose={closeAddressDialog}>
          <DialogTitle>Restaurant Address</DialogTitle>
          <DialogContent>
            {selectedAddress}
          </DialogContent>
        </Dialog>
      </div>
    </Container>
  );
}
