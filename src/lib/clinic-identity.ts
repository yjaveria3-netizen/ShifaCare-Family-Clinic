import { ClinicDoctor, DemoAccount } from "@/types/shifacare";

export const SHIFACARE_CLINIC = {
  brandShort: "ShifaCare",
  fullName: "ShifaCare Family Clinic",
  location: "Islamabad",
  fullDisplay: "ShifaCare Family Clinic, Islamabad",
  receptionEmail: "reception@shifacare.example",
  demoPassword: "Demo123!",
} as const;

export const SHIFACARE_DOCTORS: Record<"gp" | "dentist" | "paeds", ClinicDoctor> = {
  gp: {
    id: "dr-nadia-rehman",
    name: "Dr. Nadia Rehman",
    specialty: "General Physician",
    departmentCode: "GP",
    credentials: "MBBS, FCPS (Family Medicine)",
    roomNumber: "OPD Room 01",
    email: "nadia@shifacare.example",
    feeEstimate: "PKR 2,000",
  },
  dentist: {
    id: "dr-kashif-mir",
    name: "Dr. Kashif Mir",
    specialty: "Dentist",
    departmentCode: "DNT",
    credentials: "BDS, FCPS (Operative Dentistry)",
    roomNumber: "Dental Suite 02",
    email: "kashif@shifacare.example",
    feeEstimate: "PKR 2,500",
  },
  paeds: {
    id: "dr-amna-farooq",
    name: "Dr. Amna Farooq",
    specialty: "Paediatrician",
    departmentCode: "PED",
    credentials: "MBBS, FCPS (Paediatrics)",
    roomNumber: "OPD Room 03",
    email: "amna@shifacare.example",
    feeEstimate: "PKR 2,200",
  },
};

export const SHIFACARE_DEMO_ACCOUNTS: DemoAccount[] = [
  {
    email: "reception@shifacare.example",
    password: SHIFACARE_CLINIC.demoPassword,
    name: "Reception Desk",
    role: "reception",
    label: "Reception / Admin",
  },
  {
    email: "bilal@shifacare.example",
    password: SHIFACARE_CLINIC.demoPassword,
    name: "Bilal Hassan",
    role: "patient",
    label: "Patient — Bilal Hassan",
  },
  {
    email: "usama@shifacare.example",
    password: SHIFACARE_CLINIC.demoPassword,
    name: "Usama Tariq",
    role: "patient",
    label: "Patient — Usama Tariq",
  },
  {
    email: "rabia@shifacare.example",
    password: SHIFACARE_CLINIC.demoPassword,
    name: "Rabia Anwar",
    role: "patient",
    label: "Patient — Rabia Anwar",
  },
  {
    email: "hira@shifacare.example",
    password: SHIFACARE_CLINIC.demoPassword,
    name: "Hira Siddiqui",
    role: "patient",
    label: "Patient — Hira Siddiqui",
  },
  {
    email: "nadia@shifacare.example",
    password: SHIFACARE_CLINIC.demoPassword,
    name: "Dr. Nadia Rehman",
    role: "doctor",
    label: "Doctor — General Physician",
  },
  {
    email: "kashif@shifacare.example",
    password: SHIFACARE_CLINIC.demoPassword,
    name: "Dr. Kashif Mir",
    role: "doctor",
    label: "Doctor — Dentist",
  },
  {
    email: "amna@shifacare.example",
    password: SHIFACARE_CLINIC.demoPassword,
    name: "Dr. Amna Farooq",
    role: "doctor",
    label: "Doctor — Paediatrician",
  },
];
