// src/api/item-service.native.ts

import { ItemDto } from "@/types/Item";
import { getItemApi, getPublicItemApi } from "./api";




export const getItems = () => getItemApi("/item/getAllItem");

export const getItmesById = (itemID: string | number) =>
  getItemApi(`/item/getItem/${itemID}`);

export const saveItem = (data: any) =>
  getItemApi("/item/saveItem", { method: "POST", body: data });

export const deleteItem = (itemID: number) =>
  getItemApi(`/item/deleteItem/${itemID}`, { method: "DELETE" });

export const getUomList = () => getItemApi("/item-look/getItemUOM");

export const saveLine = (data: any) =>
  getItemApi("/item/saveItemLine", { method: "POST", body: data });

export const getLinesByItem = (itemId: string | number) =>
  getItemApi(`/item/getItemLine/${itemId}`);

export const updateLine = (itemLineId: number, data: any) =>
  getItemApi(`/item/save/${itemLineId}`, { method: "PUT", body: data });

export const deleteLine = (id: number) =>
  getItemApi(`/item/deleteItemLine/${id}`, { method: "DELETE" });

export const saveCategory = (data: any) =>
  getItemApi("/item-look/save-category", { method: "POST", body: data });

// ✅ your original function ignored p0; keep same signature, but pass lookupType
export const getLookups = (p0: { lookupType: string }) =>
  getItemApi<Record<string, unknown[]>>(`/item-look/getGroupByLookup?lookupType=${encodeURIComponent(p0.lookupType)}`);

// assign/unassign
export const getAssignableItems = (orgEntityID: string | number) =>
  getItemApi(`/item/entity/assign-item/${orgEntityID}`);

export const getNonAssignedItems = (orgEntityID: string | number) =>
  getItemApi(`/item/entity/non-assign/${orgEntityID}`);

export const assignItemToOrg = (orgEntityID: number, itemID: number, userId?: number) =>
  getItemApi(
    `/item/entity/assign?orgEntityId=${orgEntityID}&itemId=${itemID}&userId=${userId ?? ""}`,
    { method: "POST" }
  );

export const removeItemFromOrg = (itemID: number | string, orgEntityID: number) =>
  getItemApi(`/item/entity/delete?itemID=${itemID}&orgEntityID=${orgEntityID}`, {
    method: "DELETE",
  });

// taxes
export const getAllTaxes = () => getItemApi("/item/item-look/get-all-taxes");

// ✅ item lines for org
export const getAllItelLines = (itemCategory1ID?: number, itemCategory2ID?: number) =>
  getPublicItemApi<ItemDto[]>(
    `/item/public/items?itemCategory1ID=${itemCategory1ID ?? ""}&itemCategory2ID=${itemCategory2ID ?? ""}`
  );

// stocks
export const saveStock = (data: any) =>
  getItemApi("/item/entity/add-stock", { method: "POST", body: data });

export const getAllStocks = (entityItemLineID: number) =>
  getItemApi(`/item/entity/stocks/${entityItemLineID}`);

/**
 * ✅ React Native image upload
 * `File` does not exist in RN. Use:
 * { uri: string, name: string, type: string }
 */
export type RNFile = { uri: string; name: string; type: string };

export const saveImage = (itemLineId: number, file: RNFile) => {
  const formData = new FormData();
  formData.append("file", file as unknown as Blob);

  return getItemApi(`/api/docs/upload/${itemLineId}`, {
    method: "POST",
    body: formData,
  });
};

export const fetchItemImage = (fileName: string) => {
  return getItemApi(`/api/docs/image-by-item/${encodeURIComponent(fileName)}`);
};
