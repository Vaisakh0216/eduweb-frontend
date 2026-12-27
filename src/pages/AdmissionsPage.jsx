import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Alert, Box, Button, IconButton, Tooltip } from "@mui/material";
import { Edit, Visibility, Delete, FileDownload } from "@mui/icons-material";
import PageHeader from "../components/common/PageHeader";
import DataTable from "../components/common/DataTable";
import SearchFilters from "../components/common/SearchFilters";
import StatusChip from "../components/common/StatusChip";
import ConfirmDialog from "../components/common/ConfirmDialog";
import {
  admissionService,
  branchService,
  collegeService,
} from "../api/services";
import { useAuth } from "../context/AuthContext";
import { formatDate, formatCurrency } from "../utils/formatters";
import { ADMISSION_STATUS_OPTIONS } from "../utils/constants";
import indiaLocations from "../data/indiaLocations.json";

const AdmissionsPage = () => {
  const navigate = useNavigate();
  const { isStaff } = useAuth();
  const [admissions, setAdmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
  });
  const [branches, setBranches] = useState([]);
  const [colleges, setColleges] = useState([]);
  const [filters, setFilters] = useState({
    search: "",
    branchId: "",
    collegeId: "",
    admissionStatus: "",
    state: "",
    district: "",
    startDate: null,
    endDate: null,
    confirmedStartDate: null,
    confirmedEndDate: null,
  });
  const [deleteDialog, setDeleteDialog] = useState({ open: false, id: null });
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState("");

  useEffect(() => {
    fetchBranches();
    fetchColleges();
  }, []);

  useEffect(() => {
    fetchAdmissions();
  }, [pagination.page, pagination.limit]);

  const fetchBranches = async () => {
    try {
      const response = await branchService.getActive();
      setBranches(response.data.data);
    } catch (error) {
      console.error("Failed to fetch branches:", error);
    }
  };

  const fetchColleges = async () => {
    try {
      const response = await collegeService.getActive();
      setColleges(response.data.data);
    } catch (error) {
      console.error("Failed to fetch colleges:", error);
    }
  };

  // Filters as API params (shared by the list and the Excel download)
  const filterParams = () => ({
    search: filters.search || undefined,
    branchId: filters.branchId || undefined,
    collegeId: filters.collegeId || undefined,
    admissionStatus: filters.admissionStatus || undefined,
    state: filters.state || undefined,
    district: filters.district || undefined,
    startDate: filters.startDate?.toISOString(),
    endDate: filters.endDate?.toISOString(),
    confirmedStartDate: filters.confirmedStartDate?.toISOString(),
    confirmedEndDate: filters.confirmedEndDate?.toISOString(),
  });

  const handleExport = async () => {
    setExporting(true);
    setExportError("");
    try {
      const response = await admissionService.exportExcel(filterParams());
      const url = URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.download = `admissions-${new Date().toISOString().slice(0, 10)}.xlsx`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Failed to export admissions:", error);
      setExportError("Could not download the Excel file. Please try again.");
    } finally {
      setExporting(false);
    }
  };

  const fetchAdmissions = async () => {
    setLoading(true);
    try {
      const params = {
        page: pagination.page,
        limit: pagination.limit,
        ...filterParams(),
      };

      const response = await admissionService.getAll(params);
      setAdmissions(response.data.data);
      setPagination((prev) => ({
        ...prev,
        total: response.data.pagination.total,
      }));
    } catch (error) {
      console.error("Failed to fetch admissions:", error);
    } finally {
      setLoading(false);
    }
  };

  // A new search starts on page 1. Changing the page refetches via the page effect;
  // calling fetchAdmissions() here too would use the old page number.
  const handleSearch = () => {
    if (pagination.page !== 1) setPagination((prev) => ({ ...prev, page: 1 }));
    else fetchAdmissions();
  };

  const handleDelete = async () => {
    try {
      await admissionService.delete(deleteDialog.id);
      setDeleteDialog({ open: false, id: null });
      fetchAdmissions();
    } catch (error) {
      console.error("Failed to delete admission:", error);
      setDeleteDialog({ open: false, id: null });
      alert(error.response?.data?.message || "Could not delete the admission.");
    }
  };

  const columns = [
    { field: "admissionNo", headerName: "Admission No", minWidth: 130 },
    {
      field: "admissionDate",
      headerName: "Date",
      minWidth: 100,
      renderCell: (row) => formatDate(row.admissionDate),
    },
    {
      field: "student",
      headerName: "Student",
      minWidth: 150,
      renderCell: (row) => `${row.student?.firstName} ${row.student?.lastName}`,
    },
    {
      field: "branch",
      headerName: "Branch",
      minWidth: 120,
      renderCell: (row) => row.branchId?.name,
    },
    {
      field: "college",
      headerName: "College",
      minWidth: 150,
      renderCell: (row) => row.collegeId?.name,
    },
    {
      field: "course",
      headerName: "Course",
      minWidth: 150,
      renderCell: (row) => row.courseId?.name,
    },
    {
      field: "admissionStatus",
      headerName: "Status",
      minWidth: 110,
      renderCell: (row) => <StatusChip status={row.admissionStatus} />,
    },
    {
      field: "confirmedAt",
      headerName: "Converted On",
      minWidth: 110,
      renderCell: (row) => (row.confirmedAt ? formatDate(row.confirmedAt) : "-"),
    },
    {
      field: "totalFee",
      headerName: "First Year Total Fee",
      minWidth: 120,
      align: "right",
      renderCell: (row) => formatCurrency(row.fees?.totalFee),
    },
    {
      field: "studentPaid",
      headerName: "Fee Paid",
      minWidth: 120,
      align: "right",
      renderCell: (row) => formatCurrency(row.paymentSummary?.studentPaid),
    },
    {
      field: "studentDue",
      headerName: "Student Due",
      minWidth: 120,
      align: "right",
      renderCell: (row) => formatCurrency(row.paymentSummary?.studentDue),
    },
    ...(!isStaff
      ? [
          {
            field: "serviceChargeDue",
            headerName: "SC Due",
            minWidth: 100,
            align: "right",
            renderCell: (row) => formatCurrency(row.serviceCharge?.due),
          },
        ]
      : []),
    {
      field: "actions",
      headerName: "Actions",
      minWidth: 120,
      renderCell: (row) => (
        <Box>
          <Tooltip title="View">
            <IconButton
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                navigate(`/admissions/${row._id}`);
              }}
            >
              <Visibility fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Edit">
            <IconButton
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                navigate(`/admissions/${row._id}/edit`);
              }}
            >
              <Edit fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Delete">
            <IconButton
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                setDeleteDialog({ open: true, id: row._id });
              }}
            >
              <Delete fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
      ),
    },
  ];

  const handleFilterChange = (newFilters) => {
    if (newFilters.state !== filters.state) {
      newFilters.district = "";
    }
    setFilters(newFilters);
  };

  const filterConfig = [
    {
      field: "branchId",
      label: "Branch",
      options: branches.map((b) => ({ value: b._id, label: b.name })),
    },
    {
      field: "collegeId",
      label: "College",
      options: colleges.map((c) => ({ value: c._id, label: c.name })),
    },
    {
      field: "admissionStatus",
      label: "Status",
      options: ADMISSION_STATUS_OPTIONS,
    },
    {
      field: "state",
      label: "State",
      options: indiaLocations.states.map((s) => ({ value: s, label: s })),
    },
    {
      field: "district",
      label: "District",
      options: (indiaLocations.districts[filters.state] || []).map((d) => ({
        value: d,
        label: d,
      })),
    },
  ];

  return (
    <Box>
      <PageHeader
        title="Admissions"
        subtitle="Manage student admissions"
        actionLabel="New Admission"
        onActionClick={() => navigate("/admissions/new")}
      >
        <Tooltip title="Downloads all admissions matching the current filters">
          <span>
            <Button
              variant="outlined"
              startIcon={<FileDownload />}
              onClick={handleExport}
              disabled={exporting}
            >
              {exporting ? "Preparing..." : "Download Excel"}
            </Button>
          </span>
        </Tooltip>
      </PageHeader>

      {exportError && (
        <Alert severity="error" onClose={() => setExportError("")} sx={{ mb: 2 }}>
          {exportError}
        </Alert>
      )}

      <SearchFilters
        searchPlaceholder="Search by admission no, student name, phone..."
        filters={filterConfig}
        values={filters}
        onChange={handleFilterChange}
        onSearch={handleSearch}
        onClear={() =>
          setFilters({
            search: "",
            branchId: "",
            collegeId: "",
            admissionStatus: "",
            state: "",
            district: "",
            startDate: null,
            endDate: null,
            confirmedStartDate: null,
            confirmedEndDate: null,
          })
        }
        dateRanges={[
          { startField: "startDate", endField: "endDate", startLabel: "Admission From", endLabel: "Admission To" },
          { startField: "confirmedStartDate", endField: "confirmedEndDate", startLabel: "Converted From", endLabel: "Converted To" },
        ]}
      />

      <DataTable
        columns={columns}
        data={admissions}
        loading={loading}
        pagination={pagination}
        onPageChange={(page) => setPagination((prev) => ({ ...prev, page }))}
        onRowsPerPageChange={(limit) =>
          setPagination((prev) => ({ ...prev, limit, page: 1 }))
        }
        onRowClick={(row) => navigate(`/admissions/${row._id}`)}
      />

      <ConfirmDialog
        open={deleteDialog.open}
        title="Delete Admission"
        message="Delete this admission? Its payments, agent payments, vouchers and daybook entries are deleted with it."
        confirmLabel="Delete"
        confirmColor="error"
        onConfirm={handleDelete}
        onCancel={() => setDeleteDialog({ open: false, id: null })}
      />
    </Box>
  );
};

export default AdmissionsPage;
