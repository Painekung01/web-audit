export const mockHardwareData = [
  {
    id: 1,
    computer_name: "TEST-PC-01",
    dept: "IT",
    com_type: "Desktop",
    brand: "Dell",
    model: "Latitude 5420",
    os: "Windows 11",
    serial_no: "TESTPC0001",
    asset: "A001 FINALLLL22",
  },
  {
    id: 2,
    computer_name: "TEST-PC-02",
    dept: "BD",
    com_type: "Desktop",
    brand: "Dell",
    model: "Latitude 5420",
    os: "Windows 11",
    serial_no: "DEVPC0006",
    asset: "FINALLS",
  },
  {
    id: 3,
    computer_name: "PAINEKUNG_",
    dept: "NB",
    com_type: "Notebook",
    brand: "ASUS",
    model: "FA507NV",
    os: "Windows 11",
    serial_no: "RCNRCX02Y423510",
    asset: "-",
  },
  {
    id: 4,
    computer_name: "IT_PROMMALEE_NB",
    dept: "NB",
    com_type: "Notebook",
    brand: "Dell",
    model: "0KMD3M",
    os: "Windows 11",
    serial_no: "BQP4S93",
    asset: "-",
  },
  {
    id: 5,
    computer_name: "IT_KASINA_NB",
    dept: "NB",
    com_type: "Notebook",
    brand: "Dell",
    model: "0KMD3M",
    os: "Windows 11",
    serial_no: "95N4S93",
    asset: "-",
  },
  {
    id: 6,
    computer_name: "IT_JIRAPORN_NB",
    dept: "NB",
    com_type: "Notebook",
    brand: "Dell",
    model: "0J6VTW",
    os: "Windows 11",
    serial_no: "11ZHX93",
    asset: "-",
  },
  {
    id: 7,
    computer_name: "IT_NUTCHANAT_NB",
    dept: "NB",
    com_type: "Notebook",
    brand: "Dell",
    model: "0J6VTW",
    os: "Windows 11",
    serial_no: "DYYHX93",
    asset: "-",
  },
  {
    id: 8,
    computer_name: "IT_TAPAGORN_NB",
    dept: "NB",
    com_type: "Notebook",
    brand: "Dell",
    model: "014WMV",
    os: "Windows 11",
    serial_no: "7QL5HG3",
    asset: "-",
  },
  {
    id: 9,
    computer_name: "IT_113118_NB",
    dept: "NB",
    com_type: "Notebook",
    brand: "Dell",
    model: "08HD28",
    os: "Windows 11",
    serial_no: "CCS6574",
    asset: "-",
  },
  {
    id: 10,
    computer_name: "IT_CHAIWAT_NB",
    dept: "NB",
    com_type: "Notebook",
    brand: "Dell",
    model: "031CD3",
    os: "Windows 11",
    serial_no: "3W00GS3",
    asset: "-",
  },
  // Generate remaining 90 items for total of 100
  ...Array.from({ length: 90 }, (_, index) => {
    const i = index + 11;
    const depts = ["IT", "BD", "HR", "FIN", "MK", "NB", "OPS"];
    const types = ["Notebook", "Desktop", "All-in-One"];
    const brands = ["Dell", "ASUS", "HP", "Lenovo", "Acer"];
    const models = ["Latitude 5420", "FA507NV", "0KMD3M", "0J6VTW", "ThinkPad E14", "ProBook 450"];
    const osList = ["Windows 11", "Windows 10", "macOS Sonoma"];

    const dept = depts[i % depts.length];
    const com_type = types[i % types.length];
    const brand = brands[i % brands.length];
    const model = models[i % models.length];
    const os = osList[i % osList.length];

    return {
      id: i,
      computer_name: `${dept}_DEV_${String(i).padStart(3, '0')}_${com_type === 'Notebook' ? 'NB' : 'PC'}`,
      dept,
      com_type,
      brand,
      model,
      os,
      serial_no: `SN${Math.random().toString(36).substring(2, 9).toUpperCase()}`,
      asset: i % 4 === 0 ? `AST-${1000 + i}` : "-",
    };
  })
];

export const mockDepartments = [
  { id: "IT", code: "IT", name: "Information Technology" },
  { id: "BD", code: "BD", name: "Business Development" },
  { id: "NB", code: "NB", name: "Notebook Division" },
  { id: "HR", code: "HR", name: "Human Resources" },
  { id: "FIN", code: "FIN", name: "Finance" },
  { id: "MK", code: "MK", name: "Marketing" },
  { id: "OPS", code: "OPS", name: "Operations" },
];
