// Mock data layer - no backend dependencies

export const mockProjects = [
  { id: '1', name: 'Sunrise Towers', code: 'SRT', location: 'Sector 12, Gurgaon', status: 'active', startDate: '2025-01-15', endDate: '2026-12-30', budget: 45000000, totalPlots: 120, plotsSold: 78, progress: 78, description: 'Premium residential towers with 120 plots in Sector 12, Gurgaon. Features modern amenities and landscaped gardens.' },
  { id: '2', name: 'Green Valley Phase 2', code: 'GV2', location: 'Whitefield, Bangalore', status: 'active', startDate: '2025-03-01', endDate: '2027-06-30', budget: 62000000, totalPlots: 200, plotsSold: 45, progress: 45, description: 'Phase 2 of the popular Green Valley township with 200 plots and eco-friendly infrastructure.' },
  { id: '3', name: 'Metro Heights', code: 'MTH', location: 'Andheri West, Mumbai', status: 'active', startDate: '2024-06-10', endDate: '2026-03-31', budget: 38000000, totalPlots: 80, plotsSold: 72, progress: 92, description: 'High-rise residential complex near metro station with 80 premium apartments.' },
  { id: '4', name: 'Lake View Residency', code: 'LVR', location: 'Hinjewadi, Pune', status: 'active', startDate: '2025-09-01', endDate: '2028-03-31', budget: 55000000, totalPlots: 150, plotsSold: 12, progress: 23, description: 'Lake-facing residential project in IT hub Hinjewadi with 150 plots.' },
  { id: '5', name: 'Royal Enclave', code: 'RLE', location: 'Vaishali, Ghaziabad', status: 'active', startDate: '2025-02-15', endDate: '2027-02-28', budget: 32000000, totalPlots: 90, plotsSold: 58, progress: 65, description: 'Affordable luxury housing in Vaishali with 90 plots and clubhouse.' },
  { id: '6', name: 'Heritage Villas', code: 'HVL', location: 'EPIP Zone, Hyderabad', status: 'completed', startDate: '2023-01-01', endDate: '2025-06-30', budget: 28000000, totalPlots: 60, plotsSold: 60, progress: 100, description: 'Completed villa project with 60 units, all sold and handed over.' },
  { id: '7', name: 'Skyline Plaza', code: 'SKP', location: 'Salt Lake, Kolkata', status: 'on-hold', startDate: '2024-11-01', endDate: '2027-11-30', budget: 48000000, totalPlots: 110, plotsSold: 30, progress: 35, description: 'Mixed-use development on hold due to regulatory approvals.' },
];

export const mockPlots = [
  { id: '1', project: 'Sunrise Towers', projectId: '1', number: 'A-01', area: 1200, rate: 3500, price: 4200000, status: 'sold', facing: 'East', dimensions: '40x30', bookedBy: 'Suresh Kumar', bookingDate: '2025-02-15' },
  { id: '2', project: 'Sunrise Towers', projectId: '1', number: 'A-02', area: 1500, rate: 3500, price: 5250000, status: 'available', facing: 'North', dimensions: '50x30', bookedBy: '', bookingDate: '' },
  { id: '3', project: 'Sunrise Towers', projectId: '1', number: 'A-03', area: 1000, rate: 3500, price: 3500000, status: 'reserved', facing: 'West', dimensions: '40x25', bookedBy: 'Anita Devi', bookingDate: '2025-04-10' },
  { id: '4', project: 'Sunrise Towers', projectId: '1', number: 'B-01', area: 2000, rate: 4000, price: 8000000, status: 'under-construction', facing: 'East', dimensions: '50x40', bookedBy: '', bookingDate: '' },
  { id: '5', project: 'Sunrise Towers', projectId: '1', number: 'B-02', area: 1800, rate: 4000, price: 7200000, status: 'sold', facing: 'South', dimensions: '60x30', bookedBy: 'Raj Malhotra', bookingDate: '2025-01-20' },
  { id: '6', project: 'Green Valley Phase 2', projectId: '2', number: 'G-01', area: 2400, rate: 2800, price: 6720000, status: 'available', facing: 'East', dimensions: '60x40', bookedBy: '', bookingDate: '' },
  { id: '7', project: 'Green Valley Phase 2', projectId: '2', number: 'G-02', area: 1600, rate: 2800, price: 4480000, status: 'sold', facing: 'North', dimensions: '40x40', bookedBy: 'Priya Nair', bookingDate: '2025-03-05' },
  { id: '8', project: 'Green Valley Phase 2', projectId: '2', number: 'G-03', area: 1200, rate: 2800, price: 3360000, status: 'available', facing: 'West', dimensions: '40x30', bookedBy: '', bookingDate: '' },
  { id: '9', project: 'Metro Heights', projectId: '3', number: 'M-01', area: 900, rate: 5500, price: 4950000, status: 'sold', facing: 'East', dimensions: '30x30', bookedBy: 'Amit Shah', bookingDate: '2024-08-15' },
  { id: '10', project: 'Metro Heights', projectId: '3', number: 'M-02', area: 1100, rate: 5500, price: 6050000, status: 'sold', facing: 'North', dimensions: '40x27.5', bookedBy: 'Neha Gupta', bookingDate: '2024-09-01' },
  { id: '11', project: 'Lake View Residency', projectId: '4', number: 'L-01', area: 3000, rate: 2200, price: 6600000, status: 'available', facing: 'East', dimensions: '60x50', bookedBy: '', bookingDate: '' },
  { id: '12', project: 'Lake View Residency', projectId: '4', number: 'L-02', area: 2000, rate: 2200, price: 4400000, status: 'reserved', facing: 'South', dimensions: '50x40', bookedBy: 'Deepak Joshi', bookingDate: '2025-05-01' },
];

