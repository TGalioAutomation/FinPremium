export const userData = {
  name: 'Alex Rivera',
  accountType: 'Pro Account',
  avatarUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAy62RjEhIWGQBLl7meqv4461SIZamYa7ryw8W9U4AdxPjWBPyQ4YJRZVgRlsWVIdnJ491iLQoM5kSIYW4V9YigUMJVeXlLSM8_79q9qU2hRKX19xRdhj5bZKclfqGT6JAZqt13-tuz6nGqDPrLGNfUkRB_vX6GF-kt48ETATPaHO3YbGLrUwP_r_KjsQCOVJayiV9434ktPnEtDXWPuhlLWfAp4gefBNIS_6r-LRRPvUOdxtk77QiAS8l2Y6MzDnr6aq4biLnymjWc'
};

export const kpiData = [
  {
    title: 'Total Balance',
    value: '$24,563.80',
    change: '+2.4%',
    isPositive: true,
    icon: 'payments',
    colors: {
      bgLight: 'bg-blue-100',
      bgDark: 'dark:bg-blue-900/30',
      text: 'text-primary'
    }
  },
  {
    title: 'Monthly Income',
    value: '$5,200.00',
    change: '+5.2%',
    isPositive: true,
    icon: 'trending_up',
    colors: {
      bgLight: 'bg-green-100',
      bgDark: 'dark:bg-green-900/30',
      text: 'text-green-600'
    }
  },
  {
    title: 'Monthly Expenses',
    value: '$3,120.50',
    change: '-1.2%',
    isPositive: false,
    icon: 'receipt_long',
    colors: {
      bgLight: 'bg-orange-100',
      bgDark: 'dark:bg-orange-900/30',
      text: 'text-orange-600'
    }
  }
];

export const categoryBreakdownData = [
  { name: 'Housing', amount: '$1,200', percentage: 45, colorClass: 'bg-primary' },
  { name: 'Food & Drinks', amount: '$650', percentage: 25, colorClass: 'bg-green-500' },
  { name: 'Transport', amount: '$420', percentage: 15, colorClass: 'bg-orange-500' },
  { name: 'Entertainment', amount: '$380', percentage: 12, colorClass: 'bg-purple-500' }
];

export const categoryDistributionData = {
  totalSpent: '$4,280',
  categories: [
    { name: 'Housing', percentage: 38, colorClass: 'bg-primary' },
    { name: 'Food', percentage: 22, colorClass: 'bg-green-500' },
    { name: 'Transport', percentage: 15, colorClass: 'bg-orange-500' },
    { name: 'Entertainment', percentage: 12, colorClass: 'bg-purple-500' },
    { name: 'Utilities', percentage: 8, colorClass: 'bg-teal-500' }
  ]
};

export const topMerchantsData = [
  { rank: '#1', name: 'Amazon', category: 'GENERAL', amount: '$842.15', transactions: 12, trend: 'up', icon: 'shopping_cart', colors: { bg: 'bg-orange-100', text: 'text-orange-600' } },
  { rank: '#2', name: 'Whole Foods', category: 'FOOD', amount: '$612.40', transactions: 4, trend: 'down', icon: 'restaurant', colors: { bg: 'bg-green-100', text: 'text-green-600' } },
  { rank: '#3', name: 'Shell Gas', category: 'TRANSPORT', amount: '$145.00', transactions: 3, trend: 'flat', icon: 'local_gas_station', colors: { bg: 'bg-blue-100', text: 'text-blue-600' } }
];

export const recentTransactions = [
  {
    id: '1',
    date: 'Oct 24, 2023',
    merchant: 'Apple Store',
    category: 'Technology',
    amount: '-$999.00',
    status: 'Completed',
    icon: 'shopping_bag'
  },
  {
    id: '2',
    date: 'Oct 23, 2023',
    merchant: 'Blue Bottle Coffee',
    category: 'Food & Drink',
    amount: '-$12.45',
    status: 'Completed',
    icon: 'restaurant'
  },
  {
    id: '3',
    date: 'Oct 22, 2023',
    merchant: 'Uber Technologies',
    category: 'Transport',
    amount: '-$24.80',
    status: 'Completed',
    icon: 'directions_car'
  },
  {
    id: '4',
    date: 'Oct 21, 2023',
    merchant: 'Skyline Rentals',
    category: 'Housing',
    amount: '-$1,200.00',
    status: 'Completed',
    icon: 'home'
  }
];

export const accountsSummaryData = [
  { title: 'Total Balance', value: '$45,280.00', icon: 'account_balance', colors: { bg: 'bg-blue-100', bgDark: 'dark:bg-blue-900/30', text: 'text-blue-600' } },
  { title: 'Checking', value: '$12,450.00', icon: 'payments', colors: { bg: 'bg-green-100', bgDark: 'dark:bg-green-900/30', text: 'text-green-600' } },
  { title: 'Savings', value: '$28,600.00', icon: 'savings', colors: { bg: 'bg-purple-100', bgDark: 'dark:bg-purple-900/30', text: 'text-purple-600' } },
  { title: 'Credit Used', value: '$4,230.00', icon: 'credit_card', colors: { bg: 'bg-orange-100', bgDark: 'dark:bg-orange-900/30', text: 'text-orange-600' } }
];

