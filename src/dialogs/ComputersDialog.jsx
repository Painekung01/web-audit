import {
    Button,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    Grid,
    Typography,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Divider,
    Box,
} from "@mui/material";

import { useEffect, useState } from "react";

import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { Avatar } from "@mui/material";
import dayjs from "dayjs";
import Rams from "../components/Hardwares/Rams";
import Storages from "../components/Hardwares/Storages";
import Cpus from "../components/Hardwares/Cpus";
import Profiles from "../components/Hardwares/Profiles";
import OsAndOffice from "../components/Hardwares/OsAndOffice";
import Gpus from "../components/Hardwares/Gpus";
import Networks from "../components/Hardwares/Network";
import Battery from "../components/Hardwares/Battery";
import Printer from "../components/Hardwares/Printers";
import Programs from "../components/Hardwares/Programs";
const baseIp = import.meta.env.VITE_API_URL

const samplePrograms = [
    { id: 1, name: "Google Chrome" },
    { id: 2, name: "Microsoft 365 Apps for enterprise" },
    { id: 3, name: "Visual Studio Code" },
    { id: 4, name: "7-Zip 23.01 (x64)" },
    { id: 5, name: "Adobe Acrobat Reader" },
    { id: 6, name: "AnyDesk" },
    { id: 7, name: "Git" }
];