export const mockEmployees = [
  { id: 'EMP-001', firstName: 'Rajesh', lastName: 'Kumar', email: 'rajesh@buildtrack.com', phone: '+91 98765 43210', department: 'Engineering', designation: 'Site Engineer', status: 'active', doj: '2023-03-15', bankName: 'SBI', bankAccount: 'XXXX-XXXX-4521', address: '45, Sector 14, Gurgaon', emergencyContact: '+91 98765 00001', salary: { basic: 25000, hra: 10000, da: 5000, allowances: 8000, deductions: 6500 } },
  { id: 'EMP-002', firstName: 'Priya', lastName: 'Sharma', email: 'priya@buildtrack.com', phone: '+91 87654 32109', department: 'Accounts', designation: 'Senior Accountant', status: 'active', doj: '2022-06-01', bankName: 'HDFC', bankAccount: 'XXXX-XXXX-7832', address: '12, MG Road, Bangalore', emergencyContact: '+91 87654 00002', salary: { basic: 35000, hra: 14000, da: 7000, allowances: 10000, deductions: 9100 } },
  { id: 'EMP-003', firstName: 'Amit', lastName: 'Patel', email: 'amit@buildtrack.com', phone: '+91 76543 21098', department: 'Management', designation: 'Project Manager', status: 'active', doj: '2021-01-10', bankName: 'ICICI', bankAccount: 'XXXX-XXXX-1245', address: '78, Andheri West, Mumbai', emergencyContact: '+91 76543 00003', salary: { basic: 50000, hra: 20000, da: 10000, allowances: 15000, deductions: 13000 } },
  { id: 'EMP-004', firstName: 'Sunita', lastName: 'Devi', email: 'sunita@buildtrack.com', phone: '+91 65432 10987', department: 'HR', designation: 'HR Manager', status: 'active', doj: '2022-09-20', bankName: 'Axis', bankAccount: 'XXXX-XXXX-9067', address: '23, Vaishali, Ghaziabad', emergencyContact: '+91 65432 00004', salary: { basic: 30000, hra: 12000, da: 6000, allowances: 9000, deductions: 7800 } },
  { id: 'EMP-005', firstName: 'Vikram', lastName: 'Singh', email: 'vikram@buildtrack.com', phone: '+91 54321 09876', department: 'Engineering', designation: 'Civil Engineer', status: 'on-leave', doj: '2023-07-05', bankName: 'PNB', bankAccount: 'XXXX-XXXX-3456', address: '56, Hinjewadi, Pune', emergencyContact: '+91 54321 00005', salary: { basic: 28000, hra: 11200, da: 5600, allowances: 7500, deductions: 7200 } },
  { id: 'EMP-006', firstName: 'Deepa', lastName: 'Nair', email: 'deepa@buildtrack.com', phone: '+91 43210 98765', department: 'Accounts', designation: 'Junior Accountant', status: 'active', doj: '2024-01-15', bankName: 'SBI', bankAccount: 'XXXX-XXXX-6789', address: '89, EPIP Zone, Hyderabad', emergencyContact: '+91 43210 00006', salary: { basic: 20000, hra: 8000, da: 4000, allowances: 6000, deductions: 5200 } },
  { id: 'EMP-007', firstName: 'Suresh', lastName: 'Reddy', email: 'suresh@buildtrack.com', phone: '+91 32109 87654', department: 'Engineering', designation: 'Surveyor', status: 'active', doj: '2023-11-01', bankName: 'BOI', bankAccount: 'XXXX-XXXX-1122', address: '34, Salt Lake, Kolkata', emergencyContact: '+91 32109 00007', salary: { basic: 22000, hra: 8800, da: 4400, allowances: 6500, deductions: 5900 } },
  { id: 'EMP-008', firstName: 'Meena', lastName: 'Gupta', email: 'meena@buildtrack.com', phone: '+91 21098 76543', department: 'Purchase', designation: 'Purchase Officer', status: 'inactive', doj: '2022-04-10', bankName: 'HDFC', bankAccount: 'XXXX-XXXX-3344', address: '67, Whitefield, Bangalore', emergencyContact: '+91 21098 00008', salary: { basic: 24000, hra: 9600, da: 4800, allowances: 7000, deductions: 6400 } },
];

