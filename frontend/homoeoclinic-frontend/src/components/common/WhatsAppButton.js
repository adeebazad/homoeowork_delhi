import React from 'react';
import { Fab, Tooltip } from '@mui/material';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';

const WhatsAppButton = () => {
  // Replace this with your actual WhatsApp business or personal number
  // It must include the country code without the '+' sign.
  // Example for India: '919876543210'
  const DOCTOR_WHATSAPP_NUMBER = '919876543210'; 
  
  // Optional default message to auto-populate the chat
  const DEFAULT_MESSAGE = "Hello Dr. Azad, I would like to book an appointment or ask a question regarding my health.";

  const handleClick = () => {
    const url = `https://wa.me/${DOCTOR_WHATSAPP_NUMBER}?text=${encodeURIComponent(DEFAULT_MESSAGE)}`;
    window.open(url, '_blank');
  };

  return (
    <Tooltip title="Chat with Doctor on WhatsApp" placement="left">
      <Fab
        color="success"
        aria-label="whatsapp"
        onClick={handleClick}
        sx={{
          position: 'fixed',
          bottom: 24,
          right: 24,
          zIndex: 1000,
          backgroundColor: '#25D366', // Official WhatsApp Green
          '&:hover': {
            backgroundColor: '#128C7E',
            transform: 'scale(1.1)',
          },
          transition: 'all 0.3s ease-in-out',
        }}
      >
        <WhatsAppIcon sx={{ color: 'white', fontSize: 32 }} />
      </Fab>
    </Tooltip>
  );
};

export default WhatsAppButton;
