import * as React from 'react';
import OutlinedInput from '@mui/material/OutlinedInput';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import FormControl from '@mui/material/FormControl';
import ListItemText from '@mui/material/ListItemText';
import Select from '@mui/material/Select';
import CheckBoxOutlineBlankIcon from '@mui/icons-material/CheckBoxOutlineBlank';
import CheckBoxIcon from '@mui/icons-material/CheckBox';

const ITEM_HEIGHT = 58;
const ITEM_PADDING_TOP = 8;
const MenuProps = {
  slotProps: {
    paper: {
      style: {
        maxHeight: ITEM_HEIGHT * 4.5 + ITEM_PADDING_TOP,
        width: 250,
      },
    },
  },
};

export default function MultipleSelectCheckmarks({ selectedFields = [], onChange, columns = [] }) {
  return (
    <FormControl sx={{ minWidth: 260 }}>
      <InputLabel id="multiple-checkbox-label">Filter Columns</InputLabel>
      <Select
        labelId="multiple-checkbox-label"
        id="multiple-checkbox"
        multiple
        value={selectedFields}
        onChange={onChange}
        input={<OutlinedInput label="Filter Columns" />}
        renderValue={(selected) => {
          if (selected.length === 0) return <em>None</em>;
          return selected
            .map((field) => {
              const col = columns.find((c) => c.field === field);
              return col ? col.headerName : field;
            })
            .join(', ');
        }}
        MenuProps={MenuProps}
      >
        {columns.map((col) => {
          const selected = selectedFields.includes(col.field);
          const SelectionIcon = selected ? CheckBoxIcon : CheckBoxOutlineBlankIcon;

          return (
            <MenuItem key={col.field} value={col.field}>
              <SelectionIcon
                fontSize="small"
                style={{ marginRight: 8, padding: 9, boxSizing: 'content-box' }}
              />
              <ListItemText primary={col.headerName} />
            </MenuItem>
          );
        })}
      </Select>
    </FormControl>
  );
}

