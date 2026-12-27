export const ROLES = {
  SUPER_ADMIN: 'super_admin',
  ADMIN: 'admin',
  STAFF: 'staff',
};

export const ROLE_LABELS = {
  super_admin: 'Super Admin',
  admin: 'Admin',
  staff: 'Staff',
};

export const ADMISSION_STATUS = {
  CONFIRMED: 'Confirmed',
  PENDING: 'Pending',
  CANCELLED: 'Cancelled',
};

export const ADMISSION_STATUS_OPTIONS = [
  { value: 'Confirmed', label: 'Confirmed' },
  { value: 'Pending', label: 'Pending' },
  { value: 'Cancelled', label: 'Cancelled' },
];

export const REFERRAL_SOURCES = [
  { value: 'Website', label: 'Website' },
  { value: 'Social Media', label: 'Social Media' },
  { value: 'Agent', label: 'Agent' },
  { value: 'Walk-in', label: 'Walk-in' },
  { value: 'Reference', label: 'Reference' },
  { value: 'Advertisement', label: 'Advertisement' },
  { value: 'Telecaller', label: 'Telecaller' },
  { value: 'Other', label: 'Other' },
];

export const GENDERS = [
  { value: 'Male', label: 'Male' },
  { value: 'Female', label: 'Female' },
  { value: 'Other', label: 'Other' },
];

export const RELIGIONS = [
  { value: 'Hindu', label: 'Hindu' },
  { value: 'Muslim', label: 'Muslim' },
  { value: 'Christian', label: 'Christian' },
  { value: 'Sikh', label: 'Sikh' },
  { value: 'Buddhist', label: 'Buddhist' },
  { value: 'Jain', label: 'Jain' },
  { value: 'Other', label: 'Other' },
];

export const QUALIFICATIONS = [
  { value: '10th', label: '10th' },
  { value: '12th', label: '12th' },
  { value: 'Diploma', label: 'Diploma' },
  { value: 'Graduate', label: 'Graduate' },
  { value: 'Post Graduate', label: 'Post Graduate' },
  { value: 'PhD', label: 'PhD' },
  { value: 'Other', label: 'Other' },
];

export const AGENT_TYPES = [
  { value: 'Main', label: 'Main Agent' },
  { value: 'College', label: 'College Agent' },
  { value: 'Sub', label: 'Sub Agent' },
];

export const PAYER_TYPES = [
  { value: 'Student', label: 'Student' },
  { value: 'College', label: 'College' },
  { value: 'Consultancy', label: 'Consultancy' },
  { value: 'Agent', label: 'Agent' },
];

export const RECEIVER_TYPES = [
  { value: 'Consultancy', label: 'Consultancy' },
  { value: 'College', label: 'College' },
  { value: 'Agent', label: 'Agent' },
];

// Generate academic years from current year to 2030
const currentYear = new Date().getFullYear();
export const ACADEMIC_YEARS = [];
for (let year = currentYear - 2; year <= 2030; year++) {
  ACADEMIC_YEARS.push({ value: `${year}-${year + 1}`, label: `${year}-${year + 1}` });
}

export const DAYBOOK_ACCOUNTS = [
  { value: 'Cash', label: 'Cash' },
  { value: 'Bank', label: 'Bank' },
  { value: 'Petty Cash', label: 'Petty Cash' },
];

export const PAYMENT_MODES = [
  { value: 'Cash', label: 'Cash' },
  { value: 'UPI', label: 'UPI' },
  { value: 'Card', label: 'Card' },
  { value: 'BankTransfer', label: 'Bank Transfer' },
  { value: 'Cheque', label: 'Cheque' },
];

export const DAYBOOK_TYPES = [
  { value: 'income', label: 'Income' },
  { value: 'expense', label: 'Expense' },
];

export const DAYBOOK_TRANSACTION_TYPES = [
  { value: 'opening_balance', label: 'Opening Balance' },
  { value: 'income', label: 'Receipt' },
  { value: 'expense', label: 'Payment' },
  { value: 'transfer', label: 'Transfer' },
  { value: 'asset', label: 'Journal' },
  { value: 'internal_transfer', label: 'Internal Transfer' },
];

