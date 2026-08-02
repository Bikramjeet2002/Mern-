import { apiSlice } from '../../api/apiSlice';

export const ordersApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    createOrder: builder.mutation({
      query: (body) => ({ url: '/orders', method: 'POST', body }),
      invalidatesTags: ['Cart', { type: 'Product', id: 'LIST' }, { type: 'Order', id: 'LIST' }],
    }),
    getOrders: builder.query({
      query: (params) => ({ url: '/orders', params }),
      providesTags: (result) =>
        result
          ? [
              ...result.data.map(({ _id }) => ({ type: 'Order', id: _id })),
              { type: 'Order', id: 'LIST' },
            ]
          : [{ type: 'Order', id: 'LIST' }],
    }),
    getOrder: builder.query({
      query: (id) => `/orders/${id}`,
      providesTags: (result, error, id) => [{ type: 'Order', id }],
    }),
    updateOrderStatus: builder.mutation({
      query: ({ id, status, note }) => ({
        url: `/orders/${id}/status`,
        method: 'PATCH',
        body: { status, note },
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: 'Order', id },
        { type: 'Order', id: 'LIST' },
        { type: 'Product', id: 'LIST' },
      ],
    }),

    createPayment: builder.mutation({
      query: (orderId) => ({ url: '/payments/create', method: 'POST', body: { orderId } }),
    }),
    verifyPayment: builder.mutation({
      query: (body) => ({ url: '/payments/verify', method: 'POST', body }),
      invalidatesTags: (result, error, { orderId }) => [{ type: 'Order', id: orderId }],
    }),

    createShipment: builder.mutation({
      query: (orderId) => ({ url: '/shipping/create', method: 'POST', body: { orderId } }),
      invalidatesTags: (result, error, orderId) => [{ type: 'Order', id: orderId }],
    }),
    trackShipment: builder.query({
      query: (trackingId) => `/shipping/${trackingId}`,
    }),
  }),
});

export const {
  useCreateOrderMutation,
  useGetOrdersQuery,
  useGetOrderQuery,
  useUpdateOrderStatusMutation,
  useCreatePaymentMutation,
  useVerifyPaymentMutation,
  useCreateShipmentMutation,
  useLazyTrackShipmentQuery,
} = ordersApi;