export const mockVouchers = [
  { id: 'PV-0042', type: 'payment', date: '2025-05-14', payee: 'ABC Cement Traders', amount: 245000, status: 'approved', project: 'Sunrise Towers', description: 'Cement supply for Phase 3', items: [{ account: 'Cement Purchase', particular: 'OPC 53 Grade Cement - 500 bags', debit: 245000, credit: 0 }, { account: 'Cash', particular: 'Payment made', debit: 0, credit: 245000 }] },
  { id: 'PV-0041', type: 'payment', date: '2025-05-13', payee: 'Steel Mart India', amount: 580000, status: 'approved', project: 'Metro Heights', description: 'TMT steel bars - 10 tons', items: [{ account: 'Steel Purchase', particular: 'TMT Fe500 - 10 tons', debit: 580000, credit: 0 }, { account: 'Bank - SBI', particular: 'NEFT transfer', debit: 0, credit: 580000 }] },
  { id: 'RV-0015', type: 'receipt', date: '2025-05-13', payee: 'Suresh Kumar', amount: 1500000, status: 'approved', project: 'Sunrise Towers', description: 'Plot A-12 booking advance', items: [{ account: 'Bank - SBI', particular: 'Plot booking advance received', debit: 1500000, credit: 0 }, { account: 'Plot Sales', particular: 'Advance against Plot A-12', debit: 0, credit: 1500000 }] },
  { id: 'JV-0028', type: 'journal', date: '2025-05-12', payee: '', amount: 75000, status: 'pending', project: 'Green Valley Phase 2', description: 'Site overhead allocation', items: [{ account: 'Site Overhead', particular: 'Monthly allocation', debit: 75000, credit: 0 }, { account: 'Cash', particular: 'Overhead charge', debit: 0, credit: 75000 }] },
  { id: 'PV-0040', type: 'payment', date: '2025-05-12', payee: 'Ramesh Electricals', amount: 132000, status: 'pending', project: 'Lake View Residency', description: 'Electrical wiring material', items: [{ account: 'Electrical Purchase', particular: 'Wiring & switches', debit: 132000, credit: 0 }, { account: 'Cash', particular: 'Cash payment', debit: 0, credit: 132000 }] },
  { id: 'CV-0008', type: 'contra', date: '2025-05-11', payee: 'Bank Transfer', amount: 500000, status: 'approved', project: '', description: 'Cash to bank transfer', items: [{ account: 'Bank - SBI', particular: 'Cash deposit', debit: 500000, credit: 0 }, { account: 'Cash', particular: 'Cash withdrawn for deposit', debit: 0, credit: 500000 }] },
  { id: 'PV-0039', type: 'payment', date: '2025-05-11', payee: 'Labour Contractor - Mohan', amount: 185000, status: 'rejected', project: 'Royal Enclave', description: 'Weekly labour payment', items: [{ account: 'Labour Cost', particular: 'Weekly wages - 42 labourers', debit: 185000, credit: 0 }, { account: 'Cash', particular: 'Cash payment', debit: 0, credit: 185000 }] },
  { id: 'RV-0014', type: 'receipt', date: '2025-05-10', payee: 'Anita Devi', amount: 800000, status: 'approved', project: 'Metro Heights', description: 'Plot M-03 installment payment', items: [{ account: 'Bank - SBI', particular: 'Installment received', debit: 800000, credit: 0 }, { account: 'Plot Sales', particular: 'Installment - Plot M-03', debit: 0, credit: 800000 }] },
];

