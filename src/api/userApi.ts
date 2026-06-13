import { EmailItem, Lookup, MobileItem, UserAddress } from "@/types/UserAddress";
import { userApi } from "./api";

export const getCustomLookUp = () =>
  userApi<{
    UserAddressType?: Lookup[];
    UserSubAddressType?: Lookup[];
  }>("/lookups/custom", { method: "GET" });

export const saveALLUser = (data:any) =>
  userApi("/users/saveAll", { method: "POST", body: data });

export const getusers = ()=> userApi("/user",{method:'GET'});
export const deleteUser = (id: number)=> userApi(`/user/delete/${id}`, {method: "DELETE"});




export type LoginRequest = {
  username: string;
  password: string;
};



export const loginUser = (data: any) =>
  userApi<{
    userId(userId: any): string; token: string 
}>("/auth/login", {
    method: "POST",
    body: data,
    auth: false, // ✅ IMPORTANT
  });

 



// ✅ User Address APIs
export const getAddressesByUser = (userId: number) =>
  userApi<UserAddress[]>(`/user/getAddressByUser/${userId}`);

export const saveAddress = (data: UserAddress) =>
  userApi("/user/saveAddress", { method: "POST", body: data });

export const deleteAddress = (id: number) =>
  userApi(`/user/delete-address/${id}`, {method: "DELETE"});

// ✅ Email APIs
export const saveEmail = (data: any) =>
  userApi("/user/email", { method: "POST", body: data });

export const getAllEmails = (userAddrID: number) =>
  userApi<EmailItem[]>(`/user/all-email/${userAddrID}`);

export const deleteEmail = (id: number) =>
  userApi(`/user/delete-email/${id}`, {method: "DELETE"});

// ✅ Mobile APIs
export const saveMobile = (data: any) =>
  userApi("/user/mobile", { method: "POST", body: data });

export const getAllMobiles = (userAddrID: number) =>
  userApi<MobileItem[]>(`/user/all-mobile/${userAddrID}`);

export const deleteMobile = (id: number) =>
  userApi(`/user/delete-mobile/${id}`, {method: "DELETE"});

export const setPrimaryMobile = (userAddrID: number, mobileId: number) =>
  userApi(`/user/${userAddrID}/mobiles/set-primary/${mobileId}`,{ method: "PUT"});

// ✅ Locations
export const getAllStates = () =>
  userApi<{ stateId: number; stateName: string }[]>("/user/all-states");

export const getAllCities = (stateId: number) =>
  userApi<{ cityId: number; cityIdName: string }[]>(`/user/all-cities?stateId=${stateId}`);
