import { useEffect, useState } from 'react';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';
import { Box } from '@mui/material';

const baseIp = import.meta.env.VITE_API_URL;



export default function Battery({computerId}) {
  const [battery, setBattery] = useState([]);
  
  useEffect(() => {
    async function fetchStorages() {
      const response = await fetch(`${baseIp}/battery/${computerId.id}`);
      const data = await response.json();
      console.log("storages =>", data);
      setBattery(data);
    }
    fetchStorages();
  }, [computerId]);

  return (
    <Box>

    <TableContainer component={Paper} sx={{ borderRadius: 2, boxShadow: 1, border: '1px solid #e2e8f0' }}>
      <Table sx={{ minWidth: 650 }} aria-label="storage specification table">
        <TableHead sx={{ bgcolor: '#f8fafc' }}>
          <TableRow>
            <TableCell sx={{ fontWeight: 'bold', color: '#475569', borderRight: '1px solid #e2e8f0' }}>Name</TableCell>
            <TableCell sx={{ fontWeight: 'bold', color: '#475569', borderRight: '1px solid #e2e8f0' }}>Design Capacity</TableCell>
            <TableCell sx={{ fontWeight: 'bold', color: '#475569', borderRight: '1px solid #e2e8f0' }}>Full Charge Capacity</TableCell>
            <TableCell sx={{ fontWeight: 'bold', color: '#475569', borderRight: '1px solid #e2e8f0' }}>Healthy</TableCell>

            <TableCell sx={{ fontWeight: 'bold', color: '#475569' }}>Status</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {battery.map((row) => (
            <TableRow key={row.id}>

              <TableCell sx={{ borderRight: '1px solid #e2e8f0' }}>{row.battery_name}</TableCell>
              <TableCell sx={{ borderRight: '1px solid #e2e8f0' }}>{row.design_capacity}</TableCell>
              <TableCell sx={{ borderRight: '1px solid #e2e8f0' }}>{row.full_charge_capacity}</TableCell>
              <TableCell sx={{ borderRight: '1px solid #e2e8f0' }}>{row.health_percent}</TableCell>
              <TableCell>{row.status}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
    </Box>
  );
}