export const mockLabour = [
  { id: 'LB-001', firstName: 'Ramu', lastName: 'Yadav', phone: '+91 98765 11111', trade: 'mason', dailyWage: 550, overtimeRate: 82, status: 'active', contractor: '', project: 'Sunrise Towers', address: 'Village Rampur, Gurgaon', aadhaar: 'XXXX-XXXX-1111' },
  { id: 'LB-002', firstName: 'Shyam', lastName: 'Verma', phone: '+91 98765 22222', trade: 'carpenter', dailyWage: 600, overtimeRate: 90, status: 'active', contractor: '', project: 'Sunrise Towers', address: 'Village Sonepat, Haryana', aadhaar: 'XXXX-XXXX-2222' },
  { id: 'LB-003', firstName: 'Mohan', lastName: 'Das', phone: '+91 98765 33333', trade: 'electrician', dailyWage: 650, overtimeRate: 97, status: 'active', contractor: '', project: 'Metro Heights', address: 'Slum Area, Andheri, Mumbai', aadhaar: 'XXXX-XXXX-3333' },
  { id: 'LB-004', firstName: 'Gopal', lastName: 'Singh', phone: '+91 98765 44444', trade: 'plumber', dailyWage: 580, overtimeRate: 87, status: 'active', contractor: '', project: 'Green Valley Phase 2', address: 'Village Noida, UP', aadhaar: 'XXXX-XXXX-4444' },
  { id: 'LB-005', firstName: 'Ramesh', lastName: 'Kumar', phone: '+91 98765 55555', trade: 'helper', dailyWage: 400, overtimeRate: 60, status: 'active', contractor: 'Jai Hind Contractors', project: 'Lake View Residency', address: 'Labour Colony, Pune', aadhaar: 'XXXX-XXXX-5555' },
  { id: 'LB-006', firstName: 'Suresh', lastName: 'Patel', phone: '+91 98765 66666', trade: 'painter', dailyWage: 550, overtimeRate: 82, status: 'inactive', contractor: '', project: '', address: 'Village Ahmedabad, Gujarat', aadhaar: 'XXXX-XXXX-6666' },
  { id: 'LB-007', firstName: 'Dinesh', lastName: 'Raj', phone: '+91 98765 77777', trade: 'barbender', dailyWage: 520, overtimeRate: 78, status: 'active', contractor: '', project: 'Royal Enclave', address: 'Village Patna, Bihar', aadhaar: 'XXXX-XXXX-7777' },
  { id: 'LB-008', firstName: 'Kamal', lastName: 'Mistry', phone: '+91 98765 88888', trade: 'mason', dailyWage: 550, overtimeRate: 82, status: 'active', contractor: 'Jai Hind Contractors', project: 'Sunrise Towers', address: 'Labour Camp, Gurgaon', aadhaar: 'XXXX-XXXX-8888' },
  { id: 'LB-009', firstName: 'Anil', lastName: 'Sharma', phone: '+91 98765 99999', trade: 'operator', dailyWage: 700, overtimeRate: 105, status: 'active', contractor: '', project: 'Metro Heights', address: 'Village Jaipur, Rajasthan', aadhaar: 'XXXX-XXXX-9999' },
  { id: 'LB-010', firstName: 'Bharat', lastName: 'Devi', phone: '+91 87654 11111', trade: 'welder', dailyWage: 620, overtimeRate: 93, status: 'active', contractor: '', project: 'Green Valley Phase 2', address: 'Village Bhopal, MP', aadhaar: 'XXXX-XXXX-0000' },
];

export const mockVendors = [
  { id: '1', name: 'ABC Cement Traders', contactPerson: 'Rakesh Gupta', phone: '+91 98765 11111', email: 'rakesh@abccement.com', address: 'Industrial Area, Gurgaon', gstNumber: '06AABCU9603R1ZM', category: 'Cement', rating: 4, isActive: true, totalOrders: 28, totalValue: 4500000, bankName: 'SBI', bankAccount: 'XXXX-XXXX-8901', panNumber: 'AABCU9603R' },
  { id: '2', name: 'Steel Mart India', contactPerson: 'Vikash Agarwal', phone: '+91 98765 22222', email: 'vikash@steel mart.com', address: 'Loha Mandi, Mumbai', gstNumber: '27AABCS5689R1ZP', category: 'Steel', rating: 5, isActive: true, totalOrders: 15, totalValue: 8200000, bankName: 'HDFC', bankAccount: 'XXXX-XXXX-8902', panNumber: 'AABCS5689R' },
  { id: '3', name: 'Ramesh Electricals', contactPerson: 'Ramesh Shah', phone: '+91 98765 33333', email: 'ramesh@electric.com', address: 'Electrical Market, Pune', gstNumber: '27AABCR7890R1ZK', category: 'Electrical', rating: 3, isActive: true, totalOrders: 12, totalValue: 1800000, bankName: 'ICICI', bankAccount: 'XXXX-XXXX-8903', panNumber: 'AABCR7890R' },
  { id: '4', name: 'Green Aggregates', contactPerson: 'Suresh Reddy', phone: '+91 98765 44444', email: 'suresh@greenagg.com', address: 'Quarry Road, Bangalore', gstNumber: '29AABCG4567R1ZT', category: 'Aggregates', rating: 4, isActive: true, totalOrders: 22, totalValue: 2100000, bankName: 'BOI', bankAccount: 'XXXX-XXXX-8904', panNumber: 'AABCG4567R' },
  { id: '5', name: 'BuildMart Supplies', contactPerson: 'Anil Mehta', phone: '+91 98765 55555', email: 'anil@buildmart.com', address: 'Construction Hub, Delhi', gstNumber: '07AABCB8901R1ZL', category: 'General', rating: 4, isActive: true, totalOrders: 35, totalValue: 5600000, bankName: 'PNB', bankAccount: 'XXXX-XXXX-8905', panNumber: 'AABCB8901R' },
  { id: '6', name: 'Pipe House', contactPerson: 'Deepak Joshi', phone: '+91 98765 66666', email: 'deepak@pipehouse.com', address: 'Plumbing Market, Hyderabad', gstNumber: '36AABCP2345R1ZN', category: 'Plumbing', rating: 3, isActive: false, totalOrders: 8, totalValue: 450000, bankName: 'Axis', bankAccount: 'XXXX-XXXX-8906', panNumber: 'AABCP2345R' },
  { id: '7', name: 'Tasty Bites Catering', contactPerson: 'Kavita Sharma', phone: '+91 98765 77777', email: 'kavita@tastybites.com', address: 'Food Court, Gurgaon', gstNumber: '06AABCT6789R1ZR', category: 'Catering', rating: 4, isActive: true, totalOrders: 90, totalValue: 1200000, bankName: 'SBI', bankAccount: 'XXXX-XXXX-8907', panNumber: 'AABCT6789R' },
];

