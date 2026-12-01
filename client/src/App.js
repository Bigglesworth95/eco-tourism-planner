import { BrowserRouter, Routes, Route } from "react-router-dom";
import { CssBaseline, ThemeProvider } from '@mui/material'
import { indigo, amber } from '@mui/material/colors'
import { createTheme } from "@mui/material/styles";

import NavBar from './components/NavBar';
import HomePage from './pages/HomePage';
import ParkVisitDiaryPage from './pages/ParkVisitDiary';
import RestaurantPlannerPage from './pages/RestaurantPlanner';
import WildlifeGuidePage from './pages/WildlifeGuide'

// createTheme enables you to customize the look and feel of your app past the default
// in this case, we only change the color scheme
export const theme = createTheme({
    palette: {
        primary: {
            main: '#446443',
            dark: '#19311e',
            light: '#86b98e'
        },
        secondary: {
            main: '#a86437'
        },
        background: {
            default: '#f2e4d4',
            paper: 'rgb(248, 241, 233)'
        },
        error: {
            main: '#e52207'
        },
        warning: {
            main: '#ffbe2e'
        },
        mode: 'light',
        info: {
            main: '#0076d6'
        }
    },
    typography: {
        fontSize: 15,
        fontWeightLight: 100,
        fontWeightRegular: 300,
        fontFamily: 'Inter',
        fontWeightBold: 900,
        fontWeightMedium: 600,
    },
    spacing: 8,
    shape: {
        borderRadius: 24
    },
      components: {
    MuiDataGrid: {
      styleOverrides: {
      root: {
        border: '2px solid #446443',   // outer border
      },
      columnHeaders: {
        backgroundColor: '#446443',
        borderBottom: '2px solid #446443',   // header bottom border
        color: '#ffffff',
      },
      columnSeparator: {
        color: '#446443',   // vertical grid lines
      },
      cell: {
        borderBottom: '1px solid #446443',   // row grid lines
      },
      footerContainer: {
        borderTop: '2px solid #446443',      // footer border
      },
    },
  },
  //override hyperlink color to match the theme
  MuiLink: {
    styleOverrides: {
      root: {
        color: '#19311e',
        '&:hover': {
          color: '#19311e',
        },
      },
    },
  },
}
});

// App is the root component of our application and as children contain all our pages
// We use React Router's BrowserRouter and Routes components to define the pages for
// our application, with each Route component representing a page and the common
// NavBar component allowing us to navigate between pages (with hyperlinks)
export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <NavBar />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/ParkVisitDiary" element={<ParkVisitDiaryPage />} />
          <Route path="/WildlifeGuide" element={<WildlifeGuidePage />} />
          <Route path="/RestaurantPlanner" element={<RestaurantPlannerPage />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}