function ComputersDialog({ open, computer, departments, onClose, onSaveSuccess }) {
    const [formData, setFormData] = useState({});
    const [programs, setPrograms] = useState([]);

    useEffect(() => {
        console.log("di com =>", computer);
        if (computer) {
            async function programs() {

                const response = await fetch(
                    `${baseIp}/programs/${computer.id}`,
                    {
                        method: "GET",
                        headers: {
                            "Content-Type": "application/json"
                        },

                    }
                );
                const data = await response.json();
                console.log("pro =>", data);
                setPrograms(data);
            }

            // async function storages() {
            //     const response = await fetch(`${baseIp}/storages/${computer.id}`);
            //     const data = await response.json();
            //     console.log("storage =>", data);
            //     setStorages(data);
            // }

            // async function rams() {
            //     const response = await fetch(`${baseIp}/rams/${computer.id}`);
            //     const data = await response.json();
            //     console.log("ram =>", data);
            //     setRams(data);
            // }

            programs();


            setFormData({ ...computer });
        }

    }, [computer]);

    async function handleSave() {
        const updateData = {
            dept: formData.dept,
            spec_remark: formData.spec_remark,
            status: formData.status,
            status_remark: formData.status_remark,
            location: formData.location,
            asset: formData.asset,
            purchase_date: formData.purchase_date
                ? dayjs(formData.purchase_date).format("YYYY-MM-DD")
                : null,
            warranty_date: formData.warranty_date
                ? dayjs(formData.warranty_date).format("YYYY-MM-DD")
                : null,
            remark: formData.remark,
            remark2: formData.remark2
        };

        const response = await fetch(
            `${baseIp}/computers/${formData.serial_no}`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(updateData)
            }
        );

        const data = await response.json();

        if (response.ok) {
            console.log(data.message);
            onSaveSuccess(formData);
            onClose();
        } else {
            console.error(data.message);
        }
    }

    console.log("formdata =>", formData.dept);



    return (
        <Dialog
            open={open}
            onClose={onClose}
            fullWidth
            maxWidth="lg"
        >

            <DialogContent>
                <Divider>
                    <DialogTitle sx={{ fontWeight: "bold", fontSize: "1.5rem" }}>
                        Computer Details: {formData.computer_name || '---'}
                    </DialogTitle>
                </Divider>
                <LocalizationProvider dateAdapter={AdapterDayjs}>

                    <Box
                        sx={{
                            padding: '1.5rem',
                            border: 1,
                            borderRadius: 2,
                            borderColor: "rgba(0, 0, 0, 0.12)",
                            mt: 2,
                        }}
                    >
                        <Box sx={{ display: "flex", alignItems: "center", gap: 2, marginBottom: "1rem" }}>
                            <Avatar
                                sx={{
                                    width: 28,
                                    height: 28,
                                    bgcolor: "transparent",
                                    color: "primary.main",
                                    border: "2px solid",
                                    borderColor: "primary.light",
                                    fontSize: 16,
                                    fontWeight: 600,

                                }}
                            >
                                1
                            </Avatar>

                            <Typography sx={{ color: "primary.main", fontWeight: "bold" }}>
                                Hardwares & Profile
                            </Typography>
                        </Box>

                        <Profiles
                            formData={formData}
                            setFormData={setFormData}
                            departments={departments}
                        />
                    </Box>
                    <Box
                        sx={{
                            padding: '1.5rem',
                            border: 1,
                            borderRadius: 2,
                            borderColor: "rgba(0, 0, 0, 0.12)",
                            mt: 2,
                        }}
                    >
                        <Box sx={{ display: "flex", alignItems: "center", gap: 2, marginBottom: "1rem" }}>
                            <Avatar
                                sx={{
                                    width: 28,
                                    height: 28,
                                    bgcolor: "transparent",
                                    color: "primary.main",
                                    border: "2px solid",
                                    borderColor: "primary.light",
                                    fontSize: 16,
                                    fontWeight: 600,

                                }}
                            >
                                2
                            </Avatar>

                            <Typography sx={{ color: "primary.main", fontWeight: "bold" }}>
                                OS & Office
                            </Typography>
                        </Box>

                        <OsAndOffice
                            formData={formData}
                            setFormData={setFormData}
                            departments={departments}
                        />
                    </Box>
                    <Grid container >
                        <Grid sx={{ width: "100%" }}>
                            <Box
                                sx={{
                                    padding: '1.5rem',
                                    border: 1,
                                    borderRadius: 2,
                                    borderColor: "rgba(0, 0, 0, 0.12)",
                                    mt: 2,

                                }}
                            >
                                <Box sx={{ display: "flex", alignItems: "center", gap: 2, marginBottom: "1rem" }}>
                                    <Avatar
                                        sx={{
                                            width: 28,
                                            height: 28,
                                            bgcolor: "transparent",
                                            color: "primary.main",
                                            border: "2px solid",
                                            borderColor: "primary.light",
                                            fontSize: 16,
                                            fontWeight: 600,
                                        }}
                                    >
                                        3
                                    </Avatar>

                                    <Typography sx={{ color: "primary.main", fontWeight: "bold" }}>
                                        Cpus
                                    </Typography>
                                </Box>
                                <Cpus computerId={formData} />
                            </Box>
                        </Grid>
                        <Grid sx={{ width: "100%" }}>
                            <Box
                                sx={{
                                    padding: '1.5rem',
                                    border: 1,
                                    borderRadius: 2,
                                    borderColor: "rgba(0, 0, 0, 0.12)",
                                    mt: 2,

                                }}
                            >
                                <Box sx={{ display: "flex", alignItems: "center", gap: 2, marginBottom: "1rem" }}>
                                    <Avatar
                                        sx={{
                                            width: 28,
                                            height: 28,
                                            bgcolor: "transparent",
                                            color: "primary.main",
                                            border: "2px solid",
                                            borderColor: "primary.light",
                                            fontSize: 16,
                                            fontWeight: 600,
                                        }}
                                    >
                                        4
                                    </Avatar>

                                    <Typography sx={{ color: "primary.main", fontWeight: "bold" }}>
                                        Gpus
                                    </Typography>
                                </Box>
                                <Gpus computerId={formData} />
                            </Box>
                        </Grid>
                        <Grid sx={{ width: "100%" }}>
                            <Box
                                sx={{
                                    padding: '1.5rem',
                                    border: 1,
                                    borderRadius: 2,
                                    borderColor: "rgba(0, 0, 0, 0.12)",
                                    mt: 2,


                                }}
                            >
                                <Box sx={{ display: "flex", alignItems: "center", gap: 2, marginBottom: "1rem" }}>
                                    <Avatar
                                        sx={{
                                            width: 28,
                                            height: 28,
                                            bgcolor: "transparent",
                                            color: "primary.main",
                                            border: "2px solid",
                                            borderColor: "primary.light",

                                            fontWeight: 600,
                                        }}
                                    >
                                        5
                                    </Avatar>

                                    <Typography sx={{ color: "primary.main", fontWeight: "bold" }}>
                                        Memory (Rams)
                                    </Typography>
                                </Box>
                                <Rams computerId={formData} />
                            </Box>
                        </Grid>


                        <Grid sx={{ width: "100%" }}>
                            <Box
                                sx={{
                                    padding: '1.5rem',
                                    border: 1,
                                    borderRadius: 2,
                                    borderColor: "rgba(0, 0, 0, 0.12)",
                                    mt: 2,

                                }}
                            >
                                <Box sx={{ display: "flex", alignItems: "center", gap: 2, marginBottom: "1rem" }}>
                                    <Avatar
                                        sx={{
                                            width: 28,
                                            height: 28,
                                            bgcolor: "transparent",
                                            color: "primary.main",
                                            border: "2px solid",
                                            borderColor: "primary.light",
                                            fontSize: 16,
                                            fontWeight: 600,
                                        }}
                                    >
                                        6
                                    </Avatar>

                                    <Typography sx={{ color: "primary.main", fontWeight: "bold" }}>
                                        Storages (Drive)
                                    </Typography>
                                </Box>
                                <Storages computerId={formData} />
                            </Box>
                        </Grid>
                        <Grid sx={{ width: "100%" }}>
                            <Box
                                sx={{
                                    padding: '1.5rem',
                                    border: 1,
                                    borderRadius: 2,
                                    borderColor: "rgba(0, 0, 0, 0.12)",
                                    mt: 2,

                                }}
                            >
                                <Box sx={{ display: "flex", alignItems: "center", gap: 2, marginBottom: "1rem" }}>
                                    <Avatar
                                        sx={{
                                            width: 28,
                                            height: 28,
                                            bgcolor: "transparent",
                                            color: "primary.main",
                                            border: "2px solid",
                                            borderColor: "primary.light",
                                            fontSize: 16,
                                            fontWeight: 600,
                                        }}
                                    >
                                        7
                                    </Avatar>

                                    <Typography sx={{ color: "primary.main", fontWeight: "bold" }}>
                                        Networks
                                    </Typography>
                                </Box>
                                <Networks computerId={formData} />
                            </Box>
                        </Grid>
                        <Grid sx={{ width: "100%" }}>
                            <Box
                                sx={{
                                    padding: '1.5rem',
                                    border: 1,
                                    borderRadius: 2,
                                    borderColor: "rgba(0, 0, 0, 0.12)",
                                    mt: 2,

                                }}
                            >
                                <Box sx={{ display: "flex", alignItems: "center", gap: 2, marginBottom: "1rem" }}>
                                    <Avatar
                                        sx={{
                                            width: 28,
                                            height: 28,
                                            bgcolor: "transparent",
                                            color: "primary.main",
                                            border: "2px solid",
                                            borderColor: "primary.light",
                                            fontSize: 16,
                                            fontWeight: 600,
                                        }}
                                    >
                                        8
                                    </Avatar>

                                    <Typography sx={{ color: "primary.main", fontWeight: "bold" }}>
                                        Battery
                                    </Typography>
                                </Box>
                                <Battery computerId={formData} />
                            </Box>
                        </Grid>
                        <Grid sx={{ width: "100%" }}>
                            <Box
                                sx={{
                                    padding: '1.5rem',
                                    border: 1,
                                    borderRadius: 2,
                                    borderColor: "rgba(0, 0, 0, 0.12)",
                                    mt: 2,

                                }}
                            >
                                <Box sx={{ display: "flex", alignItems: "center", gap: 2, marginBottom: "1rem" }}>
                                    <Avatar
                                        sx={{
                                            width: 28,
                                            height: 28,
                                            bgcolor: "transparent",
                                            color: "primary.main",
                                            border: "2px solid",
                                            borderColor: "primary.light",
                                            fontSize: 16,
                                            fontWeight: 600,
                                        }}
                                    >
                                        9
                                    </Avatar>

                                    <Typography sx={{ color: "primary.main", fontWeight: "bold" }}>
                                        Printers
                                    </Typography>
                                </Box>
                                <Printer computerId={formData} />
                            </Box>
                        </Grid>
                        <Grid sx={{ width: "100%" }}>
                            <Box
                                sx={{
                                    padding: '1.5rem',
                                    border: 1,
                                    borderRadius: 2,
                                    borderColor: "rgba(0, 0, 0, 0.12)",
                                    mt: 2,

                                }}
                            >
                                <Box sx={{ display: "flex", alignItems: "center", gap: 2, marginBottom: "1rem" }}>
                                    <Avatar
                                        sx={{
                                            width: 28,
                                            height: 28,
                                            bgcolor: "transparent",
                                            color: "primary.main",
                                            border: "2px solid",
                                            borderColor: "primary.light",
                                            fontSize: 16,
                                            fontWeight: 600,
                                        }}
                                    >
                                        10
                                    </Avatar>

                                    <Typography sx={{ color: "primary.main", fontWeight: "bold" }}>
                                        Programs
                                    </Typography>
                                </Box>
                                <Programs computerId={formData} />
                            </Box>
                        </Grid>
                    </Grid>
                    {/* <DialogTitle sx={{ fontWeight: "bold", fontSize: "1.2rem", paddingBottom: "0.5rem",color:"#2B3191"}}>
                        Spec Informations
                    </DialogTitle> */}
                </LocalizationProvider>
            </DialogContent>
            {/* <DialogTitle>
                Computer Details
            </DialogTitle>
        
            <DialogContent> 
                <LocalizationProvider dateAdapter={AdapterDayjs}>
                    <Typography
                        variant="subtitle1"
                        sx={{
                            color: "primary.main",
                            mb: 2
                        }}
                    >
                        Information & Spec
                    </Typography>

                    <Grid container spacing={2}> 
                        <Grid size={4}>
                            <TextField
                                label="Computer Name"
                                value={formData.computer_name ?? ""}
                                fullWidth
                                disabled
                                sx={{ mt: 1 }}
                                slotProps={{
                                    inputLabel: {
                                        shrink: true
                                    }
                                }}
                            />
                        </Grid>

                        <Grid size={4}>
                            <FormControl 
                                fullWidth
                                sx={{
                                    mt: 1,
                                    "& .MuiInputLabel-root": {
                                        color: "black"
                                    },
                                    "& .MuiOutlinedInput-notchedOutline": {
                                        borderColor: "#616161"
                                    }
                                }}
                            >
                                <InputLabel 
                                    id="department-label"
                                    shrink={true}
                                >
                                    Department
                                </InputLabel>

                                <Select
                                    labelId="department-label"
                                    label="Department"
                                    notched
                                    value={formData.dept ?? ""}
                                    onChange={(event) => {
                                        setFormData({
                                            ...formData,
                                            dept: event.target.value
                                        });
                                    }}
                                >  
                                    {departments.map((department) => (
                                        <MenuItem
                                            key={department.id}
                                            value={department.id}
                                        >
                                            {department.code}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        </Grid>

                        <Grid size={4}>
                            <TextField
                                label="Computer Type"
                                value={formData.com_type ?? ""}
                                fullWidth
                                disabled
                                sx={{ mt: 1 }}
                                slotProps={{
                                    inputLabel: {
                                        shrink: true
                                    }
                                }}
                            />
                        </Grid>

                        <Grid size={6}>
                            <TextField
                                label="Brand"
                                value={formData.brand ?? ""}
                                fullWidth
                                disabled
                                slotProps={{
                                    inputLabel: {
                                        shrink: true
                                    }
                                }}
                            />
                        </Grid>

                        <Grid size={6}>
                            <TextField
                                label="Model"
                                value={formData.model ?? ""}
                                fullWidth
                                disabled
                                slotProps={{
                                    inputLabel: {
                                        shrink: true
                                    }
                                }}
                            />
                        </Grid>

                        <Grid size={6}>
                            <TextField
                                label="Main Board"
                                value={formData.main_board ?? ""}
                                fullWidth
                                disabled
                                slotProps={{
                                    inputLabel: {
                                        shrink: true
                                    }
                                }}
                            />
                        </Grid>

                        <Grid size={6}>
                            <TextField
                                label="Product Name"
                                value={formData.product_name ?? ""}
                                fullWidth
                                disabled
                                slotProps={{
                                    inputLabel: {
                                        shrink: true
                                    }
                                }}
                            />
                        </Grid>

                        <Grid size={12}>
                            <TextField
                                label="Serial Number"
                                value={formData.serial_no ?? ""}
                                fullWidth
                                disabled
                                slotProps={{
                                    inputLabel: {
                                        shrink: true
                                    }
                                }}
                            />
                        </Grid>

                        <Grid size={12}>
                            <TextField
                                label="Spec Remark"
                                value={formData.spec_remark ?? ""}
                                fullWidth
                                multiline
                                sx={{
                                    "& .MuiInputLabel-root": {
                                        color: "black"
                                    },
                                    "& .MuiOutlinedInput-notchedOutline": {
                                        borderColor: "#616161"
                                    }
                                }}
                                onChange={(event) => {
                                    setFormData({
                                        ...formData,
                                        spec_remark: event.target.value
                                    });
                                }}
                                slotProps={{
                                    inputLabel: {
                                        shrink: true
                                    }
                                }}
                            />
                        </Grid>
                    </Grid>
                    
                    <Typography
                        variant="subtitle1"
                        sx={{
                            color: "primary.main",
                            mt: 2,
                            mb: 2
                        }}
                    >
                        OS & MS Office
                    </Typography>
                        
                    <Grid container spacing={2}>
                        <Grid size={4}>
                            <TextField
                                label="Operating System"
                                value={formData.os ?? ""}
                                fullWidth
                                disabled
                                slotProps={{
                                    inputLabel: {
                                        shrink: true
                                    }
                                }}
                            />
                        </Grid>

                        <Grid size={4}>
                            <TextField
                                label="OS Type"
                                value={formData.os_type ?? ""}
                                fullWidth
                                disabled
                                slotProps={{
                                    inputLabel: {
                                        shrink: true
                                    }
                                }}
                            />
                        </Grid>

                        <Grid size={4}>
                            <TextField
                                label="Architecture"
                                value={formData.architecture ?? ""}
                                fullWidth
                                disabled
                                slotProps={{
                                    inputLabel: {
                                        shrink: true
                                    }
                                }}
                            />
                        </Grid>

                        <Grid size={12}>
                            <TextField
                                label="OS Remark"
                                value={formData.os_remark ?? ""}
                                fullWidth
                                multiline
                                disabled
                                slotProps={{
                                    inputLabel: {
                                        shrink: true
                                    }
                                }}
                            />
                        </Grid>

                        <Grid size={4}>
                            <TextField
                                label="Office Software"
                                value={formData.office_software ?? ""}
                                fullWidth
                                disabled
                                slotProps={{
                                    inputLabel: {
                                        shrink: true
                                    }
                                }}
                            />
                        </Grid>

                        <Grid size={4}>
                            <TextField
                                label="Software Type"
                                value={formData.sw_type ?? ""}
                                fullWidth
                                disabled
                                slotProps={{
                                    inputLabel: {
                                        shrink: true
                                    }
                                }}
                            />
                        </Grid>

                        <Grid size={4}>
                            <TextField
                                label="Office Email"
                                value={formData.office_email ?? ""}
                                fullWidth
                                disabled
                                slotProps={{
                                    inputLabel: {
                                        shrink: true
                                    }
                                }}
                            />
                        </Grid>

                        <Grid size={12}>
                            <TextField
                                label="Software Remark"
                                value={formData.sw_remark ?? ""}
                                fullWidth
                                multiline
                                disabled
                                slotProps={{
                                    inputLabel: {
                                        shrink: true
                                    }
                                }}
                            />
                        </Grid>
                    </Grid>
                    
                    <Typography
                        variant="subtitle1"
                        sx={{
                            color: "primary.main",
                            mt: 2,
                            mb: 2
                        }}
                    >
                        Specification
                    </Typography>
                    <Typography
                        variant="subtitle1"
                        sx={{
                            color: "primary.main",
                            mt: 2,
                            mb: 2
                        }}
                    >
                        Other Information
                    </Typography>

                    <Grid container spacing={2}>
                        <Grid size={4}>
                            <TextField
                                label="Status"
                                value={formData.status ?? ""}
                                fullWidth
                                sx={{
                                    "& .MuiInputLabel-root": {
                                        color: "black"
                                    },
                                    "& .MuiOutlinedInput-notchedOutline": {
                                        borderColor: "#616161"
                                    }
                                }}
                                onChange={(event) => {
                                    setFormData({
                                        ...formData,
                                        status: event.target.value
                                    });
                                }}
                                slotProps={{
                                    inputLabel: {
                                        shrink: true
                                    }
                                }}
                            />
                        </Grid>

                        <Grid size={8}>
                            <TextField
                                label="Status Remark"
                                value={formData.status_remark ?? ""}
                                fullWidth
                                multiline
                                sx={{
                                    "& .MuiInputLabel-root": {
                                        color: "black"
                                    },
                                    "& .MuiOutlinedInput-notchedOutline": {
                                        borderColor: "#616161"
                                    }
                                }}
                                onChange={(event) => {
                                    setFormData({
                                        ...formData,
                                        status_remark: event.target.value
                                    });
                                }}
                                slotProps={{
                                    inputLabel: {
                                        shrink: true
                                    }
                                }}
                            />
                        </Grid>

                        <Grid size={6}>
                            <TextField
                                label="Location"
                                value={formData.location ?? ""}
                                fullWidth
                                sx={{
                                    "& .MuiInputLabel-root": {
                                        color: "black"
                                    },
                                    "& .MuiOutlinedInput-notchedOutline": {
                                        borderColor: "#616161"
                                    }
                                }}
                                onChange={(event) => {
                                    setFormData({
                                        ...formData,
                                        location: event.target.value
                                    });
                                }}
                                slotProps={{
                                    inputLabel: {
                                        shrink: true
                                    }
                                }}
                            />
                        </Grid>

                        <Grid size={6}>
                            <TextField
                                label="Asset"
                                value={formData.asset ?? ""}
                                fullWidth
                                sx={{
                                    "& .MuiInputLabel-root": {
                                        color: "black"
                                    },
                                    "& .MuiOutlinedInput-notchedOutline": {
                                        borderColor: "#616161"
                                    }
                                }}
                                onChange={(event) => {
                                    setFormData({
                                        ...formData,
                                        asset: event.target.value
                                    });
                                }}
                                slotProps={{
                                    inputLabel: {
                                        shrink: true
                                    }
                                }}
                            />
                        </Grid>

                        <Grid size={6}>
                            <DatePicker
                                label="Purchase Date"
                                format="DD/MM/YYYY"
                                value={
                                    formData.purchase_date
                                        ? dayjs(formData.purchase_date)
                                        : null
                                }
                                onChange={(value) => {
                                    setFormData({
                                        ...formData,
                                        purchase_date: value ? value.format("YYYY-MM-DD") : null
                                    });
                                }}
                                slotProps={{
                                    textField: {
                                        fullWidth: true,
                                        sx: {
                                            "& .MuiInputLabel-root": {
                                                color: "black"
                                            },
                                            "& .MuiPickersOutlinedInput-notchedOutline": {
                                                borderColor: "#616161"
                                            }
                                        },
                                        slotProps: {
                                            inputLabel: {
                                                shrink: true
                                            }
                                        }
                                    }
                                }}
                            />
                        </Grid>

                        <Grid size={6}>
                            <DatePicker
                                label="Warranty Date"
                                format="DD/MM/YYYY"
                                value={
                                    formData.warranty_date
                                        ? dayjs(formData.warranty_date)
                                        : null
                                }
                                onChange={(value) => {
                                    setFormData({
                                        ...formData,
                                        warranty_date: value
                                            ? value.format("YYYY-MM-DD")
                                            : null
                                    });
                                }}
                                slotProps={{
                                    textField: {
                                        fullWidth: true,
                                        sx: {
                                            "& .MuiInputLabel-root": {
                                                color: "black"
                                            },
                                            "& .MuiPickersOutlinedInput-notchedOutline": {
                                                borderColor: "#616161"
                                            }
                                        },
                                        slotProps: {
                                            inputLabel: {
                                                shrink: true
                                            }
                                        }
                                    }
                                }}
                            />
                        </Grid>

                        <Grid size={12}>
                            <TextField
                                label="Remark"
                                value={formData.remark ?? ""}
                                fullWidth
                                multiline
                                sx={{
                                    "& .MuiInputLabel-root": {
                                        color: "black"
                                    },
                                    "& .MuiOutlinedInput-notchedOutline": {
                                        borderColor: "#616161"
                                    }
                                }}
                                onChange={(event) => {
                                    setFormData({
                                        ...formData,
                                        remark: event.target.value
                                    });
                                }}
                                slotProps={{
                                    inputLabel: {
                                        shrink: true
                                    }
                                }}
                            />
                        </Grid>

                        <Grid size={12}>
                            <TextField
                                label="Remark 2"
                                value={formData.remark2 ?? ""}
                                fullWidth
                                multiline
                                sx={{
                                    "& .MuiInputLabel-root": {
                                        color: "black"
                                    },
                                    "& .MuiOutlinedInput-notchedOutline": {
                                        borderColor: "#616161"
                                    }
                                }}
                                onChange={(event) => {
                                    setFormData({
                                        ...formData,
                                        remark2: event.target.value
                                    });
                                }}
                                slotProps={{
                                    inputLabel: {
                                        shrink: true
                                    }
                                }}
                            />
                        </Grid>
                    </Grid>

                    <Typography
                        variant="subtitle1"
                        sx={{
                            color: "primary.main",
                            mt: 2,
                            mb: 2
                        }}
                    >
                        System Information
                    </Typography>

                    <Grid container spacing={2}>
                        <Grid size={6}>
                            <TextField
                                label="Updated Time"
                                value={
                                    formData.updated_time
                                        ? dayjs(formData.updated_time).format("YYYY-MM-DD HH:mm:ss")
                                        : ""
                                }
                                fullWidth
                                disabled
                                slotProps={{
                                    inputLabel: {
                                        shrink: true
                                    }
                                }}
                            />
                        </Grid>

                        <Grid size={6}>
                            <TextField
                                label="Last Online"
                                value={
                                    formData.last_online
                                        ? dayjs(formData.last_online).format("YYYY-MM-DD HH:mm:ss")
                                        : ""
                                }
                                fullWidth
                                disabled
                                format='DD/MM/YYYY HH:mm:ss'
                                slotProps={{
                                    inputLabel: {
                                        shrink: true
                                    }
                                }}
                            />
                        </Grid>

                        <Grid size={12}>
                            <TextField
                                label="Total RAM Slots"
                                value={formData.total_ram_slots ?? ""}
                                fullWidth
                                disabled
                                slotProps={{
                                    inputLabel: {
                                        shrink: true
                                    }
                                }}
                            />
                        </Grid>
                    </Grid>

                    <Typography
                        variant="subtitle1"
                        sx={{
                            color: "primary.main",
                            mt: 2,
                            mb: 1.5
                        }}
                    >
                        Programs Information
                    </Typography>

                    <TableContainer 
                        component={Paper} 
                        variant="outlined" 
                        sx={{ 
                            maxHeight: 440, 
                            borderColor: "divider",
                            borderRadius: 2 
                        }}
                    >
                        <Table size="small" stickyHeader>
                            <TableHead>
                                <TableRow>
                                    <TableCell sx={{ fontWeight: "bold", bgcolor: "#f8f9fa", width: 60 }} align="center">#</TableCell>
                                    <TableCell sx={{ fontWeight: "bold", bgcolor: "#f8f9fa" }}>Program Name</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {(programs.length > 0 ? programs : samplePrograms).map((prog, index) => (
                                    <TableRow 
                                        key={prog.id ?? index} 
                                        hover
                                        sx={{ "&:last-child td, &:last-child th": { border: 0 } }}
                                    >
                                        <TableCell align="center" sx={{ color: "text.secondary", fontSize: "0.85rem" }}>
                                            {index + 1}
                                        </TableCell>
                                        <TableCell sx={{ fontWeight: 500 }}>
                                            {prog.name ?? prog.program_name}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </LocalizationProvider>
            </DialogContent>

            <DialogActions>
                <Button onClick={onClose} color="error" variant="outlined">
                    CLOSE
                </Button>
                <Button onClick={handleSave} color="success" variant="outlined">
                    SAVE
                </Button>
            </DialogActions> */}
        </Dialog>
    );
}

export default ComputersDialog;
