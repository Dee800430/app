
export interface Order {
  itemName: string;
  orderId: number;
  buyerId: number;
  sellerId: number;
  subTotalAmt: number;
  grandAmt: number;
  items: OrderItem[];
}



export interface OrderItem {
  orderLineItemId: number;
  entityItemLineId: number;
  itemQty: number;
  salePrice: number;
  itemName?: string;
}

export interface OrderRequest {
  buyerId?: number | null;
  userId: number;
  sellerId: number;
  itemName: string;
  quantity: number;
  price: number;
  entityItemLineId: number;
  entityItemLineStockId: number;
  siteId: number;
  orderLineItemId?: number;
}

export interface PlaceOrderRequest {
  modifiedBy: number;
  comments: string;
  userId: number;
  isComment: boolean;
  workflowName: string;
  sourceOrderId: number;
}
