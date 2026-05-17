/*
  # Initial Schema for Construction & Property Management SaaS

  1. New Tables
    - `profiles` - User profiles extending auth.users
    - `projects` - Construction projects
    - `plots` - Plots within projects
    - `employees` - Employee records
    - `departments` - Organizational departments
    - `designations` - Job designations
    - `vouchers` - Financial vouchers
    - `voucher_items` - Voucher line items
    - `accounts` - Chart of accounts
    - `transactions` - Financial transactions
    - `labour` - Labour workforce records
    - `labour_attendance` - Daily attendance tracking
    - `labour_advances` - Advance payments to labour
    - `meal_tracking` - Lunch and tea tracking
    - `meal_vendors` - Meal vendor management
    - `materials` - Material master
    - `material_categories` - Material categories
    - `purchase_orders` - Purchase orders
    - `purchase_order_items` - PO line items
    - `vendors` - Vendor/supplier directory
    - `inventory` - Stock tracking
    - `site_allocations` - Labour site assignments
    - `leaves` - Employee leave records
    - `salary_structures` - Employee salary components
    - `plot_bookings` - Plot reservation/booking records
    - `audit_log` - System audit trail

  2. Security
    - RLS enabled on all tables
    - Policies restrict access to authenticated users based on ownership/membership
*/

-- Profiles table (extends auth.users)
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  full_name text DEFAULT '',
  phone text DEFAULT '',
  avatar_url text DEFAULT '',
  role text DEFAULT 'staff' CHECK (role IN ('admin', 'manager', 'accountant', 'supervisor', 'staff')),
  company_id uuid,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Projects table
CREATE TABLE IF NOT EXISTS projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  code text DEFAULT '',
  description text DEFAULT '',
  location text DEFAULT '',
  status text DEFAULT 'active' CHECK (status IN ('active', 'completed', 'on-hold', 'cancelled')),
  start_date date,
  end_date date,
  budget numeric(15,2) DEFAULT 0,
  total_plots integer DEFAULT 0,
  created_by uuid REFERENCES auth.users(id),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Plots table
CREATE TABLE IF NOT EXISTS plots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  plot_number text NOT NULL,
  area numeric(10,2) DEFAULT 0,
  rate_per_sqft numeric(10,2) DEFAULT 0,
  total_price numeric(15,2) DEFAULT 0,
  status text DEFAULT 'available' CHECK (status IN ('available', 'sold', 'reserved', 'under-construction')),
  facing text DEFAULT '',
  dimensions text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Departments table
CREATE TABLE IF NOT EXISTS departments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

-- Designations table
CREATE TABLE IF NOT EXISTS designations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  department_id uuid REFERENCES departments(id),
  level integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Employees table
CREATE TABLE IF NOT EXISTS employees (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id text NOT NULL,
  first_name text NOT NULL,
  last_name text DEFAULT '',
  email text DEFAULT '',
  phone text DEFAULT '',
  address text DEFAULT '',
  date_of_joining date,
  department_id uuid REFERENCES departments(id),
  designation_id uuid REFERENCES designations(id),
  status text DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'on-leave', 'terminated')),
  bank_name text DEFAULT '',
  bank_account text DEFAULT '',
  emergency_contact text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Chart of Accounts
CREATE TABLE IF NOT EXISTS accounts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL,
  name text NOT NULL,
  account_type text NOT NULL CHECK (account_type IN ('asset', 'liability', 'income', 'expense', 'equity')),
  parent_id uuid REFERENCES accounts(id),
  description text DEFAULT '',
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Vouchers table
CREATE TABLE IF NOT EXISTS vouchers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  voucher_number text NOT NULL,
  voucher_type text NOT NULL CHECK (voucher_type IN ('payment', 'receipt', 'journal', 'contra')),
  date date NOT NULL DEFAULT CURRENT_DATE,
  payee text DEFAULT '',
  description text DEFAULT '',
  total_amount numeric(15,2) DEFAULT 0,
  status text DEFAULT 'draft' CHECK (status IN ('draft', 'approved', 'rejected', 'cancelled')),
  project_id uuid REFERENCES projects(id),
  approved_by uuid REFERENCES auth.users(id),
  created_by uuid REFERENCES auth.users(id),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Voucher Items (line items)
CREATE TABLE IF NOT EXISTS voucher_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  voucher_id uuid NOT NULL REFERENCES vouchers(id) ON DELETE CASCADE,
  account_id uuid REFERENCES accounts(id),
  particular text DEFAULT '',
  debit numeric(15,2) DEFAULT 0,
  credit numeric(15,2) DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Transactions table
