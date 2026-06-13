export interface StockRequest {
  entityItemLineStockReqID: number;
  entityItemLineStockParentID: number;
  workFlowID: number;
  orderID: number;
  orderLineItemID: number;
  entityItemLineID: number;
  inventoryTypeID: number;
  orgEntityStockLocID: number;
  entityItemStockBatchID: number;
  itemBatchNumber: string;
  orgSerialNumber: string;
  mftrSerialNumber: string;
  purchaseQty: number;
  expiryDate: string;  // ISO string
  stockAction: string; // could be union type "ADD" | "UPDATE" | "REMOVE"
  basicRate: number;
  purchaseRate: number;
  saleRate: number;
  modifiedBy: number;
}
