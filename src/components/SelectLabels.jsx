import * as React from 'react';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import FormHelperText from '@mui/material/FormHelperText';
import FormControl from '@mui/material/FormControl';
import Select from '@mui/material/Select';

export default function SelectLabels({onFilterChange,value,menuItems}) {
  const id = React.useId();
  const noLabelId = React.useId();
  const [age, setAge] = React.useState('');

  // const handleChange = (event) => {
  //   console.log(`select ${event.target.value}`)
  //   setAge(event.target.value);
  // };

  return (
    <div>
      <FormControl sx={{  minWidth: 250, marginBottom: "1.5rem" }}>
        <InputLabel id={`${id}-label`}>Age</InputLabel>
        <Select
          aria-describedby={`${id}-helper-text`}
          labelId={`${id}-label`}
          id={id}
          value={value}
          label="Age"
          onChange={onFilterChange}
        >
          <MenuItem value="">
            <em>None</em>
          </MenuItem>
          {menuItems.map((item) => (
            <MenuItem key={item.value} value={item.field}>
              {item.headerName}
            </MenuItem>
          ))}
        </Select>
      </FormControl>

    </div>
  );
}
