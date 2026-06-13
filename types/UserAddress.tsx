
export type UserAddress = {
  userAddrID: number | null;
  addressTypeId?: number;
  addressType?: string;
  subAddressTypeId?: number;
  subAddressType?: string;
  addressName: string;
  address1?: string;
  address2?: string;
  address3?: string;
  mobileNo?: string;
  email?: string;
  city: string;
  cityId?: number;
  stateId?: number;
  state: string;
  countryId?: number;
  zipCode?: string;
  createdDate?: string;
  modifiedDate?: string;
  isActive: boolean;
  isDelete: boolean;
  userId?: number;
  userAddressesEmails?: UserAddressesEmails;
  userAddressesMobile?: UserAddressesMobile;
};


  export type UserAddressesEmails = {
   userAddrEmailID?: number;
  pkID?: string;
  addressEmailTypeID?: number;
  emailId?: string;       // maybe backend uses emailId field
  email: string;          // main email field
  userID?: number;
  isPrimary?: boolean;
  isVerified?: boolean;
  verifyDateTime?: string; // ISO string
  isActive?: boolean;
  isDelete?: boolean;
  createdDate?: string;
  modifiedDate?: string;
  modifiedBy?: number;
  userAddrID?: number;
};
export type UserAddressesMobile = {
  userAddressMobileId?: number;
  pkID?: string;
  userID?: number;
  addressMobileTypeID?: number;
  mobileNo: string;        // main mobile field
  countryId?: number;
  isPrimary?: boolean;
  isVerified?: boolean | string;
  verifyDateTime?: string;
  addressTelTypeID?: number;
  isActive?: boolean;
  isDelete?: boolean;
  createdDate?: string;
  modifiedDate?: string;
  modifiedBy?: number;
  siteID?: number;
  userAddrID?: number;
};


// app/types/user-types.ts

export interface MobileItem {
  id?: number;
  userAddressMobileId?: number;
  mobileNo: string;
  active?: boolean;
  isActive?: boolean;
  primary?: boolean;
  isPrimary?: boolean;
  delete?: boolean;
  isDelete?: boolean;
}

export interface EmailItem {
  id?: number;
  userAddrEmailID?: number;
  email: string;
  isPrimary?: boolean;
  isActive?: boolean;
  isDelete?: boolean;
}

export interface Lookup {
  lookupID: number; // Long in Java → number in TS
  pkID: string; // String
  categoryID: number; // Long → number
  category?: string; // @Transient → optional field (not persisted, might come from API)
  lookupParentID: number; // Long → number
  orgEntityID: number; // Long → number
  lookupText: string; // String
  lookupValue: string; // String
  codePrefix: string; // String
  createdDate: string; // LocalDateTime → string (ISO datetime from backend)
  modifiedDate?: string; // LocalDateTime → string | undefined
  modifiedBy?: number; // Long → number | undefined
  isActive: boolean; // Boolean
  isDelete?: boolean; // Boolean | undefined
  siteID: number; // Long → number
}