export const accountsListData = [
  {
    id: '1',
    name: 'Chase Checking',
    type: 'Checking • ...8842',
    balanceLabel: 'Available Balance',
    balance: '$12,450.00',
    status: 'Connected',
    statusMsg: 'Synced 2 mins ago',
    iconLetter: 'C',
    theme: { bg: 'bg-blue-600', text: 'text-white', ring: 'ring-blue-50', statusBg: 'bg-green-100', statusText: 'text-green-700' },
    interestRate: null,
    originalBalance: null,
    minimumPayment: null,
    nextDueDate: null,
    termMonths: null,
    remainingTermMonths: null,
  },
  {
    id: '2',
    name: 'BofA Savings',
    type: 'Savings • ...1109',
    balanceLabel: 'Available Balance',
    balance: '$28,600.00',
    status: 'Connected',
    statusMsg: 'Synced 1 hour ago',
    iconLetter: 'B',
    theme: { bg: 'bg-red-600', text: 'text-white', ring: 'ring-red-50', statusBg: 'bg-green-100', statusText: 'text-green-700' },
    interestRate: null,
    originalBalance: null,
    minimumPayment: null,
    nextDueDate: null,
    termMonths: null,
    remainingTermMonths: null,
  },
  {
    id: '3',
    name: 'Capital One Credit',
    type: 'Credit Card • ...4321',
    balanceLabel: 'Current Balance',
    balance: '$4,230.00',
    status: 'Needs Attention',
    statusMsg: 'Sync Error',
    iconLetter: 'C',
    theme: { bg: 'bg-slate-800', text: 'text-white', ring: 'ring-slate-100', statusBg: 'bg-amber-100', statusText: 'text-amber-700', errorText: 'text-amber-600' },
    interestRate: 24.99,
    originalBalance: null,
    minimumPayment: '$180.00',
    nextDueDate: 'Mar 28, 2026',
    termMonths: null,
    remainingTermMonths: null,
  },
  {
    id: '4',
    name: 'Wells Fargo Investment',
    type: 'Brokerage • ...9901',
    balanceLabel: 'Portfolio Value',
    balance: '$142,500.00',
    status: 'Connected',
    statusMsg: 'Synced 5 mins ago',
    iconLetter: 'W',
    theme: { bg: 'bg-yellow-600', text: 'text-white', ring: 'ring-yellow-50', statusBg: 'bg-green-100', statusText: 'text-green-700' },
    interestRate: null,
    originalBalance: null,
    minimumPayment: null,
    nextDueDate: null,
    termMonths: null,
    remainingTermMonths: null,
  },
  {
    id: '5',
    name: 'Amex Gold',
    type: 'Credit Card • ...9088',
    balanceLabel: 'Current Balance',
    balance: '$1,780.45',
    status: 'Connected',
    statusMsg: 'Synced 9 mins ago',
    iconLetter: 'A',
    theme: { bg: 'bg-amber-500', text: 'text-white', ring: 'ring-amber-50', statusBg: 'bg-green-100', statusText: 'text-green-700' },
    interestRate: 21.49,
    originalBalance: null,
    minimumPayment: '$95.00',
    nextDueDate: 'Apr 02, 2026',
    termMonths: null,
    remainingTermMonths: null,
  },
  {
    id: '6',
    name: 'SoFi High Yield',
    type: 'Savings • ...5604',
    balanceLabel: 'Available Balance',
    balance: '$9,650.00',
    status: 'Connected',
    statusMsg: 'Synced 12 mins ago',
    iconLetter: 'S',
    theme: { bg: 'bg-emerald-600', text: 'text-white', ring: 'ring-emerald-50', statusBg: 'bg-green-100', statusText: 'text-green-700' },
    interestRate: null,
    originalBalance: null,
    minimumPayment: null,
    nextDueDate: null,
    termMonths: null,
    remainingTermMonths: null,
  },
  {
    id: '7',
    name: 'Toyota Auto Loan',
    type: 'Auto Loan • ...2214',
    balanceLabel: 'Current Balance',
    balance: '$18,450.00',
    status: 'Connected',
    statusMsg: 'Synced 20 mins ago',
    iconLetter: 'T',
    theme: { bg: 'bg-rose-600', text: 'text-white', ring: 'ring-rose-50', statusBg: 'bg-green-100', statusText: 'text-green-700' },
    interestRate: 5.49,
    originalBalance: '$28,000.00',
    minimumPayment: '$465.00',
    nextDueDate: 'Mar 22, 2026',
    termMonths: 60,
    remainingTermMonths: 42,
  },
  {
    id: '8',
    name: 'Federal Student Loan',
    type: 'Student Loan • ...7703',
    balanceLabel: 'Current Balance',
    balance: '$12,980.00',
    status: 'Connected',
    statusMsg: 'Synced 1 day ago',
    iconLetter: 'F',
    theme: { bg: 'bg-violet-600', text: 'text-white', ring: 'ring-violet-50', statusBg: 'bg-green-100', statusText: 'text-green-700' },
    interestRate: 4.25,
    originalBalance: '$16,000.00',
    minimumPayment: '$210.00',
    nextDueDate: 'Mar 25, 2026',
    termMonths: 120,
    remainingTermMonths: 74,
  },
  {
    id: '9',
    name: 'Cash Wallet',
    type: 'Cash • Personal',
    balanceLabel: 'Available Balance',
    balance: '$420.00',
    status: 'Connected',
    statusMsg: 'Updated today',
    iconLetter: 'W',
    theme: { bg: 'bg-slate-700', text: 'text-white', ring: 'ring-slate-50', statusBg: 'bg-green-100', statusText: 'text-green-700' },
    interestRate: null,
    originalBalance: null,
    minimumPayment: null,
    nextDueDate: null,
    termMonths: null,
    remainingTermMonths: null,
  }
];

/** Popular banks for Connect Account modal (Step 2). */
export const popularInstitutions = [
  { id: 'chase', name: 'Chase Bank', letter: 'C', bgClass: 'bg-blue-700' },
  { id: 'bofa', name: 'Bank of America', letter: 'B', bgClass: 'bg-red-600' },
  { id: 'wells', name: 'Wells Fargo', letter: 'W', bgClass: 'bg-yellow-500' },
];

export const expensesListData = [
  { id: '1', date: 'Oct 24, 2023', merchant: 'Apple Store', merchantLink: false, category: 'Shopping', status: 'Completed', method: 'Visa •••• 4242', amount: '$1,299.00', icon: 'shopping_cart', statusType: 'success' },
  { id: '2', date: 'Oct 23, 2023', merchant: 'Blue Bottle Coffee', merchantLink: false, category: 'Food & Dining', status: 'Pending', method: 'Mastercard •••• 8812', amount: '$14.50', icon: 'restaurant', statusType: 'warning' },
  { id: '3', date: 'Oct 22, 2023', merchant: 'Uber Technologies', merchantLink: false, category: 'Transport', status: 'Completed', method: 'Apple Pay', amount: '$32.12', icon: 'directions_car', statusType: 'success' },
  { id: '4', date: 'Oct 21, 2023', merchant: 'Netflix Subscription', merchantLink: true, merchantHref: '/recurring', category: 'Entertainment', status: 'Completed', method: 'Visa •••• 4242', amount: '$19.99', icon: 'movie', statusType: 'success' },
  { id: '5', date: 'Oct 20, 2023', merchant: 'City Electric Corp', merchantLink: false, category: 'Utilities', status: 'Failed', method: 'Bank Transfer', amount: '$142.00', icon: 'bolt', statusType: 'error' }
];

/** Options for Add New Expense modal category dropdown (Stitch design). */
export const addExpenseCategoryOptions = [
  'Food & Dining',
  'Transport',
  'Shopping',
  'Entertainment',
  'Utilities',
  'Housing',
] as const;

/** Options for Add New Expense modal payment method dropdown (Stitch design). */
export const addExpensePaymentMethodOptions = [
  'Visa ***4242',
  'Mastercard ***9876',
  'Apple Pay',
  'Cash',
] as const;

export const expenseStatsData = [
  { title: 'Total Expenses', value: '$3,120.50', icon: 'payments', badge: '+5.2%', badgeType: 'success', colors: { bg: 'bg-blue-100', bgDark: 'dark:bg-blue-900/40', text: 'text-blue-600' } },
  { title: 'This Week', value: '$487.30', icon: 'calendar_today', colors: { bg: 'bg-emerald-100', bgDark: 'dark:bg-emerald-900/40', text: 'text-emerald-600' } },
  { title: 'Largest Expense', value: '$1,299.00', icon: 'trending_up', colors: { bg: 'bg-orange-100', bgDark: 'dark:bg-orange-900/40', text: 'text-orange-600' } },
  { title: 'Avg Daily', value: '$104.02', icon: 'insights', colors: { bg: 'bg-purple-100', bgDark: 'dark:bg-purple-900/40', text: 'text-purple-600' } }
];

