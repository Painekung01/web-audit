import { Alert, AlertTitle, Box, Stack, Typography } from "@mui/material";


const Agent = () => {

  const STATUS_ITEMS = [
    { label: 'Active ปกติ', count: 4, color: '#2e7d32' },
    { label: 'ไม่ได้ Active 1 วัน', count: 2, color: '#f9a825' },
    { label: 'ไม่ได้ Active 2 วันขึ้นไป', count: 1, color: '#e53935' },
  ] 
  return (
    <Box >
      <Alert severity="info"
        variant="standard"
        icon={false}
        sx={{
          border: 'none',
          backgroundColor: "#f8fafc",
          borderRadius:3,
          boxShadow:1,
          marginBottom:"1.5rem"
        }}>
        <Typography variant="h5" sx={{ marginBottom: ".5rem", fontWeight: 600, color: "#475569" }} noWrap component="div">
          สถานะการทำงาน Agent
        </Typography>
        ตรวจสอบการทำงานของ Agent และติดตามเครื่องที่ไม่ได้ Active เกิน 2 วัน
      </Alert>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
      
        sx={{
          flexWrap: { sm: 'wrap', md: 'nowrap' },
          gap:"1.5rem"
        }}
      >
        {STATUS_ITEMS.map((item) => (
          <Box
            key={item.label}
            sx={{
              flex: { xs: '1 1 auto', sm: '1 1 200px', md: 1 },
              minWidth: 0,
              display: 'flex',
              alignItems: 'center',
              gap: 1.5,
              px: 4,
              py: 3,
              borderRadius: 3,
              bgcolor: 'background.paper',
              boxShadow: 1,
              backgroundColor: "#f8fafc",
            }}
          >
            <Box
              sx={{
                width: 24,
                height: 24,
                borderRadius: '50%',
                bgcolor: item.color,
                flexShrink: 0,
                
              }}
            />
            <Box sx={{ minWidth: 0,display:"flex",alignItems:"center",justifyContent:"space-between" ,width:"100%" }}>
              <Typography variant="body2" sx={{fontWeight:"bold"}} color="text.secondary" noWrap>
                {item.label}
              </Typography>
              <Typography variant="h6" component="p" sx={{ lineHeight: 1.2,fontSize:"34px" }}>
                {item.count}{' '}
                <Typography component="span" variant="body2" color="text.secondary">
                  เครื่อง
                </Typography>
              </Typography>
            </Box>
          </Box>
        ))}
      </Stack>
    </Box>
  );
};

export default Agent;