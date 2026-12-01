import { AppBar, Container, Toolbar, Typography } from '@mui/material'
import { NavLink } from 'react-router-dom';

// The hyperlinks in the NavBar contain a lot of repeated formatting code so a
// helper component NavText local to the file is defined to prevent repeated code.
function NavText({ href, text, isMain }) {
  return (
    <Typography
      variant={isMain ? 'h5' : 'h7'}
      noWrap
      style={{
        marginRight: '30px',
        fontFamily: 'inter',
        fontWeight: 600,
        letterSpacing: '.2rem',
      }}
    >
      <NavLink
        to={href}
        style={{
          color: 'inherit',
          textDecoration: 'none',
        }}
      >
        {text}
      </NavLink>
    </Typography>
  )
}

// Here, we define the NavBar. Note that we heavily leverage MUI components
// to make the component look nice. Feel free to try changing the formatting
// props to how it changes the look of the component.
// TO DO: EDIT HYPERLINKS AND TEXT TO MATCH APP'S PAGES
export default function NavBar() {
  return (
    <AppBar position='static'>
      <Container maxWidth='x1'>
        <Toolbar disableGutters>
            <img
            src="/logo.svg"
            alt="Logo"
            style={{ height: 48, marginRight: 16 }}
          />
          <NavText href='/' text='PARK EXPLORER' isMain />
          <NavText href='/WildlifeGuide' text='WILDLIFE GUIDE' />
          <NavText href='/RestaurantPlanner' text='RESTAURANT PLANNER' />
          <NavText href='/ParkVisitDiary' text='PARK VISIT DIARY' />
        </Toolbar>
      </Container>
    </AppBar>
  );
}
