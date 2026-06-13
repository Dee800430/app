
export interface EntityItemsLinesStocks {
  entityItemLineStockId?: number;  // Long in Java -> number in TS
  pkId?: string;                   // UUID -> string
  entityItemLineId?: number;
  orgEntityStockLocId?: number;
  entityItemStockBatchId?: number;
  orgSerialNumber?: string;
  mftrSerialNumber?: string;
  purchasedQty?: number;
  soldQty?: number;
  balanceQty?: number;
  basicRate?: number;
  purchaseRate?: number;
  saleRate?: number;
  promoRate?: number;
  promoStartDate?: string; // LocalDateTime -> ISO string
  promoEndDate?: string;
  batchNumber?: string;
  expiryDate?: string;
  inventoryTypeId?: number;
  entityItemLineStockParentId?: number;
  workflowId?: number;
  orderId?: number;
  orderLineItemId?: number;
  createdDate?: string;
  modifiedDate?: string;
  modifiedBy?: number;
  siteId?: number;
}