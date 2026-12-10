
import {
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";

import toast from "react-hot-toast";

import * as wageApi from "../services/wageAdvance";
import { getErrorMessage } from "../services/api";

import type {
  User,
  Payroll,
  AdvanceLimit,
  AdvanceHistory,
  ImportSummary,
  RepaymentResult,
} from "../types";

export const useDashboard = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [selectedUserId, setSelectedUserId] = useState("");

  const [payroll, setPayroll] = useState<Payroll | null>(null);

  const [limit, setLimit] =
    useState<AdvanceLimit | null>(null);

  const [history, setHistory] =
    useState<AdvanceHistory | null>(null);

  const [importSummary, setImportSummary] =
    useState<ImportSummary | null>(null);

  const [initialLoading, setInitialLoading] = useState(true);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [requesting, setRequesting] = useState(false);
  const [repaying, setRepaying] = useState(false);

  const [error, setError] = useState<string | null>(null);

  const requestVersion = useRef(0);
  const mutationLock = useRef(false);

  const selectedUser = users.find(
    (user) => user._id === selectedUserId
  );

  // Load dashboard information in parallel
  const refreshDashboard = useCallback(
    async (userId: string) => {
      if (!userId) return;

      const version = ++requestVersion.current;

      setLoading(true);
      setError(null);

      try {
        const [payrollData, limitData, historyData] =
          await Promise.all([
            wageApi.getPayroll(userId),
            wageApi.getAdvanceLimit(userId),
            wageApi.getAdvanceHistory(userId),
          ]);

        // Ignore responses from older requests
        if (version !== requestVersion.current) return;

        setPayroll(payrollData);
        setLimit(limitData);
        setHistory(historyData);
      } catch (err) {
        if (version !== requestVersion.current) return;

        setPayroll(null);
        setLimit(null);
        setHistory(null);
        setError(getErrorMessage(err));
      } finally {
        if (version === requestVersion.current) {
          setLoading(false);
        }
      }
    },
    []
  );

  // Load users on application startup
  useEffect(() => {
    let cancelled = false;

    const loadUsers = async () => {
      try {
        const data = await wageApi.getUsers();

        if (cancelled) return;

        setUsers(data);

        if (data.length > 0) {
          setSelectedUserId(data[0]._id);
        }
      } catch (err) {
        if (!cancelled) {
          setError(getErrorMessage(err));
        }
      } finally {
        if (!cancelled) {
          setInitialLoading(false);
        }
      }
    };

    void loadUsers();

    return () => {
      cancelled = true;
    };
  }, []);

  // Refresh when the selected user changes
  useEffect(() => {
    setPayroll(null);
    setLimit(null);
    setHistory(null);
    setImportSummary(null);

    if (selectedUserId) {
      void refreshDashboard(selectedUserId);
    }

    return () => {
      requestVersion.current++;
    };
  }, [selectedUserId, refreshDashboard]);

  // Upload transactions
  const handleUpload = async (file: File) => {
    if (!selectedUserId || mutationLock.current) return;

    mutationLock.current = true;
    setUploading(true);
    setImportSummary(null);

    try {
      const response = await wageApi.uploadCSV(
        selectedUserId,
        file
      );

      setImportSummary(response.data);

      toast.success("Transactions processed successfully.");

      await refreshDashboard(selectedUserId);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setUploading(false);
      mutationLock.current = false;
    }
  };

  // Request advance
  const handleRequestAdvance = async (
    amount: string
  ): Promise<boolean> => {
    if (!selectedUserId || mutationLock.current) {
      return false;
    }

    mutationLock.current = true;
    setRequesting(true);

    try {
      const response = await wageApi.requestAdvance(
        selectedUserId,
        amount
      );

      toast.success(
        response.message || "Advance requested successfully."
      );

      await refreshDashboard(selectedUserId);

      return true;
    } catch (err) {
      toast.error(getErrorMessage(err));

      await refreshDashboard(selectedUserId);

      return false;
    } finally {
      setRequesting(false);
      mutationLock.current = false;
    }
  };

  // Process bank simulator response
  const handleRepayment = async (
    result: RepaymentResult
  ) => {
    const advance = history?.outstanding_advance;

    if (!advance || mutationLock.current) return;

    mutationLock.current = true;
    setRepaying(true);

    try {
      const response =
        await wageApi.submitRepaymentResult(
          advance._id,
          result
        );

      if (result === "SUCCESS") {
        toast.success(
          response.message || "Repayment successful."
        );
      } else {
        toast(
          response.message || "Repayment unsuccessful.",
          { icon: "ℹ️" }
        );
      }

      await refreshDashboard(selectedUserId);
    } catch (err) {
      toast.error(getErrorMessage(err));

      await refreshDashboard(selectedUserId);
    } finally {
      setRepaying(false);
      mutationLock.current = false;
    }
  };

  const busy = uploading || requesting || repaying;

  const selectUser = (userId: string) => {
    if (mutationLock.current || userId === selectedUserId) {
      return;
    }

    requestVersion.current++;

    setPayroll(null);
    setLimit(null);
    setHistory(null);
    setImportSummary(null);
    setError(null);
    setLoading(true);
    setSelectedUserId(userId);
  };

  return {
    users,
    selectedUser,
    selectedUserId,
    setSelectedUserId: selectUser,
    payroll,
    limit,
    history,
    importSummary,
    initialLoading,
    loading,
    uploading,
    requesting,
    repaying,
    busy,
    error,
    handleUpload,
    handleRequestAdvance,
    handleRepayment,
    refreshDashboard,
  };
};
