import api from './axios';

// Deleting or changing the money of an admission whose GOC share was already
// distributed needs confirmation: the server answers 409 GOC_DISTRIBUTED with
// an explanation, and the request is repeated only if the user agrees.
const withGocConfirm = async (send, cancelledText) => {
  try {
    return await send({});
  } catch (e) {
    const res = e.response;
    if (res?.status !== 409 || res.data?.code !== 'GOC_DISTRIBUTED') throw e;
    if (window.confirm(res.data.message)) {
      return send({ confirmGoc: true });
    }
    const cancelled = new Error(cancelledText);
    cancelled.cancelled = true;
    cancelled.response = { status: 409, data: { message: `${cancelledText} Nothing was changed.` } };
    throw cancelled;
  }
};
const deleteWithGocConfirm = (url) =>
  withGocConfirm((params) => api.delete(url, { params }), 'Delete cancelled.');
const putWithGocConfirm = (url, data) =>
  withGocConfirm((params) => api.put(url, data, { params }), 'Save cancelled.');

// Auth
export const authService = {
  login: (data) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  refreshToken: (data) => api.post('/auth/refresh-token', data),
  getProfile: () => api.get('/auth/profile'),
  changePassword: (data) => api.post('/auth/change-password', data),
};

// Users
export const userService = {
  getAll: (params) => api.get('/users', { params }),
  getById: (id) => api.get(`/users/${id}`),
  create: (data) => api.post('/users', data),
  update: (id, data) => api.put(`/users/${id}`, data),
  toggleStatus: (id) => api.patch(`/users/${id}/toggle-status`),
  delete: (id) => api.delete(`/users/${id}`),
  getAdminProfitSummaries: () => api.get('/users/admin-profit-summaries'),
  updateProfitShare: (id, data) => api.patch(`/users/${id}/profit-share`, data),
  makeProfitPayment: (id, data) => api.post(`/users/${id}/profit-payment`, data),
  getProfitSummary: (id) => api.get(`/users/${id}/profit-summary`),
  getProfitPayments: (id) => api.get(`/users/${id}/profit-payments`),
  updateProfitPayment: (paymentId, data) => api.put(`/users/profit-payment/${paymentId}`, data),
  deleteProfitPayment: (paymentId) => api.delete(`/users/profit-payment/${paymentId}`),
};

// Branches
export const branchService = {
  getAll: (params) => api.get('/branches', { params }),
  getActive: () => api.get('/branches/active'),
  getById: (id) => api.get(`/branches/${id}`),
  create: (data) => api.post('/branches', data),
  update: (id, data) => api.put(`/branches/${id}`, data),
  delete: (id) => api.delete(`/branches/${id}`),
};

// Colleges
export const collegeService = {
  getAll: (params) => api.get('/colleges', { params }),
  getActive: () => api.get('/colleges/active'),
  getById: (id) => api.get(`/colleges/${id}`),
  create: (data) => api.post('/colleges', data),
  update: (id, data) => api.put(`/colleges/${id}`, data),
  delete: (id) => api.delete(`/colleges/${id}`),
};

// Courses
export const courseService = {
  getAll: (params) => api.get('/courses', { params }),
  getByCollege: (collegeId) => api.get(`/courses/college/${collegeId}`),
  getById: (id) => api.get(`/courses/${id}`),
  create: (data) => api.post('/courses', data),
  update: (id, data) => api.put(`/courses/${id}`, data),
  delete: (id) => api.delete(`/courses/${id}`),
};

// Agents
export const agentService = {
  getAll: (params) => api.get('/agents', { params }),
  getActive: (agentType) => api.get('/agents/active', { params: { agentType } }),
  getById: (id) => api.get(`/agents/${id}`),
  getDetails: (id) => api.get(`/agents/${id}/details`),
  create: (data) => api.post('/agents', data),
  update: (id, data) => api.put(`/agents/${id}`, data),
  delete: (id) => api.delete(`/agents/${id}`),
};

// Admissions
export const admissionService = {
  getAll: (params) => api.get('/admissions', { params }),
  exportExcel: (params) => api.get('/admissions/export', { params, responseType: 'blob' }),
  getById: (id) => api.get(`/admissions/${id}`),
  getDetails: (id) => api.get(`/admissions/${id}/details`),
  create: (data) => api.post('/admissions', data),
  update: (id, data) => putWithGocConfirm(`/admissions/${id}`, data),
  delete: (id) => deleteWithGocConfirm(`/admissions/${id}`),
  recalculate: (id) => api.post(`/admissions/${id}/recalculate`),
  uploadDocument: (id, formData) => api.post(`/admissions/${id}/documents`, formData),
  deleteDocument: (id, documentId) => api.delete(`/admissions/${id}/documents/${documentId}`),
  getDocumentUrl: (id, documentId) => `${api.defaults.baseURL}/admissions/${id}/documents/${documentId}`,
  getComments: (id) => api.get(`/admissions/${id}/comments`),
  addComment: (id, data) => api.post(`/admissions/${id}/comments`, data),
  deleteComment: (id, commentId) => api.delete(`/admissions/${id}/comments/${commentId}`),
  updateBonus: (id, data) => api.patch(`/admissions/${id}/bonus`, data),
};

