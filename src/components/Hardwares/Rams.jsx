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

export default function Rams({computerId}) {
  const [rams, setRams] = useState([]);
  
  useEffect(() => {
    async function fetchRams() {
      const response = await fetch(`${baseIp}/rams/${computerId.id}`);
      const data = await response.json();
      console.log("ram =>", data);
      setRams(data);
    }
    fetchRams();
  }, [computerId]);
 const totalSize = rams.reduce((sum, item) => sum + item.size, 0);
 const minSpeed = Math.min(...rams.map(item => item.speed));
  return (
    <Box sx={{ width: '100%', minWidth: 0 }}>
      <TableContainer component={Paper} sx={{ borderRadius: 2, boxShadow: 1, border: '1px solid #e2e8f0', marginBottom: "1rem", overflowX: 'auto' }}>
      <Table sx={{ width: '100%' }} aria-label="ram summary table">
        <TableBody>
          {/* แถวที่ 1 */}
          <TableRow>
            <TableCell component="th" sx={{ bgcolor: '#f8fafc', fontWeight: 'bold', color: '#475569', borderRight: '1px solid #e2e8f0' }}>
              Total
            </TableCell>
            <TableCell sx={{ borderRight: '1px solid #e2e8f0', fontWeight: 'medium' }}>
              {totalSize} {rams[0]?.ram_unit}
            </TableCell>
            <TableCell component="th" sx={{ bgcolor: '#f8fafc', fontWeight: 'bold', color: '#475569', borderRight: '1px solid #e2e8f0' }}>
             Max Speed
            </TableCell>
            <TableCell sx={{  fontWeight: 'medium' }}>
              {minSpeed} MT/s
            </TableCell> 
          </TableRow>

          {/* แถวที่ 2 */}
          <TableRow>
            <TableCell component="th" sx={{ bgcolor: '#f8fafc', fontWeight: 'bold', color: '#475569', borderRight: '1px solid #e2e8f0' }}>
              Storage Type
            </TableCell>
            <TableCell sx={{ borderRight: '1px solid #e2e8f0', fontWeight: 'medium' }}>
              {rams[0]?.type}
            </TableCell>
            <TableCell component="th" sx={{ bgcolor: '#f8fafc', fontWeight: 'bold', color: '#475569', borderRight: '1px solid #e2e8f0' }}>
              Form Factor
            </TableCell>
            <TableCell sx={{ fontWeight: 'medium' }}>
            {rams[0]?.form_factor}
            </TableCell>
          </TableRow>

          {/* แถวที่ 3 (Form Factor ยาวข้ามคอลัมน์) */}
          {/* <TableRow>
            <TableCell component="th" sx={{ bgcolor: '#f8fafc', fontWeight: 'bold', color: '#475569', borderRight: '1px solid #e2e8f0' }}>
              Form Factor
            </TableCell>
            <TableCell colSpan={3} sx={{ fontWeight: 'medium' }}>
              SODIMM
            </TableCell>
          </TableRow> */}
        </TableBody>
      </Table>
    </TableContainer>
    <TableContainer component={Paper} sx={{ borderRadius: 2, boxShadow: 1, border: '1px solid #e2e8f0', overflowX: 'auto' }}>
      <Table sx={{ width: '100%', minWidth: 450 }} aria-label="ram specification table">
        <TableHead sx={{ bgcolor: '#f8fafc' }}>
          <TableRow>
            <TableCell sx={{ fontWeight: 'bold', color: '#475569', borderRight: '1px solid #e2e8f0' }}>Slot</TableCell>
            <TableCell sx={{ fontWeight: 'bold', color: '#475569', borderRight: '1px solid #e2e8f0' }}>Capacity</TableCell>
            <TableCell sx={{ fontWeight: 'bold', color: '#475569', borderRight: '1px solid #e2e8f0' }}>Brand</TableCell>
            <TableCell sx={{ fontWeight: 'bold', color: '#475569',borderRight: '1px solid #e2e8f0' }}>Part Number</TableCell>
            <TableCell sx={{ fontWeight: 'bold', color: '#475569' }}>Speed</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {rams.map((row) => (
            <TableRow key={row.id}>
              <TableCell component="th" scope="row" sx={{ fontWeight: 'medium', borderRight: '1px solid #e2e8f0' }}>
                {row.slot_num}
              </TableCell>
              <TableCell sx={{ borderRight: '1px solid #e2e8f0' }}>{row.size}</TableCell>
              <TableCell sx={{ borderRight: '1px solid #e2e8f0' }}>{row.brand}</TableCell>
              <TableCell sx={{ borderRight: '1px solid #e2e8f0' }}>{row.part_number}</TableCell>
              <TableCell>{row.speed} MT/s</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
    </Box>
  );
}