export const DAYBOOK_CATEGORIES = [
  { value: 'electricity_bill', label: 'Electricity Bill' },
  { value: 'water_bill', label: 'Water Bill' },
  { value: 'office_rent', label: 'Office Rent' },
  { value: 'salary', label: 'Salary' },
  { value: 'daily_wage', label: 'Daily Wage of Staff' },
  { value: 'legal_expense', label: 'Legal Expense' },
  { value: 'paid_to_college', label: 'Paid to College' },
  { value: 'paid_to_agent', label: 'Paid to Agent' },
  { value: 'received_from_student', label: 'Received from Student' },
  { value: 'received_from_college_service_charge', label: 'Service Charge from College' },
  { value: 'service_charge_income', label: 'Service Charge (Deducted)' },
  { value: 'misc', label: 'Miscellaneous' },
  { value: 'wifi_phone_bill', label: 'WiFi & Phone Bill' },
  { value: 'recharge', label: 'Recharge' },
  { value: 'food_refreshment', label: 'Food & Refreshment' },
  { value: 'stationery', label: 'Stationery' },
  { value: 'printing', label: 'Printing' },
  { value: 'maintenance', label: 'Maintenance' },
  { value: 'advertisement_marketing', label: 'Advertisement & Marketing' },
  { value: 'college_visit', label: 'College Visit' },
  { value: 'field_work', label: 'Field Work' },
  { value: 'data_collection', label: 'Data Collection' },
  { value: 'agent_commission', label: 'Agent Commission' },
  { value: 'sub_agent_commission', label: 'Sub Agent Commission' },
  { value: 'donation', label: 'Donation' },
  { value: 'investment', label: 'Investment' },
  { value: 'capital_owner', label: 'Owner Contribution' },
  { value: 'capital_partner', label: 'Partner Contribution' },
  { value: 'loan_from_owner', label: 'Loan from Owner' },
  { value: 'loan_from_others', label: 'Loan from Others' },
  { value: 'loan_from_bank', label: 'Loan from Bank' },
  { value: 'loan_repayment_owner', label: 'Loan Repayment to Owner' },
  { value: 'loan_repayment_others', label: 'Loan Repayment to Others' },
  { value: 'loan_repayment_bank', label: 'Loan Repayment to Bank' },
  { value: 'capital_withdrawal_owner', label: 'Owner Withdrawal' },
  { value: 'capital_withdrawal_partner', label: 'Partner Withdrawal' },
  { value: 'internal_transfer', label: 'Internal Transfer' },
  { value: 'profit_share_payment', label: 'Profit Share Payment' },
  { value: 'goc_transfer', label: 'GOC Transfer' },
];

export const GOC_STATUS = {
  pending: { label: 'Transfer Pending', color: 'warning' },
  transferred: { label: 'In GOC Account', color: 'info' },
  reversed: { label: 'Reversed', color: 'error' },
  distributed: { label: 'Distributed', color: 'success' },
};

export const DAYBOOK_EXPENSE_CATEGORY_GROUPS = [
  {
    group: 'Salary',
    items: [
      { value: 'salary', label: 'Salary' },
      { value: 'daily_wage', label: 'Daily Wage of Staff' },
    ],
  },
  {
    group: 'Operational',
    items: [
      { value: 'office_rent', label: 'Office Rent' },
      { value: 'electricity_bill', label: 'Electricity Bill' },
      { value: 'water_bill', label: 'Water Bill' },
      { value: 'wifi_phone_bill', label: 'WiFi & Phone Bill' },
      { value: 'recharge', label: 'Recharge' },
      { value: 'food_refreshment', label: 'Food & Refreshment' },
      { value: 'stationery', label: 'Stationery' },
      { value: 'printing', label: 'Printing' },
      { value: 'maintenance', label: 'Maintenance' },
      { value: 'legal_expense', label: 'Legal Expense' },
    ],
  },
  {
    group: 'Marketing',
    items: [
      { value: 'advertisement_marketing', label: 'Advertisement & Marketing' },
      { value: 'college_visit', label: 'College Visit' },
      { value: 'field_work', label: 'Field Work' },
      { value: 'data_collection', label: 'Data Collection' },
    ],
  },
  {
    group: 'Commission',
    items: [
      { value: 'paid_to_agent', label: 'Paid to Agent' },
      { value: 'agent_commission', label: 'Agent Commission' },
      { value: 'sub_agent_commission', label: 'Sub Agent Commission' },
    ],
  },
  {
    group: 'Loan Repayment',
    items: [
      { value: 'loan_repayment_owner', label: 'Loan Repayment to Owner' },
      { value: 'loan_repayment_others', label: 'Loan Repayment to Others' },
      { value: 'loan_repayment_bank', label: 'Loan Repayment to Bank' },
      { value: 'capital_withdrawal_owner', label: 'Owner Withdrawal' },
      { value: 'capital_withdrawal_partner', label: 'Partner Withdrawal' },
    ],
  },
  {
    group: 'Other',
    items: [
      { value: 'paid_to_college', label: 'Paid to College' },
      { value: 'donation', label: 'Donation' },
      { value: 'investment', label: 'Investment' },
      { value: 'misc', label: 'Miscellaneous' },
    ],
  },
];

export const DAYBOOK_RECEIPT_CATEGORY_GROUPS = [
  {
    group: 'Capital',
    items: [
      { value: 'capital_owner', label: 'Owner Contribution' },
      { value: 'capital_partner', label: 'Partner Contribution' },
    ],
  },
  {
    group: 'Loan',
    items: [
      { value: 'loan_from_owner', label: 'Loan from Owner' },
      { value: 'loan_from_others', label: 'Loan from Others' },
      { value: 'loan_from_bank', label: 'Loan from Bank' },
    ],
  },
];

export const JOURNAL_TYPES = [
  { value: 'sc_collected_by_agent', label: 'SC Collected by Agent', needsAgent: true, hasPendingStatus: true },
  { value: 'sc_adjustment', label: 'Service Charge Adjustment', needsAgent: false, hasPendingStatus: false },
  { value: 'fee_adjustment', label: 'Fee Adjustment', needsAgent: false, hasPendingStatus: false },
  { value: 'agent_balance_adjustment', label: 'Agent Balance Adjustment', needsAgent: true, hasPendingStatus: false },
  { value: 'general', label: 'General Adjustment', needsAgent: false, hasPendingStatus: false },
];

export const STATUS_COLORS = {
  Confirmed: 'success',
  Pending: 'warning',
  Cancelled: 'error',
};
