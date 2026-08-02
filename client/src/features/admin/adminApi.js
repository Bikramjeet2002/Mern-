import { apiSlice } from '../../api/apiSlice';

export const adminApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getDashboard: builder.query({
      query: () => '/admin/dashboard',
    }),
    getCustomers: builder.query({
      query: (params) => ({ url: '/admin/customers', params }),
      providesTags: [{ type: 'Customer', id: 'LIST' }],
    }),
  }),
});

export const { useGetDashboardQuery, useGetCustomersQuery } = adminApi;
