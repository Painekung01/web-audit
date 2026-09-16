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

export default function Printer({ computerId }) {
    const [battery, setBattery] = useState([]);

    useEffect(() => {
        async function fetchStorages() {
            const response = await fetch(`${baseIp}/printer/${computerId.id}`);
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
                            <TableCell sx={{ fontWeight: 'bold', color: '#475569', borderRight: '1px solid #e2e8f0' }}>Ip</TableCell>
                            <TableCell sx={{ fontWeight: 'bold', color: '#475569', borderRight: '1px solid #e2e8f0' }}>Department</TableCell>
                            <TableCell sx={{ fontWeight: 'bold', color: '#475569' }}>Is Default</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {battery.map((row) => {
                            const isDefault = row.is_default === 1 || row.is_default === '1';

                            return (
                                <TableRow 
                                    key={row.id}
                                    sx={{ 
                                        bgcolor: isDefault ? 'rgb(235, 245, 255)' : 'inherit',
                                        
                                    }}
                                >
                                    <TableCell sx={{ borderRight: '1px solid #e2e8f0', fontWeight: isDefault ? 'bold' : 'normal' }}>
                                        {row.printer_name}
                                    </TableCell>
                                    <TableCell sx={{ borderRight: '1px solid #e2e8f0', fontWeight: isDefault ? 'bold' : 'normal' }}>
                                        {row.ip_port}
                                    </TableCell>
                                    <TableCell sx={{ borderRight: '1px solid #e2e8f0', fontWeight: isDefault ? 'bold' : 'normal' }}>
                                        {row.departments}
                                    </TableCell>
                                    <TableCell sx={{ fontWeight: isDefault ? 'bold' : 'normal' }}>
                                        {row.is_default}
                                    </TableCell>
                                </TableRow>
                            );
                        })}
                    </TableBody>
                </Table>
            </TableContainer>
        </Box>
    );
}