export const reportKPIData = [
  { title: 'Total Income', value: '$8,450.00', change: '+12.3%', trendIcon: 'trending_up', isPositive: true, icon: 'payments', colors: { bg: 'bg-primary/10', text: 'text-primary' } },
  { title: 'Total Expenses', value: '$5,230.00', change: '+3.2%', trendIcon: 'trending_up', isPositive: false, icon: 'shopping_cart', colors: { bg: 'bg-orange-500/10', text: 'text-orange-500' } },
  { title: 'Net Savings', value: '$3,220.00', change: '+18.7%', trendIcon: 'trending_up', isPositive: true, icon: 'savings', colors: { bg: 'bg-green-500/10', text: 'text-green-500' } }
];

export const reportIncomeExpensesData = [
  { month: 'JAN', income: 70, expenses: 40 },
  { month: 'FEB', income: 85, expenses: 50 },
  { month: 'MAR', income: 60, expenses: 45 },
  { month: 'APR', income: 90, expenses: 55 },
  { month: 'MAY', income: 75, expenses: 40 },
  { month: 'JUN', income: 95, expenses: 60 }
];

export const reportMonthlyTrendTableData = [
  { month: 'June 2024', income: '$2,450.00', expenses: '$1,120.00', net: '+$1,330.00', change: '+4.2%', isPositive: true, isLight: false },
  { month: 'May 2024', income: '$2,100.00', expenses: '$980.00', net: '+$1,120.00', change: '-1.5%', isPositive: false, isLight: true },
  { month: 'April 2024', income: '$2,300.00', expenses: '$1,450.00', net: '+$850.00', change: '+2.8%', isPositive: true, isLight: false },
  { month: 'March 2024', income: '$1,800.00', expenses: '$1,200.00', net: '+$600.00', change: '-3.1%', isPositive: false, isLight: true }
];

export const categoryDetailData = [
  { name: 'Housing', percentage: 38, amount: '$1,626.40', budgetFill: 85, colorClass: 'bg-primary', lightBg: 'bg-primary/10', textClass: 'text-primary' },
  { name: 'Food & Dining', percentage: 22, amount: '$941.60', budgetFill: 60, colorClass: 'bg-green-500', lightBg: 'bg-green-50', textClass: 'text-green-600' },
  { name: 'Transport', percentage: 15, amount: '$642.00', budgetFill: 45, colorClass: 'bg-orange-500', lightBg: 'bg-orange-50', textClass: 'text-orange-600' },
  { name: 'Entertainment', percentage: 12, amount: '$513.60', budgetFill: 95, colorClass: 'bg-purple-500', lightBg: 'bg-purple-50', textClass: 'text-purple-600' }
];

export const monthlyTrendData = [
  { name: 'Housing', current: 90, previous: 85, colorClass: 'bg-primary' },
  { name: 'Food', current: 65, previous: 55, colorClass: 'bg-primary' },
  { name: 'Trans.', current: 45, previous: 50, colorClass: 'bg-primary' },
  { name: 'Ent.', current: 35, previous: 25, colorClass: 'bg-primary' },
  { name: 'Utils', current: 25, previous: 20, colorClass: 'bg-primary' }
];

export const savingsGoalsData = [
  {
    name: 'Emergency Fund',
    saved: '$8,400',
    target: '$10,000',
    fill: 84,
    status: 'On Track',
    statusType: 'success',
    description: '6 months of baseline living expenses.',
    deadline: 'Jun 30, 2026',
    savingsAccountId: '6',
    icon: 'health_and_safety',
    color: '#10B981',
    colors: { fill: 'bg-green-500', statusBg: 'bg-green-100', statusText: 'text-green-700' }
  },
  {
    name: 'Japan Vacation',
    saved: '$3,600',
    target: '$7,500',
    fill: 48,
    status: 'In Progress',
    statusType: 'warning',
    description: 'Flights, hotels and JR pass for Tokyo + Kyoto.',
    deadline: 'Nov 15, 2026',
    savingsAccountId: '2',
    icon: 'flight_takeoff',
    color: '#F59E0B',
    colors: { fill: 'bg-amber-500', statusBg: 'bg-amber-100', statusText: 'text-amber-700' }
  },
  {
    name: 'Home Down Payment',
    saved: '$18,500',
    target: '$60,000',
    fill: 31,
    status: 'Building',
    statusType: 'info',
    description: 'Long-term reserve for a condo purchase.',
    deadline: 'Sep 01, 2027',
    savingsAccountId: '2',
    icon: 'home',
    color: '#2563EB',
    colors: { fill: 'bg-blue-600', statusBg: 'bg-blue-100', statusText: 'text-blue-700' }
  },
  {
    name: 'Student Loan Knockout',
    saved: '$6,200',
    target: '$12,000',
    fill: 52,
    status: 'On Track',
    statusType: 'success',
    description: 'Extra principal payments for the federal loan.',
    deadline: 'Feb 28, 2027',
    savingsAccountId: '6',
    icon: 'school',
    color: '#8B5CF6',
    colors: { fill: 'bg-violet-500', statusBg: 'bg-violet-100', statusText: 'text-violet-700' }
  },
  {
    name: 'Studio Upgrade',
    saved: '$2,400',
    target: '$2,400',
    fill: 100,
    status: 'Completed',
    statusType: 'success',
    description: 'Hardware fund for a new workstation.',
    deadline: 'Mar 05, 2026',
    savingsAccountId: '6',
    icon: 'computer',
    color: '#0F766E',
    colors: { fill: 'bg-teal-500', statusBg: 'bg-teal-100', statusText: 'text-teal-700' }
  }
];

export const smartSummaryData = {
  healthScore: 78,
  avgDailySpend: '$85.40',
  highestCategory: 'Groceries',
  savingsPotential: '$450.00',
};

export const spendingAnomaliesData = [
  { merchant: 'Best Buy', category: 'Electronics', amount: '$840.00', increase: '50% HIGHER', alertType: 'error' },
  { merchant: 'Whole Foods', category: 'Groceries', amount: '$124.00', increase: '30% HIGHER', alertType: 'warning' }
];

export const savingsOpportunitiesData = [
  { title: 'Switch to Annual Spotify', description: 'Estimated Save: $24/yr', icon: 'event_repeat', highlightClass: 'text-primary' },
  { title: 'Unused Gym Membership', description: '60% Inactivity Detected', icon: 'fitness_center', highlightClass: 'text-coral' },
  { title: 'Dining Budget Reduction', description: 'Potential Save: 15%', icon: 'restaurant', highlightClass: 'text-amber-500' }
];

export const trendPredictionsData = {
  nextMonthProjection: '$2,140.00'
};