export const mockMaterials = [
  { id: '1', name: 'OPC Cement (53 Grade)', category: 'Cement', unit: 'bags', standardRate: 380, minStock: 200, currentStock: 450, project: 'Sunrise Towers', description: 'UltraTech OPC 53 Grade cement bags' },
  { id: '2', name: 'TMT Steel Bars (Fe500)', category: 'Steel', unit: 'tons', standardRate: 52000, minStock: 10, currentStock: 8, project: 'Sunrise Towers', description: 'Tata Tiscon Fe500 TMT steel bars' },
  { id: '3', name: 'Bricks (Red Clay)', category: 'Bricks', unit: 'nos', standardRate: 8, minStock: 50000, currentStock: 120000, project: 'Green Valley Phase 2', description: 'Standard red clay bricks' },
  { id: '4', name: 'Sand (River)', category: 'Aggregates', unit: 'cum', standardRate: 2500, minStock: 50, currentStock: 75, project: 'Metro Heights', description: 'River sand for construction' },
  { id: '5', name: 'Aggregate (20mm)', category: 'Aggregates', unit: 'cum', standardRate: 1800, minStock: 30, currentStock: 42, project: 'Metro Heights', description: '20mm coarse aggregate' },
  { id: '6', name: 'PVC Pipes (4 inch)', category: 'Plumbing', unit: 'pcs', standardRate: 250, minStock: 100, currentStock: 65, project: 'Lake View Residency', description: 'Astral 4-inch PVC pipes' },
  { id: '7', name: 'Electrical Wire (4mm)', category: 'Electrical', unit: 'meters', standardRate: 12, minStock: 5000, currentStock: 3200, project: 'Royal Enclave', description: 'Havells 4mm electrical wire' },
  { id: '8', name: 'Tiles (2x2 Vitrified)', category: 'Finishing', unit: 'sqft', standardRate: 55, minStock: 5000, currentStock: 8000, project: 'Sunrise Towers', description: 'Kajaria 2x2 vitrified tiles' },
  { id: '9', name: 'Paint (Asian Paints)', category: 'Finishing', unit: 'liters', standardRate: 320, minStock: 200, currentStock: 150, project: 'Metro Heights', description: 'Asian Paints Apex Ultima' },
  { id: '10', name: 'Plywood (19mm)', category: 'Carpentry', unit: 'sheets', standardRate: 1800, minStock: 50, currentStock: 30, project: 'Royal Enclave', description: 'Century 19mm plywood sheets' },
];

export const mockPurchaseOrders = [
  { id: 'PO-0156', vendor: 'ABC Cement Traders', vendorId: '1', project: 'Sunrise Towers', date: '2025-05-14', status: 'approved', totalAmount: 245000, items: [{ material: 'OPC Cement (53 Grade)', qty: 500, unit: 'bags', rate: 380, amount: 190000, received: 0 }, { material: 'White Cement', qty: 500, unit: 'bags', rate: 110, amount: 55000, received: 0 }], notes: 'Urgent delivery required for Phase 3' },
  { id: 'PO-0155', vendor: 'Steel Mart India', vendorId: '2', project: 'Metro Heights', date: '2025-05-13', status: 'delivered', totalAmount: 580000, items: [{ material: 'TMT Steel Bars (Fe500)', qty: 10, unit: 'tons', rate: 58000, amount: 580000, received: 10 }], notes: 'Delivered on time' },
  { id: 'PO-0154', vendor: 'Ramesh Electricals', vendorId: '3', project: 'Lake View Residency', date: '2025-05-12', status: 'partial', totalAmount: 132000, items: [{ material: 'Electrical Wire (4mm)', qty: 5000, unit: 'meters', rate: 12, amount: 60000, received: 5000 }, { material: 'Switches & Sockets', qty: 200, unit: 'pcs', rate: 180, amount: 36000, received: 0 }, { material: 'DB Box', qty: 20, unit: 'pcs', rate: 1800, amount: 36000, received: 0 }], notes: 'Partial delivery received' },
  { id: 'PO-0153', vendor: 'Green Aggregates', vendorId: '4', project: 'Green Valley Phase 2', date: '2025-05-11', status: 'approved', totalAmount: 95000, items: [{ material: 'Sand (River)', qty: 20, unit: 'cum', rate: 2500, amount: 50000, received: 0 }, { material: 'Aggregate (20mm)', qty: 25, unit: 'cum', rate: 1800, amount: 45000, received: 0 }], notes: '' },
  { id: 'PO-0152', vendor: 'BuildMart Supplies', vendorId: '5', project: 'Royal Enclave', date: '2025-05-10', status: 'draft', totalAmount: 320000, items: [{ material: 'Plywood (19mm)', qty: 50, unit: 'sheets', rate: 1800, amount: 90000, received: 0 }, { material: 'Tiles (2x2 Vitrified)', qty: 2000, unit: 'sqft', rate: 55, amount: 110000, received: 0 }, { material: 'Paint (Asian Paints)', qty: 200, unit: 'liters', rate: 320, amount: 64000, received: 0 }, { material: 'PVC Pipes (4 inch)', qty: 100, unit: 'pcs', rate: 250, amount: 25000, received: 0 }, { material: 'Door Frames', qty: 30, unit: 'pcs', rate: 3500, amount: 105000, received: 0 }], notes: 'Bulk order for finishing work' },
];

