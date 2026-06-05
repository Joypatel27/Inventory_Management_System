import api from "./authApi";

// ================= GET REPORT SUMMARY ================= //

/**
 * Fetch reports summary data
 */
export const getReportsSummary = async (params?: {
    start_date?: string;
    end_date?: string;
    engineer_id?: string;
}) => {
    try {
        const res = await api.get("/api/reports/summary", {
            params,
        });

        return res.data;

    } catch (error) {
        const err = error as {
            response?: { data?: string };
        };

        throw (
            err.response?.data ||
            "Failed to fetch reports summary"
        );
    }
};

// ================= GET TICKET ACTIVITY ================= //

/**
 * Fetch ticket activity chart data
 */
export const getTicketActivity = async (params?: {
    start_date?: string;
    end_date?: string;
    engineer_id?: string;
    interval?: "day" | "week" | "month";
}) => {
    try {
        const res = await api.get(
            "/api/reports/ticket-activity",
            {
                params,
            }
        );

        return res.data;

    } catch (error) {
        const err = error as {
            response?: { data?: string };
        };

        throw (
            err.response?.data ||
            "Failed to fetch ticket activity"
        );
    }
};

// ================= GET PRIORITY DISTRIBUTION ================= //

/**
 * Fetch priority distribution data
 */
export const getPriorityDistribution = async (params?: {
    start_date?: string;
    end_date?: string;
    engineer_id?: string;
}) => {
    try {
        const res = await api.get(
            "/api/reports/priority-distribution",
            {
                params,
            }
        );

        return res.data;

    } catch (error) {
        const err = error as {
            response?: { data?: string };
        };

        throw (
            err.response?.data ||
            "Failed to fetch priority distribution"
        );
    }
};

// ================= GET CATEGORY ANALYSIS ================= //

/**
 * Fetch category analysis data
 */
export const getCategoryAnalysis = async (params?: {
    start_date?: string;
    end_date?: string;
    engineer_id?: string;
}) => {
    try {
        const res = await api.get(
            "/api/reports/category-analysis",
            {
                params,
            }
        );

        return res.data;

    } catch (error) {
        const err = error as {
            response?: { data?: string };
        };

        throw (
            err.response?.data ||
            "Failed to fetch category analysis"
        );
    }
};

// ================= GET ENGINEER PERFORMANCE ================= //

/**
 * Fetch engineer performance data
 */
export const getEngineerPerformance = async (params?: {
    start_date?: string;
    end_date?: string;
    engineer_id?: string;
}) => {
    try {
        const res = await api.get(
            "/api/reports/engineer-performance",
            {
                params,
            }
        );

        return res.data;

    } catch (error) {
        const err = error as {
            response?: { data?: string };
        };

        throw (
            err.response?.data ||
            "Failed to fetch engineer performance"
        );
    }
};

// ================= EXPORT REPORTS ================= //

/**
 * Export reports data
 */
export const exportReports = async (params?: {
    start_date?: string;
    end_date?: string;
    engineer_id?: string;
}) => {
    try {
        const res = await api.get(
            "/api/reports/export",
            {
                params,
                responseType: "blob",
            }
        );

        return res.data;

    } catch (error) {
        const err = error as {
            response?: { data?: string };
        };

        throw (
            err.response?.data ||
            "Failed to export reports"
        );
    }
};