import { Language } from '../types/union';

export interface TranslationDict {
  common: {
    appTitle: string;
    regNoLabel: string;
    save: string;
    cancel: string;
    edit: string;
    delete: string;
    view: string;
    viewAll: string;
    searchPlaceholder: string;
    filter: string;
    reset: string;
    fromDate: string;
    toDate: string;
    actions: string;
    status: string;
    date: string;
    amount: string;
    method: string;
    remarks: string;
    receiptNo: string;
    print: string;
    downloadPdf: string;
    exportExcel: string;
    confirm: string;
    close: string;
    noRecords: string;
    previous: string;
    next: string;
    showing: string;
    of: string;
    records: string;
    active: string;
    inactive: string;
    removed: string;
    paid: string;
    pending: string;
    expired: string;
    upcoming: string;
    upi: string;
    cash: string;
    bankTransfer: string;
    superAdmin: string;
    subAdmin: string;
    switchRole: string;
    logout: string;
    settings: string;
    notifications: string;
    markAllRead: string;
    unread: string;
    sNo: string;
    required: string;
    successTitle: string;
  };
  nav: {
    dashboard: string;
    newMember: string;
    memberList: string;
    idCards: string;
    paymentReceipt: string;
    renewal: string;
    pendingRenewals: string;
    subscriptionReceipts: string;
    welfareBoard: string;
    subscriptionReport: string;
    donations: string;
    otherPayments: string;
    income: string;
    expenses: string;
    reports: string;
    removedMembers: string;
    documents: string;
    notifications: string;
    adminManagement: string;
    settings: string;
    help: string;
    groupMembership: string;
    groupFinance: string;
    groupAdministration: string;
    mottoLine1: string;
    mottoLine2: string;
  };
  login: {
    portalTitle: string;
    portalSubtitle: string;
    usernameLabel: string;
    passwordLabel: string;
    roleSelectLabel: string;
    signInBtn: string;
    quickSuperAdmin: string;
    quickSubAdmin: string;
    demoNote: string;
  };
  dashboard: {
    title: string;
    subtitle: string;
    totalMembers: string;
    activeMembers: string;
    inactiveMembers: string;
    removedMembers: string;
    newMembers: string;
    membershipCollections: string;
    renewalCollections: string;
    donationCollections: string;
    totalIncome: string;
    totalExpenses: string;
    availableBalance: string;
    pendingRenewals: string;
    financialSummary: string;
    chartRegGrowth: string;
    chartMonthlyCollection: string;
    chartAnnualRenewal: string;
    chartIncomeVsExpense: string;
    chartPaymentMethods: string;
    chartDonationStats: string;
    chartMemberStatus: string;
    recentRegistrations: string;
    recentPayments: string;
    recentDonations: string;
    recentExpenses: string;
    recentActivities: string;
    balanceFormula: string;
  };
  members: {
    regTitle: string;
    regSubtitle: string;
    listTitle: string;
    listSubtitle: string;
    profileTitle: string;
    personalInfo: string;
    membershipInfo: string;
    addressInfo: string;
    memberIdPreview: string;
    fullName: string;
    fullNameTa: string;
    fatherOrHusband: string;
    dob: string;
    gender: string;
    mobile: string;
    altMobile: string;
    occupation: string;
    address: string;
    district: string;
    taluk: string;
    postalCode: string;
    photo: string;
    uploadPhoto: string;
    joiningDate: string;
    regDate: string;
    memberStatus: string;
    saveMember: string;
    regPaymentTitle: string;
    selectedMember: string;
    regFee: string;
    paymentDate: string;
    paymentMethod: string;
    refNumber: string;
    collectAndReceipt: string;
    memberId: string;
    memberName: string;
    paymentStatus: string;
    viewProfile: string;
    editMember: string;
    generateIdCard: string;
    downloadDetails: string;
    paymentHistory: string;
    renewalHistory: string;
    donationHistory: string;
    documentsTab: string;
    idCardTab: string;
    activityTab: string;
    confirmSaveMsg: string;
  };
  idCard: {
    title: string;
    subtitle: string;
    selectMember: string;
    frontSide: string;
    backSide: string;
    qrVerification: string;
    qrPreviewTitle: string;
    qrPrivacyNote: string;
    validity: string;
    authorizedSig: string;
    printCard: string;
    regenerateCard: string;
  };
  payments: {
    title: string;
    subtitle: string;
    newPaymentTab: string;
    annualRenewalTab: string;
    pendingTrackingTab: string;
    selectMember: string;
    searchMemberId: string;
    prevRenewalDate: string;
    renewalDueDate: string;
    renewalFee: string;
    recordRenewal: string;
    recordPayment: string;
    membershipValidity: string;
    upiScreenTitle: string;
    unionUpiId: string;
    copyUpiId: string;
    copied: string;
    renewedMembers: string;
    pendingMembers: string;
    expiredMembers: string;
    upcomingRenewals: string;
    renewNow: string;
    pendingAlertNote: string;
  };
  donations: {
    title: string;
    subtitle: string;
    entryTitle: string;
    donorName: string;
    donorMobile: string;
    existingMemberOpt: string;
    donationAmount: string;
    customAmount: string;
    donationDate: string;
    description: string;
    addDonation: string;
    historyTitle: string;
    reportDonorWise: string;
    reportDaily: string;
    reportMonthly: string;
    reportAnnual: string;
  };
  otherPayments: {
    title: string;
    subtitle: string;
    category: string;
    description: string;
    addPayment: string;
    manageCategories: string;
    newCategoryPlaceholder: string;
  };
  income: {
    title: string;
    subtitle: string;
    totalIncome: string;
    todayIncome: string;
    monthlyIncome: string;
    annualIncome: string;
    transactionId: string;
    payerName: string;
    category: string;
  };
  expenses: {
    title: string;
    subtitle: string;
    addExpense: string;
    expenseDate: string;
    expenseCategory: string;
    expenseDesc: string;
    billUpload: string;
    saveExpense: string;
    billAttachment: string;
    confirmDelete: string;
  };
  reports: {
    title: string;
    subtitle: string;
    membershipReports: string;
    paymentReports: string;
    donationReports: string;
    financialReports: string;
    reportType: string;
    downloadFiltered: string;
  };
  removed: {
    title: string;
    subtitle: string;
    removeMemberTitle: string;
    selectMember: string;
    removalReason: string;
    removalDate: string;
    removedBy: string;
    removeAction: string;
    removedListTitle: string;
    restorationHistory: string;
    restoreMember: string;
    confirmRemove: string;
    confirmRestore: string;
  };
  documents: {
    title: string;
    subtitle: string;
    memberDocs: string;
    unionDocs: string;
    uploadDoc: string;
    docName: string;
    docCategory: string;
    uploadedBy: string;
    fileType: string;
    previewDoc: string;
  };
  notifications: {
    title: string;
    subtitle: string;
    all: string;
    unreadOnly: string;
    announcements: string;
    postAnnouncement: string;
  };
  admin: {
    title: string;
    subtitle: string;
    activeSessionRole: string;
    subAdminList: string;
    createSubAdmin: string;
    permissionMatrix: string;
    activityMonitor: string;
    adminName: string;
    username: string;
    email: string;
    password: string;
    assignedRole: string;
    moduleName: string;
    activate: string;
    deactivate: string;
    resetPassword: string;
  };
  settings: {
    title: string;
    subtitle: string;
    tabProfile: string;
    tabMembership: string;
    tabPayment: string;
    tabReceiptId: string;
    tabGeneral: string;
    saveSettings: string;
  };
  help: {
    title: string;
    subtitle: string;
    usageGuide: string;
    supportContact: string;
    faqTitle: string;
    submitTicket: string;
    subject: string;
    message: string;
    sendRequest: string;
  };
  receipt: {
    officialReceipt: string;
    regNumber: string;
    payer: string;
    category: string;
    paymentMode: string;
    refNo: string;
    amountPaid: string;
    authorizedSig: string;
    reprintNote: string;
  };
}

