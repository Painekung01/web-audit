import React from 'react';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';
import Box from '@mui/material/Box';
import FormControl from '@mui/material/FormControl';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import InputBase from '@mui/material/InputBase';
import { styled } from '@mui/material/styles';
import { parseDatabaseDateTime } from '../../utilities/dateTime';

const BootstrapInput = styled(InputBase)(() => ({
  '& .MuiInputBase-input': {
    position: 'relative',
    backgroundColor: 'transparent',
    fontSize: '0.875rem',
    padding: '0',
    border: 'none',
    outline: 'none',
    fontFamily: [
      '-apple-system',
      'BlinkMacSystemFont',
      '"Segoe UI"',
      'Roboto',
      '"Helvetica Neue"',
      'Arial',
      'sans-serif',
      '"Apple Color Emoji"',
      '"Segoe UI Emoji"',
      '"Segoe UI Symbol"',
    ].join(','),
    '&:focus': {
      outline: 'none',
      border: 'none',
    },
  },
}));

export default function Profiles({ formData = {}, setFormData, departments = [], computerId }) {
  const data = formData && Object.keys(formData).length > 0 ? formData : (computerId || {});

  const handleChange = (field, value) => {
    if (setFormData) {
      setFormData((prev) => ({
        ...prev,
        [field]: value,
      }));
    }
  };

  const dateFormat = (isoString) => {
    const parts = parseDatabaseDateTime(isoString);
    if (!parts) return '-';

    const pad = (n) => String(n).padStart(2, '0');
    const day = pad(parts.day);
    const month = pad(parts.month);
    const year = parts.year;

    const hours = pad(parts.hour);
    const minutes = pad(parts.minute);
    const seconds = pad(parts.second);

    return `${day}/${month}/${year} : ${hours}:${minutes}:${seconds}`;
  };

  const rows = [
    // Row 1
    [
      { label: 'Computer Name', value: data.computer_name, type: 'text' },
      { label: 'Computer Type', value: data.com_type, type: 'text' },
      { label: 'Product Name', value: data.product_name, type: 'text' },
    ],
    // Row 2
    [
      {
        label: 'Department',
        value: data.dept,
        type: 'select',
        highlight: true,
        field: 'dept',
      },
      { label: 'Brand', value: data.brand, type: 'text' },
      { label: 'Main Board', value: data.main_board, type: 'text' },
    ],
    // Row 3
    [
      {
        label: 'Asset',
        value: data.asset,
        type: 'input',
        highlight: true,
        field: 'asset',
      },
      { label: 'Model', value: data.model, type: 'text' },
      { label: 'Serial Number', value: data.serial_no, type: 'text' },
    ],
    [
      
      { label: 'Update Time', value: dateFormat(data.updated_time), type: 'text' },
      { label: 'Active Time', value: dateFormat(data.last_online),    type: 'text' },
    ],
  ];

  return (
    <Box sx={{ width: '100%', minWidth: 0 }}>
      <TableContainer
        component={Paper}
        sx={{
          borderRadius: 2,
          boxShadow: 1,
          border: '1px solid #e2e8f0',
          overflowX: 'auto',
        }}
      >
        <Table sx={{ width: '100%', minWidth: 650 }} size="small" aria-label="hardware profile table">
          <TableBody>
            {rows.map((rowPairs, rowIndex) => (
              <TableRow key={rowIndex}>
                {rowPairs.map((cell, cellIndex) => {
                  const isLastPair = cellIndex === rowPairs.length - 1;
                  return (
                    <React.Fragment key={cell.label}>
                      {/* Label TableCell */}
                      <TableCell
                        component="th"
                        sx={{
                          fontWeight: 'bold',
                          bgcolor: cell.highlight ? '#EBF5FF' : '#f8fafc',
                          color: '#475569',
                          borderRight: '1px solid #e2e8f0',
                          borderBottom: rowIndex === rows.length - 1 ? 'none' : '1px solid #e2e8f0',
                          width: '15%',
                          whiteSpace: 'nowrap',
                          py: 1,
                          px: 1.5,
                        }}
                      >
                        {cell.label}
                      </TableCell>

                      {/* Value TableCell */}
                      <TableCell
                        sx={{
                          borderRight: isLastPair ? 'none' : '1px solid #e2e8f0',
                          borderBottom: rowIndex === rows.length - 1 ? 'none' : '1px solid #e2e8f0',
                          fontWeight: 'medium',
                          width: isLastPair ? '19%' : '18%',
                          py: 0.75,
                          px: 1.5,
                          fontSize: '0.875rem',
                        }}
                      >
                        {cell.type === 'select' ? (
                          <FormControl fullWidth variant="standard">
                            <Select
                              sx={{
                                width: '100%',
                                fontSize: '0.875rem',
                                '& .MuiSelect-select': {
                                  py: 0.25,
                                  px: 0,
                                },
                              }}
                              id="department-select"
                              value={cell.value ?? ''}
                              onChange={(event) => handleChange(cell.field, event.target.value)}
                              input={<BootstrapInput />}
                            >
                              {departments?.map((department) => (
                                <MenuItem key={department.id} value={department.id}>
                                  {department.code}
                                </MenuItem>
                              ))}
                            </Select>
                          </FormControl>
                        ) : cell.type === 'input' ? (
                          <BootstrapInput
                            fullWidth
                            id="asset-input"
                            value={cell.value ?? ''}
                            onChange={(event) => handleChange(cell.field, event.target.value)}
                            placeholder="Asset..."
                            sx={{ width: '100%' }}
                          />
                        ) : (
                          cell.value || '---'
                        )}
                      </TableCell>
                    </React.Fragment>
                  );
                })}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}
