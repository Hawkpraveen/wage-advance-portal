
import { api } from "./api";

import type {
  User,
  ApiResponse,
  ImportSummary,
  PayrollResponse,
  AdvanceLimit,
  Advance,
  AdvanceHistory,
  RepaymentResult,
  RepaymentResponse,
} from "../types";

// Get all users
export const getUsers = async () => {
  const response = await api.get<ApiResponse<User[]>>(
    "/users"
  );

  return response.data.data;
};

// Upload bank transactions
export const uploadCSV = async (
  userId: string,
  file: File
) => {
  const formData = new FormData();

  formData.append("file", file);

  const response = await api.post<
    ApiResponse<ImportSummary>
  >(
    `/${userId}/upload-csv`,
    formData
  );

  return response.data;
};

// Get detected payroll
export const getPayroll = async (userId: string) => {
  const response = await api.get<PayrollResponse>(
    `/payroll/${userId}`
  );

  return response.data.data;
};

// Get available advance limit
export const getAdvanceLimit = async (
  userId: string
) => {
  const response = await api.get<
    ApiResponse<AdvanceLimit>
  >(`/advances/${userId}/limit`);

  return response.data.data;
};

// Request an advance
export const requestAdvance = async (
  userId: string,
  amount: string
) => {
  const response = await api.post<
    ApiResponse<Advance>
  >(`/advances/${userId}/request`, {
    amount,
  });

  return response.data;
};

// Get advance history
export const getAdvanceHistory = async (
  userId: string
) => {
  const response = await api.get<
    ApiResponse<AdvanceHistory>
  >(`/advances/${userId}/history`);

  return response.data.data;
};

// Simulate repayment
export const submitRepaymentResult = async (
  advanceId: string,
  result: RepaymentResult
) => {
  const response = await api.post<RepaymentResponse>(
    `/advances/${advanceId}/repayment-result`,
    { result }
  );

  return response.data;
};
