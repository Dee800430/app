import { orgApi } from "./api";

export type OrganizationEntity = {
  orgEntityId?: number;
  orgEntityID?: number;
  orgEntityName?: string;
  entityName?: string;
  name?: string;
  isActive?: boolean;
};

export const getOrganizations = () =>
  orgApi<OrganizationEntity[]>("/organization", { method: "GET" });

export const getOrganizationById = (orgEntityId: number | string) =>
  orgApi<OrganizationEntity>(`/organization/${orgEntityId}`, { method: "GET" });

export const saveOrganization = (data: OrganizationEntity) =>
  orgApi<OrganizationEntity>("/organization", { method: "POST", body: data });