export const mockMealEntries = [
  { id: '1', project: 'Sunrise Towers', date: '2025-05-14', mealType: 'lunch', headCount: 45, ratePerHead: 80, totalCost: 3600, vendor: 'Rajesh Caterers', notes: 'Normal menu' },
  { id: '2', project: 'Sunrise Towers', date: '2025-05-14', mealType: 'tea', headCount: 45, ratePerHead: 15, totalCost: 675, vendor: 'Rajesh Caterers', notes: 'Tea + biscuits' },
  { id: '3', project: 'Metro Heights', date: '2025-05-14', mealType: 'lunch', headCount: 32, ratePerHead: 85, totalCost: 2720, vendor: 'City Meals', notes: '' },
  { id: '4', project: 'Metro Heights', date: '2025-05-14', mealType: 'tea', headCount: 32, ratePerHead: 15, totalCost: 480, vendor: 'City Meals', notes: '' },
  { id: '5', project: 'Green Valley Phase 2', date: '2025-05-14', mealType: 'lunch', headCount: 58, ratePerHead: 75, totalCost: 4350, vendor: 'Green Kitchen', notes: 'Extra dal' },
  { id: '6', project: 'Green Valley Phase 2', date: '2025-05-14', mealType: 'tea', headCount: 58, ratePerHead: 12, totalCost: 696, vendor: 'Green Kitchen', notes: '' },
  { id: '7', project: 'Lake View Residency', date: '2025-05-14', mealType: 'lunch', headCount: 20, ratePerHead: 80, totalCost: 1600, vendor: 'Rajesh Caterers', notes: '' },
  { id: '8', project: 'Royal Enclave', date: '2025-05-14', mealType: 'lunch', headCount: 38, ratePerHead: 78, totalCost: 2964, vendor: 'Tasty Bites Catering', notes: 'Special menu - festival' },
];

export const mockMealVendors = [
  { id: '1', name: 'Rajesh Caterers', phone: '+91 98765 11111', mealType: 'lunch', ratePerHead: 80, isActive: true, address: 'Food Court, Gurgaon', gstNumber: '06AABCR1234R1ZM' },
  { id: '2', name: 'City Meals', phone: '+91 98765 22222', mealType: 'lunch', ratePerHead: 85, isActive: true, address: 'Catering Lane, Mumbai', gstNumber: '27AABCM5678R1ZP' },
  { id: '3', name: 'Green Kitchen', phone: '+91 98765 33333', mealType: 'lunch', ratePerHead: 75, isActive: true, address: 'Organic Market, Bangalore', gstNumber: '29AABCG9012R1ZT' },
  { id: '4', name: 'Tasty Bites Catering', phone: '+91 98765 77777', mealType: 'lunch', ratePerHead: 78, isActive: true, address: 'Food Court, Gurgaon', gstNumber: '06AABCT6789R1ZR' },
  { id: '5', name: 'Chai Point', phone: '+91 98765 55555', mealType: 'tea', ratePerHead: 15, isActive: true, address: 'Station Road, Gurgaon', gstNumber: '06AABCP3456R1ZN' },
];

