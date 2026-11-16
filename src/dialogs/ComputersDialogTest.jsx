import { useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  MenuItem,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import {
  AccountTreeOutlined,
  AppsOutlined,
  BatteryChargingFullOutlined,
  Close,
  ComputerOutlined,
  EditOutlined,
  History,
  HomeRounded,
  InfoOutlined,
  LaptopWindowsOutlined,
  MemoryOutlined,
  SmartDisplayOutlined,
  StorageOutlined,
  WindowOutlined,
} from '@mui/icons-material';
import dayjs from 'dayjs';
import { updateComputer } from '../services/computerService';
import { getComputerHardware } from '../services/hardwareService';
import { parseDatabaseDateTime } from '../utilities/dateTime';
import RamIcon from '../components/icons/RamIcon';
import GpuIcon from '../components/icons/GpuIcon';
import DisplayIcon from '../components/icons/DisplayIcon';
const blue = '#1677ff';
const border = '#e0e7f1';

const sections = [
  ['Overview', HomeRounded],
  ['Hardware & Profile', ComputerOutlined],
  ['CPU', MemoryOutlined],
  ['RAM', RamIcon],
  ['Storage', StorageOutlined],
  ['Battery',BatteryChargingFullOutlined],
  ['GPU', GpuIcon],
  ['Display',DisplayIcon],
  ['Network', AccountTreeOutlined],
  ['Programs', AppsOutlined],
  ['OS & Office', WindowOutlined],
  ['History', History],
];

const hardware = {
  CPU: [
    'cpus',
    [
      ['cpu', 'CPU'],
      ['brand', 'Brand'],
      ['cores', 'Cores'],
      ['threads', 'Threads'],
      ['base_speed', 'Base Speed'],
    ],
  ],
  RAM: [
    'rams',
    [
      ['slot_num', 'Slot'],
      ['size', 'Size'],
      ['brand', 'Brand'],
      ['part_number', 'Part Number'],
      ['speed', 'Speed (MT/s)'],
    ],
  ],
  Storage: [
    'storages',
    [
      ['slot_num', 'Slot'],
      ['storage_name', 'Storage'],
      ['capacity', 'Capacity (GB)'],
      ['storage_type', 'Type'],
      ['health_status', 'Health'],
      ['interface_type', 'Interface'],
    ],
  ],
  Battery: [
    'battery',
    [
      ['battery_name', 'Name'],
      ['design_capacity', 'Design Capacity'],
      ['full_charge_capacity', 'Full Charge Capacity'],
      ['health_percent', 'Health (%)'],
      ['status', 'Status'],
    ],
  ],
  GPU: [
    'gpus',
    [
      ['vga', 'GPU'],
      ['gpu_type', 'Type'],
      ['vram', 'VRAM (GB)'],
      ['shared_memory', 'Shared Memory'],
    ],
  ],
  Display: [
    'display',
    [
      ['display_name', 'Name'],
      ['display_type', 'Type'],
      ['connection_type', 'Connection Type'],
    ],
  ],
  Network: [
    'network',
    [
      ['name', 'Adapter'],
      ['mac_address', 'MAC Address'],
      ['ipv4', 'IP Address'],
      ['status', 'Status'],
    ],
  ],
  Programs: [
    'programs',
    [
      ['program_name', 'Program Name'],
    ],
  ],
};

const editable = [
  ['computer_name', 'Computer Name'],
  ['dept', 'Department'],
  ['asset', 'Asset Tag'],
  ['location', 'Location'],
  ['status', 'Status'],
  ['status_remark', 'Status Remark'],
  ['spec_remark', 'Specification Remark'],
  ['purchase_date', 'Purchase Date', 'date'],
  ['warranty_date', 'Warranty Date', 'date'],
  ['remark', 'Remark'],
  ['remark2', 'Remark 2'],
];

const display = (value) =>
  value === null || value === undefined || value === '' ? '—' : String(value);

const date = (value) => {
  const parts = parseDatabaseDateTime(value);
  if (!parts) return '—';

  const pad = (number) => String(number).padStart(2, '0');
  return `${pad(parts.day)}/${pad(parts.month)}/${parts.year} ${pad(parts.hour)}:${pad(parts.minute)}:${pad(parts.second)}`;
};

function InfoCardTest({ title, icon: Icon, rows, action }) {
  return (
    <Paper
      variant="outlined"
      sx={{
        borderColor: border,
        borderRadius: 2,
        overflow: 'hidden',
        boxShadow: 'none',
      }}
    >
      <Box
        sx={{
          px: 2,
          py: 1.4,
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          bgcolor: '#f8faff',
          borderBottom: `1px solid ${border}`,
        }}
      >
        <Icon sx={{ color: blue, fontSize: 22 }} />
        <Typography sx={{ fontWeight: 700, flex: 1 }}>{title}</Typography>
        {action}
      </Box>

      <Table size="small" aria-label={title} sx={{ tableLayout: 'fixed' }}>
        <TableBody>
          {rows.map(([label, value]) => (
            <TableRow key={label} sx={{ '&:last-child > *': { borderBottom: 0 } }}>
              <TableCell
                component="th"
                scope="row"
                sx={{
                  width: '41%',
                  color: '#53627c',
                  borderColor: border,
                  borderRight: `1px solid ${border}`,
                  py: 0.85,
                }}
              >
                {label} 
              </TableCell>
              <TableCell
                sx={{
                  color: '#29364e',  
                  borderColor: border,
                  overflowWrap: 'anywhere',
                  py: 0.85,
                }}
              >
                {display(value)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Paper>
  );
}

function ComputersDialogSessionTest({
  computer,
  departments,
  onClose,
  onSaveSuccess,
}) {
  const [form, setForm] = useState(() => ({ ...computer }));
  const [section, setSection] = useState('Overview');
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [resources, setResources] = useState({});

  useEffect(() => {
    if (computer.id == null) return;
    const controller = new AbortController();

    Object.values(hardware).forEach(async ([endpoint]) => {
      try {
        const rows = await getComputerHardware(endpoint, computer.id, {
          signal: controller.signal,
        });
        if (!Array.isArray(rows)) {
          throw new Error(`Invalid ${endpoint} response`);
        }
        if (!controller.signal.aborted) {
          setResources((previous) => ({
            ...previous,
            [endpoint]: { rows },
          }));
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setResources((previous) => ({
            ...previous,
            [endpoint]: { rows: [], error: error.message },
          }));
        }
      }
    });

    return () => controller.abort();
  }, [computer.id]);

  const formatPayloadValue = (value, type) => {
  // ถ้าไม่มีค่า (null, undefined, หรือสตริงว่าง)
  if (!value) {
    // ถ้าเป็น date คืนค่า null, ถ้าเป็นชนิดอื่นคืนค่า ''
    return type === 'date' ? null : '';
  }

  // ถ้าเป็น date และมีค่า ให้แปลงฟอร์แมต
  if (type === 'date') {
    return dayjs(value).format('YYYY-MM-DD');
  }

  // ฟิลด์ทั่วไปคืนค่าเดิม
  return value;
};

  async function save() {
    setSaving(true);
    setSaveError('');

    try {
        const payload = Object.fromEntries(
          editable.map(([key, , type]) => [
            key,
            formatPayloadValue(form[key], type)
          ])
        );

      await updateComputer(form.serial_no, payload);
    } catch (error) {
      setSaveError(error.message);
      setSaving(false);
      return;
    }


    console.log("sdfsdddddddddddddddd")

    setSaving(false);
    setEditing(false);
    onSaveSuccess?.(form);
    onClose();
  }

  const handleEdit = () => {
    setSection('Hardware & Profile');
    setEditing(true);
  };

  const handleCancelEdit = () => {
    setForm({ ...computer });
    setEditing(false);
    setSaveError('');
  };

  useEffect(()=> {
    console.log("form => ",form)
  },[form])

  const department = departments.find(
    (item) => String(item.id) === String(form.dept)
  );

  const basicRows = [
    ['Computer Name', form.computer_name],
    ['Computer Type', form.com_type],
    ['Product Name', form.product_name],
    ['Brand', form.brand],
    ['Model', form.model],
    ['Serial Number', form.serial_no],
    ['Asset Tag', form.asset],
    ['Department', department?.code ?? form.dept],
    ['Last Online', date(form.last_online)],
    ['Last Update', date(form.updated_time)],
  ];

  const osRows = [
    ['OS', form.os],
    ['Architecture', form.architecture],
    ['OS Type', form.os_type],
    ['Office Software', form.office_software],
    ['Office Email', form.office_email],
  ];

  const quickRows = [
    ['User', form.user_name ?? form.username ?? form.user],
    ['Domain', form.domain],
    ['Location', form.location],
  ];

  const cpu = resources.cpus?.rows[0];
  const ram = resources.rams?.rows ?? [];
  const storage = resources.storages?.rows[0];
  const network = resources.network?.rows[0];

  const ramSizes = ram.map((row) => Number.parseFloat(row.size));
  const ramTotal =
    ramSizes.length && ramSizes.every(Number.isFinite)
      ? `${ramSizes.reduce((total, size) => total + size, 0)} GB`
      : '—';

  const currentHardware = hardware[section];
  const resource = currentHardware && resources[currentHardware[0]];
  const SectionIcon = sections.find(([label]) => label === section)[1];

  const getInputValue = (key,type,formNew) => {
    const value = formNew[key]

    if(value === null) return ''

    if(type === 'date'){
      return dayjs(value).format('YYYY-MM-DD');
    }

    return value
  }


   const convertNameFromDisplay = (name,type) => {

    console.log(name,type)
    if (name === "Unknown Display" && type === "Built-in"){
      return "Internal Display"
    }
    if (name === "Unknown Display" && type === "External"){
      return "External Display"
    }

    return name;
   }

  return (
    <Dialog
      open
      onClose={() => {
        if (!saving) onClose();
      }}
      fullWidth
      maxWidth={false}
      aria-labelledby="computer-dialog-test-title"
      slotProps={{
        paper: {
          sx: {
            width: 1250,
            maxWidth: 'calc(100% - 32px)',
            height: 950,
            maxHeight: 'calc(100dvh - 48px)',
            m: 2,
            borderRadius: 2.5,
            color: '#1d3155',
            backgroundImage: 'none',
            '& .MuiButton-root': { textTransform: 'none' },
          },
        },
      }}
    >
      {/* Dialog Header */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 2.5,
          px: { xs: 2, md: 3.5 },
          py: 2.2,
          borderBottom: `1px solid ${border}`,
        }}
      >
        <Box
          sx={{
            bgcolor: '#e5f1ff',
            color: blue,
            borderRadius: 3,
            p: 1.7,
            display: 'flex',
          }}
        >
          <LaptopWindowsOutlined sx={{ fontSize: 38 }} />
        </Box>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography
            id="computer-dialog-test-title"
            component="h2"
            sx={{
              fontSize: { xs: 18, md: 23 },
              fontWeight: 700,
              overflowWrap: 'anywhere',
            }}
          >
            Computer Details: {display(form.computer_name)}
          </Typography>
          <Typography sx={{ color: '#7786a2', mt: 0.3 }}>
            Asset and device information
          </Typography>
        </Box>
        <IconButton
          aria-label="Close computer details"
          onClick={onClose}
          disabled={saving}
        >
          <Close />
        </IconButton>
      </Box>

      {/* Main Body */}
      <DialogContent
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', md: 'row' },
          p: 0,
          overflow: 'hidden',
          minHeight: 0,
        }}
      >
        {/* Navigation Sidebar */}
        <List
          component="nav"
          aria-label="Computer details sections"
          sx={{
            width: { xs: '100%', md: 'fit-content' },
            minWidth: { md: 280 },
            maxWidth: { md: 320 },
            flexShrink: 0,
            bgcolor: '#f8fbff',
            p: 1.5,
            borderRight: `1px solid ${border}`,
            display: { xs: 'flex', md: 'block' },
            overflowX: 'hidden',
            overflowY: { xs: 'hidden', md: 'auto' },
            scrollbarWidth: 'thin',
            scrollbarColor: 'rgba(79, 96, 128, 0.55) transparent',
            '&::-webkit-scrollbar': {
              width: 6,
              height: 6,
            },
            '&::-webkit-scrollbar-track': {
              backgroundColor: 'transparent',
            },
            '&::-webkit-scrollbar-thumb': {
              backgroundColor: 'rgba(79, 96, 128, 0.55)',
              borderRadius: 8,
            },
          }}
        >
          {sections.map(([label, Icon]) => {
            const isSelected = section === label;
            return (
              <ListItemButton
                key={label}
                selected={isSelected}
                onClick={() => setSection(label)}
                sx={{
                  borderRadius: 1.5,
                  mb: 0.3,
                  minHeight: 47,
                  whiteSpace: 'nowrap',
                  flexShrink: 0,
                  borderLeft: '3px solid transparent',
                  '&.Mui-selected': {
                    color: blue,
                    bgcolor: '#e4f0ff',
                    borderLeftColor: blue,
                  },
                  '&.Mui-selected .MuiListItemIcon-root': {
                    color: blue,
                  },
                }}
              >
                <ListItemIcon sx={{ minWidth: 40, color: '#4f6080' }}>
                  <Icon fontSize="small" />
                </ListItemIcon>
                <ListItemText
                  primary={label}
                  slotProps={{
                    primary: {
                      fontSize: 14,
                      fontWeight: isSelected ? 700 : 500,
                    },
                  }}
                />
              </ListItemButton>
            );
          })}
        </List>

        {/* Detail Panel */}
        <Box
          component="section"
          aria-label={section}
          sx={{
            flex: 1,
            minWidth: 0,
            overflowY: 'auto',
            p: { xs: 2, md: 2.5 },
          }}
        >
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.4,
              color: blue,
              mb: 2.5,
            }}
          >
            <SectionIcon />
            <Typography component="h3" sx={{ fontWeight: 700 }}>
              {section} 
            </Typography>
          </Box>

          {/* Section: Overview */}
          {section === 'Overview' && (
            <>
              {/* Quick Stat Summary Cards */}
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' },
                  gap: 2,
                  mb: 2,
                }}
              >
                {[
                  [
                    'CPU',
                    MemoryOutlined,
                    cpu?.cpu,
                    cpu
                      ? `${display(cpu.cores)} Cores / ${display(cpu.threads)} Threads`
                      : '',
                  ],
                  [
                    'RAM',
                    MemoryOutlined,
                    ramTotal,
                    ram[0]?.memory_type ?? ram[0]?.type,
                  ],
                  [
                    'Storage',
                    StorageOutlined,
                    storage?.capacity != null ? `${storage.capacity} GB` : null,
                    storage?.storage_type,
                  ],
                ].map(([label, Icon, value, detail]) => (
                  <Box
                    key={label}
                    sx={{
                      display: 'flex',
                      gap: 1.8,
                      p: 1.8,
                      border: '1px solid #d7e9ff',
                      borderRadius: 2,
                      bgcolor: '#f3f9ff',
                      minWidth: 0,
                    }}
                  >
                    <Box
                      sx={{
                        bgcolor: '#e3f1ff',
                        borderRadius: 2.5,
                        p: 1.2,
                        height: 'fit-content',
                        color: blue,
                        display: 'flex',
                      }}
                    >
                      <Icon />
                    </Box>
                    <Box sx={{ minWidth: 0 }}>
                      <Typography variant="body2" sx={{ color: '#526483' }}>
                        {label}
                      </Typography>
                      <Typography
                        sx={{
                          fontSize: 14,
                          fontWeight: 700,
                          my: 0.5,
                          overflowWrap: 'anywhere',
                        }}
                      >
                        {display(value)}
                      </Typography>
                      <Typography variant="caption" sx={{ color: '#637594' }}>
                        {detail}
                      </Typography>
                    </Box>
                  </Box>
                ))}
              </Box>

              {computer.id != null &&
                ['cpus', 'rams', 'storages', 'network'].some(
                  (key) => !resources[key]
                ) && (
                  <Box role="status" sx={{ display: 'flex', gap: 1, mb: 2 }}>
                    <CircularProgress size={16} />
                    <Typography variant="caption">
                      Loading hardware details…
                    </Typography>
                  </Box>
                )}

              {['cpus', 'rams', 'storages', 'network'].some(
                (key) => resources[key]?.error
              ) && (
                <Alert severity="warning" sx={{ mb: 2 }}>
                  Some hardware details could not be loaded. Open the relevant
                  section for details.
                </Alert>
              )}

              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: { xs: '1fr', lg: '1fr 1fr' },
                  gap: 2,
                  alignItems: 'start',
                }}
              >
                <Box sx={{ display: 'grid', gap: 2 }}>
                  <InfoCardTest
                    title="Basic Information"
                    icon={ComputerOutlined}
                    rows={basicRows}
                    action={
                      <Button
                        size="small"
                        variant="outlined"
                        startIcon={<EditOutlined />}
                        onClick={handleEdit}
                      >
                        Edit
                      </Button>
                    }
                  />

                </Box>

                <Box sx={{ display: 'grid', gap: 2 }}>
                  <InfoCardTest
                    title="Operating System"
                    icon={WindowOutlined}
                    rows={osRows}
                  />
                </Box>
              </Box>
            </>
          )}

          {/* Section: Hardware & Profile */}
          {section === 'Hardware & Profile' && (
            <Box sx={{ display: 'grid', gap: 2 }}>
              <InfoCardTest
                title="Basic Information"
                icon={ComputerOutlined}
                rows={basicRows}
              />
              {editing ? (
                // ฟอร์มสำหรับแก้ไขข้อมูล (จะแสดงเมื่อกดปุ่ม Edit / editing === true)
                <Box
                  sx={{
                    display: 'grid',
                    // จัดเลย์เอาต์แบบ Grid: หน้าจอขนาดเล็ก (xs) แสดง 1 คอลัมน์, หน้าจอ sm ขึ้นไปแบ่ง 2 คอลัมน์
                    gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                    gap: 2, // ระยะห่างระหว่างช่องกรอก 16px
                    pt: 1,  // ระยะห่างด้านบน 8px
                  }}
                >
                  {/* วนลูปสร้างช่องกรอกข้อมูลตามฟิลด์ที่กำหนดไว้ใน array editable */}
                  {editable.map(([key, label, type]) => (
                    <TextField
                      key={key}
                      label={label} // ชื่อ label ที่แสดงบนหัวช่องกรอก เช่น 'Department', 'Asset Tag'
                      size="small"
                      fullWidth
                      disabled={saving} // ล็อกห้ามแก้ไขขณะที่กำลังบันทึกข้อมูล
                      select={key === 'dept'} // ถ้าเป็นฟิลด์แผนก ('dept') จะเปลี่ยนเป็น Dropdown (Select)
                      type={type ?? 'text'} // กำหนดประเภท input เช่น 'date' หรือค่าเริ่มต้นเป็น 'text'
                      value={getInputValue(key,type,form)}
                      onChange={(event) =>
                        // อัปเดตค่าใน state form เฉพาะฟิลด์ [key] นั้นๆ
                        setForm((previous) => ({
                          ...previous,
                          [key]: event.target.value,
                        }))
                      }
                      slotProps={{
                        // ให้ label ลอยอยู่ด้านบนเสมอ เพื่อไม่ให้บังข้อมูลวันที่หรือค่าใน Select
                        inputLabel: { shrink: true },
                      }}
                    >
                      {/* รายการตัวเลือกสำหรับ Dropdown แผนก (เมื่อ key === 'dept') */}
                      {key === 'dept' ? (
                        [ 
                          // ตัวเลือกแรกสำหรับกรณีไม่ระบุแผนก / ล้างค่า
                          <MenuItem key="empty" value="">
                            —
                          </MenuItem>,
                          // ดึงรายการแผนกจาก props departments มาแสดงเป็นตัวเลือก
                          ...departments.map((item) => (
                            <MenuItem key={item.id} value={item.id}>
                              {item.code}
                            </MenuItem>
                          )),
                          // หากเครื่องนี้มีค่า dept เดิม แต่ไม่อยู่ในรายการ departments จาก API ให้แสดงค่านั้นไว้ด้วย
                          ...(form.dept && !department
                            ? [
                                <MenuItem key="current" value={form.dept}>
                                  {form.dept}
                                </MenuItem>,
                              ]
                            : []),
                        ]
                      ) : null}
                    </TextField>
                  ))}
                </Box>
              ) : (
                <InfoCardTest
                  title="Asset Information"
                  icon={InfoOutlined}
                  rows={editable.map(([key, label]) => [
                    label,
                    key === 'dept' ? department?.code ?? form.dept : form[key],
                  ])}
                />
              )}
            </Box>
          )}

          {/* Section: OS & Office */}
          {section === 'OS & Office' && (
            <Box sx={{ display: 'grid', gap: 2 }}>
              <InfoCardTest
                title="Operating System"
                icon={WindowOutlined}
                rows={[
                  ['OS', form.os],
                  ['Architecture', form.architecture],
                  ['OS Type', form.os_type],
                  ['OS Remark', form.os_remark],
                ]}
              />
              <InfoCardTest
                title="Office 365"
                icon={AppsOutlined}
                rows={[
                  ['Office Software', form.office_software],
                  ['Office Email', form.office_email],
                  ['Software Remark', form.sw_remark],
                  ['Software Type', form.sw_type],
                ]}
              />
            </Box>
          )}


          {/* Section: History */}
          {section === 'History' && (
            <InfoCardTest
              title="System Information"
              icon={History}
              rows={[
                ['Last Update', date(form.updated_time)],
                ['Last Online', date(form.last_online)],
                [
                  'Purchase Date',
                  form.purchase_date
                    ? dayjs(form.purchase_date).format('DD/MM/YYYY')
                    : null,
                ],
                [
                  'Warranty Date',
                  form.warranty_date
                    ? dayjs(form.warranty_date).format('DD/MM/YYYY')
                    : null,
                ],
              ]}
            />
          )}

          {/* Hardware Tables: CPU, RAM, Storage, GPU, Network, Programs */}
          {currentHardware && (
            <>
              {!resource && computer.id != null && (
                <Box
                  role="status"
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 2,
                    p: 3,
                  }}
                >
                  <CircularProgress size={22} />
                  Loading details…
                </Box>
              )}

              {resource?.error && (
                <Alert severity="error" sx={{ mb: 2 }}>
                  {resource.error}
                </Alert>
              )}

              {(resource || computer.id == null) && (
                <TableContainer
                  component={Paper}
                  variant="outlined"
                  sx={{
                    borderColor: border,
                    borderRadius: 2,
                    boxShadow: 'none',
                  }}
                >
                  <Table size="small" aria-label={`${section} details`}>
                    <TableHead sx={{ bgcolor: '#f8faff' }}>
                      
                      <TableRow>
                        {currentHardware[1].map(([key, label]) => (
                          <TableCell
                            key={key}
                            sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}
                          >
                            {label}
                            
                          </TableCell>
                        ))}
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {resource?.rows.map((row, index) => (
                        
                          <TableRow key={row.id ?? index}>
                            {section === "Display" ? (
                              currentHardware[1].map(([key]) => (
                                <TableCell key={key}>
                                  {key === 'display_name' 
                                    ? convertNameFromDisplay(display(row[key]), row.display_type)
                                    : display(row[key])
                                  }
                                </TableCell>
                              ))
                            ) : (
                              currentHardware[1].map(([key]) => (
                                <TableCell key={key}>{display(row[key])}</TableCell>
                              ))
                            )}
                          </TableRow>
                      ))}
                      {!resource?.rows.length && (
                        <TableRow>
                          <TableCell
                            colSpan={currentHardware[1].length}
                            sx={{
                              textAlign: 'center',
                              py: 5,
                              color: 'text.secondary',
                            }}
                          >
                            {resource?.error
                              ? 'Details unavailable'
                              : 'No details available'}
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </>
          )}
        </Box>
      </DialogContent>

      {/* Error Alert on Save */}
      {saveError && (
        <Alert severity="error" sx={{ mx: 3, my: 1 }}>
          {saveError}
        </Alert>
      )}

      {/* Dialog Actions */}
      <DialogActions
        sx={{
          borderTop: `1px solid ${border}`,
          px: 3,
          py: 2,
          gap: 0.5,
        }}
      >
        <Button
          variant="outlined"
          disabled={saving}
          onClick={onClose}
          sx={{ minWidth: 110, borderColor: border, color: '#455777' }}
        >
          Close
        </Button>
        {editing && (
          <Button disabled={saving} onClick={handleCancelEdit}>
            Cancel edit
          </Button>
        )}
        <Button
          variant="contained"
          disableElevation
          disabled={saving || !computer.serial_no}
          startIcon={
            saving ? (
              <CircularProgress size={16} color="inherit" />
            ) : (
              <EditOutlined />
            )
          }
          onClick={editing ? save : handleEdit}
          sx={{ minWidth: 110, bgcolor: blue }}
        >
          {saving ? 'Saving…' : editing ? 'Save' : 'Edit'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

// Same public props as ComputersDialog; each opening starts a fresh editing session.
export default function ComputersDialogTest({
  open,
  computer,
  departments = [],
  onClose,
  onSaveSuccess,
}) {
  if (!open || !computer) return null;

  return (
    <ComputersDialogSessionTest
      key={computer.id ?? computer.serial_no}
      computer={computer}
      departments={departments ?? []}
      onClose={onClose}
      onSaveSuccess={onSaveSuccess}
    />
  );
}
