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



export default function Storages({computerId}) {
  const [storages, setStorages] = useState([]);
  
  useEffect(() => {
    async function fetchStorages() {
      const response = await fetch(`${baseIp}/storages/${computerId.id}`);
      const data = await response.json();
      console.log("storages =>", data);
      setStorages(data);
    }
    fetchStorages();
  }, [computerId]);

  return (
    <Box>

    <TableContainer component={Paper} sx={{ borderRadius: 2, boxShadow: 1, border: '1px solid #e2e8f0' }}>
      <Table sx={{ minWidth: 650 }} aria-label="storage specification table">
        <TableHead sx={{ bgcolor: '#f8fafc' }}>
          <TableRow>
            <TableCell sx={{ fontWeight: 'bold', color: '#475569', borderRight: '1px solid #e2e8f0' }}>Slot</TableCell>
            <TableCell sx={{ fontWeight: 'bold', color: '#475569', borderRight: '1px solid #e2e8f0' }}>Storage Name</TableCell>
            <TableCell sx={{ fontWeight: 'bold', color: '#475569', borderRight: '1px solid #e2e8f0' }}>Serial Number</TableCell>
            <TableCell sx={{ fontWeight: 'bold', color: '#475569', borderRight: '1px solid #e2e8f0' }}>Storage Type</TableCell>
            <TableCell sx={{ fontWeight: 'bold', color: '#475569', borderRight: '1px solid #e2e8f0' }}>Capacity</TableCell>
            <TableCell sx={{ fontWeight: 'bold', color: '#475569', borderRight: '1px solid #e2e8f0' }}>Health Status</TableCell>
            <TableCell sx={{ fontWeight: 'bold', color: '#475569', borderRight: '1px solid #e2e8f0' }}>Interface Type</TableCell>
            <TableCell sx={{ fontWeight: 'bold', color: '#475569' }}>Mode</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {storages.map((row) => (
            <TableRow key={row.id}>
              <TableCell component="th" scope="row" sx={{ fontWeight: 'medium', borderRight: '1px solid #e2e8f0' }}>
                {row.slot_num}
              </TableCell>
              <TableCell sx={{ borderRight: '1px solid #e2e8f0' }}>{row.storage_name}</TableCell>
              <TableCell sx={{ borderRight: '1px solid #e2e8f0' }}>{row.serial_no}</TableCell>
              <TableCell sx={{ borderRight: '1px solid #e2e8f0' }}>{row.storage_type}</TableCell>
              <TableCell sx={{ borderRight: '1px solid #e2e8f0' }}>{row.capacity} GB</TableCell>
              <TableCell sx={{ borderRight: '1px solid #e2e8f0' }}>{row.health_status}</TableCell>
              <TableCell sx={{ borderRight: '1px solid #e2e8f0' }}>{row.interface_type}</TableCell>
              <TableCell>{row.mode}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
    </Box>
  );
}