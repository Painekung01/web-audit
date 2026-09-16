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


export default function Gpus({computerId}) {
  const [gpus, setGpus] = useState([]);
  
  useEffect(() => {
    async function fetchGpus() {
      const response = await fetch(`${baseIp}/gpus/${computerId.id}`);
      const data = await response.json();
      console.log("gpu =>", data);
      setGpus(data);
    }
    fetchGpus();
  }, [computerId]);

  return (
    <Box>

    <TableContainer component={Paper} sx={{ borderRadius: 2, boxShadow: 1, border: '1px solid #e2e8f0' }}>
      <Table sx={{ minWidth: 650 }} aria-label="ram specification table">
        <TableHead sx={{ bgcolor: '#f8fafc' }}>
          <TableRow>
            <TableCell sx={{ fontWeight: 'bold', color: '#475569', borderRight: '1px solid #e2e8f0' }}>Gpu</TableCell>
            <TableCell sx={{ fontWeight: 'bold', color: '#475569', borderRight: '1px solid #e2e8f0' }}>Brand</TableCell>
            <TableCell sx={{ fontWeight: 'bold', color: '#475569', borderRight: '1px solid #e2e8f0' }}>Type </TableCell>
            <TableCell sx={{ fontWeight: 'bold', color: '#475569',borderRight: '1px solid #e2e8f0' }}>Vram</TableCell>
            <TableCell sx={{ fontWeight: 'bold', color: '#475569',borderRight: '1px solid #e2e8f0' }}>Share Rams</TableCell>
            <TableCell sx={{ fontWeight: 'bold', color: '#475569' }}>Totals </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {gpus.map((row) => (
            <TableRow key={row.id}>
              <TableCell component="th" scope="row" sx={{ fontWeight: 'medium', borderRight: '1px solid #e2e8f0' }}>
                {row.vga}
              </TableCell>
              <TableCell sx={{ borderRight: '1px solid #e2e8f0' }}>{row.brand}</TableCell>
              <TableCell sx={{ borderRight: '1px solid #e2e8f0' }}>{row.gpu_type}</TableCell>
              <TableCell sx={{ borderRight: '1px solid #e2e8f0' }}>{row.vram} GB</TableCell>
              <TableCell sx={{ borderRight: '1px solid #e2e8f0' }}>{row.shared_memory}</TableCell>

     
              <TableCell>{row.total_memory}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
    </Box>
  );
}