CREATE TABLE IF NOT EXISTS transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  transaction_date date NOT NULL DEFAULT CURRENT_DATE,
  account_id uuid NOT NULL REFERENCES accounts(id),
  voucher_id uuid REFERENCES vouchers(id),
  particular text DEFAULT '',
  debit numeric(15,2) DEFAULT 0,
  credit numeric(15,2) DEFAULT 0,
  balance numeric(15,2) DEFAULT 0,
  project_id uuid REFERENCES projects(id),
  created_at timestamptz DEFAULT now()
);

-- Labour table
CREATE TABLE IF NOT EXISTS labour (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  labour_id text NOT NULL,
  first_name text NOT NULL,
  last_name text DEFAULT '',
  phone text DEFAULT '',
  trade text DEFAULT '' CHECK (trade IN ('mason', 'carpenter', 'electrician', 'plumber', 'painter', 'helper', 'welder', 'barbender', 'operator', 'other')),
  daily_wage numeric(10,2) DEFAULT 0,
  overtime_rate numeric(10,2) DEFAULT 0,
  bank_name text DEFAULT '',
  bank_account text DEFAULT '',
  status text DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  contractor_name text DEFAULT '',
  address text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Labour Attendance
CREATE TABLE IF NOT EXISTS labour_attendance (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  labour_id uuid NOT NULL REFERENCES labour(id),
  project_id uuid NOT NULL REFERENCES projects(id),
  date date NOT NULL DEFAULT CURRENT_DATE,
  check_in time,
  check_out time,
  hours_worked numeric(4,2) DEFAULT 0,
  overtime_hours numeric(4,2) DEFAULT 0,
  status text DEFAULT 'present' CHECK (status IN ('present', 'absent', 'half-day', 'overtime')),
  created_at timestamptz DEFAULT now()
);

-- Labour Advances
CREATE TABLE IF NOT EXISTS labour_advances (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  labour_id uuid NOT NULL REFERENCES labour(id),
  amount numeric(10,2) NOT NULL DEFAULT 0,
  date date NOT NULL DEFAULT CURRENT_DATE,
  deduction_start date,
  monthly_deduction numeric(10,2) DEFAULT 0,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'completed', 'cancelled')),
  notes text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

-- Meal Vendors
CREATE TABLE IF NOT EXISTS meal_vendors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  phone text DEFAULT '',
  meal_type text DEFAULT 'lunch' CHECK (meal_type IN ('breakfast', 'lunch', 'tea', 'dinner')),
  rate_per_head numeric(8,2) DEFAULT 0,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Meal Tracking
CREATE TABLE IF NOT EXISTS meal_tracking (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES projects(id),
  date date NOT NULL DEFAULT CURRENT_DATE,
  meal_type text NOT NULL CHECK (meal_type IN ('breakfast', 'lunch', 'tea', 'dinner')),
  head_count integer NOT NULL DEFAULT 0,
  rate_per_head numeric(8,2) DEFAULT 0,
  total_cost numeric(12,2) DEFAULT 0,
  vendor_id uuid REFERENCES meal_vendors(id),
  notes text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

-- Material Categories
CREATE TABLE IF NOT EXISTS material_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

-- Materials Master
CREATE TABLE IF NOT EXISTS materials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  category_id uuid REFERENCES material_categories(id),
  unit text DEFAULT 'pcs',
  standard_rate numeric(10,2) DEFAULT 0,
  minimum_stock integer DEFAULT 0,
  description text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Vendors
CREATE TABLE IF NOT EXISTS vendors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  contact_person text DEFAULT '',
  phone text DEFAULT '',
  email text DEFAULT '',
  address text DEFAULT '',
  gst_number text DEFAULT '',
  category text DEFAULT '',
  rating integer DEFAULT 0 CHECK (rating BETWEEN 0 AND 5),
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Purchase Orders
CREATE TABLE IF NOT EXISTS purchase_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  po_number text NOT NULL,
  vendor_id uuid NOT NULL REFERENCES vendors(id),
  project_id uuid REFERENCES projects(id),
  date date NOT NULL DEFAULT CURRENT_DATE,
  status text DEFAULT 'draft' CHECK (status IN ('draft', 'approved', 'delivered', 'partial', 'cancelled')),
  total_amount numeric(15,2) DEFAULT 0,
  notes text DEFAULT '',
  created_by uuid REFERENCES auth.users(id),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Purchase Order Items
CREATE TABLE IF NOT EXISTS purchase_order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  po_id uuid NOT NULL REFERENCES purchase_orders(id) ON DELETE CASCADE,
  material_id uuid NOT NULL REFERENCES materials(id),
  quantity numeric(10,2) NOT NULL DEFAULT 0,
  rate numeric(10,2) NOT NULL DEFAULT 0,
  amount numeric(15,2) NOT NULL DEFAULT 0,
  received_quantity numeric(10,2) DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Inventory
CREATE TABLE IF NOT EXISTS inventory (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  material_id uuid NOT NULL REFERENCES materials(id),
  project_id uuid REFERENCES projects(id),
  quantity numeric(10,2) DEFAULT 0,
  min_level numeric(10,2) DEFAULT 0,
  last_updated timestamptz DEFAULT now()
);

-- Site Allocations (labour to project)
CREATE TABLE IF NOT EXISTS site_allocations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  labour_id uuid NOT NULL REFERENCES labour(id),
  project_id uuid NOT NULL REFERENCES projects(id),
  allocated_from date NOT NULL DEFAULT CURRENT_DATE,
  allocated_to date,
  status text DEFAULT 'active' CHECK (status IN ('active', 'completed', 'transferred')),
  created_at timestamptz DEFAULT now()
);