export const translations: Record<Language, TranslationDict> = {
  en: {
    common: {
      appTitle: 'Mahakavi Bharathiyar Construction & Unorganised Workers Union',
      regNoLabel: 'GOVT. REGISTRATION No.',
      save: 'Save',
      cancel: 'Cancel',
      edit: 'Edit',
      delete: 'Delete',
      view: 'View',
      viewAll: 'View All',
      searchPlaceholder: 'Search by Name, ID, Mobile...',
      filter: 'Filter',
      reset: 'Reset',
      fromDate: 'From Date',
      toDate: 'To Date',
      actions: 'Actions',
      status: 'Status',
      date: 'Date',
      amount: 'Amount (₹)',
      method: 'Payment Method',
      remarks: 'Remarks',
      receiptNo: 'Receipt No.',
      print: 'Print',
      downloadPdf: 'Download PDF',
      exportExcel: 'Export Excel',
      confirm: 'Confirm',
      close: 'Close',
      noRecords: 'No matching records found',
      previous: 'Previous',
      next: 'Next',
      showing: 'Showing',
      of: 'of',
      records: 'records',
      active: 'Active',
      inactive: 'Inactive',
      removed: 'Removed',
      paid: 'Paid',
      pending: 'Pending',
      expired: 'Expired',
      upcoming: 'Upcoming',
      upi: 'UPI',
      cash: 'Cash',
      bankTransfer: 'Bank Transfer',
      superAdmin: 'Super Admin',
      subAdmin: 'Sub Admin',
      switchRole: 'Demo Role',
      logout: 'Logout',
      settings: 'Settings',
      notifications: 'Notifications',
      markAllRead: 'Mark all read',
      unread: 'Unread',
      sNo: 'S.No.',
      required: 'Required',
      successTitle: 'Saved Successfully',
    },
    nav: {
      dashboard: 'Dashboard',
      newMember: 'New Member Registration',
      memberList: 'Member List',
      idCards: 'Membership ID Cards',
      paymentReceipt: 'Payment & Receipt',
      renewal: 'Annual Subscription',
      pendingRenewals: 'Pending Renewals',
      subscriptionReceipts: 'Subscription Receipt',
      welfareBoard: 'Welfare Board Management',
      subscriptionReport: 'Annual Subscription Report',
      donations: 'Donation Collection',
      otherPayments: 'Other Payments',
      income: 'Income Management',
      expenses: 'Expense Management',
      reports: 'Reports & Analytics',
      removedMembers: 'Removed Members',
      documents: 'Document Management',
      notifications: 'Notifications',
      adminManagement: 'Admin Management',
      settings: 'Application Settings',
      help: 'Help & Support',
      groupMembership: 'Membership',
      groupFinance: 'Financials & Receipts',
      groupAdministration: 'Administration',
      mottoLine1: 'Stronger Workers',
      mottoLine2: 'Brighter Tomorrow',
    },
    login: {
      portalTitle: 'Union Administration Portal',
      portalSubtitle: 'Membership Registry, Renewals, Donations & Financial Ledger',
      usernameLabel: 'Admin Username',
      passwordLabel: 'Password',
      roleSelectLabel: 'Demo Access Profile',
      signInBtn: 'Sign In to Portal',
      quickSuperAdmin: 'Enter as Super Admin',
      quickSubAdmin: 'Enter as Sub Admin',
      demoNote: 'Phase 1 UI Prototype — Interactive client-side demo with sample union records',
    },
    dashboard: {
      title: 'Union Overview & Financial Dashboard',
      subtitle: 'Transparent Accounting · Reliable Administration',
      totalMembers: 'Total Registered Members',
      activeMembers: 'Active Members',
      inactiveMembers: 'Inactive Members',
      removedMembers: 'Removed Members',
      newMembers: 'New Members (This Month)',
      membershipCollections: 'Membership Collections',
      renewalCollections: 'Annual Subscription Collections',
      donationCollections: 'Total Donation Collections',
      totalIncome: 'Total Income',
      totalExpenses: 'Total Expenses',
      availableBalance: 'Available Balance',
      pendingRenewals: 'Pending Renewals',
      financialSummary: 'Financial Summary',
      chartRegGrowth: 'Monthly Member Registration Growth',
      chartMonthlyCollection: 'Monthly Membership Collection',
      chartAnnualRenewal: 'Annual Subscription Collection',
      chartIncomeVsExpense: 'Income vs Expense Comparison',
      chartPaymentMethods: 'Payment Method Distribution',
      chartDonationStats: 'Donation Collection Statistics',
      chartMemberStatus: 'Membership Status Overview',
      recentRegistrations: 'Recent Member Registrations',
      recentPayments: 'Recent Payment Transactions',
      recentDonations: 'Recent Donations',
      recentExpenses: 'Recent Expenses',
      recentActivities: 'Recent Administrative Activities',
      balanceFormula: 'Available Balance = Total Income - Total Expenses',
    },
    members: {
      regTitle: 'New Member Registration',
      regSubtitle: 'Register a construction or unorganised sector worker with instant ID & receipt preview',
      listTitle: 'Registered Member Directory',
      listSubtitle: 'Search, filter, update profiles, and manage member records',
      profileTitle: 'Member Profile & Records',
      personalInfo: 'Personal Information',
      membershipInfo: 'Membership Details',
      addressInfo: 'Residential Address',
      memberIdPreview: 'Generated Membership ID',
      fullName: 'Member Full Name (English)',
      fullNameTa: 'Member Name (Tamil)',
      fatherOrHusband: 'Father / Husband Name',
      dob: 'Date of Birth',
      gender: 'Gender',
      mobile: 'Mobile Number',
      altMobile: 'Alternative Contact Number',
      occupation: 'Occupation / Work Category',
      address: 'Residential Address',
      district: 'District',
      taluk: 'Taluk / Area',
      postalCode: 'Postal Code',
      photo: 'Member Photograph',
      uploadPhoto: 'Upload Photo',
      joiningDate: 'Joining Date',
      regDate: 'Registration Date',
      memberStatus: 'Membership Status',
      saveMember: 'Save Member',
      regPaymentTitle: 'Admission Fee Payment',
      selectedMember: 'Selected Member',
      regFee: 'Admission Fee',
      paymentDate: 'Payment Date',
      paymentMethod: 'Payment Method',
      refNumber: 'Transaction Reference No.',
      collectAndReceipt: 'Confirm Payment & Preview Receipt',
      memberId: 'Membership ID',
      memberName: 'Member Name',
      paymentStatus: 'Payment Status',
      viewProfile: 'View Profile',
      editMember: 'Edit Member',
      generateIdCard: 'Generate ID Card',
      downloadDetails: 'Download Details',
      paymentHistory: 'Payment History',
      renewalHistory: 'Renewal History',
      donationHistory: 'Donation History',
      documentsTab: 'Documents',
      idCardTab: 'Membership ID Card',
      activityTab: 'Activity History',
      confirmSaveMsg: 'Confirm registering this new union member with the generated Membership ID?',
    },
    idCard: {
      title: 'Membership ID Card Management',
      subtitle: 'Generate, verify QR code status, download PDF, and print official union ID cards',
      selectMember: 'Select Registered Member',
      frontSide: 'ID Card — Front View',
      backSide: 'ID Card — Back View',
      qrVerification: 'QR Verification Preview',
      qrPreviewTitle: 'Public QR Verification Result',
      qrPrivacyNote: 'Public verification displays only Name, Membership ID, Status, and Validity.',
      validity: 'Valid Until',
      authorizedSig: 'Authorized Signatory',
      printCard: 'Print ID Card',
      regenerateCard: 'Regenerate Updated ID Card',
    },
    payments: {
      title: 'Membership Payment & Renewal Management',
      subtitle: 'Collect new registration fees, process annual renewals, and track pending dues',
      newPaymentTab: 'New Membership Payment',
      annualRenewalTab: 'Annual Subscription',
      pendingTrackingTab: 'Pending & Renewal Tracking',
      selectMember: 'Select Member',
      searchMemberId: 'Search by Membership ID or Name',
      prevRenewalDate: 'Previous Renewal Date',
      renewalDueDate: 'Renewal Due Date',
      renewalFee: 'Annual Subscription',
      recordRenewal: 'Record Annual Subscription',
      recordPayment: 'Record Membership Payment',
      membershipValidity: 'New Membership Validity',
      upiScreenTitle: 'Union UPI Payment Details',
      unionUpiId: 'Union UPI ID',
      copyUpiId: 'Copy UPI ID',
      copied: 'Copied',
      renewedMembers: 'Renewed Members',
      pendingMembers: 'Pending Renewals',
      expiredMembers: 'Expired Memberships',
      upcomingRenewals: 'Upcoming Renewals',
      renewNow: 'Renew Now',
      pendingAlertNote: 'Members highlighted below have overdue or pending annual renewals requiring follow-up.',
    },
    donations: {
      title: 'Donation Collection Management',
      subtitle: 'Record union welfare donations, issue bilingual receipts, and review donor reports',
      entryTitle: 'New Donation Entry',
      donorName: 'Donor Name',
      donorMobile: 'Donor Mobile Number',
      existingMemberOpt: 'Link Existing Member (Optional)',
      donationAmount: 'Donation Amount',
      customAmount: 'Custom Amount',
      donationDate: 'Donation Date',
      description: 'Donation Description / Purpose',
      addDonation: 'Record Donation & Generate Receipt',
      historyTitle: 'Donation Collection History',
      reportDonorWise: 'Donor-Wise Collection',
      reportDaily: 'Daily Report',
      reportMonthly: 'Monthly Report',
      reportAnnual: 'Annual Report',
    },
    otherPayments: {
      title: 'Other Union Payments',
      subtitle: 'Record hall bookings, welfare contributions, ID card re-issue fees, and miscellaneous receipts',
      category: 'Payment Category',
      description: 'Payment Description',
      addPayment: 'Record Other Payment',
      manageCategories: 'Manage Payment Categories',
      newCategoryPlaceholder: 'Add new category name...',
    },
    income: {
      title: 'Income Management Ledger',
      subtitle: 'Unified view of registration fees, renewals, donations, and other union income',
      totalIncome: 'Total Income',
      todayIncome: "Today's Income",
      monthlyIncome: 'Monthly Income',
      annualIncome: 'Annual Income',
      transactionId: 'Transaction ID',
      payerName: 'Member / Donor Name',
      category: 'Income Category',
    },
    expenses: {
      title: 'Expense Management',
      subtitle: 'Track union operational expenses, upload bills, and monitor available balance',
      addExpense: 'Add Expense Entry',
      expenseDate: 'Expense Date',
      expenseCategory: 'Expense Category',
      expenseDesc: 'Expense Description',
      billUpload: 'Bill / Receipt Attachment',
      saveExpense: 'Save Expense',
      billAttachment: 'Bill',
      confirmDelete: 'Are you sure you want to delete this expense record?',
    },
    reports: {
      title: 'Reports & Analytics',
      subtitle: 'Generate filtered membership, collection, donation, and financial audit reports',
      membershipReports: 'Membership Reports',
      paymentReports: 'Payment Reports',
      donationReports: 'Donation Reports',
      financialReports: 'Financial Reports',
      reportType: 'Select Report Type',
      downloadFiltered: 'Download Filtered Records',
    },
    removed: {
      title: 'Member Removal & Restoration',
      subtitle: 'Safely archive inactive or resigned members and restore memberships with audit history',
      removeMemberTitle: 'Remove Member from Active Registry',
      selectMember: 'Select Active / Inactive Member',
      removalReason: 'Removal Reason',
      removalDate: 'Removal Date',
      removedBy: 'Removed By',
      removeAction: 'Mark as Removed',
      removedListTitle: 'Removed Members List',
      restorationHistory: 'Restoration History',
      restoreMember: 'Restore Member',
      confirmRemove: 'Confirm moving this member to the Removed Members archive? Permanent deletion is disabled.',
      confirmRestore: 'Confirm restoring this member back to Active status?',
    },
    documents: {
      title: 'Document Management',
      subtitle: 'Store and preview member KYC proofs, union registration certificates, and official notices',
      memberDocs: 'Member Documents',
      unionDocs: 'Union Official Documents',
      uploadDoc: 'Upload Document',
      docName: 'Document Name',
      docCategory: 'Document Category',
      uploadedBy: 'Uploaded By',
      fileType: 'File Type',
      previewDoc: 'Preview Document',
    },
    notifications: {
      title: 'Notification Centre',
      subtitle: 'Administrative alerts for new registrations, pending renewals, payments, and announcements',
      all: 'All Notifications',
      unreadOnly: 'Unread Only',
      announcements: 'Administrative Announcements',
      postAnnouncement: 'Post Announcement',
    },
    admin: {
      title: 'Super Admin & Sub Admin Management',
      subtitle: 'Manage administrative accounts, toggle demo roles, and configure module-level RBAC permissions',
      activeSessionRole: 'Current Active Demo Role',
      subAdminList: 'Sub Admin Accounts',
      createSubAdmin: 'Create Sub Admin',
      permissionMatrix: 'Role & Module Permission Matrix',
      activityMonitor: 'Administrative Activity Monitor',
      adminName: 'Admin Full Name',
      username: 'Username',
      email: 'Email Address',
      password: 'Password',
      assignedRole: 'Assigned Role',
      moduleName: 'Application Module',
      activate: 'Activate',
      deactivate: 'Deactivate',
      resetPassword: 'Reset Password',
    },
    settings: {
      title: 'Application Settings',
      subtitle: 'Configure union branding, membership fee rules, UPI details, receipt templates, and preferences',
      tabProfile: 'Union Profile',
      tabMembership: 'Membership Rules',
      tabPayment: 'Payment & Bank',
      tabReceiptId: 'Receipt & ID Card',
      tabGeneral: 'General & Security',
      saveSettings: 'Save Configuration',
    },
    help: {
      title: 'Help & Support',
      subtitle: 'Application usage guide, common FAQs, and technical support request submission',
      usageGuide: 'Quick Usage Guide',
      supportContact: 'Technical Support Contact',
      faqTitle: 'Frequently Asked Questions',
      submitTicket: 'Submit Support Request',
      subject: 'Subject',
      message: 'Describe your question or issue',
      sendRequest: 'Submit Support Request',
    },
    receipt: {
      officialReceipt: 'Subscription Receipt',
      regNumber: 'Reg. No',
      payer: 'Received From',
      category: 'Payment Category',
      paymentMode: 'Payment Mode',
      refNo: 'Reference No.',
      amountPaid: 'Amount Paid',
      authorizedSig: 'Authorized Signature',
      reprintNote: 'Computer-generated official union receipt for administrative verification.',
    },
  },
  ta: {
    common: {
      appTitle: 'மகாகவி பாரதியார் கட்டுமானம் மற்றும் அமைப்பு சாரா தொழிலாளர் நலச் சங்கம்',
      regNoLabel: 'அரசு பதிவு எண்',
      save: 'சேமி',
      cancel: 'ரத்து செய்',
      edit: 'திருத்து',
      delete: 'நீக்கு',
      view: 'பார்க்க',
      viewAll: 'அனைத்தும் காண்க',
      searchPlaceholder: 'பெயர், எண், கைபேசி மூலம் தேடுக...',
      filter: 'வடிகட்டு',
      reset: 'மீட்டமை',
      fromDate: 'தொடக்க தேதி',
      toDate: 'இறுதி தேதி',
      actions: 'செயல்கள்',
      status: 'நிலை',
      date: 'தேதி',
      amount: 'தொகை (₹)',
      method: 'செலுத்திய முறை',
      remarks: 'குறிப்பு',
      receiptNo: 'ரசீது எண்',
      print: 'அச்சிடு',
      downloadPdf: 'PDF பதிவிறக்கம்',
      exportExcel: 'Excel பதிவிறக்கம்',
      confirm: 'உறுதிப்படுத்து',
      close: 'மூடு',
      noRecords: 'தகவல்கள் எதுவும் இல்லை',
      previous: 'முந்தைய',
      next: 'அடுத்த',
      showing: 'காட்டுகிறது',
      of: '/',
      records: 'பதிவுகள்',
      active: 'செயலில்',
      inactive: 'செயலற்றது',
      removed: 'நீக்கப்பட்டது',
      paid: 'செலுத்தப்பட்டது',
      pending: 'நிலுவையில்',
      expired: 'காலாவதியானது',
      upcoming: 'வரவிருக்கும்',
      upi: 'UPI',
      cash: 'ரொக்கம்',
      bankTransfer: 'வங்கி பரிமாற்றம்',
      superAdmin: 'தலைமை நிர்வாகி (Super Admin)',
      subAdmin: 'துணை நிர்வாகி (Sub Admin)',
      switchRole: 'பொறுப்பு',
      logout: 'வெளியேறு',
      settings: 'அமைப்புகள்',
      notifications: 'அறிவிப்புகள்',
      markAllRead: 'அனைத்தையும் படித்ததாகக் குறி',
      unread: 'படிக்காதவை',
      sNo: 'வ.எண்',
      required: 'கட்டாயம்',
      successTitle: 'வெற்றிகரமாக சேமிக்கப்பட்டது',
    },
    nav: {
      dashboard: 'முகப்பு',
      newMember: 'புதிய உறுப்பினர் பதிவு',
      memberList: 'உறுப்பினர் பட்டியல்',
      idCards: 'உறுப்பினர் அடையாள அட்டை',
      paymentReceipt: 'கட்டணம் / ரசீது',
      renewal: 'ஆண்டு சந்தா',
      pendingRenewals: 'நிலுவை புதுப்பிப்புகள்',
      subscriptionReceipts: 'சந்தா ரசீது',
      welfareBoard: 'நலவாரியம்',
      subscriptionReport: 'ஆண்டு சந்தா அறிக்கை',
      donations: 'நன்கொடை வசூல்',
      otherPayments: 'மற்ற கட்டணங்கள்',
      income: 'வரவு மேலாண்மை',
      expenses: 'செலவு மேலாண்மை',
      reports: 'அறிக்கைகள்',
      removedMembers: 'நீக்கப்பட்ட உறுப்பினர்கள்',
      documents: 'ஆவணங்கள் மேலாண்மை',
      notifications: 'அறிவிப்புகள்',
      adminManagement: 'பயனர் மேலாண்மை',
      settings: 'அமைப்புகள்',
      help: 'உதவி மற்றும் ஆதரவு',
      groupMembership: 'உறுப்பினர் நிர்வாகம்',
      groupFinance: 'நிதி மற்றும் ரசீதுகள்',
      groupAdministration: 'சங்க நிர்வாகம்',
      mottoLine1: 'உழைக்கும் கைகள்',
      mottoLine2: 'உயர்ந்த சமுதாயம்',
    },
    login: {
      portalTitle: 'சங்க நிர்வாக இணையதளம்',
      portalSubtitle: 'உறுப்பினர் பதிவு, புதுப்பிப்பு, நன்கொடை மற்றும் வரவு-செலவு மேலாண்மை',
      usernameLabel: 'நிர்வாகி பயனர் பெயர்',
      passwordLabel: 'கடவுச்சொல்',
      roleSelectLabel: 'மாதிரி நிர்வாக பொறுப்பு',
      signInBtn: 'உள்நுழைக',
      quickSuperAdmin: 'தலைமை நிர்வாகியாக உள்நுழைய',
      quickSubAdmin: 'துணை நிர்வாகியாக உள்நுழைய',
      demoNote: 'கட்டம் 1 UI முன்மாதிரி — மாதிரி தரவுகளுடன் கூடிய செயல்பாட்டு வடிவமைப்பு',
    },
    dashboard: {
      title: 'சங்க முகப்பு மற்றும் நிதி நிலை',
      subtitle: 'தெளிவான கணக்கு · நம்பகமான நிர்வாகம்',
      totalMembers: 'மொத்த உறுப்பினர்கள்',
      activeMembers: 'செயலில் உள்ள உறுப்பினர்கள்',
      inactiveMembers: 'செயலற்ற உறுப்பினர்கள்',
      removedMembers: 'நீக்கப்பட்ட உறுப்பினர்கள்',
      newMembers: 'புதிய உறுப்பினர்கள்',
      membershipCollections: 'உறுப்பினர் பதிவு வசூல்',
      renewalCollections: 'ஆண்டு சந்தா வசூல்',
      donationCollections: 'மொத்த நன்கொடை வசூல்',
      totalIncome: 'மொத்த வரவு',
      totalExpenses: 'மொத்த செலவு',
      availableBalance: 'இருப்புத் தொகை',
      pendingRenewals: 'நிலுவை புதுப்பிப்புகள்',
      financialSummary: 'வரவு - செலவு சுருக்கம்',
      chartRegGrowth: 'மாதாந்திர உறுப்பினர் பதிவு வளர்ச்சி',
      chartMonthlyCollection: 'மாதாந்திர உறுப்பினர் கட்டண வசூல்',
      chartAnnualRenewal: 'ஆண்டு சந்தா வசூல்',
      chartIncomeVsExpense: 'வரவு - செலவு ஒப்பீடு',
      chartPaymentMethods: 'பணம் செலுத்தும் முறை விபரம்',
      chartDonationStats: 'நன்கொடை வசூல் புள்ளிவிவரம்',
      chartMemberStatus: 'உறுப்பினர் நிலை சுருக்கம்',
      recentRegistrations: 'சமீபத்திய உறுப்பினர் பதிவுகள்',
      recentPayments: 'சமீபத்திய கட்டணப் பதிவுகள்',
      recentDonations: 'சமீபத்திய நன்கொடைகள்',
      recentExpenses: 'சமீபத்திய செலவு பதிவுகள்',
      recentActivities: 'சமீபத்திய நிர்வாக நடவடிக்கைகள்',
      balanceFormula: 'இருப்புத் தொகை = மொத்த வரவு - மொத்த செலவு',
    },
    members: {
      regTitle: 'புதிய உறுப்பினர் பதிவு',
      regSubtitle: 'புதிய கட்டுமானத் தொழிலாளரை பதிவு செய்து உடனடி அடையாள எண் மற்றும் ரசீது பெறவும்',
      listTitle: 'உறுப்பினர் பட்டியல்',
      listSubtitle: 'உறுப்பினர் விவரங்களை தேடவும், திருத்தவும் மற்றும் நிர்வகிக்கவும்',
      profileTitle: 'உறுப்பினர் முழு விவரம்',
      personalInfo: 'தனிப்பட்ட தகவல்கள்',
      membershipInfo: 'உறுப்பினர் பதிவு விவரம்',
      addressInfo: 'முகவரி விவரம்',
      memberIdPreview: 'உருவாக்கப்பட்ட உறுப்பினர் எண்',
      fullName: 'உறுப்பினர் முழு பெயர் (ஆங்கிலம்)',
      fullNameTa: 'உறுப்பினர் பெயர் (தமிழ்)',
      fatherOrHusband: 'தந்தை / கணவர் பெயர்',
      dob: 'பிறந்த தேதி',
      gender: 'பாலினம்',
      mobile: 'கைபேசி எண்',
      altMobile: 'மாற்றுத் தொடர்பு எண்',
      occupation: 'தொழில் / பணிப் பிரிவு',
      address: 'வீட்டு முகவரி',
      district: 'மாவட்டம்',
      taluk: 'தாலுகா / பகுதி',
      postalCode: 'அஞ்சல் குறியீடு',
      photo: 'உறுப்பினர் புகைப்படம்',
      uploadPhoto: 'புகைப்படம் பதிவேற்று',
      joiningDate: 'சேர்ந்த தேதி',
      regDate: 'பதிவு தேதி',
      memberStatus: 'உறுப்பினர் நிலை',
      saveMember: 'உறுப்பினரைச் சேமி',
      regPaymentTitle: 'சேர்க்கைக் கட்டணம் செலுத்துதல்',
      selectedMember: 'தேர்ந்தெடுக்கப்பட்ட உறுப்பினர்',
      regFee: 'உறுப்பினர் சேர்க்கைக் கட்டணம்',
      paymentDate: 'கட்டண தேதி',
      paymentMethod: 'பணம் செலுத்தும் முறை',
      refNumber: 'பரிவர்த்தனை எண்',
      collectAndReceipt: 'கட்டணத்தை உறுதிசெய்து ரசீது காண்க',
      memberId: 'உறுப்பினர் எண்',
      memberName: 'உறுப்பினர் பெயர்',
      paymentStatus: 'கட்டண நிலை',
      viewProfile: 'சுயவிவரம் காண்க',
      editMember: 'விவரம் திருத்து',
      generateIdCard: 'அடையாள அட்டை',
      downloadDetails: 'விவரம் பதிவிறக்கு',
      paymentHistory: 'கட்டண வரலாறு',
      renewalHistory: 'புதுப்பிப்பு வரலாறு',
      donationHistory: 'நன்கொடை வரலாறு',
      documentsTab: 'ஆவணங்கள்',
      idCardTab: 'அடையாள அட்டை',
      activityTab: 'நடவடிக்கை வரலாறு',
      confirmSaveMsg: 'புதிய உறுப்பினரை இந்த அடையாள எண்ணுடன் பதிவு செய்ய உறுதிப்படுத்துகிறீர்களா?',
    },
    idCard: {
      title: 'உறுப்பினர் அடையாள அட்டை மேலாண்மை',
      subtitle: 'சங்க அடையாள அட்டையை உருவாக்கவும், QR சரிபார்க்கவும் மற்றும் அச்சிடவும்',
      selectMember: 'உறுப்பினரைத் தேர்ந்தெடுக்கவும்',
      frontSide: 'அடையாள அட்டை — முன்பக்கம்',
      backSide: 'அடையாள அட்டை — பின்பக்கம்',
      qrVerification: 'QR சரிபார்ப்பு முன்னோட்டம்',
      qrPreviewTitle: 'பொது QR சரிபார்ப்பு தகவல்',
      qrPrivacyNote: 'பொது QR சரிபார்ப்பில் பெயர், உறுப்பினர் எண், நிலை மற்றும் செல்லுபடி காலம் மட்டுமே காட்டப்படும்.',
      validity: 'செல்லுபடியாகும் தேதி',
      authorizedSig: 'அங்கீகரிக்கப்பட்ட கையொப்பம்',
      printCard: 'அடையாள அட்டை அச்சிடு',
      regenerateCard: 'அட்டையைப் புதுப்பி',
    },
    payments: {
      title: 'உறுப்பினர் கட்டணம் மற்றும் புதுப்பிப்பு மேலாண்மை',
      subtitle: 'புதிய பதிவு கட்டணம், ஆண்டு புதுப்பிப்பு மற்றும் நிலுவை கட்டணங்களை நிர்வகிக்கவும்',
      newPaymentTab: 'புதிய உறுப்பினர் கட்டணம்',
      annualRenewalTab: 'ஆண்டு சந்தா',
      pendingTrackingTab: 'நிலுவை மற்றும் புதுப்பிப்பு நிலை',
      selectMember: 'உறுப்பினரைத் தேர்ந்தெடு',
      searchMemberId: 'உறுப்பினர் எண் அல்லது பெயரில் தேடு',
      prevRenewalDate: 'முந்தைய புதுப்பிப்பு தேதி',
      renewalDueDate: 'புதுப்பிப்பு கடைசி தேதி',
      renewalFee: 'ஆண்டு சந்தாத் தொகை',
      recordRenewal: 'ஆண்டு சந்தாவைப் பதிவு செய்',
      recordPayment: 'கட்டணத்தைப் பதிவு செய்',
      membershipValidity: 'புதிய செல்லுபடியாகும் காலம்',
      upiScreenTitle: 'சங்க UPI கட்டண விபரம்',
      unionUpiId: 'சங்க UPI ஐடி',
      copyUpiId: 'UPI ஐடியை நகலெடு',
      copied: 'நகலெடுக்கப்பட்டது',
      renewedMembers: 'புதுப்பிக்கப்பட்டவர்கள்',
      pendingMembers: 'புதுப்பிப்பு நிலுவை',
      expiredMembers: 'காலாவதியானவர்கள்',
      upcomingRenewals: 'வரவிருக்கும் புதுப்பிப்புகள்',
      renewNow: 'இப்போது புதுப்பிக்க',
      pendingAlertNote: 'கீழே உள்ள உறுப்பினர்கள் ஆண்டு புதுப்பிப்பு கட்டணத்தைச் செலுத்த வேண்டியுள்ளது.',
    },
    donations: {
      title: 'நன்கொடை வசூல் மேலாண்மை',
      subtitle: 'நன்கொடைகளைப் பதிவு செய்து ரசீது மற்றும் அறிக்கைகளைப் பெறவும்',
      entryTitle: 'புதிய நன்கொடை பதிவு',
      donorName: 'நன்கொடையாளர் பெயர்',
      donorMobile: 'கைபேசி எண்',
      existingMemberOpt: 'ஏற்கனவே உள்ள உறுப்பினர் (விருப்பம்)',
      donationAmount: 'நன்கொடை தொகை',
      customAmount: 'பிற தொகை',
      donationDate: 'நன்கொடை தேதி',
      description: 'நன்கொடை விவரம்',
      addDonation: 'நன்கொடையைச் சேமித்து ரசீது பெறவும்',
      historyTitle: 'நன்கொடை வசூல் வரலாறு',
      reportDonorWise: 'நன்கொடையாளர் வாரியான வசூல்',
      reportDaily: 'தினசரி அறிக்கை',
      reportMonthly: 'மாதாந்திர அறிக்கை',
      reportAnnual: 'ஆண்டு அறிக்கை',
    },
    otherPayments: {
      title: 'மற்ற சங்கக் கட்டணங்கள்',
      subtitle: 'மண்டப வாடகை, அடையாள அட்டை மறுபதிப்பு மற்றும் இதர வரவுகளைப் பதிவு செய்க',
      category: 'கட்டண வகை',
      description: 'கட்டண விவரம்',
      addPayment: 'கட்டணத்தைச் சேர்',
      manageCategories: 'கட்டண வகைகளை நிர்வகி',
      newCategoryPlaceholder: 'புதிய வகை பெயர்...',
    },
    income: {
      title: 'வரவு மேலாண்மை',
      subtitle: 'பதிவு கட்டணம், புதுப்பிப்பு, நன்கொடை மற்றும் இதர வரவுகளின் முழுப் பட்டியல்',
      totalIncome: 'மொத்த வரவு',
      todayIncome: 'இன்றைய வரவு',
      monthlyIncome: 'மாதாந்திர வரவு',
      annualIncome: 'ஆண்டு வரவு',
      transactionId: 'பரிவர்த்தனை எண்',
      payerName: 'உறுப்பினர் / நன்கொடையாளர் பெயர்',
      category: 'வரவு வகை',
    },
    expenses: {
      title: 'செலவு மேலாண்மை',
      subtitle: 'சங்க செலவுகளைப் பதிவு செய்து ரசீதுகளை இணைக்கவும்',
      addExpense: 'புதிய செலவு பதிவு',
      expenseDate: 'செலவு தேதி',
      expenseCategory: 'செலவு வகை',
      expenseDesc: 'செலவு விவரம்',
      billUpload: 'ரசீது / பில் இணைப்பு',
      saveExpense: 'செலவு பதிவு செய்',
      billAttachment: 'பில்',
      confirmDelete: 'இந்த செலவுப் பதிவை நீக்க உறுதியாக உள்ளீர்களா?',
    },
    reports: {
      title: 'அறிக்கைகள் மற்றும் பகுப்பாய்வு',
      subtitle: 'உறுப்பினர், கட்டணம், நன்கொடை மற்றும் நிதி அறிக்கைகளைப் பதிவிறக்கவும்',
      membershipReports: 'உறுப்பினர் அறிக்கைகள்',
      paymentReports: 'கட்டண அறிக்கைகள்',
      donationReports: 'நன்கொடை அறிக்கைகள்',
      financialReports: 'நிதி அறிக்கைகள்',
      reportType: 'அறிக்கை வகையைத் தேர்ந்தெடு',
      downloadFiltered: 'வடிகட்டிய பதிவுகளைப் பதிவிறக்கு',
    },
    removed: {
      title: 'நீக்கப்பட்ட உறுப்பினர்கள் மற்றும் மீட்டமைப்பு',
      subtitle: 'செயலற்ற உறுப்பினர்களை நீக்கப்பட்ட பட்டியலுக்கு மாற்றவும் மற்றும் மீட்டெடுக்கவும்',
      removeMemberTitle: 'உறுப்பினரைப் பட்டியலிலிருந்து நீக்கு',
      selectMember: 'உறுப்பினரைத் தேர்ந்தெடு',
      removalReason: 'நீக்கத்திற்கான காரணம்',
      removalDate: 'நீக்கப்பட்ட தேதி',
      removedBy: 'நீக்கியவர்',
      removeAction: 'நீக்கப்பட்டவராகக் குறி',
      removedListTitle: 'நீக்கப்பட்ட உறுப்பினர்கள் பட்டியல்',
      restorationHistory: 'மீட்டமைப்பு வரலாறு',
      restoreMember: 'உறுப்பினரை மீட்டெடு',
      confirmRemove: 'இந்த உறுப்பினரை நீக்கப்பட்ட பட்டியலுக்கு மாற்ற உறுதிப்படுத்துகிறீர்களா?',
      confirmRestore: 'இந்த உறுப்பினரை மீண்டும் செயலில் உள்ள உறுப்பினராக மீட்டெடுக்கவா?',
    },
    documents: {
      title: 'ஆவணங்கள் மேலாண்மை',
      subtitle: 'உறுப்பினர் சான்றிதழ்கள் மற்றும் சங்க அதிகாரப்பூர்வ ஆவணங்களைப் பாதுகாக்கவும்',
      memberDocs: 'உறுப்பினர் ஆவணங்கள்',
      unionDocs: 'சங்க ஆவணங்கள்',
      uploadDoc: 'ஆவணம் பதிவேற்று',
      docName: 'ஆவணத்தின் பெயர்',
      docCategory: 'ஆவண வகை',
      uploadedBy: 'பதிவேற்றியவர்',
      fileType: 'கோப்பு வகை',
      previewDoc: 'ஆவணத்தைக் காண்க',
    },
    notifications: {
      title: 'அறிவிப்பு மையம்',
      subtitle: 'புதிய பதிவுகள், புதுப்பிப்பு நிலுவைகள் மற்றும் நிர்வாக அறிவிப்புகள்',
      all: 'அனைத்து அறிவிப்புகள்',
      unreadOnly: 'படிக்காதவை மட்டும்',
      announcements: 'நிர்வாக அறிவிப்புகள்',
      postAnnouncement: 'புதிய அறிவிப்பை வெளியிடு',
    },
    admin: {
      title: 'தலைமை மற்றும் துணை நிர்வாகி மேலாண்மை',
      subtitle: 'துணை நிர்வாகிகளை உருவாக்கி தொகுதி வாரியான அனுமதிகளை நிர்வகிக்கவும்',
      activeSessionRole: 'தற்போதைய மாதிரி நிர்வாகப் பொறுப்பு',
      subAdminList: 'துணை நிர்வாகிகள் பட்டியல்',
      createSubAdmin: 'புதிய துணை நிர்வாகி',
      permissionMatrix: 'பங்கு மற்றும் அனுமதி மேலாண்மை',
      activityMonitor: 'நிர்வாக நடவடிக்கை கண்காணிப்பு',
      adminName: 'நிர்வாகி பெயர்',
      username: 'பயனர் பெயர்',
      email: 'மின்னஞ்சல்',
      password: 'கடவுச்சொல்',
      assignedRole: 'பொறுப்பு',
      moduleName: 'பிரிவு / தொகுதி',
      activate: 'செயல்படுத்து',
      deactivate: 'முடக்கு',
      resetPassword: 'கடவுச்சொல் மாற்று',
    },
    settings: {
      title: 'பயன்பாட்டு அமைப்புகள்',
      subtitle: 'சங்க சுயவிவரம், கட்டண விதிகள், UPI மற்றும் ரசீது வடிவமைப்பு அமைப்புகள்',
      tabProfile: 'சங்க விவரம்',
      tabMembership: 'உறுப்பினர் விதிகள்',
      tabPayment: 'கட்டணம் & வங்கி',
      tabReceiptId: 'ரசீது & அடையாள அட்டை',
      tabGeneral: 'பொது & பாதுகாப்பு',
      saveSettings: 'அமைப்புகளைச் சேமி',
    },
    help: {
      title: 'உதவி மற்றும் ஆதரவு',
      subtitle: 'பயன்பாட்டு வழிகாட்டி, அடிக்கடி கேட்கப்படும் கேள்விகள் மற்றும் தொழில்நுட்ப உதவி',
      usageGuide: 'பயன்பாட்டு வழிகாட்டி',
      supportContact: 'தொழில்நுட்ப ஆதரவு தொடர்பு',
      faqTitle: 'பொதுவான கேள்விகள்',
      submitTicket: 'உதவி கோரிக்கை அனுப்பு',
      subject: 'பொருள்',
      message: 'உங்கள் கேள்வி அல்லது சிக்கலை விவரிக்கவும்',
      sendRequest: 'கோரிக்கையை அனுப்பு',
    },
    receipt: {
      officialReceipt: 'சந்தா ரசீது',
      regNumber: 'பதிவு எண்',
      payer: 'பெறப்பட்டவர்',
      category: 'கட்டண வகை',
      paymentMode: 'செலுத்திய முறை',
      refNo: 'பரிவர்த்தனை எண்',
      amountPaid: 'செலுத்திய தொகை',
      authorizedSig: 'அங்கீகரிக்கப்பட்ட கையொப்பம்',
      reprintNote: 'நிர்வாக சரிபார்ப்பிற்கான சங்கத்தின் அதிகாரப்பூர்வ ரசீது.',
    },
  },
};