export const mockAccounts = [
  { code: '1000', name: 'Cash', type: 'asset', balance: 1505000 },
  { code: '1100', name: 'Bank - SBI', type: 'asset', balance: 7580000 },
  { code: '1200', name: 'Accounts Receivable', type: 'asset', balance: 3200000 },
  { code: '1300', name: 'Inventory - Materials', type: 'asset', balance: 1850000 },
  { code: '1400', name: 'Advance to Suppliers', type: 'asset', balance: 500000 },
  { code: '2000', name: 'Accounts Payable', type: 'liability', balance: 2100000 },
  { code: '2100', name: 'Statutory Dues', type: 'liability', balance: 450000 },
  { code: '2200', name: 'Employee Dues', type: 'liability', balance: 380000 },
  { code: '3000', name: 'Plot Sales', type: 'income', balance: 12500000 },
  { code: '3100', name: 'Other Income', type: 'income', balance: 250000 },
  { code: '4000', name: 'Material Purchase', type: 'expense', balance: 5200000 },
  { code: '4100', name: 'Labour Cost', type: 'expense', balance: 3800000 },
  { code: '4200', name: 'Site Overhead', type: 'expense', balance: 950000 },
  { code: '4300', name: 'Admin Expenses', type: 'expense', balance: 620000 },
  { code: '4400', name: 'Salary & Wages', type: 'expense', balance: 2400000 },
  { code: '5000', name: 'Capital', type: 'equity', balance: 10000000 },
  { code: '5100', name: 'Retained Earnings', type: 'equity', balance: 3500000 },
];

export const mockTransactions = [
  { id: '1', date: '2025-05-14', account: 'Cash', particular: 'Payment to ABC Cement', debit: 245000, credit: 0, balance: 1250000, project: 'Sunrise Towers' },
  { id: '2', date: '2025-05-14', account: 'Cement Purchase', particular: 'Payment to ABC Cement', debit: 0, credit: 245000, balance: 0, project: 'Sunrise Towers' },
  { id: '3', date: '2025-05-13', account: 'Bank - SBI', particular: 'Receipt from Suresh Kumar', debit: 1500000, credit: 0, balance: 8500000, project: 'Sunrise Towers' },
  { id: '4', date: '2025-05-13', account: 'Plot Sales', particular: 'Receipt from Suresh Kumar', debit: 0, credit: 1500000, balance: 1500000, project: 'Sunrise Towers' },
  { id: '5', date: '2025-05-13', account: 'Bank - SBI', particular: 'Payment to Steel Mart', debit: 0, credit: 580000, balance: 7000000, project: 'Metro Heights' },
  { id: '6', date: '2025-05-13', account: 'Steel Purchase', particular: 'Payment to Steel Mart', debit: 580000, credit: 0, balance: 580000, project: 'Metro Heights' },
  { id: '7', date: '2025-05-12', account: 'Site Overhead', particular: 'Overhead allocation', debit: 75000, credit: 0, balance: 75000, project: 'Green Valley Phase 2' },
  { id: '8', date: '2025-05-12', account: 'Cash', particular: 'Overhead allocation', debit: 0, credit: 75000, balance: 1005000, project: 'Green Valley Phase 2' },
  { id: '9', date: '2025-05-11', account: 'Bank - SBI', particular: 'Cash deposit', debit: 0, credit: 500000, balance: 7580000, project: '' },
  { id: '10', date: '2025-05-11', account: 'Cash', particular: 'Cash deposit', debit: 500000, credit: 0, balance: 1505000, project: '' },
];

export const mockLeaves = [
  { id: '1', employeeId: 'EMP-005', employeeName: 'Vikram Singh', type: 'sick', startDate: '2025-05-10', endDate: '2025-05-12', days: 3, reason: 'Fever and cold', status: 'approved', approvedBy: 'Amit Patel' },
  { id: '2', employeeId: 'EMP-001', employeeName: 'Rajesh Kumar', type: 'casual', startDate: '2025-05-15', endDate: '2025-05-16', days: 2, reason: 'Personal work', status: 'pending', approvedBy: '' },
  { id: '3', employeeId: 'EMP-002', employeeName: 'Priya Sharma', type: 'earned', startDate: '2025-06-01', endDate: '2025-06-05', days: 5, reason: 'Family vacation', status: 'pending', approvedBy: '' },
  { id: '4', employeeId: 'EMP-004', employeeName: 'Sunita Devi', type: 'casual', startDate: '2025-04-20', endDate: '2025-04-21', days: 2, reason: 'Medical appointment', status: 'approved', approvedBy: 'Amit Patel' },
];

export const mockAttendance = [
  { labourId: 'LB-001', name: 'Ramu Yadav', trade: 'mason', project: 'Sunrise Towers' },
  { labourId: 'LB-002', name: 'Shyam Verma', trade: 'carpenter', project: 'Sunrise Towers' },
  { labourId: 'LB-003', name: 'Mohan Das', trade: 'electrician', project: 'Metro Heights' },
  { labourId: 'LB-004', name: 'Gopal Singh', trade: 'plumber', project: 'Green Valley Phase 2' },
  { labourId: 'LB-005', name: 'Ramesh Kumar', trade: 'helper', project: 'Lake View Residency' },
  { labourId: 'LB-007', name: 'Dinesh Raj', trade: 'barbender', project: 'Royal Enclave' },
  { labourId: 'LB-008', name: 'Kamal Mistry', trade: 'mason', project: 'Sunrise Towers' },
  { labourId: 'LB-009', name: 'Anil Sharma', trade: 'operator', project: 'Metro Heights' },
  { labourId: 'LB-010', name: 'Bharat Devi', trade: 'welder', project: 'Green Valley Phase 2' },
];