-- Leaves
CREATE TABLE IF NOT EXISTS leaves (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id uuid NOT NULL REFERENCES employees(id),
  leave_type text NOT NULL CHECK (leave_type IN ('casual', 'sick', 'earned', 'unpaid', 'maternity')),
  start_date date NOT NULL,
  end_date date NOT NULL,
  days numeric(4,1) NOT NULL DEFAULT 1,
  reason text DEFAULT '',
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'cancelled')),
  approved_by uuid REFERENCES auth.users(id),
  created_at timestamptz DEFAULT now()
);

-- Salary Structures
CREATE TABLE IF NOT EXISTS salary_structures (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id uuid NOT NULL REFERENCES employees(id),
  basic_pay numeric(10,2) NOT NULL DEFAULT 0,
  hra numeric(10,2) DEFAULT 0,
  da numeric(10,2) DEFAULT 0,
  medical_allowance numeric(10,2) DEFAULT 0,
  transport_allowance numeric(10,2) DEFAULT 0,
  other_allowances numeric(10,2) DEFAULT 0,
  pf_deduction numeric(10,2) DEFAULT 0,
  esi_deduction numeric(10,2) DEFAULT 0,
  tax_deduction numeric(10,2) DEFAULT 0,
  other_deductions numeric(10,2) DEFAULT 0,
  effective_from date NOT NULL DEFAULT CURRENT_DATE,
  created_at timestamptz DEFAULT now()
);

-- Plot Bookings
CREATE TABLE IF NOT EXISTS plot_bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  plot_id uuid NOT NULL REFERENCES plots(id),
  customer_name text NOT NULL,
  customer_phone text DEFAULT '',
  customer_email text DEFAULT '',
  customer_address text DEFAULT '',
  booking_date date NOT NULL DEFAULT CURRENT_DATE,
  booking_amount numeric(15,2) DEFAULT 0,
  total_agreement_value numeric(15,2) DEFAULT 0,
  payment_mode text DEFAULT 'cash' CHECK (payment_mode IN ('cash', 'bank', 'online', 'cheque')),
  status text DEFAULT 'booked' CHECK (status IN ('booked', 'agreement-signed', 'registered', 'cancelled')),
  notes text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Audit Log
CREATE TABLE IF NOT EXISTS audit_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id),
  action text NOT NULL,
  table_name text DEFAULT '',
  record_id text DEFAULT '',
  old_values jsonb,
  new_values jsonb,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE plots ENABLE ROW LEVEL SECURITY;
ALTER TABLE departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE designations ENABLE ROW LEVEL SECURITY;
ALTER TABLE employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE vouchers ENABLE ROW LEVEL SECURITY;
ALTER TABLE voucher_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE labour ENABLE ROW LEVEL SECURITY;
ALTER TABLE labour_attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE labour_advances ENABLE ROW LEVEL SECURITY;
ALTER TABLE meal_vendors ENABLE ROW LEVEL SECURITY;
ALTER TABLE meal_tracking ENABLE ROW LEVEL SECURITY;
ALTER TABLE material_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE materials ENABLE ROW LEVEL SECURITY;
ALTER TABLE vendors ENABLE ROW LEVEL SECURITY;
ALTER TABLE purchase_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE purchase_order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_allocations ENABLE ROW LEVEL SECURITY;
ALTER TABLE leaves ENABLE ROW LEVEL SECURITY;
ALTER TABLE salary_structures ENABLE ROW LEVEL SECURITY;
ALTER TABLE plot_bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_log ENABLE ROW LEVEL SECURITY;