export const recurringOverviewData = {
  totalMonthlySpend: '$133.95',
  categories: [
    { name: 'Entertainment', colorClass: 'bg-primary' },
    { name: 'Productivity', colorClass: 'bg-emerald-500' },
    { name: 'Fitness', colorClass: 'bg-amber-400' },
    { name: 'Storage', colorClass: 'bg-purple-500' }
  ]
};

export const upcomingPaymentsData = [
  { id: '1', name: 'Netflix', date: 'Mar 12, 2024', amount: '$15.99', daysLeft: 4, iconLetter: 'N', colors: { bg: 'bg-slate-900', text: 'text-white', badgeBg: 'bg-primary/10', badgeText: 'text-primary' } },
  { id: '2', name: 'Spotify', date: 'Mar 15, 2024', amount: '$9.99', daysLeft: 7, iconLetter: 'S', colors: { bg: 'bg-emerald-600', text: 'text-white', badgeBg: 'bg-slate-100', badgeText: 'text-slate-500' } },
  { id: '3', name: 'Adobe CC', date: 'Mar 20, 2024', amount: '$54.99', daysLeft: 12, iconLetter: 'A', colors: { bg: 'bg-blue-500', text: 'text-white', badgeBg: 'bg-slate-100', badgeText: 'text-slate-500' } }
];

export const activeSubscriptionsData = [
  { id: '1', name: 'Netflix', amount: '$15.99/mo', nextDue: 'Mar 12, 2024', status: 'Active', iconText: 'NETFLIX', colors: { bg: 'bg-red-600' } },
  { id: '2', name: 'Spotify', amount: '$9.99/mo', nextDue: 'Mar 15, 2024', status: 'Active', iconText: 'SPOT', colors: { bg: 'bg-green-500' } },
  { id: '3', name: 'Adobe CC', amount: '$54.99/mo', nextDue: 'Mar 20, 2024', status: 'Active', iconText: 'Ps', colors: { bg: 'bg-orange-500' } },
  { id: '4', name: 'Gym Membership', amount: '$49.99/mo', nextDue: 'Mar 1, 2024', status: 'Active', iconText: 'GYM', colors: { bg: 'bg-blue-700' } },
  { id: '5', name: 'iCloud+', amount: '$9.99/mo', nextDue: 'Mar 24, 2024', status: 'Active', iconText: 'CLOUD', colors: { bg: 'bg-cyan-600' } },
  { id: '6', name: 'Notion AI', amount: '$12.00/mo', nextDue: 'Mar 28, 2024', status: 'Active', iconText: 'NOTION', colors: { bg: 'bg-slate-700' } }
];