// Payments
export const paymentService = {
  getAll: (params) => api.get('/payments', { params }),
  getById: (id) => api.get(`/payments/${id}`),
  create: (data) => api.post('/payments', data),
  createWithAttachment: (formData) => api.post('/payments', formData),
  update: (id, data) => putWithGocConfirm(`/payments/${id}`, data),
  delete: (id) => deleteWithGocConfirm(`/payments/${id}`),
  checkTransactionRef: (transactionRef) => api.get('/payments/check-ref', { params: { transactionRef } }),
  getAttachment: (id) => `${api.defaults.baseURL}/payments/${id}/attachment`,
};

// Agent Payments
export const agentPaymentService = {
  getAll: (params) => api.get('/agent-payments', { params }),
  getById: (id) => api.get(`/agent-payments/${id}`),
  create: (data) => api.post('/agent-payments', data),
  update: (id, data) => putWithGocConfirm(`/agent-payments/${id}`, data),
  delete: (id) => deleteWithGocConfirm(`/agent-payments/${id}`),
};

// Vouchers
export const voucherService = {
  getAll: (params) => api.get('/vouchers', { params }),
  getById: (id) => api.get(`/vouchers/${id}`),
  getByNumber: (voucherNo) => api.get(`/vouchers/number/${voucherNo}`),
  recordPrint: (id) => api.post(`/vouchers/${id}/print`),
};

// Daybook
export const daybookService = {
  getAll: (params) => api.get('/daybook', { params }),
  getSummary: (params) => api.get('/daybook/summary', { params }),
  getCategoryBreakdown: (params) => api.get('/daybook/category-breakdown', { params }),
  export: (params) => api.get('/daybook/export', { params }),
  getById: (id) => api.get(`/daybook/${id}`),
  create: (data) => api.post('/daybook', data),
  update: (id, data) => api.put(`/daybook/${id}`, data),
  delete: (id) => api.delete(`/daybook/${id}`),
  uploadAttachment: (id, formData) => api.post(`/daybook/${id}/attachments`, formData),
  removeAttachment: (id, attachmentId) => api.delete(`/daybook/${id}/attachments/${attachmentId}`),
  getAttachment: (id, attachmentId) => `${api.defaults.baseURL}/daybook/${id}/attachments/${attachmentId}`,
  getPettyCash: (params) => api.get('/daybook/petty-cash', { params }),
  clear: (params) => api.delete('/daybook/clear', { params }),
  hardClear: (params) => api.delete('/daybook/hard-clear', { params }),
  setOpeningBalance: (data) => api.post('/daybook/opening-balance', data),
  getOpeningBalance: (branchId) => api.get(`/daybook/opening-balance/${branchId}`),
  bulkExpenseTemplate: (year) => api.get('/daybook/bulk-expenses/template', { params: { year }, responseType: 'blob' }),
  bulkExpensePreview: (formData) => api.post('/daybook/bulk-expenses/preview', formData),
  bulkExpenseImport: (data) => api.post('/daybook/bulk-expenses/import', data),
  getExpenseClearSummary: (params) => api.get('/daybook/clear-expenses/summary', { params }),
  clearExpenses: (params) => api.delete('/daybook/clear-expenses', { params }),
};

// Cashbook
export const cashbookService = {
  getAll: (params) => api.get('/cashbook', { params }),
  getSummary: (params) => api.get('/cashbook/summary', { params }),
  getBalance: (branchId) => api.get(`/cashbook/balance/${branchId}`),
  getById: (id) => api.get(`/cashbook/${id}`),
  create: (data) => api.post('/cashbook', data),
  update: (id, data) => api.put(`/cashbook/${id}`, data),
  delete: (id) => api.delete(`/cashbook/${id}`),
  clear: (params) => api.delete('/cashbook/clear', { params }),
  hardClear: (params) => api.delete('/cashbook/hard-clear', { params }),
};

// Journals
export const journalService = {
  getAll: (params) => api.get('/journals', { params }),
  getByAdmission: (admissionId) => api.get(`/journals/admission/${admissionId}`),
  create: (data) => api.post('/journals', data),
  // data: { paymentDate, paymentMode, transactionRef } of the agent's remittance
  settle: (id, data) => api.patch(`/journals/${id}/settle`, data),
  delete: (id) => deleteWithGocConfirm(`/journals/${id}`),
};

// Dashboard
export const dashboardService = {
  getStats: (params) => api.get('/dashboard/stats', { params }),
  getAcademicYears: () => api.get('/dashboard/academic-years'),
  getMonthlyTrend: (params) => api.get('/dashboard/monthly-trend', { params }),
  getAdmissionTrend: (params) => api.get('/dashboard/admission-trend', { params }),
  getPaymentTrend: (params) => api.get('/dashboard/payment-trend', { params }),
};

// GOC (profit pool)
export const gocService = {
  getSummary: (params) => api.get('/goc/summary', { params }),
  sync: () => api.post('/goc/sync'),
  getContributions: (params) => api.get('/goc/contributions', { params }),
  recordTransfer: (id, data) => api.post(`/goc/contributions/${id}/transfer`, data),
  updateTransfer: (id, data) => api.put(`/goc/contributions/${id}/transfer`, data),
  reverseTransfer: (id, data) => api.post(`/goc/contributions/${id}/reverse`, data),
  getDistributions: () => api.get('/goc/distributions'),
  getDistributionById: (id) => api.get(`/goc/distributions/${id}`),
  createDistribution: (data) => api.post('/goc/distributions', data),
  deleteDistribution: (id) => api.delete(`/goc/distributions/${id}`),
};