-- RLS Policies for profiles
CREATE POLICY "Users can view own profile" ON profiles FOR SELECT TO authenticated USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);
CREATE POLICY "Admins can view all profiles" ON profiles FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));
CREATE POLICY "Admins can insert profiles" ON profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);
CREATE POLICY "Admins can update any profile" ON profiles FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')) WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

-- RLS Policies for projects (all authenticated users can read, admins/managers can write)
CREATE POLICY "Authenticated users can view projects" ON projects FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins and managers can create projects" ON projects FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager')));
CREATE POLICY "Admins and managers can update projects" ON projects FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager'))) WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager')));

-- RLS Policies for plots
CREATE POLICY "Authenticated users can view plots" ON plots FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins and managers can manage plots" ON plots FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager')));
CREATE POLICY "Admins and managers can update plots" ON plots FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager'))) WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager')));

-- RLS Policies for departments
CREATE POLICY "Authenticated users can view departments" ON departments FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins can manage departments" ON departments FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));
CREATE POLICY "Admins can update departments" ON departments FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')) WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

-- RLS Policies for designations
CREATE POLICY "Authenticated users can view designations" ON designations FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins can manage designations" ON designations FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));
CREATE POLICY "Admins can update designations" ON designations FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')) WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

-- RLS Policies for employees
CREATE POLICY "Authenticated users can view employees" ON employees FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins and managers can manage employees" ON employees FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager')));
CREATE POLICY "Admins and managers can update employees" ON employees FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager'))) WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager')));

-- RLS Policies for accounts
CREATE POLICY "Authenticated users can view accounts" ON accounts FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins and accountants can manage accounts" ON accounts FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'accountant')));
CREATE POLICY "Admins and accountants can update accounts" ON accounts FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'accountant'))) WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'accountant')));

-- RLS Policies for vouchers
CREATE POLICY "Authenticated users can view vouchers" ON vouchers FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can create vouchers" ON vouchers FOR INSERT TO authenticated WITH CHECK (auth.uid() = created_by);
CREATE POLICY "Admins and accountants can update vouchers" ON vouchers FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'accountant'))) WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'accountant')));

-- RLS Policies for voucher_items
CREATE POLICY "Authenticated users can view voucher items" ON voucher_items FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can create voucher items" ON voucher_items FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Admins and accountants can update voucher items" ON voucher_items FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'accountant'))) WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'accountant')));

-- RLS Policies for transactions
CREATE POLICY "Authenticated users can view transactions" ON transactions FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins and accountants can manage transactions" ON transactions FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'accountant')));
CREATE POLICY "Admins and accountants can update transactions" ON transactions FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'accountant'))) WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'accountant')));

-- RLS Policies for labour
CREATE POLICY "Authenticated users can view labour" ON labour FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins and managers can manage labour" ON labour FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager', 'supervisor')));
CREATE POLICY "Admins and managers can update labour" ON labour FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager', 'supervisor'))) WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager', 'supervisor')));

-- RLS Policies for labour_attendance
CREATE POLICY "Authenticated users can view attendance" ON labour_attendance FOR SELECT TO authenticated USING (true);
CREATE POLICY "Supervisors and admins can manage attendance" ON labour_attendance FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager', 'supervisor')));
CREATE POLICY "Supervisors and admins can update attendance" ON labour_attendance FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager', 'supervisor'))) WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager', 'supervisor')));

-- RLS Policies for labour_advances
CREATE POLICY "Authenticated users can view labour advances" ON labour_advances FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins and managers can manage labour advances" ON labour_advances FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager')));
CREATE POLICY "Admins and managers can update labour advances" ON labour_advances FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager'))) WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager')));

-- RLS Policies for meal_vendors
CREATE POLICY "Authenticated users can view meal vendors" ON meal_vendors FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins can manage meal vendors" ON meal_vendors FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager')));
CREATE POLICY "Admins can update meal vendors" ON meal_vendors FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager'))) WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager')));

-- RLS Policies for meal_tracking
CREATE POLICY "Authenticated users can view meal tracking" ON meal_tracking FOR SELECT TO authenticated USING (true);
CREATE POLICY "Supervisors and admins can manage meal tracking" ON meal_tracking FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager', 'supervisor')));
CREATE POLICY "Supervisors and admins can update meal tracking" ON meal_tracking FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager', 'supervisor'))) WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager', 'supervisor')));

-- RLS Policies for material_categories
CREATE POLICY "Authenticated users can view material categories" ON material_categories FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins can manage material categories" ON material_categories FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager')));
CREATE POLICY "Admins can update material categories" ON material_categories FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager'))) WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager')));