export const fullTransactionsData = [
  { id: '1', date: 'Mar 17, 2026', merchant: 'Acme Payroll', description: 'March salary deposit', category: 'Salary', categoryType: 'INCOME', status: 'COMPLETED', amount: '$5,200.00', icon: 'payments', statusType: 'success', type: 'credit', accountId: '1', createdByName: 'Payroll Sync' },
  { id: '2', date: 'Mar 16, 2026', merchant: 'Apple Store', description: 'Accessories and peripherals', category: 'Shopping', categoryType: 'EXPENSE', status: 'COMPLETED', amount: '-$1,299.00', icon: 'shopping_bag', statusType: 'success', type: 'debit', accountId: '3' },
  { id: '3', date: 'Mar 16, 2026', merchant: 'Capital One Payment', description: 'Principal payment from checking', category: 'Trả nợ', categoryType: 'EXPENSE', status: 'COMPLETED', amount: '-$400.00', icon: 'credit_card', statusType: 'success', type: 'debit', accountId: '1', entryKind: 'debt_principal' },
  { id: '4', date: 'Mar 15, 2026', merchant: 'Whole Foods', description: 'Weekly groceries', category: 'Food & Dining', categoryType: 'EXPENSE', status: 'COMPLETED', amount: '-$146.32', icon: 'grocery', statusType: 'success', type: 'debit', accountId: '1' },
  { id: '5', date: 'Mar 15, 2026', merchant: 'Notion AI', description: 'Workspace AI add-on', category: 'Subscriptions', categoryType: 'EXPENSE', status: 'COMPLETED', amount: '-$12.00', icon: 'neurology', statusType: 'success', type: 'debit', accountId: '3' },
  { id: '6', date: 'Mar 14, 2026', merchant: 'Uber', description: 'Airport ride', category: 'Transport', categoryType: 'EXPENSE', status: 'PENDING', amount: '-$26.40', icon: 'directions_car', statusType: 'warning', type: 'debit', accountId: '1' },
  { id: '7', date: 'Mar 14, 2026', merchant: 'Con Edison', description: 'Electricity bill autopay', category: 'Utilities', categoryType: 'EXPENSE', status: 'COMPLETED', amount: '-$142.18', icon: 'bolt', statusType: 'success', type: 'debit', accountId: '1' },
  { id: '8', date: 'Mar 13, 2026', merchant: 'Delta Airlines', description: 'Tokyo flight deposit', category: 'Travel', categoryType: 'EXPENSE', status: 'COMPLETED', amount: '-$384.00', icon: 'flight', statusType: 'success', type: 'debit', accountId: '3' },
  { id: '9', date: 'Mar 13, 2026', merchant: 'Adobe CC', description: 'Creative Cloud monthly plan', category: 'Subscriptions', categoryType: 'EXPENSE', status: 'COMPLETED', amount: '-$54.99', icon: 'palette', statusType: 'success', type: 'debit', accountId: '3' },
  { id: '10', date: 'Mar 12, 2026', merchant: 'Northstar Studio', description: 'Freelance product audit', category: 'Freelance', categoryType: 'INCOME', status: 'COMPLETED', amount: '$1,280.00', icon: 'work', statusType: 'success', type: 'credit', accountId: '1', createdByEmail: 'client@northstar.studio' },
  { id: '11', date: 'Mar 12, 2026', merchant: 'Gym Membership', description: 'Monthly membership fee', category: 'Health', categoryType: 'EXPENSE', status: 'COMPLETED', amount: '-$49.99', icon: 'fitness_center', statusType: 'success', type: 'debit', accountId: '3' },
  { id: '12', date: 'Mar 11, 2026', merchant: 'Shell', description: 'Fuel refill', category: 'Transport', categoryType: 'EXPENSE', status: 'COMPLETED', amount: '-$58.70', icon: 'local_gas_station', statusType: 'success', type: 'debit', accountId: '1' },
  { id: '13', date: 'Mar 11, 2026', merchant: 'Toyota Auto Loan Interest', description: 'Interest portion of auto loan payment', category: 'Lãi vay', categoryType: 'EXPENSE', status: 'COMPLETED', amount: '-$84.22', icon: 'percent', statusType: 'success', type: 'debit', accountId: '1', entryKind: 'debt_interest' },
  { id: '14', date: 'Mar 10, 2026', merchant: 'Netflix', description: 'Premium streaming plan', category: 'Subscriptions', categoryType: 'EXPENSE', status: 'COMPLETED', amount: '-$15.99', icon: 'stream', statusType: 'success', type: 'debit', accountId: '3' },
  { id: '15', date: 'Mar 10, 2026', merchant: 'Amazon', description: 'Office supplies and household items', category: 'Shopping', categoryType: 'EXPENSE', status: 'COMPLETED', amount: '-$238.44', icon: 'shopping_cart', statusType: 'success', type: 'debit', accountId: '1' },
  { id: '16', date: 'Mar 9, 2026', merchant: 'Skyline Rentals', description: 'Monthly rent payment', category: 'Housing', categoryType: 'EXPENSE', status: 'COMPLETED', amount: '-$1,850.00', icon: 'home', statusType: 'success', type: 'debit', accountId: '1' },
  { id: '17', date: 'Mar 8, 2026', merchant: 'SoFi Interest', description: 'Monthly savings interest', category: 'Investments', categoryType: 'INCOME', status: 'COMPLETED', amount: '$22.45', icon: 'savings', statusType: 'success', type: 'credit', accountId: '6' },
  { id: '18', date: 'Mar 7, 2026', merchant: 'Spotify', description: 'Family music plan', category: 'Subscriptions', categoryType: 'EXPENSE', status: 'COMPLETED', amount: '-$9.99', icon: 'music_note', statusType: 'success', type: 'debit', accountId: '3' },
  { id: '19', date: 'Mar 6, 2026', merchant: 'Starbucks', description: 'Coffee and snacks', category: 'Food & Dining', categoryType: 'EXPENSE', status: 'COMPLETED', amount: '-$18.65', icon: 'local_cafe', statusType: 'success', type: 'debit', accountId: '9' },
  { id: '20', date: 'Mar 5, 2026', merchant: 'United Healthcare', description: 'Monthly insurance premium', category: 'Insurance', categoryType: 'EXPENSE', status: 'COMPLETED', amount: '-$220.00', icon: 'health_and_safety', statusType: 'success', type: 'debit', accountId: '1' },
  { id: '21', date: 'Mar 4, 2026', merchant: 'Student Loan Servicer Fee', description: 'Processing fee', category: 'Phí khoản vay', categoryType: 'EXPENSE', status: 'COMPLETED', amount: '-$12.00', icon: 'receipt_long', statusType: 'success', type: 'debit', accountId: '1', entryKind: 'debt_fee' },
  { id: '22', date: 'Mar 3, 2026', merchant: 'Airalo', description: 'Travel eSIM top-up', category: 'Travel', categoryType: 'EXPENSE', status: 'COMPLETED', amount: '-$24.00', icon: 'language', statusType: 'success', type: 'debit', accountId: '3' },
  { id: '23', date: 'Mar 1, 2026', merchant: 'Quarterly Bonus', description: 'Performance bonus', category: 'Bonus', categoryType: 'INCOME', status: 'COMPLETED', amount: '$750.00', icon: 'emoji_events', statusType: 'success', type: 'credit', accountId: '1', createdByName: 'Payroll Sync' },
  { id: '24', date: 'Feb 28, 2026', merchant: 'Hotel Kabuki', description: 'Conference stay', category: 'Travel', categoryType: 'EXPENSE', status: 'COMPLETED', amount: '-$620.00', icon: 'hotel', statusType: 'success', type: 'debit', accountId: '3' },
  { id: '25', date: 'Feb 25, 2026', merchant: 'Vanguard Dividend', description: 'ETF dividend payout', category: 'Investments', categoryType: 'INCOME', status: 'COMPLETED', amount: '$94.10', icon: 'monitoring', statusType: 'success', type: 'credit', accountId: '4' },
  { id: '26', date: 'Feb 24, 2026', merchant: 'Target', description: 'Home essentials', category: 'Shopping', categoryType: 'EXPENSE', status: 'COMPLETED', amount: '-$84.55', icon: 'shopping_basket', statusType: 'success', type: 'debit', accountId: '1' },
  { id: '27', date: 'Feb 22, 2026', merchant: 'Federal Student Loan Payment', description: 'Extra principal payment', category: 'Trả nợ', categoryType: 'EXPENSE', status: 'COMPLETED', amount: '-$260.00', icon: 'school', statusType: 'success', type: 'debit', accountId: '1', entryKind: 'debt_principal' },
  { id: '28', date: 'Feb 20, 2026', merchant: 'Blue Bottle Coffee', description: 'Client meeting', category: 'Food & Dining', categoryType: 'EXPENSE', status: 'COMPLETED', amount: '-$14.80', icon: 'coffee', statusType: 'success', type: 'debit', accountId: '9' }
];

export const exportHistoryData = [
  { id: '1', filename: 'Q1_Expense_Summary', format: 'CSV', dateRange: 'Jan 01 - Mar 31', size: '1.2 MB', created: '2 mins ago', status: 'Ready', statusType: 'success' },
  { id: '2', filename: 'Annual_Tax_Summary_2023', format: 'PDF', dateRange: 'Jan 01 - Dec 31', size: '--', created: '1 min ago', status: 'Processing', statusType: 'warning' },
  { id: '3', filename: 'Investment_Portfolio_XLS', format: 'EXCEL', dateRange: 'Feb 01 - Feb 28', size: '450 KB', created: 'Yesterday', status: 'Ready', statusType: 'success' }
];