export function getT(lang: Language): TranslationDict {
  return translations[lang];
}

/** Fixed vocabulary stored in English in records (roles, modules, categories, reasons) -> Tamil display text. */
const VALUE_LABELS_TA: Record<string, string> = {
  'Super Admin': 'தலைமை நிர்வாகி',
  'Sub Admin': 'துணை நிர்வாகி',
  'Member Registration': 'உறுப்பினர் பதிவு',
  'ID Card Management': 'அடையாள அட்டை மேலாண்மை',
  'Annual Subscription': 'ஆண்டு சந்தா',
  'Welfare Board': 'நலவாரியம்',
  'Donation Collection': 'நன்கொடை வசூல்',
  'Other Payments': 'மற்ற கட்டணங்கள்',
  'Expense Management': 'செலவு மேலாண்மை',
  'Removed Members': 'நீக்கப்பட்ட உறுப்பினர்கள்',
  'Member Restoration': 'உறுப்பினர் மீட்டமைப்பு',
  'Payment & Receipt': 'கட்டணம் / ரசீது',
  'Admission Fee': 'சேர்க்கைக் கட்டணம்',
    Donation: 'நன்கொடை',
  'Other Payment': 'மற்ற கட்டணம்',
  'Union Registration Documents': 'சங்கப் பதிவு ஆவணங்கள்',
  'Official Notices': 'அதிகாரப்பூர்வ அறிவிப்புகள்',
  'Administrative Documents': 'நிர்வாக ஆவணங்கள்',
  'Membership-Related Documents': 'உறுப்பினர் தொடர்பான ஆவணங்கள்',
  'Long-term non-renewal': 'நீண்டகாலம் புதுப்பிக்கவில்லை',
  'Relocated to another district': 'வேறு மாவட்டத்துக்கு இடம்பெயர்ந்தார்',
  'Retirement / Voluntary Exit': 'ஓய்வு / தன்விருப்ப விலகல்',
  'Disciplinary action': 'ஒழுங்கு நடவடிக்கை',
};

export function valueLabel(value: string, lang: Language): string {
  return lang === 'ta' ? VALUE_LABELS_TA[value] || value : value;
}