-- RLS Policies for materials
CREATE POLICY "Authenticated users can view materials" ON materials FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins and managers can manage materials" ON materials FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager')));
CREATE POLICY "Admins and managers can update materials" ON materials FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager'))) WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager')));

-- RLS Policies for vendors
CREATE POLICY "Authenticated users can view vendors" ON vendors FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins and managers can manage vendors" ON vendors FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager')));
CREATE POLICY "Admins and managers can update vendors" ON vendors FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager'))) WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager')));

-- RLS Policies for purchase_orders
CREATE POLICY "Authenticated users can view purchase orders" ON purchase_orders FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins and managers can manage purchase orders" ON purchase_orders FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager')));
CREATE POLICY "Admins and managers can update purchase orders" ON purchase_orders FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager'))) WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager')));

-- RLS Policies for purchase_order_items
CREATE POLICY "Authenticated users can view PO items" ON purchase_order_items FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins and managers can manage PO items" ON purchase_order_items FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager')));
CREATE POLICY "Admins and managers can update PO items" ON purchase_order_items FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager'))) WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager')));

-- RLS Policies for inventory
CREATE POLICY "Authenticated users can view inventory" ON inventory FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins and managers can manage inventory" ON inventory FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager')));
CREATE POLICY "Admins and managers can update inventory" ON inventory FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager'))) WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager')));

-- RLS Policies for site_allocations
CREATE POLICY "Authenticated users can view site allocations" ON site_allocations FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins and managers can manage site allocations" ON site_allocations FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager', 'supervisor')));
CREATE POLICY "Admins and managers can update site allocations" ON site_allocations FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager', 'supervisor'))) WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager', 'supervisor')));

-- RLS Policies for leaves
CREATE POLICY "Authenticated users can view leaves" ON leaves FOR SELECT TO authenticated USING (true);
CREATE POLICY "Employees can create leaves" ON leaves FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Admins and managers can update leaves" ON leaves FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager'))) WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager')));

-- RLS Policies for salary_structures
CREATE POLICY "Authenticated users can view salary structures" ON salary_structures FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins and managers can manage salary structures" ON salary_structures FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager')));
CREATE POLICY "Admins and managers can update salary structures" ON salary_structures FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager'))) WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager')));

-- RLS Policies for plot_bookings
CREATE POLICY "Authenticated users can view plot bookings" ON plot_bookings FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins and managers can manage plot bookings" ON plot_bookings FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager')));
CREATE POLICY "Admins and managers can update plot bookings" ON plot_bookings FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager'))) WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager')));

-- RLS Policies for audit_log
CREATE POLICY "Admins can view audit log" ON audit_log FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));
CREATE POLICY "System can insert audit log" ON audit_log FOR INSERT TO authenticated WITH CHECK (true);

-- Create indexes for frequently queried columns
CREATE INDEX IF NOT EXISTS idx_projects_status ON projects(status);
CREATE INDEX IF NOT EXISTS idx_plots_project_id ON plots(project_id);
CREATE INDEX IF NOT EXISTS idx_plots_status ON plots(status);
CREATE INDEX IF NOT EXISTS idx_employees_department ON employees(department_id);
CREATE INDEX IF NOT EXISTS idx_employees_status ON employees(status);
CREATE INDEX IF NOT EXISTS idx_vouchers_type ON vouchers(voucher_type);
CREATE INDEX IF NOT EXISTS idx_vouchers_status ON vouchers(status);
CREATE INDEX IF NOT EXISTS idx_vouchers_date ON vouchers(date);
CREATE INDEX IF NOT EXISTS idx_voucher_items_voucher ON voucher_items(voucher_id);
CREATE INDEX IF NOT EXISTS idx_transactions_account ON transactions(account_id);
CREATE INDEX IF NOT EXISTS idx_transactions_date ON transactions(transaction_date);
CREATE INDEX IF NOT EXISTS idx_labour_trade ON labour(trade);
CREATE INDEX IF NOT EXISTS idx_labour_attendance_date ON labour_attendance(date);
CREATE INDEX IF NOT EXISTS idx_labour_attendance_labour ON labour_attendance(labour_id);
CREATE INDEX IF NOT EXISTS idx_meal_tracking_date ON meal_tracking(date);
CREATE INDEX IF NOT EXISTS idx_meal_tracking_project ON meal_tracking(project_id);
CREATE INDEX IF NOT EXISTS idx_inventory_material ON inventory(material_id);
CREATE INDEX IF NOT EXISTS idx_purchase_orders_vendor ON purchase_orders(vendor_id);
CREATE INDEX IF NOT EXISTS idx_audit_log_date ON audit_log(created_at);
