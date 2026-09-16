// /network/:computer_id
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


export default function Networks({computerId}) {
  const [networks, setNetworks] = useState([]);
  
  useEffect(() => {
    async function fetNetworks() {
      const response = await fetch(`${baseIp}/network/${computerId.id}`);
      const data = await response.json();
      console.log("network =>", data);
      setNetworks(data);
    }
    fetNetworks();
  }, [computerId]);

  return (
    <Box>

    <TableContainer component={Paper} sx={{ borderRadius: 2, boxShadow: 1, border: '1px solid #e2e8f0' }}>
      <Table sx={{ minWidth: 650 }} aria-label="ram specification table">
        <TableHead sx={{ bgcolor: '#f8fafc' }}>
          <TableRow>
            <TableCell sx={{ fontWeight: 'bold', color: '#475569', borderRight: '1px solid #e2e8f0' }}>Name</TableCell>
            <TableCell sx={{ fontWeight: 'bold', color: '#475569', borderRight: '1px solid #e2e8f0' }}>Mac Address</TableCell>
            <TableCell sx={{ fontWeight: 'bold', color: '#475569', borderRight: '1px solid #e2e8f0' }}>Status </TableCell>

            <TableCell sx={{ fontWeight: 'bold', color: '#475569' }}>Ipv4 </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {networks.map((row) => (
            <TableRow key={row.id}>

              <TableCell sx={{ borderRight: '1px solid #e2e8f0' }}>{row.name}</TableCell>
              <TableCell sx={{ borderRight: '1px solid #e2e8f0' }}>{row.mac_address}</TableCell>
              <TableCell sx={{ borderRight: '1px solid #e2e8f0' }}>{row.status} </TableCell>

     
              <TableCell>{row.ipv4}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
    </Box>
  );
}