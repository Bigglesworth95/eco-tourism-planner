import { useEffect, useState } from 'react';
import { Box, Button, ButtonGroup, Modal } from '@mui/material';
import { ResponsiveContainer, XAxis, YAxis, LineChart, Line } from 'recharts';
import { NavLink } from 'react-router-dom';

import { formatDuration } from '../helpers/formatter';
const config = require('../config.json');

// ParkCard is a modal (a common example of a modal is a dialog window).
// Typically, modals will conditionally appear (specified by the Modal's open property)
// but in our implementation whether the Modal is open is handled by the parent component
// (see HomePage.js for example), since it depends on the state (selectedSongId) of the parent
export default function ParkCard({ parkName, handleClose }) {
  const [parkData, setParkData] = useState({});
  const [monthlyTemps, setMonthlyTemps] = useState([]);
  const [restaurantStats, setRestaurantStats] = useState(null);
  const [wildlife, setWildlife] = useState(null);
  const [view, setView] = useState("weather"); 

//useEffect to fetch park info, monthly temps, restaurant stats, and random species based on the selected view
  useEffect(() => {

    // Fetch park info
    fetch(`http://${config.server_host}:${config.server_port}/park/${encodeURIComponent(parkName)}`)
      .then(res => res.json())
      .then(resJson => {
        setParkData(resJson);

        // Fetch monthly temps
        return fetch(
          `http://${config.server_host}:${config.server_port}/parkMonthlyTemps?parkName=${encodeURIComponent(parkName)}`
        );
      })
      .then(res => res.json())
      .then(tempJson => {
        setMonthlyTemps(tempJson);
      });

  }, [parkName]);

  //fetch restaurant stats for restaurant view
  useEffect(() => {
  if (view === "restaurants") {
    fetch(
      `http://${config.server_host}:${config.server_port}/restaurantStatsForAPark?parkName=${encodeURIComponent(parkName)}`
    )
      .then(res => res.json())
      .then(data => setRestaurantStats(data[0] || null));
  }
}, [view, parkName]);

//fetch random species for wildlife view
useEffect(() => {
  if (view === "wildlife") {
    fetch(
      `http://${config.server_host}:${config.server_port}/randomSpecies?parkName=${encodeURIComponent(parkName)}`
    )
      .then(res => res.json())
      .then(data => setWildlife(data));
  }
}, [view, parkName]);

  // Prepare data for the temperature chart
  const tempChartData = monthlyTemps.map(row => ({
  month: row.month,       // numeric month
  temp: row.avg_temp      // average temp
  }));

//return the JSX for the ParkCard component
  return (
    <Modal
      open={true}
      onClose={handleClose}
      style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}
    >
      <Box
        p={3}
        style={{ background: 'white', borderRadius: '16px', border: '2px solid #000', width: 600 }}
      >
        <h1>{parkData.parkname}</h1>
        {/* Button group to show different data views */}
          <ButtonGroup style={{ marginBottom: 20 }}>
            <Button 
              variant={view === "weather" ? "contained" : "outlined"}
              onClick={() => setView("weather")}
            >
              Weather
            </Button>

            <Button 
              variant={view === "restaurants" ? "contained" : "outlined"}
              onClick={() => setView("restaurants")}
            >
              Restaurants
            </Button>

            <Button 
              variant={view === "wildlife" ? "contained" : "outlined"}
              onClick={() => setView("wildlife")}
            >
              Wildlife
            </Button>
          </ButtonGroup>
          {/* Display basic park information */}
        <p>State: {parkData.statecode}</p>
        <p>Acres: {parkData.acres}</p>

        {/* Display different data based on the selected view */}
          <div style={{ margin: 20 }}>
            {view === "weather" && (
              <>
                <h2>Average Monthly Temperatures</h2>
                <ResponsiveContainer height={250}>
                  <LineChart data={tempChartData} margin={{ left: 20, right: 20 }}>
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Line type="monotone" dataKey="temp" stroke="#19311e" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </>
            )}

            {view === "restaurants" && restaurantStats && (
              <>
                <h2>Restaurant Stats</h2>
                <p>Average Rating: {restaurantStats.avg_restaurant_rating}</p>
                <p>Number of Restaurants: {restaurantStats.number_of_restaurants}</p>
              </>
            )}

            {view === "wildlife" && wildlife && (
              <>
                <h2>Wildlife You Might See</h2>
                <p><strong>Common Name:</strong> {wildlife.commonname}</p>
                <p><strong>Scientific Name:</strong> {wildlife.scientificname}</p>

              </>
            )}
          </div>
        <Button onClick={handleClose} style={{ left: '50%', transform: 'translateX(-50%)' }} >
          Close
        </Button>
      </Box>
    </Modal>
  );
}
