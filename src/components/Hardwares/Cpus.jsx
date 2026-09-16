import React, { useEffect ,useState} from 'react';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';
import { Box } from '@mui/material';

const baseIp = import.meta.env.VITE_API_URL;

const rows = [
  { slot: 'Slot 1', capacity: '8 GB', manufacturer: 'Samsung', partNumber: 'M425R1GB4BB0-CQKOL' },
  { slot: 'Slot 2', capacity: '8 GB', manufacturer: 'Samsung', partNumber: 'M425R1GB4BB0-CQKOL' },
];

export default function Cpus({computerId}) {
  const [cpus, setCpus] = useState([]);
  
  useEffect(() => {
    async function fetchCpus() {
      const response = await fetch(`${baseIp}/cpus/${computerId.id}`);
      const data = await response.json();
      console.log("cpu =>", data);
      setCpus(data);
    }
    fetchCpus();
  }, [computerId]);

  return (
    <Box>

    <TableContainer component={Paper} sx={{ borderRadius: 2, boxShadow: 1, border: '1px solid #e2e8f0' }}>
      <Table sx={{ minWidth: 650 }} aria-label="ram specification table">
        <TableHead sx={{ bgcolor: '#f8fafc' }}>
          <TableRow>
            <TableCell sx={{ fontWeight: 'bold', color: '#475569', borderRight: '1px solid #e2e8f0' }}>Cpu</TableCell>
            <TableCell sx={{ fontWeight: 'bold', color: '#475569', borderRight: '1px solid #e2e8f0' }}>Brand</TableCell>
            <TableCell sx={{ fontWeight: 'bold', color: '#475569', borderRight: '1px solid #e2e8f0' }}>Core </TableCell>
            <TableCell sx={{ fontWeight: 'bold', color: '#475569',borderRight: '1px solid #e2e8f0' }}>Threads</TableCell>
            <TableCell sx={{ fontWeight: 'bold', color: '#475569' }}>Base Speed</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {cpus.map((row) => (
            <TableRow key={row.id}>
              <TableCell component="th" scope="row" sx={{ fontWeight: 'medium', borderRight: '1px solid #e2e8f0' }}>
                {row.cpu}
              </TableCell>
              <TableCell sx={{ borderRight: '1px solid #e2e8f0' }}>{row.brand}</TableCell>
              <TableCell sx={{ borderRight: '1px solid #e2e8f0' }}>{row.cores}</TableCell>
              <TableCell sx={{ borderRight: '1px solid #e2e8f0' }}>{row.threads}</TableCell>
              <TableCell>{row.base_speed}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
    </Box>
  );
}