export const mockAdvances = [
  { id: '1', labourId: 'LB-001', name: 'Ramu Yadav', amount: 5000, date: '2025-05-01', deductionStart: '2025-05-15', monthlyDeduction: 1000, status: 'active', remaining: 4000, notes: 'Family emergency' },
  { id: '2', labourId: 'LB-005', name: 'Ramesh Kumar', amount: 3000, date: '2025-04-15', deductionStart: '2025-05-01', monthlyDeduction: 1500, status: 'active', remaining: 1500, notes: 'Medical expense' },
  { id: '3', labourId: 'LB-003', name: 'Mohan Das', amount: 2000, date: '2025-03-01', deductionStart: '2025-03-15', monthlyDeduction: 1000, status: 'completed', remaining: 0, notes: 'Fully recovered' },
];

export const mockDepartments = [
  { id: '1', name: 'Engineering', head: 'Amit Patel', employeeCount: 3, description: 'Civil engineering and site management' },
  { id: '2', name: 'Accounts', head: 'Priya Sharma', employeeCount: 2, description: 'Financial accounting and bookkeeping' },
  { id: '3', name: 'Management', head: 'Amit Patel', employeeCount: 1, description: 'Project and business management' },
  { id: '4', name: 'HR', head: 'Sunita Devi', employeeCount: 1, description: 'Human resources and administration' },
  { id: '5', name: 'Purchase', head: 'Meena Gupta', employeeCount: 1, description: 'Procurement and vendor management' },
  { id: '6', name: 'Quality', head: 'TBD', employeeCount: 0, description: 'Quality assurance and control' },
  { id: '7', name: 'Safety', head: 'TBD', employeeCount: 0, description: 'Site safety and compliance' },
];

export const mockDesignations = [
  { id: '1', title: 'Project Manager', department: 'Management', level: 1 },
  { id: '2', title: 'Site Engineer', department: 'Engineering', level: 2 },
  { id: '3', title: 'Civil Engineer', department: 'Engineering', level: 2 },
  { id: '4', title: 'Surveyor', department: 'Engineering', level: 3 },
  { id: '5', title: 'Senior Accountant', department: 'Accounts', level: 2 },
  { id: '6', title: 'Junior Accountant', department: 'Accounts', level: 3 },
  { id: '7', title: 'HR Manager', department: 'HR', level: 2 },
  { id: '8', title: 'Purchase Officer', department: 'Purchase', level: 3 },
];

export const mockExpenses = [
  { id: '1', title: 'Office Rent - May 2025', category: 'Rent', amount: 45000, date: '2025-05-01', status: 'approved', paidBy: 'Priya Sharma', project: '' },
  { id: '2', title: 'Internet Bill', category: 'Utilities', amount: 3500, date: '2025-05-05', status: 'approved', paidBy: 'Sunita Devi', project: '' },
  { id: '3', title: 'Stationery Purchase', category: 'Office Supplies', amount: 2800, date: '2025-05-08', status: 'pending', paidBy: 'Deepa Nair', project: '' },
  { id: '4', title: 'Vehicle Fuel', category: 'Transport', amount: 12000, date: '2025-05-10', status: 'approved', paidBy: 'Rajesh Kumar', project: 'Sunrise Towers' },
  { id: '5', title: 'Safety Equipment', category: 'Safety', amount: 35000, date: '2025-05-12', status: 'pending', paidBy: 'Vikram Singh', project: 'Metro Heights' },
];

export const mockInvoices = [
  { id: 'INV-001', client: 'Suresh Kumar', project: 'Sunrise Towers', amount: 4200000, date: '2025-02-15', dueDate: '2025-05-15', status: 'partial', paidAmount: 1500000 },
  { id: 'INV-002', client: 'Amit Shah', project: 'Metro Heights', amount: 4950000, date: '2024-08-15', dueDate: '2024-11-15', status: 'paid', paidAmount: 4950000 },
  { id: 'INV-003', client: 'Neha Gupta', project: 'Metro Heights', amount: 6050000, date: '2024-09-01', dueDate: '2024-12-01', status: 'partial', paidAmount: 800000 },
  { id: 'INV-004', client: 'Raj Malhotra', project: 'Sunrise Towers', amount: 7200000, date: '2025-01-20', dueDate: '2025-04-20', status: 'overdue', paidAmount: 2000000 },
];
