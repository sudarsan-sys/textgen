import React from 'react';
import { AppBar, Toolbar, Typography, IconButton, Switch, Box } from '@mui/material';
import Brightness4Icon from '@mui/icons-material/Brightness4';
import Brightness7Icon from '@mui/icons-material/Brightness7';

const Header = ({ darkMode, toggleDarkMode }) => {
  return (
    <AppBar position="static" color="primary" enableColorOnDark>
      <Toolbar>
        <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
          AI Text Generator
        </Typography>
        <Box display="flex" alignItems="center">
          <Brightness4Icon sx={{ mr: 1 }} />
          <Switch
            checked={darkMode}
            onChange={toggleDarkMode}
            color="default"
            inputProps={{ 'aria-label': 'toggle dark mode' }}
          />
          <Brightness7Icon sx={{ ml: 1 }} />
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Header;