export const onboardingBanksData = [
  { id: '1', name: 'Chase', logoUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCK-FDs2pqchrz7GGv0GUlvYCKPvha3C9mDUUBmG-kuzqv0AZbHN-2pmF0ii6KcDlIr34MLwUVah-b2XtYh2v2YQHyYSZZtjC7MXlE4OLdt1oZLsM5c6C6gIA4A21M8xhUdqgQOU6EBCc4BIjz5i3fPiI6-N2YGt3x05COtPVRzs-KRuCKKjvz6p2IgfAP76qrniJAeAGNovZJ2zeNR4ckr1hDb5ur9Zx0b6r3DfOm6h2KolYvMGOD8N9Z2punk95RdtKrJvT8TDQKt' },
  { id: '2', name: 'Wells Fargo', logoUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCyZCCb_hmdrMHCaPMEW7cjDfPHIYz_7qyjHSfFAHqXBHWC_a-H5sc7XZiriSFN-7fCsIoF1BRQZTjv7P8MrbNhlmGlRDRgl5DoB08V2PW1ytQgu1a1QQBTteITsoadJTk_x1Kz_N_2qVlGmKYgGltS92lZgAkaQ9eQvonkBbWw9Eqovd99odK3tnnWIRupZT8kWKJ-nop6Brbise_hlV_z0pERLrqRF1zTGjWRGQs6RoRH_fMJhA2Ng5pdi3GSZSnSjhmnS1nWxn6m' },
  { id: '3', name: 'BofA', logoUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAvg9UKx77lpfIpZ0uugAassRlmz00RQeiWQ4EeEg85_ek-useMcVPo2w2i5rVAkV5LGvUfnBzI7O1hRLhNT4vd7SPjfIgbt8fb7AjUJoGr9V7j18OewJRTI-vMdd5s_K_gW_p9b0Eq3876N6cXlEaxX2OPFVdf7AeW0qQZJIlyUIsNYRD7R4FTThy-dZ-RJWmwwwI4_phyh56_OGupeTpo7nxYLfqd0NYW83vPxxV--KWmv65AD6H8q8uDh-N2LdYiBXaSY04e4LEH' },
  { id: '4', name: 'Citi', logoUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBMK3lJnLMOG3OVXpPhBugJou1gLJmpIBfM1KY-XLGjh-7iC8uDPvn44HOGKGJs1L4fi7yBijx2Nm9uoRkrGISdiHp5H-pX_VXQfy0tWzKNCwPl57cB73DQXQO8Zs9FXwx6yv4OacOGUbeqbgc9iE_RE-HNIqLbA7wTz_jBlYPyCtei1Uzkcur2wTBR1OzpYCQxCLNDGorn_Cxi-MfLQh590Fq0c-nzQK3bEeK40YalFc89NlV_WaNffyPKH3kqSQARhkHqWAqtAmwC' },
  { id: '5', name: 'Capital One', logoUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBO43UhcWqjgGwplltiQO0jgo2-afRZHuMb2_li_Vo1j4JKuUXcYrrKTNhU87RCW0MDwTXUfIdgoWSCWLZijdGKQZBhfToJJEgNHK_eQTZ2BHfZSSeAWGvs_AJX5uezfisqUVJx-Ufna-qWbRHLzGO3IPNlv8e2hTSmLrD2KiSkzUaLCyVaS0AAtptbW_z4-wqMxDj7nerssp5ERd100wPse9BARY6YkCOkNi5uOIhr2C3_mkxgBUhLKD4VEdm7IDz0tm2HUXBUDb3W' },
  { id: '6', name: 'US Bank', logoUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDINpH8i8PhhYB7l-X157rbTsOfR8byky29TzhnygkiGmTKgDK9foSr8ATc4sWREDwCJ78M_yiBXcuZxiNOyMXUZWaeepsf4N3O1y6kahLTNb6Ar149DBw5aDQbTywjrAA9LP4zrPMm9irCnHoI8dHRTV23UIUiZIM8TXM5bS4stbN3vEisBOpsDRMXS5vIHQyuabyBTBOSE74ukHkoOCrPL-2gFup0yn32U8M_iHWrn8ZQ_qVIA9zelFOKjxQqyji0PvovY0UDSogu' }
];

export const onboardingLinkedAccountsData = [
  { id: '1', name: 'Chase Checking ****4242', status: 'Connected', statusType: 'success', statusIcon: 'check', logoUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBX5kV3qblycgv2BNhXbhumuI6Er712yfpefxSdSn2S8a4RfClo8mV2bgpGuy679giKoJLeLe3KUNIYRKwdGSlV9Qbt7ChKQ5KNU595xwx9BNb5i4PwQwD1p1Bmcbu1BnqgauJRYuUrPgpn2OT2pDUpKQsduTxF8fGzBgqMYnrxQHDfl7tl_nb_FRQ_Kp8_0Rs2btC4sRAPpe9T-IE7MqqeC2TlbnjVHjRn1Y57j21gqB2fNjBloy_h2QoAcbgTrB-UW6TatiT1DMUQ', colors: { bg: 'bg-emerald-50 dark:bg-emerald-900/20', text: 'text-emerald-600', dot: 'bg-emerald-500' } },
  { id: '2', name: 'Wells Fargo Savings ****7891', status: 'Connecting...', statusType: 'warning', statusIcon: 'sync', animateIcon: true, logoUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBFcqyT4YRqD6yQv4ALFW87P2mSwIzht0u9tmQqhzODAwGUs7K2KQdvlnpgEs7-pBrgjp8hdrEILwOTvMsi6b0Ic_SjNtE2QXpC90OKDeH1x996WtjiAJec1TUgf2wV10APPRrlB29-EI66gh2-5e9lC3daP47l_niLA635qNU0fRivw9zul4MNEtCtaGOHatPITKoDAht4cgHwhJnsKbZvMLKFVrqCQOThzJ7m1NU2vKelQgq1mqDTK1mJtugBCJI_JvCcaBJSWwa2', colors: { bg: 'bg-amber-50 dark:bg-amber-900/20', text: 'text-amber-600', dot: '' } }
];

export const connectedAppsData = [
  { id: '1', name: 'Google', isConnected: true, type: 'image', iconSource: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAUbM4oqVrB1Efo4Y9l5kBxVJ4uYAAGGq8I67Lv92NM36pRlJIL0ME9CnVEwxwFHubt7YhbsTt0jDgAswh1xGFI5mod8jpq5qlSdUv5NErhu9VNHOugfY_WX611jlEOdrPn2nbw1hk5H2-OqqZpByCPwSeA2irFjeppIElWYdSIf4_JaZ-90PhEep0r-sW6AlgFRM9bBI5d8Kzis_XqTpW9JcMI_onVbR2l1VBSwF5XkctTlg-PZDhjECpwS6FuawZgIFE7MlKrXaFK' },
  { id: '2', name: 'Apple', isConnected: true, type: 'image', iconSource: 'https://lh3.googleusercontent.com/aida-public/AB6AXuD49oRXFqNxUlOfpodmK424wGO5hQog8U37FV3EpggdBOh7o2qQfddJ5xsPATebQQjiKI-W6Pf3LLkxfH4so6FcCxBiYx287FYw6oyvOWlrX1LtighZFANf9OnRY7FWn0SleMtyts3oKCT-vb6gwTWWHHwehk1KTJ3TbTNLLOTENzzGbXw39SUQ9gJa_7sjIO891SCRulIwQtNv0opkWErF408O3r8E5LYh9hZQeXYK2IDs7L2zRDYfKkgyjXKNOk6zV5WcG96xxhtl' },
  { id: '3', name: 'Plaid', isConnected: true, type: 'icon', iconSource: 'account_balance' },
  { id: '4', name: 'Microsoft', isConnected: false, type: 'image', iconSource: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCseJ6fcWmJO2-i7pkv-ytZA1F-qZ1U5IrJrV7QQGPpE1R-fJp9OAgSyb4_0bgDJNVnVP6oEpw1xAtP17dm6l22xH5VOre71ugllZgJrPw1P2VDWEeBOEGen7LBS3Ls859jBg7kZi4-iRki_1K6OxrU9bt8-GctG6053ZuDiUBAl7RCUblQhdQoRUn5qHprPkjvvS-_mTaPVqHulv4GacUG706oKneh9mZXDjiRRoy2louNPCo4nVuj2UsMhmCwLVAJ97FMSKYoCpo2' }
];

export const reportCategoryBreakdownData = [
  { name: 'Shopping', amount: '$1,840', percentage: 45, colorClass: 'bg-primary' },
  { name: 'Food & Dining', amount: '$1,250', percentage: 32, colorClass: 'bg-green-500' },
  { name: 'Transport', amount: '$640', percentage: 18, colorClass: 'bg-orange-500' },
  { name: 'Entertainment', amount: '$420', percentage: 12, colorClass: 'bg-purple-500' }
];

export const budgetRowsData = [
  { name: 'Housing', spent: '$1,850', total: '$2,200', fill: 84, icon: 'home', colors: { bg: 'bg-blue-50', text: 'text-blue-600', fill: 'bg-blue-600' } },
  { name: 'Food & Dining', spent: '$680', total: '$900', fill: 76, icon: 'restaurant', colors: { bg: 'bg-green-50', text: 'text-green-600', fill: 'bg-green-600' } },
  { name: 'Transport', spent: '$245', total: '$420', fill: 58, icon: 'directions_car', colors: { bg: 'bg-orange-50', text: 'text-orange-600', fill: 'bg-orange-500' } },
  { name: 'Subscriptions', spent: '$143', total: '$180', fill: 79, icon: 'subscriptions', colors: { bg: 'bg-violet-50', text: 'text-violet-600', fill: 'bg-violet-500' } },
  { name: 'Health', spent: '$270', total: '$450', fill: 60, icon: 'health_and_safety', colors: { bg: 'bg-rose-50', text: 'text-rose-600', fill: 'bg-rose-500' } },
  { name: 'Travel', spent: '$1,028', total: '$1,400', fill: 73, icon: 'flight_takeoff', colors: { bg: 'bg-cyan-50', text: 'text-cyan-600', fill: 'bg-cyan-500' } },
  { name: 'Utilities', spent: '$165', total: '$300', fill: 55, icon: 'bolt', colors: { bg: 'bg-teal-50', text: 'text-teal-600', fill: 'bg-teal-500' } },
  { name: 'Insurance', spent: '$220', total: '$260', fill: 85, icon: 'shield', colors: { bg: 'bg-slate-50', text: 'text-slate-600', fill: 'bg-slate-500' } }
];

export const budgetSummaryData = {
  spent: '$3,200',
  total: '$5,500',
  categories: [
    { name: 'Fixed Expenses', amount: '$2,100', colorClass: 'bg-blue-600' },
    { name: 'Living Costs', amount: '$850', colorClass: 'bg-green-500' },
    { name: 'Leisure', amount: '$250', colorClass: 'bg-purple-500' }
  ],
  remaining: '$2,300',
  proTip: "You've spent 12% less on Food than last month at this time. Keep it up!"
};

export const profileData = {
  fullName: 'Alex Rivera',
  email: 'alex.rivera@finpremium.com',
  phone: '+1 (555) 000-0000',
  bio: 'Personal finance enthusiast and tech lead. Managing family budget with FinPremium since 2022.',
  avatarUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCCEqsthkCJ1oOckSFZoR1Y7CzxmULzg5jZY59Y2ilFigX5zLjfPAK5meoqXuvmyZfbnL03WsKB2e1HClZa81Or-aF7_sTkeE4_jioeSKUzIT7K2xuYjmg1-2LiOFSobS9bXeWzSPc7tjRV_4sGviZRQW3iWYwbQ1PCMmrppU-cXv6ZAegpLc7PR_WcinHuYna0unIlHsu-2UO6RRY9EulUydvax6GeFq7Btl2mEva5hHeI20QGLM1U-cfd9IgwPgWgPU3upE-0lKLt'
};

export const subscriptionData = {
  planName: 'FinPremium Pro',
  status: 'Active Plan',
  price: '$9.99',
  period: '/mo',
  features: [
    'Unlimited Accounts',
    'AI Insights',
    'Priority Support'
  ]
};

export const pricingPlansData = [
  {
    name: 'Free',
    price: '$0',
    period: '/mo',
    features: [
      { name: '2 accounts', iconClass: 'text-emerald-500', isAvailable: true },
      { name: 'Basic reports', iconClass: 'text-emerald-500', isAvailable: true }
    ],
    buttonText: 'Current Plan',
    isCurrent: true,
    isFeatured: false,
    className: 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800'
  },
  {
    name: 'Pro',
    price: '$9.99',
    period: '/mo',
    features: [
      { name: 'Unlimited accounts', iconClass: 'text-primary', isAvailable: true },
      { name: 'AI Insights', iconClass: 'text-primary', isAvailable: true },
      { name: 'Priority support', iconClass: 'text-primary', isAvailable: true }
    ],
    buttonText: 'Upgrade to Pro',
    isCurrent: false,
    isFeatured: true,
    className: 'bg-white dark:bg-slate-900 border-2 border-primary scale-105 z-10 shadow-xl'
  },
  {
    name: 'Enterprise',
    price: '$29.99',
    period: '/mo',
    features: [
      { name: 'Team sharing', iconClass: 'text-slate-400', isAvailable: true },
      { name: 'API access', iconClass: 'text-slate-400', isAvailable: true },
      { name: 'Account manager', iconClass: 'text-slate-400', isAvailable: true }
    ],
    buttonText: 'Contact Sales',
    isCurrent: false,
    isFeatured: false,
    className: 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800'
  }
];

export const faqsData = [
  {
    question: 'Can I cancel my subscription?',
    answer: 'Yes, you can cancel your subscription at any time. Once cancelled, you will continue to have access to your premium features until the end of your current billing period.'
  },
  {
    question: 'Is there a free trial available?',
    answer: 'New users get a 14-day free trial of our Pro plan to explore all the features including AI Insights and unlimited account syncing before committing.'
  },
  {
    question: 'Is my financial data secure?',
    answer: 'Absolutely. We use bank-level 256-bit AES encryption and partner with industry leaders to ensure your data is always safe. We never sell your personal information.'
  },
  {
    question: 'Can I switch plans later?',
    answer: 'Yes, you can upgrade or downgrade your plan at any time from your settings. If you upgrade, the change is immediate; if you downgrade, it takes effect at the next billing cycle.'
  }
];

export const notificationsData = [
  {
    id: '1',
    type: 'transaction',
    title: 'Transaction Alert',
    message: 'Payment received: $2,400 from Acme Corp',
    time: '2h ago',
    icon: 'payments',
    highlightValue: '$2,400',
    colors: {
      bg: 'bg-blue-50/50 dark:bg-blue-900/10',
      border: 'border-primary',
      iconBg: 'bg-blue-100 dark:bg-blue-900/40',
      iconColor: 'text-primary',
      highlightColor: 'text-slate-900 dark:text-white'
    }
  },
  {
    id: '2',
    type: 'alert',
    title: 'Budget Warning',
    message: 'Food & Dining budget is at 85%',
    time: '5h ago',
    icon: 'warning',
    highlightValue: '85%',
    colors: {
      bg: 'bg-amber-50/50 dark:bg-amber-900/10',
      border: 'border-amber-500',
      iconBg: 'bg-amber-100 dark:bg-amber-900/40',
      iconColor: 'text-amber-600',
      highlightColor: 'text-amber-600 dark:text-amber-500'
    }
  },
  {
    id: '3',
    type: 'security',
    title: 'Security Alert',
    message: 'New login detected from Chrome on MacOS',
    time: '1d ago',
    icon: 'security',
    colors: {
      bg: 'bg-white dark:bg-slate-900',
      border: 'border-slate-200 dark:border-slate-800',
      iconBg: 'bg-red-100 dark:bg-red-900/40',
      iconColor: 'text-red-600 text-coral-red',
      highlightColor: 'text-slate-900 dark:text-white'
    }
  },
  {
    id: '4',
    type: 'insight',
    title: 'AI Insight',
    message: 'Great job! You saved 12% more this month',
    time: '2d ago',
    icon: 'auto_awesome',
    highlightValue: '12% more',
    colors: {
      bg: 'bg-white dark:bg-slate-900',
      border: 'border-slate-200 dark:border-slate-800',
      iconBg: 'bg-purple-100 dark:bg-purple-900/40',
      iconColor: 'text-purple-600',
      highlightColor: 'text-purple-600 dark:text-purple-500'
    }
  },
  {
    id: '5',
    type: 'system',
    title: 'System Update',
    message: 'Your account linked with Chase successfully',
    time: '3d ago',
    icon: 'sync',
    highlightValue: 'Chase',
    colors: {
      bg: 'bg-white dark:bg-slate-900',
      border: 'border-slate-200 dark:border-slate-800',
      iconBg: 'bg-green-100 dark:bg-green-900/40',
      iconColor: 'text-green-600',
      highlightColor: 'text-slate-900 dark:text-white'
    }
  },
  {
    id: '6',
    type: 'tip',
    title: 'Tip',
    message: 'Try setting up automatic savings rules to reach goals faster',
    time: '4d ago',
    icon: 'tips_and_updates',
    colors: {
      bg: 'bg-white dark:bg-slate-900',
      border: 'border-slate-200 dark:border-slate-800',
      iconBg: 'bg-blue-100 dark:bg-blue-900/40',
      iconColor: 'text-primary',
      highlightColor: 'text-slate-900 dark:text-white'
    }
  }
];

/** Category management page: stats summary (from Stitch categories design). */
export const categoriesStatsData = [
  { label: 'Expense Categories', value: 12, suffix: 'total' },
  { label: 'Income Categories', value: 5, suffix: 'total' },
];

/** Category table rows (icon, name, type, transaction count, actions). */
export const categoriesTableData = [
  { id: '1', name: 'Food & Dining', type: 'Expense' as const, transactionCount: 142, icon: 'restaurant', iconBg: 'bg-emerald-100 dark:bg-emerald-900/30', iconColor: 'text-emerald-600 dark:text-emerald-400' },
  { id: '2', name: 'Salary', type: 'Income' as const, transactionCount: 12, icon: 'payments', iconBg: 'bg-blue-100 dark:bg-blue-900/30', iconColor: 'text-blue-600 dark:text-blue-400' },
  { id: '3', name: 'Transport', type: 'Expense' as const, transactionCount: 86, icon: 'directions_car', iconBg: 'bg-orange-100 dark:bg-orange-900/30', iconColor: 'text-orange-600 dark:text-orange-400' },
  { id: '4', name: 'Entertainment', type: 'Expense' as const, transactionCount: 45, icon: 'confirmation_number', iconBg: 'bg-purple-100 dark:bg-purple-900/30', iconColor: 'text-purple-600 dark:text-purple-400' },
  { id: '5', name: 'Freelance', type: 'Income' as const, transactionCount: 8, icon: 'work', iconBg: 'bg-emerald-50 dark:bg-emerald-900/30', iconColor: 'text-emerald-600 dark:text-emerald-400' },
];

/**
 * Sidebar nav — tất cả route đã có trong React app.
 * Khớp với site/public: index, expenses, accounts, reports, settings, transactions,
 * detailed-report, billing, upgrade, profile, notifications, budget, insights, onboarding,
 * recurring, export, categories, family-events đều đã có page + route.
 */
export const navigationLinks = [
  { label: 'Dashboard', labelKey: 'nav.dashboard', icon: 'dashboard', path: '/' },
  { label: 'Expenses', labelKey: 'nav.expenses', icon: 'receipt_long', path: '/expenses' },
  { label: 'Accounts', labelKey: 'nav.accounts', icon: 'account_balance_wallet', path: '/accounts' },
  { label: 'Recurring', labelKey: 'nav.recurring', icon: 'repeat', path: '/recurring' },
  { label: 'Reports', labelKey: 'nav.reports', icon: 'bar_chart', path: '/reports' },
  { label: 'Settings', labelKey: 'nav.settings', icon: 'settings', path: '/settings' },
];

export const secondaryNavigationLinks = [
  { label: 'Transactions', labelKey: 'nav.transactions', icon: 'receipt', path: '/transactions' },
  { label: 'Budget', labelKey: 'nav.budget', icon: 'savings', path: '/budget' },
  { label: 'Insights', labelKey: 'nav.insights', icon: 'insights', path: '/insights' },
  { label: 'Family Events', labelKey: 'nav.familyEvents', icon: 'celebration', path: '/family-events' },
  { label: 'Workspace', labelKey: 'nav.workspace', icon: 'group', path: '/workspace' },
  { label: 'Billing', labelKey: 'nav.billing', icon: 'credit_card', path: '/billing' },
  { label: 'Notifications', labelKey: 'nav.notifications', icon: 'notifications', path: '/notifications' },
  { label: 'Profile', labelKey: 'nav.profile', icon: 'person', path: '/profile' },
  { label: 'Export', labelKey: 'nav.export', icon: 'file_download', path: '/export' },
  { label: 'Categories', labelKey: 'nav.categories', icon: 'category', path: '/categories' },
  { label: 'Detailed Report', labelKey: 'nav.detailedReport', icon: 'pie_chart', path: '/detailed-report' },
  { label: 'Onboarding', labelKey: 'nav.onboarding', icon: 'rocket_launch', path: '/onboarding' },
  { label: 'Upgrade', labelKey: 'nav.upgrade', icon: 'workspace_premium', path: '/upgrade' },
];

/**
 * Trang có trong site/public nhưng CHƯA có React page/route — cần convert sau.
 * Gợi ý: tạo IncomePage, SecurityPage, TaxSummaryPage, HelpPage, GoalsPage
 * và thêm route trong App.tsx rồi bổ sung vào navigationLinks.
 */
export const sitePublicPagesNotInReact = [
  'income.html',           // Income
  'security.html',         // Security
  'tax-summary.html',      // Tax Summary
  'help.html',             // Help Center
  'goals.html',            // Financial Goals
  'accounts-connect-step2.html',
  'accounts-connect-success.html',
];
