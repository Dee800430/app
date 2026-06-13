export interface Item {
  itemID: number;
  orgEntityId: number;
  itemName: string;
  itemTypeID?: string;
  itemCategory1ID?: string;
  itemDescription?: string;
  itemBrandID?:string;
  isActive: boolean;
}

/** ===== Types ===== */
export interface ItemDto {
  orgEntityId: number;
  userId: number;
  entityItemLineId: number;
  itemName: string;
  uom: string;
  entityItemLineStockId: number;
  itemNumber: string;
  basicRate: number;
  balanceQty: number;
  purchaseRate?: number;
  saleRate?: number;
  saleMaxQty: number;
  // optional (if backend provides)
  imageUrl?: string;
}
